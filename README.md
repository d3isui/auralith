# Auralith

A procedural studio for abstract wallpapers, for Windows and Linux.

Every image is computed on the GPU from layered generators, simulated materials,
spatial modulators and a finishing stack. Nothing is sampled from photographs, so
any piece can be rendered at any resolution.

## Download

Grab the latest build from the [Releases page](https://github.com/d3isui/auralith/releases/latest).

| Platform | File |
| --- | --- |
| Windows 10/11 (x64) | `Auralith-1.12.0-portable.exe`: no install needed |
| Linux (x64) | `Auralith-1.12.0.AppImage`, or `auralith_1.12.0_amd64.deb` for Debian/Ubuntu |
| Any browser | `auralith-web.html`: the whole studio in one file, no wallpaper setting |

The Windows build is not code-signed yet, so SmartScreen will warn on first launch
(More info → Run anyway).

## Run it

**Recommended** - bro just download the HTML file and run it in your favorite browser. The Windows and Linux builds are just wrapped in Electron/Chromium slop.

**Windows** – run `Auralith-1.12.0-portable.exe`. No installation.

**Linux** – `chmod +x Auralith-1.12.0.AppImage && ./Auralith-1.12.0.AppImage`,
or install `auralith_1.12.0_amd64.deb`.

**From source**

```
cd desktop
npm install
npm start            # run
npm run dist:linux   # AppImage + .deb
npm run dist:win     # NSIS installer + portable .exe (build on Windows, or on Linux with Wine)
```

The whole studio is one self-contained file, `dist/index.html`. It also runs in any
current browser; the desktop shell adds a save dialog, display detection and
"Set as wallpaper".

## What is in it

| Area | Detail |
| --- | --- |
| Node editor | A Node Graph layer is a generator you wire yourself: 21 node types (noise, Voronoi, gradient, wave, shape, pattern, coordinates, modulator, math, mix, levels, shaper, transform, warp, polar, kaleidoscope, tile, twirl, pixelate, emboss). The graph compiles to one shader function, so it gets the same palette, material, lighting, blending, modulation and export as any other layer. Per-node preview, 9 templates |
| Generators (64) | Gradient and mesh gradient, fractal noise with domain warp, flow field, Voronoi cells, wave interference, ribbons / dunes / silk, low-poly mesh, geometric tiles, scatter shapes, fractals, topographic contours, rays, metaballs, particles, lines and grids, line waves, dither, polygon whirls and tunnels, leaf / marble / capillary veins, carpets, transit maps, cans, windows and skylines, woven textiles (houndstooth, tartan, argyle…), wood, mesh and fences, stitching, arcade pixels, circuits, neural networks, electricity, the four elements, sports-ball stitching, gemstones, potions, piano keys and keycaps, barns and wheat, crosshatch and charcoal drawing, concrete, molten lava / coals / steel, cartoon ink, carved relief and glyph walls, scales, crystals, rope and rigging, paint drips / splatter / dry brush / palms, tech labels, puffy stars, caverns, disco mirrors, groovy 70s patterns, and funky things (googly eyes, mushrooms, vinyl, squiggles, cassettes), blacklight arcade / bowling-alley carpets, and acid trips (chrome thorns, tunnels, slime, corrosion, light-show oils), chrome (mercury, tubes, foil balloons, ripples, hot-rod trim), mica powder (resin, bursts, petri blooms, pigment pans, soap), fasteners, flooring and mats, tabletop things (cookies, china, disks, game pads), sand / hair / horn, showtime scenes, brutalism (concrete architecture, neo-brutalist cards, huge type), Frutiger Aero, and Frutiger Metro |
| Layers | Unlimited stack, 18 blend modes, per-layer palette or solid colour, transform, symmetry and kaleidoscope, twist, warp, threshold cut-outs with bevel, shape masks, drop shadows |
| Materials (24 presets) | Height-derived lighting with roughness, metalness, clearcoat, iridescence, subsurface, sheen, emission, environment reflection, refractive glass with frost, 7 surface micro-textures, cavity shading |
| Colour | Up to 8 palettes, gradient editor with OKLCH controls, 5 interpolation spaces, harmony generator (8 rules) with hue wheel, 48 library palettes, palette extraction from a photo |
| Your colours | Choose 1–5 colours and lock them in: Surprise Me, every style and the evolution lab build each new piece from them, either exactly or with their deeper and paler shades |
| Modulation | 4 spatial fields (noise, ridged, ramp, radial, angular, sine, cells, rings); any continuous layer value can be driven by any mix of them, up to 8 routes per layer |
| Light | Key and fill lights on a direction pad, ambient, 6 procedural reflection maps |
| Finishing | Tone mapping, grade, split tone, gradient map, HDR bloom, diffusion, chromatic aberration, sharpen, vignette, grain, halftone, posterize, scanlines, matte border, debanding dither |
| Random | Surprise Me with 228 style recipes, six of them built on node graphs; dice on every section |
| Locks | Per value, per section, per layer, whole layer stack, palettes, light, effects, framing, modulators. Locks hold through Surprise Me, randomise and evolution |
| Evolution lab | 8 offspring per generation at graded mutation strength, pick one to continue or two to cross, scope chips, generation history |
| Canvas | 129 resolution presets plus any size to 32,768 px per side; multi-monitor layouts spanning one artwork or composing each monitor independently; bezel gaps; templates; display detection |
| Export | Tiled full-resolution rendering, streaming PNG encoder, JPEG, WebP, 1–3× supersampling, per-monitor files, batch sizes, project embedded in the PNG |
| Video | Looping WebM clips of the timeline (VP9/VP8 through WebCodecs, own WebM writer), with an eased back-and-forth mode that loops seamlessly |
| Projects | `.auralith.json`, undo/redo, autosave, user style library, snapshots with hold-to-compare |
| Interface | Six themes, command palette (Ctrl+K) over every action, style, material, palette and size |

## Layout of the source

```
src/glsl.js       shader library, first 16 generators, layer + material shader, post stack
src/glsl-gens2.js generators: dither, polygon, veins, carpet, transit, cans, windows, textile
src/glsl-gens3.js generators: wood, mesh, stitch, arcade, circuit, neural, bolt, elements
src/glsl-gens4.js generators: sport, gems, potions, keys, farm, sketch, concrete, molten
src/glsl-gens5.js generators: ink, relief, scales, crystal, rope, paint, label, puffy, cavern
src/glsl-gens6.js generators: disco, groovy, funk
src/glsl-gens7.js generator: blacklight (ten carpet layouts and a pile texture)
src/glsl-gens8.js generator: acid (ten modes)
src/glsl-gens9.js generators: chrome, mica
src/glsl-gens10.js generators: fasten, flooring, tabletop, wild, showtime
src/glsl-gens11.js generator: brutal (eight modes)
src/glsl-gens12.js generators: aero, metro
src/engine.js     WebGL2 compositor, bloom chain, tile renderer
src/schema.js     every parameter, material presets, resolutions, palettes
src/color.js      OKLab / OKLCH, palette sampling, harmonies
src/graph.js      node library, graph-to-GLSL compiler, templates
src/model.js      document model, style recipes, locks, mutate / breed
src/export.js     tiled export, PNG stream encoder, host integration
src/wallcmd.js    wallpaper + display commands (shared with the desktop shell)
src/ui-*.js       interface (core, panels, node editor, extras, main)
desktop/          Electron shell (main.js, preload.js)
build.js          bundles src/ into dist/index.html
test/             headless render, interaction and export checks
```

## How big exports work

The frame is rendered in tiles of at most 2048–4096 px. Each layer is a pure function of
position, so tiles need no blending. Effects that read neighbouring pixels (refraction,
chromatic aberration, sharpen) render with padding; blur-based effects (bloom, diffusion)
are computed once from a low-resolution pass of the whole frame and sampled by every tile.
Rows are streamed through the platform zlib into the PNG, so memory stays close to the size
of the finished file.

## Setting the wallpaper

* Windows: `SystemParametersInfo` through PowerShell, style Fill, or Span for multi-monitor.
* Linux: GNOME, Cinnamon, MATE, KDE Plasma, XFCE, LXQt, LXDE, Sway, Hyprland, Deepin, with
  `feh` / `swaybg` as fallbacks.

Wallpapers are written to `Pictures/Auralith`.

## License

[MIT](LICENSE) © 2026 d3isui
