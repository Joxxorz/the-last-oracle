import { describe, expect, it } from 'vitest';
import { ActionInput, defaultActionInputConfig, type GamepadInput } from './input';

const keys = (...codes: string[]) => new Set(codes);

function pad(x = 0, y = 0, pressed: number[] = [], index = 0): GamepadInput {
  return {
    index,
    axes: [x, y],
    buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.includes(i) })),
  };
}

describe('action input', () => {
  it('normalizes diagonal movement and cancels opposite keyboard directions', () => {
    const input = new ActionInput();
    const diagonal = input.update({ keys: keys('KeyW', 'ArrowRight'), gamepad: null }, 0);
    expect(diagonal.movement.x).toBeCloseTo(Math.SQRT1_2);
    expect(diagonal.movement.y).toBeCloseTo(-Math.SQRT1_2);
    expect(input.update({ keys: keys('KeyW', 'KeyS'), gamepad: null }, 16).movement)
      .toEqual({ x: 0, y: 0 });
  });

  it('presses once, repeats directions only and restarts repeat on release', () => {
    const input = new ActionInput();
    const frame = { keys: keys('ArrowDown', 'Enter'), gamepad: null };
    expect(input.update(frame, 0).pressed).toEqual(new Set(['down', 'confirm']));
    const held = input.update(frame, 349);
    expect(held.pressed.size).toBe(0);
    expect(held.repeated.size).toBe(0);
    expect(input.update(frame, 350).repeated).toEqual(new Set(['down']));
    expect(input.update(frame, 459).repeated.size).toBe(0);
    expect(input.update(frame, 460).repeated).toEqual(new Set(['down']));
    input.update({ keys: keys(), gamepad: null }, 461);
    expect(input.update(frame, 462).pressed).toEqual(new Set(['down', 'confirm']));
  });

  it('ignores stick drift, retains analog strength and keeps diagonals within unit length', () => {
    const input = new ActionInput();
    input.update({ keys: keys(), gamepad: pad() }, 0);
    expect(input.update({ keys: keys(), gamepad: pad(0.12, 0.12) }, 16).movement)
      .toEqual({ x: 0, y: 0 });
    const partial = input.update({ keys: keys(), gamepad: pad(0.4) }, 32);
    expect(partial.movement.x).toBeCloseTo(0.25);
    expect(partial.device).toBe('gamepad');
    expect(partial.pressed.size).toBe(0);
    const diagonal = input.update({ keys: keys(), gamepad: pad(1, -1) }, 48);
    expect(Math.hypot(diagonal.movement.x, diagonal.movement.y)).toBeCloseTo(1);
    expect(diagonal.pressed).toEqual(new Set(['up', 'right']));
  });

  it('resets gamepad actions on disconnect and waits for a neutral reconnect', () => {
    const input = new ActionInput();
    input.update({ keys: keys(), gamepad: pad() }, 0);
    expect(input.update({ keys: keys(), gamepad: pad(0, 0, [12]) }, 16).pressed)
      .toEqual(new Set(['up']));
    const disconnected = input.update({ keys: keys('KeyD'), gamepad: null }, 450);
    expect(disconnected.repeated.size).toBe(0);
    expect(disconnected.movement).toEqual({ x: 1, y: 0 });
    expect(disconnected.device).toBe('keyboard');
    const heldOnReconnect = input.update({ keys: keys(), gamepad: pad(1, 0, [0]) }, 465);
    expect(heldOnReconnect.pressed.size).toBe(0);
    expect(heldOnReconnect.movement).toEqual({ x: 0, y: 0 });
    input.update({ keys: keys(), gamepad: pad() }, 480);
    expect(input.update({ keys: keys(), gamepad: pad(0, 0, [0]) }, 495).pressed)
      .toEqual(new Set(['interact', 'confirm']));
    expect(input.update({ keys: keys(), gamepad: pad(0, 0, [0], 1) }, 510).pressed.size).toBe(0);
  });

  it('coalesces a held action across devices and supports remapped prompts', () => {
    const input = new ActionInput({
      keyboard: { ...defaultActionInputConfig.keyboard, confirm: ['KeyF'] },
      prompts: {
        ...defaultActionInputConfig.prompts,
        keyboard: { ...defaultActionInputConfig.prompts.keyboard, confirm: 'F' },
      },
    });
    input.update({ keys: keys(), gamepad: pad() }, 0);
    expect(input.update({ keys: keys('KeyF'), gamepad: pad() }, 16).pressed.has('confirm')).toBe(true);
    expect(input.prompt('confirm')).toBe('F');
    const both = input.update({ keys: keys('KeyF'), gamepad: pad(0, 0, [0]) }, 32);
    expect(both.pressed.has('confirm')).toBe(false);
    expect(input.prompt('confirm')).toBe('South button');
  });
});
