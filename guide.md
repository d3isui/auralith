# Auralith guide

Everything Auralith does and how to use it. New here? Read [Five-minute start](#five-minute-start)
and come back for the rest when you need it.

**Contents**

1. [Install and open](#install-and-open)
2. [Five-minute start](#five-minute-start)
3. [The window](#the-window)
4. [Working with values](#working-with-values)
5. [Styles and Surprise me](#styles-and-surprise-me)
6. [Locks](#locks)
7. [Your colours](#your-colours)
8. [Evolution lab](#evolution-lab)
9. [Snapshots, undo and saving](#snapshots-undo-and-saving)
10. [Layers](#layers)
11. [The Layer tab](#the-layer-tab)
12. [Palettes](#palettes)
13. [Light](#light)
14. [Modulators](#modulators)
15. [Effects](#effects)
16. [Node editor](#node-editor)
17. [Canvas: size, framing and time](#canvas-size-framing-and-time)
18. [Several monitors](#several-monitors)
19. [Export](#export)
20. [Set as wallpaper](#set-as-wallpaper)
21. [Interface settings](#interface-settings)
22. [On a phone](#on-a-phone)
23. [Keyboard shortcuts](#keyboard-shortcuts)
24. [Troubleshooting](#troubleshooting)
25. [Reference: generators and styles](#reference-generators-and-styles)
26. [For developers](#for-developers)

## Install and open

### In a browser (recommended)

1. Open [`dist/index.html`](https://github.com/d3isui/auralith/blob/main/dist/index.html) on GitHub and
   press **Download raw file**.
2. Open the downloaded file in your browser.

That one file is the whole studio. It needs a current browser with WebGL 2 and graphics acceleration
turned on. It also works offline: the only thing it loads from the internet is its interface font,
and without that it uses one from your system.

A browser can't change your desktop wallpaper. Export the image, then set it the way you normally do.

### Windows 10 and 11

Download one of these from the [Releases page](https://github.com/d3isui/auralith/releases/latest):

- `Auralith-1.12.0-portable.exe` runs without installing.
- `Auralith.Setup.1.12.0.exe` installs it and lets you choose the folder.

The app is not code-signed, so Windows SmartScreen warns the first time. Choose **More info**, then
**Run anyway**. If your browser blocks the .exe, use the browser version instead.

### Linux (x64)

- **AppImage:** `chmod +x Auralith-1.12.0.AppImage`, then `./Auralith-1.12.0.AppImage`
- **Debian and Ubuntu:** `sudo apt install ./auralith_1.12.0_amd64.deb`

## Five-minute start

1. Press **Surprise me** (or <kbd>Space</kbd>) until you like something.
2. Want a particular look? Open **Styles** on the left and click one. Each click makes a new piece.
3. Want your own colours? Open **Colour** on the right, add one to five under **Your colours**, and
   press **Lock in for new pieces**. To change only the piece you have now, press **Recolour this piece**.
4. Close, but not quite? Press **Evolve** (<kbd>E</kbd>), click the variation you prefer, then
   **Use pick on canvas**.
5. Open **Canvas** and choose your screen size, or press **This screen**.
6. Press **Export** (<kbd>Ctrl</kbd> <kbd>E</kbd>) to save the image. In the desktop app you can press
   **Set as wallpaper** instead.

Nothing is lost while you explore: <kbd>Ctrl</kbd> <kbd>Z</kbd> steps back, and <kbd>S</kbd> keeps a
snapshot.

## The window

![The Auralith window with the Layers tab open on the left and the Layer tab on the right](docs/images/layers.jpg)

| Area | What is there |
| --- | --- |
| Top bar | **Surprise me**, the style list (the arrow beside it), undo and redo, **Evolve**, **Nodes**, the project name (click to rename), **Open**, **Save**, **Export**, and **···** for everything else |
| Left dock | **Layers**, **Styles**, **Snapshots** |
| Middle | Your artwork, with zoom and play buttons underneath |
| Right dock | **Layer**, **Colour**, **Light**, **Mods**, **Effects**, **Canvas** |
| Status bar | Size, megapixels, aspect ratio, number of layers, seed, and how long the last preview took |

Drag the inner edge of either dock to resize it. Click a section title to fold it away.

**Moving around the canvas**

- Scroll or pinch to zoom, and drag to pan.
- Double-click to switch between fitting the view and actual pixels.
- <kbd>F</kbd> fits the canvas. <kbd>1</kbd> shows actual pixels, one image pixel to one screen pixel.

**Command palette.** Press <kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>/</kbd> and type. It searches every
action, style, generator, material, blend mode, palette, size, monitor layout and theme.

![The command palette listing everything that matches the word chrome](docs/images/commands.jpg)

## Working with values

Almost everything is a value bar, and they all work the same way:

| To do this | Do this |
| --- | --- |
| Change it | Drag sideways |
| Change it finely | Hold <kbd>Shift</kbd> while dragging |
| Type a number | Click it, type, press <kbd>Enter</kbd> |
| Reset it | Right-click it, or press <kbd>Delete</kbd> while it has focus |
| Nudge it | Arrow keys while it has focus. Add <kbd>Shift</kbd> for bigger steps |

Small buttons you will see on rows and section titles:

- **Padlock:** keep this when something random happens. See [Locks](#locks).
- **Wave:** let a modulator drive this value. See [Modulators](#modulators).
- **Dice:** randomise the unlocked values in this section only.
- **Circular arrow:** reset the section.

## Styles and Surprise me

A style is a recipe that builds a whole piece: layers, palette, materials, light and effects. There
are 228, listed [at the end](#styles).

- **Surprise me** picks a style at random.
- The arrow beside it, or the **Styles** tab, makes a new piece in a style you choose. Click again
  for another version.
- Your canvas size and monitor layout stay as they are.

**Save your own.** In **Styles**, press **Save current as my style**. It appears under **My styles** at
the top, up to 24, on this device only. Clicking one brings that exact design back at your current
canvas size. To keep a design permanently or move it to another computer, [save a
project](#snapshots-undo-and-saving).

**Reseed everything** (in the **···** menu) keeps the design and rearranges it. To reseed only the
selected layer, press <kbd>R</kbd> or the dice beside **Seed**.

## Locks

A lock keeps something exactly as it is through **Surprise me**, every dice button and the evolution
lab. Locked things turn coral. You can still edit them by hand.

| Lock | Where | Keeps |
| --- | --- | --- |
| One value | Padlock left of the value | That value |
| A section | Padlock on the section title | Everything in the section |
| A layer | Padlock in the layer list, or <kbd>L</kbd> | The whole layer, even when the style changes |
| The layer stack | Padlock in the layer toolbar | The same layers in the same order. Only their unlocked values change |
| Palettes | Padlock on **Project palettes** | All palettes in the piece |
| Light | Padlock on **Key light** | All lighting, not only the key light |
| Modulators | Padlock on **M1** | All four modulators |
| Effects | Padlock beside **Finishing** | All effects |
| Framing | Padlock on **Canvas → Framing** | Zoom, pan and the rest of the framing |

Value and section locks inside a layer belong to that layer. If **Surprise me** replaces the layers,
those locks go with them. To keep the layers too, lock the layer or the layer stack.

**Example: same scene, new colours.** Lock the layer stack and every layer in it, then press
<kbd>Space</kbd>. The scene stays put while its colours, light and effects change.

## Your colours

![The Colour panel with four colours locked in](docs/images/colours.jpg)

Open **Colour → Your colours**.

1. Press **Add colour** and set it with the swatch or a hex code. You can have up to five. **From
   current palette** takes colours from the selected palette, and **Pick from screen** gives you an
   eyedropper in browsers that support it.
2. Choose how strict to be:
   - **Exactly these** uses only your colours and the blends between them.
   - **These plus their shades** also adds deeper and paler tones of them. No new hues.
   - With a single colour, its shades are always included.
3. Press **Lock in for new pieces**. From then on Surprise me, every style and the evolution lab use
   them, and your colours show in the top bar. Click them there to make changes.

**Recolour this piece** applies them to the artwork on the canvas. Press it again for a different
arrangement. It won't work while the piece's palettes are locked.

Shine, shadow and glow can still lighten or darken your colours, because they come from the lighting.

## Evolution lab

![The evolution lab with two offspring picked and ready to cross](docs/images/evolve.jpg)

Press **Evolve** or <kbd>E</kbd>. The current piece is the parent in the middle. Around it are eight
offspring, from gentle changes at top left to bold ones at bottom right.

- **Pick none** and press **Mutate again** for eight new ones.
- **Pick one** and press **Evolve from this pick** (or double-click it) to make it the next parent.
- **Pick two** and press **Cross the two picks** to breed them.
- **Use pick on canvas** takes your choice back to the studio. <kbd>Ctrl</kbd> <kbd>Z</kbd> undoes it.
- **Back one generation** returns to the previous parent.

**Mutation strength** sets how far values move. **Mutation rate** sets how many of them move. Under
**What may change**, switch parts on or off: shape, colour mapping, palette, material, layout,
modulation, light and effects. To explore only colour, leave just **Palette** and **Colour mapping** on.

## Snapshots, undo and saving

- **Undo and redo** go back up to 80 steps, until you close Auralith.
- **Autosave** brings back your last piece the next time you open Auralith on the same device.
- **Snapshots** (<kbd>S</kbd>, or the **Snapshots** tab) keep up to 16 versions on this device. Click
  one to restore it. Hold its eye button to compare it with what's on the canvas now.
- **Save** (<kbd>Ctrl</kbd> <kbd>S</kbd>) writes a `.auralith.json` project file. That is the one to
  keep, back up or share.
- **Open** (<kbd>Ctrl</kbd> <kbd>O</kbd>) reads a project file, or a PNG you exported with the project
  embedded. You can also drop either file on the canvas.

In a browser, autosave, snapshots, your colours and My styles live in the browser's site storage.
Clearing site data deletes them, so save a project for anything you care about.

## Layers

The list shows the top layer first. Click a layer to select it, and double-click its name to rename it.

- **Add layer** inserts a generator above the selected layer.
- Drag the dotted handle, or use the arrow buttons, to reorder.
- **Duplicate** is <kbd>Ctrl</kbd> <kbd>D</kbd>. **Delete** is <kbd>Del</kbd>.
- **Solo** (the circle) shows only the soloed layers. **Eye** hides a layer. **Padlock** locks it.

## The Layer tab

Everything about the selected layer.

**Top rows**

- **Generator** is what the layer draws. Changing it keeps the layer's colour, material and layout,
  and gives it the new generator's own controls.
- **Blend** is how the layer mixes with what's below: Normal, Multiply, Screen, Overlay, Soft Light,
  Hard Light, Color Dodge, Color Burn, Add, Subtract, Difference, Exclusion, Lighten, Darken, Hue,
  Saturation, Color or Luminosity.
- **Opacity** fades the layer.
- **Seed** is the random arrangement. The same seed always gives the same result.

**Generator section.** It carries the generator's name and holds the controls only that generator has.
The first one is usually a list of variants, and it's the quickest way to a different look. All 64
are listed [at the end](#generators).

**Transform & warp**

| Control | What it does |
| --- | --- |
| Offset X, Offset Y | Moves the pattern |
| Scale | Size of the pattern. Higher is bigger |
| Rotation, Stretch | Turns it, or stretches it along one axis |
| Symmetry, Segments | Mirror X, Mirror Y, Quad, Kaleidoscope or Polar, and how many segments |
| Twist | Winds the pattern around its centre |
| Warp, Warp scale | Pushes it about like liquid, in large or small swirls |
| Evolve | Slides to related versions of the same pattern |
| Drift speed | How fast Evolve moves when the timeline plays |

**Colour mapping**

| Control | What it does |
| --- | --- |
| Source | Colour from a palette, or one solid colour |
| Palette offset, Palette repeat | Slides the palette along the pattern, or repeats it |
| Edge mode | What happens past the ends of the palette: Clamp, Repeat, Mirror or Mirror reversed |
| Bias, Contrast | Which end of the palette dominates, and how sharply it changes |
| Invert | Runs the pattern backwards through the palette |
| Hue shift, Saturation, Brightness | Adjusts this layer's colour only |

**Material.** Choose a **Preset** first, then adjust. Changing any value turns the preset into
**Custom**. The 24 presets are Flat colour, Matte paper, Satin, Glossy plastic, Ceramic glaze, Brushed metal, Polished chrome, Hammered foil, Clear glass, Frosted glass, Pearl, Holographic foil, Velvet, Wax / jade, Neon tube, Oil on canvas, Liquid, Clay, Anodized aluminium, Pearlescent paint, Soap film, Rubber, Polished stone and Glow glass.

| Control | What it does |
| --- | --- |
| Lighting | 0 is flat graphic colour, 1 is a fully lit surface. Most controls below need it above 0 |
| Relief | How deep the bumps look |
| Roughness | Mirror-smooth to matte |
| Metalness, Specular, Clearcoat | Metal, highlight strength, and a glossy coat on top |
| Iridescence, Film thickness | Rainbow sheen, and which colours it favours |
| Rim light | A glow along the edges |
| Emission | Makes the layer give off light. Pair it with Bloom for neon |
| Subsurface | Light soaking through, as in wax or jade |
| Sheen | The soft edge glow of velvet |
| Reflection | How much of the reflection map you see |
| Transmission, Refraction, Frost | See-through glass, how much it bends what's behind, and how blurry it is |
| Surface texture, Texture depth, Texture scale | Fine grain, canvas weave, paper fibre, brushed, hammered, speckle or leather |
| Cavity shading | Darkens creases and brightens ridges |

**Cut-out & mask**

| Control | What it does |
| --- | --- |
| Threshold cut, Cut level, Cut softness, Invert cut | Turns the pattern into a hard-edged shape, so lower layers show through the rest |
| Edge lift, Edge width | Raises the edge of the cut so light catches it |
| Shape mask | Limits the layer to an area: Radial, Linear, Band, Box or Noise |
| Mask size, feather, X, Y, angle, invert | Shapes and places that area |

**Drop shadow** has strength, distance, blur and angle. It shows wherever a layer has transparent
areas, such as cut-outs and separate shapes.

## Palettes

A piece can hold up to eight palettes, and each layer uses one. Open the **Colour** tab.

- **Project palettes:** click one to edit it. Use **New**, **Duplicate** and **Delete**, or
  **From image…** to take a palette from a photo. The photo is read on your device and isn't uploaded.
- **Gradient editor:** click the bar to add a colour stop (up to 12), drag a stop to move it, and set
  its colour by hex or by lightness, chroma and hue. **Reverse**, **Distribute** and **Sort by
  lightness** tidy the stops. The buttons at the bottom shift the whole palette.
- **Blend in** sets how colours mix between stops. OKLab is the smoothest for most palettes. OKLCH
  keeps mixes colourful by travelling around the hue wheel.
- **Easing:** Linear, Smooth, or Stepped for hard bands.
- **Colour harmony:** drag the wheel to build a palette from a rule. The rules are Monochrome, Analogous, Complementary, Split complement, Triadic, Tetradic, Square and Accented analogous.
- **Library:** 48 ready-made palettes. One click replaces the selected palette.
- **Canvas background:** the colour behind all layers.

## Light

![The Light tab, with the direction pad above the key, fill and environment controls](docs/images/light.jpg)

Light affects layers whose material has **Lighting** above 0.

- **Direction pad:** drag the large dot to aim the key light and the small dot to aim the fill. The
  centre shines straight on. The rim is a low, grazing light that brings out relief.
- **Key light** is the main light: direction, height, intensity and colour.
- **Fill light** softens the shadows from the other side.
- **Environment** sets the ambient light and what shiny surfaces reflect: Studio, Sunset, Daylight,
  Neon, Spectrum or From palette. **Map rotation** moves the reflections. It makes a big difference
  on chrome and glass.

## Modulators

![Dots that grow toward the centre and change colour from top to bottom, driven by two modulators](docs/images/modulators.jpg)

A modulator is a greyscale field laid over the image. Point one at a value, and that value changes
from place to place. In the picture above, a **Radial** field drives the dots' size and a **Linear
ramp** drives their colour.

1. In the **Layer** tab, press the wave button beside a value.
2. Drag **M1**, **M2**, **M3** or **M4** to the right to add where the field is bright, or to the left
   to subtract. You can mix all four.
3. Open the **Mods** tab to shape the field: its type (Noise, Ridged, Linear ramp, Radial, Angular,
   Sine bands, Cells or Rings), scale, angle, position, contrast and phase.

Each modulator lists what it's driving. Click an entry to remove it. A layer can have up to eight
driven values. **Timeline speed** makes a field move when the timeline plays.

## Effects

![The Effects tab beside a blacklight carpet pattern with bloom and grain](docs/images/effects.jpg)

Effects finish the whole image, after all layers.

| Section | Controls |
| --- | --- |
| Tone | Exposure, tone mapping (ACES, Filmic, Reinhard), contrast and its pivot, saturation, vibrance, temperature, tint, hue, gamma, and fade for lifted blacks |
| Split tone | Tints shadows and highlights with different colours |
| Gradient map | Recolours the whole image from one palette |
| Bloom | Glow around bright areas, with threshold, radius and tint. **Diffusion** adds a soft-focus haze over everything |
| Lens | Colour fringing (radial or lateral) and sharpening |
| Vignette | Darkens the edges, or lightens them with a negative value |
| Grain | Film grain: amount, size, colour, and how much it favours midtones |
| Stylize | Halftone dots or lines, posterize, scanlines and a matte border |
| Output | **Debanding dither** hides banding in smooth gradients. Leave it on |

The buttons at the top reset, randomise or lock all effects at once.

## Node editor

![The node editor with Voronoi and Noise feeding Math, Twirl, Kaleidoscope and Output](docs/images/nodes.jpg)

Here you wire your own generator. It works on **Node Graph** layers: press **Nodes** or <kbd>N</kbd>,
then **Add a Node Graph layer**, or pick **Node Graph** as any layer's generator. The result takes
palettes, materials, light and export like any other layer.

**Your first graph**

1. Press **Templates** and choose one, or **Blank** to start clean.
2. Press **Add node**, or double-click empty space.
3. Drag from an output socket (right side) to an input socket (left side).
4. Finish at the **Output** node.

**The Output node**

| Input | Sets |
| --- | --- |
| Value | Which palette colour to use |
| Height | The bumps that light falls on |
| Alpha | Where the layer is visible |
| Shade | Darkening |

**Nodes**

| Kind | Nodes |
| --- | --- |
| Sources | Coordinates, Noise, Voronoi, Gradient, Wave, Shape, Pattern, Constant, Modulator (reads M1 to M4) |
| Math | Math (11 operations), Mix, Levels, Shaper (9 curves) |
| Domain | Transform, Warp, Polar, Kaleidoscope, Tile, Twirl, Pixelate, Emboss |

Domain nodes bend the space their input is drawn in. Put them after the thing you want to distort:
Noise → Twirl → Output twirls the noise.

**Handling the graph**

- To disconnect a wire, drag it off its input.
- Inputs with nothing connected show a value you can set.
- The eye on a node previews only that node on the canvas. Press it again, or close the editor, to go
  back to the full graph.
- <kbd>Ctrl</kbd> <kbd>D</kbd> duplicates and <kbd>Del</kbd> deletes the selected node. The tidy button
  lays everything out. <kbd>F</kbd> fits the graph while the graph area has focus.
- Connections that would make a loop are refused.
- Drag the top edge of the editor to resize it.

**Templates:** Marble veins, Agate rings, Halftone drift, Woven moiré, Cell emboss, Kaleido crystal, Topo ridges, Tiled petals and Blank.

## Canvas: size, framing and time

**Resolution.** Type a width and height from 16 to 32,768 px, press **This screen**, or choose one of
129 presets. The filter box takes words like `4k`, `ultrawide` or `phone`. **Swap** turns landscape
into portrait, and **½×** and **2×** rescale. The artwork re-frames itself for each shape rather than
stretching.

**Framing** acts on the finished composition: zoom, pan, rotate, lens distortion, swirl, mirror or
kaleidoscope, and mosaic, which turns it into pixel blocks.

**Timeline.** Press <kbd>P</kbd> to play. Layers with a **Drift speed** and modulators with a
**Timeline speed** will move. Stop on a frame you like and export it, or export the movement as a
[looping video](#looping-video).

## Several monitors

![A sea at sunset spanning a wide monitor with a portrait monitor on each side](docs/images/monitors.jpg)

1. Open **Canvas → Multi-monitor** and turn on **Compose for several monitors**.
2. Set the layout. Press **Detect displays** in the desktop app, choose a **Layout template**, or add
   monitors and type their sizes.
3. Drag the monitors to match your desk. Edges snap together. Leave a gap the width of your bezels
   and the picture will line up across it.
4. Choose how to compose:
   - **One artwork spanning all monitors**
   - **Each monitor is its own full composition**, with an option to give each its own variation

**Outlines** shows or hides the monitor frames over the preview. They never appear in exports.

Detected sizes can be off when your monitors use different scaling settings. If so, type the real sizes.

## Export

<img src="docs/images/export.jpg" width="520" alt="The Export window with current canvas, a set of sizes and looping video">

Press **Export** or <kbd>Ctrl</kbd> <kbd>E</kbd> and choose what to save:

| Choice | You get |
| --- | --- |
| Current canvas | One image at the canvas size |
| One spanned image | One wide image across all monitors (multi-monitor only) |
| One file per monitor | A separate, correctly sized file for each (multi-monitor only) |
| A set of sizes | The same artwork re-framed for every size you tick |
| Looping video | A WebM clip of the timeline |

- **Format:** PNG is lossless. JPEG and WebP are smaller, with a quality setting.
- **Anti-aliasing:** High (2×) suits nearly everything. Ultra (3×) is for very fine lines and takes longer.
- **Embed the project in the PNG:** on by default, so you can reopen the image later and keep editing.
  Turn it off if you don't want to share the design. Sites that recompress images usually remove it.

Browsers save to your downloads folder. The desktop app asks where, starting in `Pictures/Auralith`.

### Looping video

Choose the height (720p to 4K), 24, 30 or 60 fps, 2 to 30 seconds, and the motion speed. **Seamless
loop** eases forward and then back, so there is no jump. If nothing in the piece is set to move, every
layer drifts gently. Use the clip in a wallpaper app that plays video.

The option appears only where the browser can encode video. If you don't see it, use a current version
of Chrome or Edge, or the desktop app.

### Very large images

Exports are rendered in tiles, so sizes far beyond your screen work. Above about 150 megapixels
Auralith warns you: expect it to need several gigabytes of free memory and some minutes.

## Set as wallpaper

Desktop app only: **Export → Set as wallpaper**, or <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>W</kbd>. It
renders a PNG at the canvas size with at least 2× anti-aliasing, saves it in `Pictures/Auralith`, and
applies it.

Set the canvas to your real screen size first. If the sizes differ, your system rescales the picture
and edges can look rough.

| System | How it is applied |
| --- | --- |
| Windows | Fill for one screen, Span for a multi-monitor layout |
| GNOME, Cinnamon, MATE, and desktops built on GNOME settings | Zoom for one screen, spanned for a multi-monitor layout |
| KDE Plasma, XFCE, LXQt, LXDE, Sway, Hyprland, Deepin | The image is set, but not spanned. For several monitors, export **One file per monitor** and assign them in your system settings |
| Anything else on Linux | `feh`, then `swaybg`, if installed |

Hyprland needs `hyprpaper` running.

## Interface settings

![The Porcelain theme with a fine china pattern](docs/images/theme.jpg)

Open **··· → Interface…**

- **Theme:** Graphite, Obsidian, Midnight, Dusk, Paper or Porcelain.
- **Accent:** six colours.
- **Smooth edges in the preview:** Off, 2× or 3×. The preview sharpens a moment after you stop moving.
- **Preview while dragging** and **Preview pixel density cap:** lower these if the preview feels slow.

None of these change your exports.

## On a phone

<img src="docs/images/phone.jpg" width="300" alt="Auralith on a phone, with the artwork above and the tabs below">

The artwork stays on top and all the tabs move below it. Swipe the tab row for more. Drag a value
sideways to change it and tap it to type. Pinch the canvas to zoom. To choose a style, use the
**Styles** tab.

## Keyboard shortcuts

| Key | Does |
| --- | --- |
| <kbd>Space</kbd> | Surprise me |
| <kbd>E</kbd> | Evolution lab |
| <kbd>N</kbd> | Node editor |
| <kbd>S</kbd> | Take a snapshot |
| <kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>/</kbd> | Command palette |
| <kbd>R</kbd> | New seed for the selected layer |
| <kbd>L</kbd> | Lock or unlock the selected layer |
| <kbd>P</kbd> | Play or pause |
| <kbd>F</kbd> | Fit to view |
| <kbd>1</kbd> | Actual pixels |
| <kbd>Ctrl</kbd> <kbd>Z</kbd> | Undo |
| <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>Z</kbd> or <kbd>Ctrl</kbd> <kbd>Y</kbd> | Redo |
| <kbd>Ctrl</kbd> <kbd>S</kbd>, <kbd>Ctrl</kbd> <kbd>O</kbd> | Save, open |
| <kbd>Ctrl</kbd> <kbd>E</kbd> | Export |
| <kbd>Ctrl</kbd> <kbd>D</kbd> | Duplicate the layer or node |
| <kbd>Del</kbd> | Delete the layer or node |
| <kbd>?</kbd> | Show the shortcuts |
| <kbd>Ctrl</kbd> <kbd>N</kbd> | Surprise me (desktop app) |
| <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>W</kbd> | Set as wallpaper (desktop app) |

## Troubleshooting

**Edges look jagged.** Press <kbd>1</kbd> to look at actual pixels, and check that **Smooth edges in the
preview** is on. If only the wallpaper looks rough, match the canvas to your real screen size and
export with High or Ultra anti-aliasing.

**"Auralith needs WebGL 2."** Update your browser and turn on graphics acceleration in its settings.

**The preview is slow.** Lower the two preview settings under **Interface…** and hide layers you aren't
working on. If smoothing the preview takes too long, Auralith turns it off by itself. Exports keep it.

**"Compiling shaders…" appears.** Normal the first time a generator is used after opening the app.

**An export fails or runs out of memory.** Use a smaller size, 1× or 2× anti-aliasing, or close other
programs.

**Surprise me changes too much.** [Lock](#locks) what you want to keep, or use the
[evolution lab](#evolution-lab) at a low strength.

**Surprise me always uses the same colours.** [Your colours](#your-colours) are locked in. Click them in
the top bar and turn the lock off.

**The wallpaper doesn't change on Linux.** Your desktop may not be supported. The image is still saved in
`Pictures/Auralith`, so you can set it yourself.

**My snapshots or styles are gone.** They live on one device, in one browser. Clearing site data removes
them. Project files are safe.

Found a bug? [Open an issue](https://github.com/d3isui/auralith/issues) and attach the project file.

## Reference: generators and styles

### Generators

| Generator | Draws |
| --- | --- |
| Gradient | Linear, radial, conic and mesh gradients |
| Fractal Noise | Clouds, marble, smoke and fluid swirls |
| Flow Field | Streaks combed along a curl field, like hair or brushed paint |
| Voronoi Cells | Stained glass, crystals, cracks and bubbles |
| Wave Interference | Ripples and moiré from overlapping wave sources |
| Ribbons & Dunes | Stacked wave silhouettes, twisting ribbons, folded silk |
| Low-Poly Mesh | Faceted triangle terrain |
| Geometric Tiles | Squares, hexagons, triangles, truchet and isometric cubes |
| Scatter Shapes | Bokeh discs, rings, confetti and floating geometry |
| Fractal | Julia, Mandelbrot and Burning Ship sets |
| Topographic | Contour lines and terraced paper-cut elevation |
| Rays & Sunburst | Radial wedges, soft god-rays and spirals |
| Metaballs | Merging liquid drops and lava-lamp forms |
| Particles & Stars | Sparkles, dust, starfields and lens flares |
| Lines & Grids | Stripes, grids, dots, checker, rings and zigzag |
| Line Waves | Stacked waveform lines and ridge plots |
| Dither | Pixel-art shading: a smooth field broken into ordered dots |
| Polygon | Nested, twisting and overlapping polygons |
| Veins | Leaf venation, marble veining and capillary networks |
| Carpet | Knotted rugs, kilims and shag pile |
| Transit Map | Subway lines with stations and interchanges |
| Cans | Drink-can lids, stacked cans and crumpled metal |
| Windows | Lit façades, night skylines and light falling through panes |
| Woven Textile | Houndstooth, gingham, tartan, herringbone, argyle and basket weave |
| Wood | Wood grain, planks, chevron parquet and tree rings |
| Mesh & Fence | Woven wire, perforated and expanded metal, chain-link, chainmail and pickets |
| Stitch | Cross-stitch, fair-isle knit, sashiko embroidery and quilting |
| Arcade | Pixel sprites, mazes, stacked blocks and pixel landscapes |
| Circuit | Board traces, solder pads and chips |
| Neural Network | Linked nodes with signals passing between them |
| Electricity | Lightning, plasma arcs and heartbeat traces |
| Elements | Fire, wind, water and earth |
| Sports Balls | Laces, seams, felt and dimples, close up |
| Gemstones | Faceted stones: scattered, pavé-set or one large cut |
| Potions | Shelves of bubbling bottles |
| Keys | Piano keys and computer keycaps |
| Farm | A barn and silo, barn doors, and standing wheat |
| Sketch | Crosshatching, charcoal and stippling on paper |
| Concrete | Cast, board-formed and weathered concrete |
| Molten | Lava, glowing coals, patterned steel and sparks |
| Cartoon Ink | Wobbly hand-inked outlines, stripes, noir shadows and marker doodles |
| Carved Relief | Chiselled scrolls, invented glyph walls and beaded collars |
| Scales | Overlapping fish, dragon and serpent scales |
| Crystals | Bursting shards, crystal growths and floating splinters |
| Rope | Nets, ship rigging and coiled rope |
| Paint | Drips, splatter, dry-brush strokes and painted palms |
| Tech Labels | Warning tape, barcodes and packaging graphics with invented lettering |
| Puffy Stars | Inflated stars, sparkles and hearts, scattered or streaking by |
| Cavern | Layered cave mouths with spikes, vines and light beyond |
| Disco | Mirror ball, mirror-tile walls and the light spots they throw |
| Groovy | Supergraphic stripes, retro flowers, melting checks and leopard print |
| Funky Things | Googly eyes, trippy mushrooms, vinyl, roller-rink squiggles and cassettes |
| Blacklight Carpet | Arcade, bowling-alley and cinema carpet in glow-in-the-dark colours |
| Acid | Chrome thorns, slime, corrosion, light-show oils and other warped trips |
| Chrome | Mercury beads, woven tubes, foil balloons, ripples and hot-rod trim |
| Mica Powder | Shimmering pigment in resin, thrown in the air, pressed in pans and layered in soap |
| Fasteners | Zippers, buttons, snaps, screws, nails and riveted metal |
| Flooring | Patterned tile, linoleum, yoga mats, nap mats and nested squares |
| Tabletop | Cookies, blue-and-white china, disks and game pads |
| Sand, Hair and Horn | Raked sand, whiskers on fur, flowing hair, horns and tusks |
| Showtime | Marquee bulbs, avant-garde geometry, a neon beach strip, hazard armour and energy blades |
| Brutalism | Raw concrete towers, coffers, stairs and drums, plus loud neo-brutalist graphics and type |
| Frutiger Aero | Meadows, glossy bubbles, sunlit water, reef fish, ribbons of light and dew |
| Frutiger Metro | Flat, bright vector art: flourishes, rings, arrows, skylines and speakers |
| Node Graph | Your own generator, wired from source, math and domain nodes |

### Styles

<details>
<summary>All 228 styles</summary>

Acid Bassline, Acid Burn, Acid Rain, Acid Tunnel, Aero Meadow, Agate Slice, Aqua Reef, Arcade Maze, Atomic Lanes, Aurora, Avant-Garde, Baby Blocks, Barcodes, Barn Door, Baseball Seams, Basketball, Beaded Collar, Block Stack, Blotter Art, Blueprint, Bokeh Night, Brilliant Cut, Brutal Type, Bubble Wrap, Button Box, Can Lids, Candy Hearts, Carbon Weave, Cargo Net, Cartoon Stripes, Carved Stone, Caustics, Cell Relief, Chain-Link Sunset, Charcoal Sketch, Chevron Parquet, Chrome Fluid, Chrome Ripple, Chrome Thorns, Chrome Tubes, Cinema Lobby, Circuit Board, City Windows, Comet Trails, Concrete, Concrete Stairs, Confetti, Cookies, Cosmic Bowl, Cross-Stitch, Crosshatch, Crushed Can, Crystal Burst, Crystal Cave, Crystal Mandala, Crystal Shards, Deep Cavern, Deep Field, Dewy Leaf, Disco Ball, Disks, Dither Planet, Dithered Horizon, Dragon Scales, Dry Brush, Earth Strata, Energy Blades, Fair Isle Knit, Fine China, Fire, Firework Floor, Fish Scales, Flannel, Flow Field, Flower Power, Flowing Hair, Foil Balloons, Football Laces, Forge Coals, Forge Sparks, Forged Steel, Fractal Bloom, Frosted Panels, Galaxy Swirl, Game Pads, Gemstones, Geo Clash, Geometric Tiles, Glass Drops, Glossy Orbs, Glowing Runes, Glyph Wall, Golf Dimples, Googly Eyes, Halftone Drift, Hazard Armour, Heart Echo, Heartbeat, Holo Foil, Horns, Hot Rod, Houndstooth, Ink in Water, Isometric Blocks, Kaleidoscope, Keyboard, Kilim, Kintsugi, Laser Tag, Lava Flow, Lava Lamp, Leaf Veins, Light Ribbons, Lightning, Linoleum, Liquid Light Show, Liquid Marble, Low-Poly Crystal, Marble Veins, Marker Doodles, Marquee, Medallion Rug, Melting Checks, Mercury Beads, Mesh Gradient, Metal Mesh, Metro Arrows, Metro Flourish, Metro Rings, Metro Skyline, Metro Sound, Mica Soap, Mica Swirl, Mixtape, Molten, Monolith, Nails, Nap Mats, Nebula, Neo-Brutalist, Neon Coast, Neon Grid, Neon Leopard, Neon Waveform, Nested Squares, Neural Net, Noir Ink, Nursery Mobile, Oil Slick, Op-Art Lines, Open Water, Paint Drips, Paint Splatter, Painted Palms, Paper Cut, Party Streamers, Patterned Tile, Paw Prints, Petri Blooms, Piano Keys, Picket Fence, Pigment Pans, Pixel Hills, Pixel Mosaic, Pixel Sprites, Plasma Globe, Polygon Tunnel, Polygon Whirl, Pop Cans, Pop Panels, Potion Shelf, Powder Burst, Puffy Stars, Rainy Window, Raked Sand, Red Barn, Retro Sunburst, Ribbed Drums, Ridge Lines, Ripple Pool, Riso Bands, Riveted Hull, Roller Rink, Rope Coil, Sashiko & Quilt, Screws, Serpent Skin, Shag Pile, Ship's Rigging, Silk Dunes, Silk Folds, Smoke, Snaps, Soccer Panels, Stacked Dwellings, Stained Glass, Strike Night, Subway Map, Subway Tile, Supergraphic, Tech Labels, Tennis Felt, Terrazzo, Token Alley, Topographic, Tower Block, Toxic Slime, Tracers, Tree Rings, Trippy Mushrooms, Tusks, Twisting Ribbons, Velvet Waves, Vinyl Groove, Volleyball Swirl, Waffle Ceiling, Warning Tape, Warp Grid, Wheat Field, Whiskers, Wind, Window Light, Wobbly Ink, Wood Grain, Woven Cloth, Woven Moiré, Yoga Mats, Zippers.

</details>

## For developers

### Build from source

You need Node.js 22 or later.

```
git clone https://github.com/d3isui/auralith.git
cd auralith
node build.js        # bundles src/ into dist/index.html

cd desktop
npm install
npm start            # run the desktop app
npm run dist:linux   # AppImage and .deb
npm run dist:win     # installer and portable .exe (on Windows, or on Linux with Wine)
```

`npm start` and the `dist` commands use the copies in `desktop/app` and `desktop/wallcmd.js`. After
changing `src/`, run `node build.js`, then copy `dist/index.html` to `desktop/app/index.html` and
`src/wallcmd.js` to `desktop/wallcmd.js`.

Pushing a tag that starts with `v` makes GitHub build the apps and attach them to a release.

### Source layout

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

### How big exports work

The frame is rendered in tiles of at most 2048–4096 px. Each layer is a pure function of position, so
tiles need no blending. Effects that read neighbouring pixels (refraction, chromatic aberration,
sharpen) render with padding. Blur-based effects (bloom, diffusion) are computed once from a
low-resolution pass of the whole frame and sampled by every tile. Rows are streamed through the
platform's zlib into the PNG, so memory stays close to the size of the finished file.

## License

[MIT](LICENSE) © 2026 d3isui
