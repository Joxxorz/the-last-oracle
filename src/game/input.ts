const directions = ['up', 'down', 'left', 'right'] as const;
type Direction = (typeof directions)[number];

export type Action = Direction | 'interact' | 'confirm' | 'cancel' | 'pause' | 'archive';
export type InputDevice = 'keyboard' | 'gamepad';

export interface GamepadInput {
  readonly index: number;
  readonly axes: readonly number[];
  readonly buttons: readonly { readonly pressed: boolean }[];
}

export interface InputSnapshot {
  readonly keys: ReadonlySet<string>;
  readonly gamepad: GamepadInput | null;
}

export interface MovementIntent {
  readonly x: number;
  readonly y: number;
}

export interface ActionFrame {
  readonly movement: MovementIntent;
  readonly pressed: ReadonlySet<Action>;
  readonly repeated: ReadonlySet<Action>;
  readonly device: InputDevice;
}

export interface ActionInputConfig {
  readonly keyboard: Readonly<Record<Action, readonly string[]>>;
  readonly gamepad: Readonly<Record<Action, readonly number[]>>;
  readonly prompts: Readonly<Record<InputDevice, Readonly<Record<Action, string>>>>;
  readonly stickAxes: readonly [number, number];
  readonly deadzone: number;
  readonly navigationThreshold: number;
  readonly repeatDelayMs: number;
  readonly repeatIntervalMs: number;
}

export const defaultActionInputConfig: ActionInputConfig = {
  keyboard: {
    up: ['ArrowUp', 'KeyW'],
    down: ['ArrowDown', 'KeyS'],
    left: ['ArrowLeft', 'KeyA'],
    right: ['ArrowRight', 'KeyD'],
    interact: ['KeyE'],
    confirm: ['Enter', 'Space'],
    cancel: ['Backspace', 'Escape'],
    pause: ['Escape'],
    archive: ['Tab'],
  },
  gamepad: {
    up: [12],
    down: [13],
    left: [14],
    right: [15],
    interact: [0],
    confirm: [0],
    cancel: [1],
    pause: [9],
    archive: [3],
  },
  prompts: {
    keyboard: {
      up: '↑ / W',
      down: '↓ / S',
      left: '← / A',
      right: '→ / D',
      interact: 'E',
      confirm: 'Enter / Space',
      cancel: 'Esc',
      pause: 'Esc',
      archive: 'Tab',
    },
    gamepad: {
      up: 'Left stick / D-pad',
      down: 'Left stick / D-pad',
      left: 'Left stick / D-pad',
      right: 'Left stick / D-pad',
      interact: 'South button',
      confirm: 'South button',
      cancel: 'East button',
      pause: 'Start',
      archive: 'North button',
    },
  },
  stickAxes: [0, 1],
  deadzone: 0.2,
  navigationThreshold: 0.5,
  repeatDelayMs: 350,
  repeatIntervalMs: 110,
};

const actions: readonly Action[] = [...directions, 'interact', 'confirm', 'cancel', 'pause', 'archive'];
const idleMovement: MovementIntent = { x: 0, y: 0 };

function mappedActions<T>(
  bindings: Readonly<Record<Action, readonly T[]>>,
  isDown: (binding: T) => boolean,
): Set<Action> {
  return new Set(actions.filter((action) => bindings[action].some(isDown)));
}

function digitalMovement(down: ReadonlySet<Action>): MovementIntent {
  const x = Number(down.has('right')) - Number(down.has('left'));
  const y = Number(down.has('down')) - Number(down.has('up'));
  const length = Math.max(1, Math.hypot(x, y));
  return { x: x / length, y: y / length };
}

function stickMovement(pad: GamepadInput, config: ActionInputConfig): MovementIntent {
  const x = pad.axes[config.stickAxes[0]] ?? 0;
  const y = pad.axes[config.stickAxes[1]] ?? 0;
  const length = Math.hypot(x, y);
  if (!Number.isFinite(length) || length <= config.deadzone) return idleMovement;

  const strength = (Math.min(length, 1) - config.deadzone) / (1 - config.deadzone);
  return { x: (x / length) * strength, y: (y / length) * strength };
}

