# ZEY: INFINITE LIFE — Prototype 0.1

## What's actually working
- Male/female placeholder character selection
- Character name entry
- Small 3D test city with buildings, roads, parked cars and simple NPCs
- Third-person follow camera; drag the screen to rotate it
- Movement, sprint and jump
- One simple marker mission

## Controls
- Desktop: WASD / arrow keys to move, Shift to sprint, Space to jump, drag mouse to rotate camera.
- Android: use the on-screen joystick, SPRINT and JUMP buttons; drag the 3D view to rotate camera.

## Important
Three.js is loaded from jsDelivr, so the game needs an internet connection. This is a prototype, not a finished open-world game. Cars and NPCs are currently static placeholders. There is no save system, voice acting, weather, language menu, traffic AI or detailed customization yet.

## Publish on Netlify from Android
1. Extract `zey-infinite-life-prototype.zip` on your phone using ZArchiver.
2. Open https://app.netlify.com/drop in Chrome and sign in / create a free account.
3. In Chrome, use the file picker to upload the extracted `zey_infinite_life` folder if folder upload is supported by your browser. If it is not, use the GitHub method below.
4. GitHub method: create a free repository, upload `index.html`, `style.css`, and `game.js` to its root, then in Netlify choose **Add new site → Import an existing project → GitHub**, select the repository, and deploy. Leave build command blank and publish directory as `.`.
5. Open the Netlify URL on your phone. If the page is blank, check internet access because Three.js loads from a CDN.

No paid credits or paid assets are required.
