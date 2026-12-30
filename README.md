# ZEY: INFINITE LIFE — Consolidated First Release

This is a larger, playable first release built from the ZEY project structure. It is a browser-based 3D game foundation, not a finished AAA game. The full long-term vision (eight story chapters, huge detailed districts, advanced interiors, voice acting, multiplayer and full NPC schedules) is not yet implemented.

## Included and working
- 3D Novara city scene with roads, buildings, windows, trees, street lamps, plaza and relay tower landmark.
- Third-person player, name entry, male/female selection, outfit and skin colour selection.
- Keyboard movement (WASD/arrows), Shift sprint, Space jump, mouse/right-side touch camera drag.
- Mobile virtual joystick and on-screen jump, sprint and interact buttons.
- Building/tree collision with wall sliding.
- A drivable car: approach and press E or INTERACT to enter; press again to exit.
- Chapter 1 mission chain: meet Arin, visit relay tower, collect signal note, report to Mira.
- Dialogue, mission tracker, map panel, inventory, credits and rewards.
- Clear/cloudy/rain visual weather presets and a changing daylight cycle.
- Local save/load using browser localStorage, plus reset save.
- Responsive interface for mobile and desktop.

## Run / publish
This is a static site. Upload `index.html`, `style.css`, `game.js`, and `README.md` to the root of your GitHub repository. Netlify settings:
- Build command: blank
- Publish directory: `.`

Three.js loads from jsDelivr, so an internet connection is required. The game save is local to the browser/device and does not sync between devices.

## Controls
**Mobile:** left joystick to move; drag the right side of the world to rotate camera; buttons on right for Interact, Jump and Sprint.

**Desktop:** WASD or arrow keys to move; Shift to sprint; Space to jump; mouse drag to rotate camera; E to interact / enter / exit car.

## Important limitations
- Character models and city objects are procedural geometric models, not professional scanned/animated assets.
- Male/female selection currently changes the saved character choice; it does not yet provide different detailed body meshes.
- NPCs are stationary and have scripted mission dialogue, not daily routines or free-roaming AI.
- Car is a simple drivable prototype, not traffic simulation.
- Map is a simple overview panel rather than a live GPS minimap.
- Weather is a visual preset; rain particles and full weather simulation are not included.
- Audio controls are present, but there are no full soundtracks or voice lines yet.
- Browser runtime depends on WebGL and the external Three.js CDN. Syntax was checked; device-specific gameplay testing has not been performed.

## Project identity
ZEY: INFINITE LIFE — Novara City / First Release.
