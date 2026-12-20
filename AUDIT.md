# Kinetic Park refactor audit

## Source

The source is the 691,142-byte Kinetic_Park_3D.html from the park preview. Its SHA-256 is `84f112665cfad0c9c560644c4a314c3847cd66e78bfb9fa3bb2a302d2db9e578`. Rebuilding the original development sources with the original bundler produced byte-identical HTML. This allowed the JavaScript to be separated before minification. The project contains readable modules and the original asset bytes.

## Inventory and destinations

Paths beginning with components, animation, park, data, scene and styles below are relative to src/lib.

| Source concern | Destination and reason |
| --- | --- |
| HTML5 doctype, German language, UTF-8 charset and original viewport settings | src/app.html owns the document and SvelteKit head and body placeholders. The original mobile zoom restriction is preserved for parity. |
| Page title and full-height app wrapper | src/routes/+page.svelte renders the title via svelte:head and composes the page. One route keeps the same camera and scene when a user changes rides. |
| One inline style block, six color variables, font rules, resets, layout, buttons, panels, map markers, range inputs, blending and shadows | src/routes/+layout.svelte imports styles/fonts.css, styles/park.css and styles/responsive.css in cascade order. The last file includes the original later desktop overrides and portrait, landscape, short-screen and tablet queries. Global selectors still reach child components. |
| Three embedded Base64 TTFs | static/fonts/Fraunces_700Bold.ttf (34,748 bytes), DMSans_400Regular.ttf (29,996) and DMSans_700Bold.ttf (29,944). Their original CSS aliases are Poster and DM. The app shell preloads the local files. |
| End-of-file license comment | static/licenses contains the Three.js MIT notice and both font OFL notices. |
| Minified JavaScript IIFE with bundled Three.js and RoundedBoxGeometry | npm provides three 0.164.1 and its geometry add-on. Vite bundles native ES modules. The old IIFE and the original esbuild packaging step are unnecessary at runtime. |
| Park logo, navigation, progress ticket and pulse, reset and fullscreen | components/ParkHeader.svelte owns the header and derives ticket count from visited rides. |
| Two source SVGs and runtime SVG fragments | components/Icon.svelte contains nine variants. The wheel with eight cabin circles, ticket, reset, fullscreen, reverse, start, play, pause and drag cue remain inline for currentColor and predictable server markup. |
| Day-to-night background, 3D canvas, glow canvas, empty fire layer and three projected map pins | components/ParkStage.svelte binds these nodes. The original empty fire container and its CSS remain. Actual sparks draw on the glow canvas. |
| Imperative panel HTML templates, heading break and colored punctuation, German descriptions, action buttons, hints, fade-up transition | components/RidePanel.svelte selects child panels and renders text safely. The heading break and span stay as markup. No raw HTML strings are injected. |
| Wheel replay, free spin and recording feedback | components/WheelControls.svelte displays the active mode and live feedback. park/controller.js records pointer samples, mirrors keyframes, and controls inertia and sway. |
| Train zone choices, location, deletion and profile selection | components/CoasterControls.svelte and animation/coaster.js map a 361-point circuit to time offsets for gravity, steady or eased motion. The painted zone wraps across the start line. |
| Tap tempo, pulse, BPM, wave, together, alternate, custom interval, horse picker and jump height | components/CarouselControls.svelte renders each control. The controller retimes the eight horses and their light channels and changes each height independently. |
| Show stage label, launch and finale buttons | components/NightControls.svelte selects the show actions. animation/fireworks.js retains 11 opening bursts, 18 rapid bursts and five finale bursts plus up to 18 additional launches. Each user burst remains on the timeline until reset or eviction. |
| Transport, time, angle, track percentage, speed and range fill | components/Playback.svelte and components/RangeControl.svelte render the shared controls. The original 0–1000 seek range, 0.25–2.5× speed range and 0.05 step are preserved. |
| JavaScript constants and arrays | data/rides.js stores labels, German copy, five durations, patterns, profiles, zone width and firework colors. data/scene.js stores five camera views, framing spans, map markers, 10 lamps, track control points and materials' colors. Geometry dimensions and per-effect formulas stay with their builders. |
| Mutable globals and runtime data | park/state.svelte.js creates per-page reactive UI state. The controller keeps live clock handles, pointer capture, gestures, speed, direction, offsets, tap intervals and fireworks local to one mount. No persistent storage was present. |
| Keyboard, pointer, wheel, drag, resize, fullscreen, visibility and reduced-motion handling | park/inputs.js registers listeners with an AbortController. park/controller.js implements the actions, pointer hit tests, projections, scrolling, update loop and teardown. |
| Native WAAPI clocks, KeyframeEffects, playback, delays, rate changes and sampled keyframes | animation/timelines.js creates document-timeline clocks and ten off-screen DOM interpolation targets for the wheel, coaster and eight horses. animation/pose.js applies positions, carriage orientation, lights, gates and swinging cabins. The controller samples progress in requestAnimationFrame. |
| Scene graph, seeded random values, geometry caching, batching, materials and transforms | scene/model.js, scene/math.js and scene/geometry.js rebuild the procedural meshes. Seed 728 is shared by scenery and fireworks in original construction order. |
| Ground and decoration | scene/ground.js builds the stacked base, paths, pines, shrubs, flowers, street lamps, ticket booth, star arch, gates and benches. |
| Three moving attractions | scene/wheel.js builds 12 gondolas and the wheel. scene/coaster.js constructs the closed spline, rails, sleepers, lights, wooden framework and four cars. scene/carousel.js builds the deck, canopy, poles, lights, flag and eight horses. |
| Orthographic camera, zoom, front view, pin projection, WebGL 2 renderer and lights | scene/viewport.js manages transitions, clipping, device scale, lighting, shadows, resizing and the fallback choice. |
| CPU triangle rasterizer | scene/software.js retains per-vertex shading, depth buffers, a shadow pass, cached scenery, dynamic meshes and edge darkening. It draws the same scene through Canvas 2D. |
| Overlay and generated light texture | scene/overlay.js creates the 96×96 off-screen radial glow canvas, draws zone highlights and halos, and invokes the synchronized fireworks renderer. |
| Configuration and tooling | package.json, package-lock.json, svelte.config.js, vite.config.js, jsconfig.json, .prettierrc, .gitignore and .vscode/extensions.json support installation, editing, compilation and checks. tests/ covers assets, animation, geometry and CPU rendering. |

