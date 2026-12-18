# Summit • Nainital

Open dist/index.html directly to preview. Run npm install and npm run build to rebuild with Node 22 or 24. For Vercel use the Other preset, build command npm run build, output directory dist. No environment variables required.

Explore town opens a WebGL game with a perspective camera. Drag to orbit, use the wheel or + and − to zoom toward the player, and use ↺ to reset. Map switches to the lightweight canvas version, which is also used when WebGL is unavailable. Walk with arrows or WASD, press E near a landmark, or click a destination. Keys 1–6 travel to NoteNest, CollabSphere, Hotel Intelligence, About, Experience and Contact. Escape closes the current dialog. Progress lasts until reload.

Edit main.tsx for profile, contact, project links and gallery frames. Replace resume.pdf before building if needed. This PDF contains contact details that will be public upon deployment. The message form creates a mailto draft. The demo buttons are placeholders. The GitHub links open the profile. world.ts draws the hero, lake.ts renders 3D geometry and camera controls. town.tsx handles the town and route finding.
## Midnight edition

Open the portrait cover and move the pointer to tilt the portrait and guide the blue light. Tap the portrait for a light pulse. The cover honors reduced motion. The About section includes the original interactive avatar. Use Explore 3D town to launch the game. The generated portrait based on the supplied headshot lives in portrait.png and is embedded at build time.
## Lakeside edition

The 3D town is a fictional interpretation of Nainital at sunset. hills.png is an AI-generated panorama, not a survey or real photograph. The nearer hills, chalets, trees, boats, promenade and water are rendered with WebGL in lake.ts. The planar reflection texture updates with the camera. The Map button and devices without WebGL use a simplified illustrated map. The interactive landing portrait and downloadable resume remain embedded.
The Horizon footer in main.tsx uses the embedded summit.png illustration, CSS bird animation, pause control and reduced-motion support.

# my-portfolio
