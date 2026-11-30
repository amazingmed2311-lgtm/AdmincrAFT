# AdminCraft Browser Client

A dependency-free, playable Minecraft-inspired client prototype for AdminCraft.

## Features

- animated voxel title screen rendered with a custom canvas engine
- singleplayer world with mouse look, movement, jumping and collision
- break and place blocks with a six-slot hotbar
- dynamic time of day, block clouds and rain
- multiplayer server browser and direct-connect flow
- owner admin console with flight, God Gear, time and weather controls
- safe fictional Hack Arena mini-game
- responsive controls for keyboard, mouse and touch devices

No Minecraft or Mojang code, textures, sounds or other assets are included.

## Run

Open `index.html` directly, or serve the repository root:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080/admincraft-client/`.

## Controls

- `W A S D`: move
- mouse: look
- `Space`: jump or fly upward
- `Shift`: fly downward
- left mouse: break block
- right mouse: place selected block
- `1` through `6`: select hotbar slot
- `Escape`: pause
