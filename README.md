# Kinetic Park · Opening Night

A German-language interactive miniature park built in Svelte 5 and SvelteKit. The Web Animations API drives timing, and Three.js draws the rides. A Canvas 2D renderer handles browsers without WebGL 2.

## Open in VS Code

1. Extract the archive and open the **kinetic-park** folder containing package.json in VS Code.
2. Use Node.js 22.12 or later. The project was tested with Node.js 24.24.0 and npm 11.21.3.
3. Select **Terminal → New Terminal** and run the commands below.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, normally [http://localhost:5173](http://localhost:5173). SvelteKit compiles the components and serves the assets over HTTP. Opening src/app.html with file:// or Live Server skips that process.

The first install downloads packages. All runtime fonts, geometry and icons ship locally. No environment file, API key, external CDN or database is required.

## Try the park

- **Parkplan** — Drag horizontally to rotate. Scroll to zoom. Click a label or ride to move closer.
- **Riesenrad** — Drag the wheel to record a loop. Select Freilauf to fling it and let it coast.
- **Achterbahn** — Tap a rail to place Zeitlupe or Turbo. Drag the train to seek. Change the speed profile or clear the zone with Löschen.
- **Karussell** — Tap four evenly spaced beats, choose a pattern and adjust the delay. Drag a horse vertically or use the selector and height slider.
- **Nachtshow** — Click the sky to add fireworks, jump to Finale, or rewind to replay the show.

| Key | Action |
| --- | --- |
| Space | Pause or resume |
| R / S | Reverse / return to start |
| Left / Right | Previous / next view |
| Up / Down | Increase / decrease speed |
| Escape | Park map |
| F | Toggle fullscreen |
| T | Tap the carousel beat |

Range inputs and selects keep their own keyboard behavior while focused. The ticket counts rides tried. The night show stays available throughout.

## Developer commands

| Command | Purpose |
| --- | --- |
| npm run check | Generate SvelteKit types and run Svelte diagnostics |
| npm test | Run the seven asset, geometry, animation and rasterizer checks |
| npm run build | Compile the production client and server |
| npm run preview | Serve a production build locally |
| npm run format | Format the source and tests with Prettier |

See [AUDIT.md](AUDIT.md) for the complete tree, asset inventory, imports, hydration and parity checks.