function addStickDirections(down: Set<Action>, stick: MovementIntent, threshold: number): void {
  if (stick.x <= -threshold) down.add('left');
  if (stick.x >= threshold) down.add('right');
  if (stick.y <= -threshold) down.add('up');
  if (stick.y >= threshold) down.add('down');
}

function hasMovement(movement: MovementIntent): boolean {
  return movement.x !== 0 || movement.y !== 0;
}

function hasNewAction(current: ReadonlySet<Action>, previous: ReadonlySet<Action>): boolean {
  return actions.some((action) => current.has(action) && !previous.has(action));
}

export class ActionInput {
  private readonly config: ActionInputConfig;
  private device: InputDevice = 'keyboard';
  private previousKeyboard = new Set<Action>();
  private previousGamepad = new Set<Action>();
  private previousStickActive = false;
  private previousDown = new Set<Action>();
  private readonly repeatAt = new Map<Direction, number>();
  private padIndex: number | undefined;
  private padReady = false;

  constructor(config: Partial<ActionInputConfig> = {}) {
    this.config = { ...defaultActionInputConfig, ...config };
  }

  prompt(action: Action, device = this.device): string {
    return this.config.prompts[device][action];
  }

  /** Clear held actions and require a neutral controller snapshot again. */
  reset(): void {
    this.previousKeyboard.clear();
    this.previousGamepad.clear();
    this.previousDown.clear();
    this.repeatAt.clear();
    this.previousStickActive = false;
    this.padIndex = undefined;
    this.padReady = false;
  }

  /**
   * Pass a monotonic time in milliseconds. Only direction actions repeat.
   * A newly seen controller must return to neutral before sending actions.
   */
  update({ keys, gamepad }: InputSnapshot, nowMs: number): ActionFrame {
    const keyboard = mappedActions(this.config.keyboard, (code) => keys.has(code));
    const { buttons, stick } = this.readGamepad(gamepad);
    const pad = new Set(buttons);
    addStickDirections(pad, stick, this.config.navigationThreshold);

    const stickActive = hasMovement(stick);
    if (hasNewAction(keyboard, this.previousKeyboard)) {
      this.device = 'keyboard';
    } else if (hasNewAction(pad, this.previousGamepad) || (stickActive && !this.previousStickActive)) {
      this.device = 'gamepad';
    } else if (!gamepad) {
      this.device = 'keyboard';
    }

    const down = new Set([...keyboard, ...pad]);
    const pressed = new Set(actions.filter((action) => down.has(action) && !this.previousDown.has(action)));
    const repeated = this.updateRepeat(down, pressed, nowMs);
    const digital = digitalMovement(new Set([...keyboard, ...buttons]));

    this.previousKeyboard = keyboard;
    this.previousGamepad = pad;
    this.previousStickActive = stickActive;
    this.previousDown = down;

    return {
      movement: hasMovement(digital) ? digital : stick,
      pressed,
      repeated,
      device: this.device,
    };
  }

  private readGamepad(gamepad: GamepadInput | null): { buttons: Set<Action>; stick: MovementIntent } {
    if (gamepad?.index !== this.padIndex) {
      this.padIndex = gamepad?.index;
      this.padReady = false;
    }
    if (gamepad) {
      const buttons = mappedActions(
        this.config.gamepad,
        (index) => gamepad.buttons[index]?.pressed === true,
      );
      const stick = stickMovement(gamepad, this.config);

      if (this.padReady) return { buttons, stick };
      this.padReady = buttons.size === 0 && !hasMovement(stick);
    }
    return { buttons: new Set(), stick: idleMovement };
  }

  private updateRepeat(
    down: ReadonlySet<Action>,
    pressed: ReadonlySet<Action>,
    nowMs: number,
  ): Set<Action> {
    const repeated = new Set<Action>();
    for (const direction of directions) {
      if (!down.has(direction)) {
        this.repeatAt.delete(direction);
      } else if (pressed.has(direction)) {
        this.repeatAt.set(direction, nowMs + this.config.repeatDelayMs);
      } else if (nowMs >= (this.repeatAt.get(direction) ?? Infinity)) {
        repeated.add(direction);
        this.repeatAt.set(direction, nowMs + this.config.repeatIntervalMs);
      }
    }
    return repeated;
  }
}
