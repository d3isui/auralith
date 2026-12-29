# Auralith

A procedural studio for abstract wallpapers. Press one button for a new piece, or open it up and
change everything. It runs in a browser, on Windows and on Linux.

![The Auralith studio: a gallery of styles on the left, a liquid chrome artwork on the canvas, and its controls on the right](docs/images/studio.jpg)

Every image is computed on your graphics card from layered generators, simulated materials and
lighting. Nothing is sampled from photographs, so any piece can be rendered at any size, from a
phone screen to 32,768 px per side.

## A few of the 228 styles

Each style is a recipe, not a picture: every press gives you a different piece in that manner.

| | | | |
| :---: | :---: | :---: | :---: |
| ![](docs/images/gallery/chromeFluid.jpg)<br>Chrome Fluid | ![](docs/images/gallery/crystalBurst.jpg)<br>Crystal Burst | ![](docs/images/gallery/fineChina.jpg)<br>Fine China | ![](docs/images/gallery/towerBlock.jpg)<br>Tower Block |
| ![](docs/images/gallery/aeroReef.jpg)<br>Aqua Reef | ![](docs/images/gallery/metroFlourish.jpg)<br>Metro Flourish | ![](docs/images/gallery/neonCoast.jpg)<br>Neon Coast | ![](docs/images/gallery/chromeTubes.jpg)<br>Chrome Tubes |
| ![](docs/images/gallery/liquidLight.jpg)<br>Liquid Light Show | ![](docs/images/gallery/redBarn.jpg)<br>Red Barn | ![](docs/images/gallery/circuitBoard.jpg)<br>Circuit Board | ![](docs/images/gallery/openWater.jpg)<br>Open Water |
| ![](docs/images/gallery/pixelHills.jpg)<br>Pixel Hills | ![](docs/images/gallery/discoBall.jpg)<br>Disco Ball | ![](docs/images/gallery/foilBalloons.jpg)<br>Foil Balloons | ![](docs/images/gallery/vinylGroove.jpg)<br>Vinyl Groove |

## Get it

**Recommended** - bro just download the HTML file and run it in your favorite browser. The Windows and Linux builds are just wrapped in Electron/Chromium slop.

| Platform | File |
| --- | --- |
| Any browser | [`dist/index.html`](https://github.com/d3isui/auralith/blob/main/dist/index.html): the whole studio in one file. Press **Download raw file** on that page, then open the file |
| Windows 10/11 (x64) | `Auralith-1.12.0-portable.exe` (no install) or `Auralith.Setup.1.12.0.exe`, from [Releases](https://github.com/d3isui/auralith/releases/latest) |
| Linux (x64) | `Auralith-1.12.0.AppImage`, or `auralith_1.12.0_amd64.deb` for Debian and Ubuntu, from [Releases](https://github.com/d3isui/auralith/releases/latest) |

The apps add three things the browser can't do: set your wallpaper directly, read your monitor
layout, and choose where each file is saved.

## What you can do with it

**Make it yours in one click.** Choose one to five colours and lock them in. Every new piece is then
built from them.

![The Colour panel with four colours locked in, and foil balloons drawn in those colours](docs/images/colours.jpg)

**Breed variations.** The evolution lab shows eight offspring of the current piece. Pick one to
continue from it, or two to cross them. Lock anything you want to keep.

![The evolution lab: a parent artwork surrounded by eight variations, two of them picked](docs/images/evolve.jpg)

**Wire your own generator.** The node editor turns noise, patterns, math and distortion into a new
pattern, with the same materials and lighting as the built-in ones.

![The node editor below a kaleidoscope artwork, showing six connected nodes](docs/images/nodes.jpg)

**Cover every monitor.** Span one artwork across your screens or compose each one separately, with
gaps for bezels.

![A sea at sunset spanning three monitors, with the layout editor on the right](docs/images/monitors.jpg)

There is more: 64 generators, 24 materials, 18 blend modes, full lighting and finishing effects,
looping video, and six themes.

## Learn how to use it

**[guide.md](guide.md)** covers everything: the five-minute start, every panel and control, setting
wallpapers, exporting, shortcuts, troubleshooting and building from source.

## License

[MIT](LICENSE) © 2026 d3isui