The supplied HTML contains no application-authored worker, service worker, standalone GLSL or WGSL, audio, video, bitmap image, external model, JSON script, mock API, TypeScript, Svelte rune, or backend. Three.js supplies internal shader code through its npm package. No workers or shaders directories are needed.

## Imports and hydration

- SvelteKit resolves `$lib` to `src/lib`. Routes use that alias, neighboring components use relative imports, and plain JavaScript modules use explicit relative .js imports so Node can test them directly. The lockfile pins all installed dependencies.
- The root layout uses `$props()` and `{@render children()}`. The page creates a fresh `$state` object and holds the browser controller in `$state.raw`. Components derive labels and status with `$derived`. Effects for panel, beat and ticket animations run on the client.
- The initial server output contains semantic UI, inline SVGs and empty canvas elements. Stage initialization runs through a dynamic import in onMount. DOM targets, WebGL, Canvas 2D, screen measurements, animation objects and listeners are created there. On unmount the animation frame, listeners, proxy elements, clocks, shadows, geometry and materials are released.
- The body wrapper uses display: contents. The remaining inline styles position projected pins, set the live range fill variable and preserve the original horse selector width. The hidden WAAPI targets receive positioning styles at runtime.
- Run `npm ci` and `npm run dev` from the project root. Use the URL printed by Vite. A file:// URL cannot compile Svelte components, resolve aliases or hydrate the application.

## Parity checks

The refactor preserves the five original timelines of 24, 12, 9.8, 8.8 and 18 seconds. The model comparison checked the indexed geometry, vertex data, colors, normals and initial world matrices in traversal order. Both versions produced 53 meshes, 162,974 vertices and 105,156 triangles. Their combined SHA-256 was `d924a06ae4dd85dd73fc1ccc92756e7866ebd271ab7afbd8e990e4ad86adb7f8`.

Three 320×188 software-rendered scene buffers matched the original byte for byte at darkness values 0, 0.37 and 1 using the same fixed camera. These checks cover the scene layer. They do not establish pixel equality across all browsers, GPUs, screen sizes or animation times.

Chrome desktop checks covered the map, recording a wheel loop, reversing, the front-facing coaster, setting slow motion and turbo, the carousel delay, four-beat tempo, ticket progress, seeking into the night show, launching a firework and resetting. WebGL hardware and physical touch devices were unavailable for separate testing. The original behavior of keeping ride settings in memory until reset or reload remains.

## Exact tracked folder tree

Generated caches, installed packages and Git's internal database are excluded from the source tree.

```text
kinetic-park/
    .gitignore
    .prettierrc
    .vscode/
        extensions.json
    AUDIT.md
    README.md
    jsconfig.json
    package-lock.json
    package.json
    src/
        app.html
        lib/
            animation/
                coaster.js
                fireworks.js
                pose.js
                timelines.js
            components/
                CarouselControls.svelte
                CoasterControls.svelte
                Icon.svelte
                NightControls.svelte
                ParkHeader.svelte
                ParkStage.svelte
                Playback.svelte
                RangeControl.svelte
                RidePanel.svelte
                WheelControls.svelte
            data/
                rides.js
                scene.js
            park/
                controller.js
                inputs.js
                state.svelte.js
            scene/
                carousel.js
                coaster.js
                geometry.js
                ground.js
                math.js
                model.js
                overlay.js
                software.js
                viewport.js
                wheel.js
            styles/
                fonts.css
                park.css
                responsive.css
        routes/
            +layout.svelte
            +page.svelte
    static/
        fonts/
            DMSans_400Regular.ttf
            DMSans_700Bold.ttf
            Fraunces_700Bold.ttf
        licenses/
            DM-Sans-OFL.txt
            Fraunces-OFL.txt
            three-MIT.txt
    svelte.config.js
    tests/
        assets.test.js
        motion.test.js
        render.test.js
    vite.config.js
```
