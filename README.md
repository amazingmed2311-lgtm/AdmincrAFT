# AdminCraft Prototype

This project is a self-contained Java desktop prototype for a Minecraft-inspired block game with:

- a shaded blocky 3D renderer
- LAN-style multiplayer over sockets
- an owner/admin role system
- a bottom hack-competition panel for duels
- god gear rewards, stealing, defending, and banning

## Quick Start

Launch the browser client:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/admincraft-client/`.

Run the local demo:

```bat
run-demo.bat
```

Run the verified smoke test:

```bat
smoke-test.bat
```

Host a multiplayer server:

```bat
run-server.bat
```

Join from another window or machine:

```bat
join-client.bat Alice 127.0.0.1 25570
```

## Controls

- `W A S D`: move
- `Left / Right`: turn
- Right panel: request hack competitions, give god gear, grant admin, ban players
- Bottom panel: `Exploit`, `Steal`, `Forge God Gear`, `Defend`, `Counter`

## Admin Rules

- The first player to join becomes the owner admin.
- The owner can grant admin and hand out god gear.
- Other admins cannot ban the owner.
- Players can request a hack competition against another active player.

## Notes

- This is a prototype made without external engines or libraries so it can compile with the JDK already installed on this machine.
- The world visuals are inspired by Minecraft's blockiness, but the renderer and gameplay systems are original prototype code.
- The demo automatically starts a bot named `CipherFox` so you can test the hack panel right away.
