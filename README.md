# ZEY: INFINITE LIFE — Prototype V2

This is an incremental upgrade of the existing browser prototype. It preserves the original Three.js scene, character, start screen, joystick, camera drag, sprint and jump controls.

## V2 improvements
- Added simple collision against city building footprints. Zey can no longer walk directly through those buildings and can slide along their edges.
- Improved mobile rendering performance by using a lower pixel-ratio cap on narrow/mobile screens.
- Made sprint touch handling more reliable with pointer capture.
- Prevented arrow/space gameplay keys from scrolling the browser page.

## Run / publish
This is a static website. Keep `index.html`, `style.css`, `game.js` and this README in the root of the repository. Netlify can publish the repository with an empty build command and `.` as the publish directory.

Three.js is loaded from jsDelivr, so an internet connection is required.

## Controls
- Mobile: left joystick moves; drag the right side of the game canvas to rotate the camera; hold Sprint; tap Jump.
- Desktop: WASD / arrow keys move; hold Shift to sprint; Space to jump; drag the game canvas to look.

## Known limitations
This is still a prototype, not a finished open-world game. Character models and animations are simple procedural shapes. Collision currently covers building footprints, not every tree, car or prop. There is no vehicle driving, full NPC AI, mission system, save system, day/night cycle, weather, voice acting or localization yet. Those should be added in later tested stages.
