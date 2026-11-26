# The Last Oracle

A browser prototype for an original fantasy JRPG. Explore a pixel-art Relic
repair workshop with keyboard controls. Touch controls are deferred.

## Development

Use Node.js 24 LTS and its bundled npm. With nvm, run `nvm install` to select
the version in `.nvmrc`.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install from the lockfile |
| `npm run dev` | Start Vite at http://localhost:5173 |
| `npm run typecheck` | Check TypeScript |
| `npm test` | Run the Vitest smoke test |
| `npm run build` | Build static files into `dist/` |
| `npm run preview` | Serve the production build at http://localhost:4173 |

In a cloud workspace, launch the dev server with
`npm run dev -- --host 0.0.0.0 --port 5173 --strictPort`. Open
`http://localhost:5173` in the workspace browser. For access from outside the
workspace, use an authenticated HTTP preview or SSH forwarding for port 5173
if your environment offers it.

Workshop layout and spawn data live in `src/game/workshop.ts` and can be
loaded without Phaser or a browser. The Phaser scene reads that definition
and draws the workshop and character. The app runs entirely in the
browser with no backend or external runtime APIs.

## Workshop art

The PNGs in `src/art/workshop/` are original placeholder art made for this
repository. They have no external asset dependencies. The 320×180 art grid
renders at two world units per source pixel. Room layers, furniture, lighting,
and character sprites are separate textures. The character origin sits at the
feet so actors can sort against furniture by depth. Collision footprints and
the exit anchor are defined in `src/game/workshop.ts`.

Move with WASD or the arrow keys.

Press E near a marked person or object to interact. Press E, Enter, or Space
to advance dialogue and Esc to close it. Esc also opens the pause menu.

Walk through the workshop doorway to reach Village Path. Follow the marked
exits to the Old Aqueduct and back.

Press Tab to open the Archive. Inspect the workshop repair notes to unlock
the first entry. Aqueduct Mechanism and Guardian Record discovery events are
defined in `src/game/archive.ts` for the future puzzle and guardian systems.
Those two records cannot yet be discovered in the prototype.

Standard-mapped controllers support movement with the left stick or D-pad.
Use the south button to interact and confirm, east to cancel, north to open
the Archive, and Start to pause. Use the stick or D-pad to select a record
and confirm to open it. Return the controller to neutral after reconnecting.
Keyboard and controller bindings and prompts live in `src/game/input.ts`.
