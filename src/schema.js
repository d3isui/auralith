/* Auralith — parameter schemas, presets and static data. */
const pf = (id, label, min, max, def, o = {}) => ({ id, label, min, max, def, k: 'f', mod: true, ...o });
const pi = (id, label, min, max, def, o = {}) => ({ id, label, min, max, def, k: 'i', step: 1, mod: false, ...o });
const ps = (id, label, opts, def = 0, o = {}) => ({ id, label, k: 's', opts, def, min: 0, max: opts.length - 1, mod: false, ...o });
const pb = (id, label, def = 0, o = {}) => ({ id, label, k: 'b', def, min: 0, max: 1, mod: false, ...o });
const pc = (id, label, def, o = {}) => ({ id, label, k: 'c', def, mod: false, ...o });

const BLEND_MODES = ['Normal', 'Multiply', 'Screen', 'Overlay', 'Soft Light', 'Hard Light', 'Color Dodge', 'Color Burn', 'Add', 'Subtract', 'Difference', 'Exclusion', 'Lighten', 'Darken', 'Hue', 'Saturation', 'Color', 'Luminosity'];
const MICRO = ['None', 'Fine grain', 'Canvas weave', 'Paper fibre', 'Brushed', 'Hammered', 'Speckle', 'Leather'];

const COMMON = [
  // transform
  pf('ox', 'Offset X', -1.5, 1.5, 0, { g: 'xf', r: [-.3, .3] }),
  pf('oy', 'Offset Y', -1.5, 1.5, 0, { g: 'xf', r: [-.2, .2] }),
  pf('scale', 'Scale', .05, 20, 1, { g: 'xf', log: true, r: [.5, 2.2] }),
  pf('rot', 'Rotation', -180, 180, 0, { g: 'xf', deg: true, unit: '°' }),
  pf('stretch', 'Stretch', -3, 3, 0, { g: 'xf', r: [-.6, .6], tip: 'Anamorphic stretch along the layer X axis (stops)' }),
  ps('sym', 'Symmetry', ['None', 'Mirror X', 'Mirror Y', 'Quad', 'Kaleidoscope', 'Polar'], 0, { g: 'xf' }),
  pi('symN', 'Segments', 2, 24, 6, { g: 'xf', show: p => p.sym >= 4 }),
  pf('twist', 'Twist', -6, 6, 0, { g: 'xf', r: [-1, 1] }),
  pf('warp', 'Warp', 0, 1, 0, { g: 'xf', r: [0, .5] }),
  pf('warpScale', 'Warp scale', .2, 12, 2, { g: 'xf', log: true, r: [.6, 5] }),
  pf('evolve', 'Evolve', 0, 20, 0, { g: 'xf', tip: 'Moves the pattern through its third dimension' }),
  pf('drift', 'Drift speed', -2, 2, 0, { g: 'xf', mod: false, norand: true, tip: 'How fast Evolve moves when the timeline plays' }),
  // color
  pf('palOff', 'Palette offset', -1, 1, 0, { g: 'color', r: [-.15, .15] }),
  pf('palScale', 'Palette repeat', .1, 8, 1, { g: 'color', log: true, r: [.7, 1.6] }),
  ps('palMode', 'Edge mode', ['Clamp', 'Repeat', 'Mirror', 'Mirror reversed'], 2, { g: 'color' }),
  pf('vBias', 'Bias', -3, 3, 0, { g: 'color', r: [-.6, .6] }),
  pf('vContrast', 'Contrast', .2, 4, 1, { g: 'color', log: true, r: [.8, 1.6] }),
  pb('invert', 'Invert', 0, { g: 'color' }),
  pf('hue', 'Hue shift', -180, 180, 0, { g: 'color', deg: true, unit: '°', r: [-25, 25] }),
  pf('sat', 'Saturation', 0, 2, 1, { g: 'color', r: [.8, 1.25] }),
  pf('bri', 'Brightness', 0, 3, 1, { g: 'color', r: [.85, 1.2] }),
  // coverage / mask
  pf('opacity', 'Opacity', 0, 1, 1, { g: 'mask', norand: true }),
  pb('cut', 'Threshold cut', 0, { g: 'mask', tip: 'Turn the pattern into a hard-edged shape by cutting at a level' }),
  pf('cutLevel', 'Cut level', 0, 1, .5, { g: 'mask', show: p => p.cut, r: [.3, .7] }),
  pf('cutSoft', 'Cut softness', 0, .5, .004, { g: 'mask', show: p => p.cut, r: [0, .05] }),
  pb('cutInv', 'Invert cut', 0, { g: 'mask', show: p => p.cut }),
  pf('bevel', 'Edge lift', 0, 1, 0, { g: 'mask', show: p => p.cut, tip: 'Raises the cut shape so lighting bevels its edge' }),
  pf('bevelW', 'Edge width', .001, .4, .04, { g: 'mask', show: p => p.cut && p.bevel > 0, log: true }),
  ps('mask', 'Shape mask', ['None', 'Radial', 'Linear', 'Band', 'Box', 'Noise'], 0, { g: 'mask' }),
  pf('maskSize', 'Mask size', .02, 2, .5, { g: 'mask', show: p => p.mask > 0 }),
  pf('maskFeather', 'Mask feather', 0, 1, .3, { g: 'mask', show: p => p.mask > 0 }),
  pf('maskX', 'Mask X', -1.5, 1.5, 0, { g: 'mask', show: p => p.mask > 0 }),
  pf('maskY', 'Mask Y', -1, 1, 0, { g: 'mask', show: p => p.mask > 0 }),
  pf('maskRot', 'Mask angle', -180, 180, 0, { g: 'mask', deg: true, unit: '°', show: p => p.mask > 0 }),
  pb('maskInv', 'Invert mask', 0, { g: 'mask', show: p => p.mask > 0 }),
  // shadow
  pf('shOp', 'Shadow', 0, 1, 0, { g: 'shadow', norand: true }),
  pf('shDist', 'Distance', 0, .2, .02, { g: 'shadow', show: p => p.shOp > 0 }),
  pf('shBlur', 'Blur', 0, .2, .03, { g: 'shadow', show: p => p.shOp > 0 }),
  pf('shAng', 'Angle', -180, 180, -60, { g: 'shadow', deg: true, unit: '°', show: p => p.shOp > 0 }),
  // material
  pf('lit', 'Lighting', 0, 1, 0, { g: 'mat', norand: true, tip: '0 = flat graphic colour, 1 = fully lit material' }),
  pf('relief', 'Relief', 0, 1, .3, { g: 'mat', r: [.15, .8] }),
  pf('rough', 'Roughness', 0, 1, .5, { g: 'mat' }),
  pf('metal', 'Metalness', 0, 1, 0, { g: 'mat', norand: true }),
  pf('spec', 'Specular', 0, 1, .5, { g: 'mat' }),
  pf('coat', 'Clearcoat', 0, 1, 0, { g: 'mat', norand: true }),
  pf('irid', 'Iridescence', 0, 1, 0, { g: 'mat', norand: true }),
  pf('iridScale', 'Film thickness', 0, 4, 1, { g: 'mat', show: p => p.irid > 0 }),
  pf('rim', 'Rim light', 0, 1, 0, { g: 'mat', norand: true }),
  pf('emit', 'Emission', 0, 4, 0, { g: 'mat', norand: true }),
  pf('sss', 'Subsurface', 0, 1, 0, { g: 'mat', norand: true }),
  pf('sheen', 'Sheen', 0, 1, 0, { g: 'mat', norand: true }),
  pf('envRef', 'Reflection', 0, 1, .5, { g: 'mat' }),
  pf('trans', 'Transmission', 0, 1, 0, { g: 'mat', norand: true, tip: 'See-through glass: shows the layers beneath, refracted' }),
  pf('refract', 'Refraction', 0, .15, .03, { g: 'mat', show: p => p.trans > 0 }),
  pf('frost', 'Frost', 0, .03, 0, { g: 'mat', show: p => p.trans > 0 }),
  ps('micro', 'Surface texture', MICRO, 0, { g: 'mat' }),
  pf('microAmt', 'Texture depth', 0, 1, 0, { g: 'mat', show: p => p.micro > 0 }),
  pf('microScale', 'Texture scale', 10, 800, 200, { g: 'mat', log: true, show: p => p.micro > 0 }),
  pf('cavity', 'Cavity shading', 0, 1, 0, { g: 'mat', norand: true, tip: 'Darkens creases and brightens ridges' })
];

const MATERIALS = {
  'Flat colour': { lit: 0, emit: 0 },
  'Matte paper': { lit: 1, relief: .25, rough: .92, spec: .1, envRef: .05, micro: 3, microAmt: .3, microScale: 220 },
  'Satin': { lit: 1, relief: .32, rough: .5, spec: .45, envRef: .15 },
  'Glossy plastic': { lit: 1, relief: .38, rough: .2, spec: .7, coat: .45, envRef: .3 },
  'Ceramic glaze': { lit: 1, relief: .4, rough: .14, spec: .8, coat: .85, envRef: .35, cavity: .25 },
  'Brushed metal': { lit: 1, relief: .3, rough: .42, metal: 1, spec: .8, envRef: .85, micro: 4, microAmt: .55, microScale: 260 },
  'Polished chrome': { lit: 1, relief: .65, rough: .05, metal: 1, spec: 1, envRef: 1 },
  'Hammered foil': { lit: 1, relief: .35, rough: .24, metal: 1, spec: .9, envRef: .9, micro: 5, microAmt: .5, microScale: 90 },
  'Clear glass': { lit: 1, relief: .6, rough: .05, spec: 1, coat: 1, rim: .3, envRef: .5, trans: .92, refract: .05 },
  'Frosted glass': { lit: 1, relief: .45, rough: .45, spec: .6, coat: .3, rim: .2, envRef: .25, trans: .85, refract: .03, frost: .012 },
  'Pearl': { lit: 1, relief: .4, rough: .3, spec: .6, coat: .5, irid: .6, iridScale: 1.2, sheen: .3, envRef: .3 },
  'Holographic foil': { lit: 1, relief: .45, rough: .2, metal: .8, spec: 1, irid: 1, iridScale: 2.4, envRef: .85, micro: 1, microAmt: .2, microScale: 300 },
  'Velvet': { lit: 1, relief: .35, rough: 1, spec: 0, sheen: 1, rim: .2, envRef: 0, micro: 1, microAmt: .3, microScale: 400 },
  'Wax / jade': { lit: 1, relief: .45, rough: .4, spec: .45, coat: .2, sss: .9, envRef: .15 },
  'Neon tube': { lit: .3, relief: .3, rough: .3, spec: .5, emit: 1.8, envRef: .1 },
  'Oil on canvas': { lit: 1, relief: .75, rough: .6, spec: .35, envRef: .1, micro: 2, microAmt: .55, microScale: 180, cavity: .4 },
  'Liquid': { lit: 1, relief: .85, rough: .07, spec: 1, coat: 1, envRef: .65 },
  'Clay': { lit: 1, relief: .6, rough: .95, spec: .1, envRef: .02, micro: 1, microAmt: .2, microScale: 260, cavity: .6 },
  'Anodized aluminium': { lit: 1, relief: .3, rough: .32, metal: .9, spec: .7, envRef: .6, micro: 1, microAmt: .15, microScale: 500 },
  'Pearlescent paint': { lit: 1, relief: .4, rough: .22, metal: .35, spec: .8, coat: 1, irid: .3, iridScale: .6, envRef: .55, micro: 6, microAmt: .12, microScale: 600 },
  'Soap film': { lit: 1, relief: .5, rough: .06, spec: 1, coat: .6, irid: .9, iridScale: 1.8, rim: .4, envRef: .5, trans: .8, refract: .02 },
  'Rubber': { lit: 1, relief: .35, rough: .85, spec: .25, envRef: .03, sheen: .15 },
  'Polished stone': { lit: 1, relief: .15, rough: .12, spec: .7, coat: .6, envRef: .3, sss: .25 },
  'Glow glass': { lit: 1, relief: .5, rough: .25, spec: .7, coat: .5, envRef: .3, trans: .6, refract: .03, frost: .006, emit: .6, rim: .4 }
};
const MAT_KEYS = ['lit', 'relief', 'rough', 'metal', 'spec', 'coat', 'irid', 'iridScale', 'rim', 'emit', 'sss', 'sheen', 'envRef', 'trans', 'refract', 'frost', 'micro', 'microAmt', 'microScale', 'cavity'];

const TYPES = {
  gradient: { name: 'Gradient', desc: 'Linear, radial, conic and mesh gradients', params: [
    ps('gType', 'Type', ['Linear', 'Radial', 'Conic', 'Diamond', 'Reflected', 'Mesh', 'Heart'], 5),
    pi('gPoints', 'Mesh points', 2, 12, 6, { show: p => p.gType == 5 }),
    pf('gSharp', 'Mesh sharpness', 1, 6, 2.6, { show: p => p.gType == 5 }),
    pf('gNoise', 'Distortion', 0, 1, 0, { r: [0, .5] }), pf('gNoiseScale', 'Distortion scale', .2, 8, 1.5, { log: true }),
    pi('gSteps', 'Steps', 0, 24, 0, { norand: true, tip: '0 = smooth' })] },
  noise: { name: 'Fractal Noise', desc: 'Clouds, marble, smoke and fluid swirls', params: [
    ps('nBasis', 'Basis', ['Fractal', 'Ridged', 'Billow', 'Cellular'], 0),
    pf('nOct', 'Octaves', 1, 8, 5, { r: [2, 6] }), pf('nLac', 'Lacunarity', 1.5, 3.5, 2, { r: [1.8, 2.4] }), pf('nGain', 'Gain', .2, .8, .5, { r: [.4, .6] }),
    pf('nWarp', 'Domain warp', 0, 1, .35, { r: [0, .8] }), pi('nWarpIter', 'Warp passes', 1, 3, 2),
    pf('nContrast', 'Contrast', .5, 5, 1.8, { r: [1.3, 2.6] }),
    pi('nTerrace', 'Terraces', 0, 24, 0, { norand: true }), pf('nTerSoft', 'Terrace softness', 0, 1, .1, { show: p => p.nTerrace >= 2 })] },
  flow: { name: 'Flow Field', desc: 'Streaks combed along a curl field, like hair or brushed paint', params: [
    pf('fScale', 'Field scale', .3, 6, 1.4, { log: true, r: [.6, 3] }), pf('fLen', 'Stroke length', .05, 3, .9, { r: [.4, 1.8] }),
    pi('fSteps', 'Quality', 4, 40, 16, { norand: true }), pf('fStreak', 'Streak fineness', 2, 120, 30, { log: true, r: [10, 70] }),
    pf('fCurl', 'Divergence', 0, 1, 0, { r: [0, .3] }), pf('fContrast', 'Contrast', .3, 4, 1.4, { r: [1, 2.2] }), pf('fBlend', 'Colour drift', 0, 1, .35)] },
  cells: { name: 'Voronoi Cells', desc: 'Stained glass, crystals, cracks and bubbles', params: [
    ps('cMode', 'Mode', ['Flat cells', 'Distance', 'Cracks', 'Facets', 'Bubbles'], 0),
    pf('cJitter', 'Irregularity', 0, 1, 1, { r: [.6, 1] }), pf('cEdge', 'Seam width', 0, .3, .02, { r: [0, .06] }),
    pf('cBevel', 'Bevel', 0, .5, .08, { r: [.02, .2] }), pf('cVar', 'Variation', 0, 1.5, .5),
    pf('cCoh', 'Colour coherence', 0, 1, .6), pf('cCohScale', 'Coherence scale', .2, 10, 1.5, { log: true }),
    pf('cSeam', 'Seam darkness', 0, 1, .5), pb('cCut', 'Transparent seams', 0)] },
  waves: { name: 'Wave Interference', desc: 'Ripples and moiré from overlapping wave sources', params: [
    ps('wMode', 'Sources', ['Radial', 'Plane', 'Mixed'], 0), pi('wCount', 'Count', 1, 10, 3),
    pf('wFreq', 'Frequency', .5, 30, 6, { log: true, r: [2, 14] }), pf('wDetune', 'Detune', 0, 1, .2), pf('wDecay', 'Decay', 0, 4, .3, { r: [0, 1] }),
    pf('wSpread', 'Spread', 0, 1.5, 1), pf('wSharp', 'Sharpness', -2, 3, 0, { r: [-.5, 1.5] })] },
  ribbons: { name: 'Ribbons & Dunes', desc: 'Stacked wave silhouettes, twisting ribbons, folded silk', params: [
    ps('rMode', 'Mode', ['Dunes', 'Ribbons', 'Silk folds'], 0), pi('rCount', 'Count', 2, 32, 7),
    pf('rAmp', 'Amplitude', 0, 2, .8, { r: [.4, 1.4] }), pf('rFreq', 'Frequency', .1, 6, 1, { log: true, r: [.5, 2.2] }),
    pf('rSpread', 'Spread', 0, 2, 1, { r: [.7, 1.3] }), pf('rThick', 'Thickness', .02, 2, .6, { log: true }),
    pf('rTwist', 'Twist', 0, 4, 1), pf('rShade', 'Shading', 0, 1, .7), pf('rShadow', 'Contact shadow', 0, 1, .35), pf('rChaos', 'Detail', 0, 2, .5)] },
  lowpoly: { name: 'Low-Poly Mesh', desc: 'Faceted triangle terrain', params: [
    pf('lpJitter', 'Irregularity', 0, 1, .8), pf('lpVar', 'Colour scale', .1, 8, 1.5, { log: true }), pf('lpRand', 'Facet contrast', 0, 1, .2),
    pf('lpEdge', 'Wireframe', 0, 1, 0, { norand: true }), pf('lpEdgeW', 'Wire width', 0, 1, .2, { show: p => p.lpEdge > 0 })] },
  tiles: { name: 'Geometric Tiles', desc: 'Squares, hexagons, triangles, truchet and isometric cubes', params: [
    ps('tPattern', 'Pattern', ['Squares', 'Bricks', 'Hexagons', 'Triangles', 'Diamonds', 'Truchet', 'Circles', 'Cubes'], 2),
    pf('tGap', 'Gap', 0, .5, .06, { r: [0, .15] }), pf('tRound', 'Corner radius', 0, 1, .15, { show: p => [0, 1, 4].includes(p.tPattern) }),
    pf('tSizeVar', 'Size variation', 0, 1, 0, { r: [0, .4] }), pf('tBevel', 'Bevel', 0, .5, .08),
    pf('tCoh', 'Colour coherence', 0, 1, .7), pf('tCohScale', 'Coherence scale', .2, 12, 2, { log: true }),
    pf('tGrad', 'Inner gradient', -1, 1, 0, { r: [-.3, .3] }), pf('tShade', 'Cube shading', 0, 1, .6, { show: p => p.tPattern == 7 }),
    pf('tDrop', 'Drop-out', 0, 1, 0, { r: [0, .3] }), pf('tSeam', 'Gap darkness', 0, 1, .6), pb('tCut', 'Transparent gaps', 0)] },
  shapes: { name: 'Scatter Shapes', desc: 'Bokeh discs, rings, confetti and floating geometry', alpha: true, params: [
    ps('sShape', 'Shape', ['Circle', 'Ring', 'Square', 'Triangle', 'Hexagon', 'Star', 'Cross', 'Line', 'Diamond', 'Paw print', 'Heart', 'Moon', 'Cloud'], 0),
    pf('sSize', 'Size', .05, 1.6, .7, { r: [.3, 1.2] }), pf('sSizeVar', 'Size variation', 0, 1, .6), pf('sSoft', 'Softness', 0, 1, .05, { r: [0, .6] }),
    pi('sLayers', 'Depth layers', 1, 5, 3), pf('sDepth', 'Depth blur', 0, 1, .5), pf('sJitter', 'Scatter', 0, 1, 1), pf('sFill', 'Density', 0, 1, .6, { r: [.25, .8] }),
    pf('sRot', 'Rotation', -180, 180, 0, { deg: true, unit: '°' }), pf('sRotVar', 'Rotation variation', 0, 1, 0),
    pf('sRing', 'Ring / line weight', .02, 1, .2), pf('sAlphaVar', 'Opacity variation', 0, 1, .4), pf('sCoh', 'Colour coherence', 0, 1, .5), pf('sGrad', 'Inner gradient', 0, 1, 0)] },
  fractal: { name: 'Fractal', desc: 'Julia, Mandelbrot and Burning Ship sets', params: [
    ps('frType', 'Set', ['Julia', 'Mandelbrot', 'Burning Ship'], 0),
    pf('frCx', 'Constant X', -1.5, 1.5, -.745, { r: [-.9, .4] }), pf('frCy', 'Constant Y', -1.5, 1.5, .186, { r: [-.7, .7] }),
    pi('frIter', 'Iterations', 20, 300, 120, { norand: true }), pf('frPower', 'Power', 2, 6, 2, { norand: true }),
    ps('frColor', 'Colouring', ['Escape time', 'Orbit trap', 'Hybrid'], 0), pf('frTrap', 'Trap position', -1, 1, 0)] },
  contour: { name: 'Topographic', desc: 'Contour lines and terraced paper-cut elevation', params: [
    pi('ctLines', 'Levels', 3, 60, 14), pf('ctWidth', 'Line width', .2, 6, 1, { log: true }), pf('ctFill', 'Fill bands', 0, 1, 1, { norand: true }),
    pf('ctOct', 'Detail', 1, 6, 3), pf('ctWarp', 'Warp', 0, 1, .3), pi('ctMajor', 'Major every', 1, 10, 5),
    pf('ctInk', 'Line ink', 0, 1, .3), pf('ctShade', 'Step shading', 0, 1, .5)] },
  rays: { name: 'Rays & Sunburst', desc: 'Radial wedges, soft god-rays and spirals', params: [
    ps('ryMode', 'Mode', ['Sunburst', 'Soft rays'], 0), pi('ryCount', 'Count', 3, 120, 24),
    pf('ryTwist', 'Spiral', -3, 3, 0, { r: [-.6, .6] }), pf('ryJitter', 'Width variation', 0, 1, 0), pf('rySoft', 'Softness', 0, 1, .05),
    pf('ryVar', 'Brightness variation', 0, 1, .5), pf('ryRings', 'Rings', 0, 12, 0, { norand: true }), pf('ryFall', 'Falloff', 0, 3, 0),
    pf('ryInner', 'Inner radius', 0, 1, 0, { norand: true }), pb('ryCut', 'Transparent', 0)] },
  blobs: { name: 'Metaballs', desc: 'Merging liquid drops and lava-lamp forms', alpha: true, params: [
    pi('bCount', 'Count', 1, 24, 7), pf('bSize', 'Size', .1, 2, .8, { r: [.5, 1.3] }), pf('bSizeVar', 'Size variation', 0, 1, .5),
    pf('bSmooth', 'Merge', 0, 1, .5), pf('bSpread', 'Spread', 0, 1.5, .8), pf('bEdge', 'Edge softness', 0, 1, 0, { r: [0, .3] }), pf('bInner', 'Inner gradient', 0, 1, .3)] },
  stars: { name: 'Particles & Stars', desc: 'Sparkles, dust, starfields and lens flares', alpha: true, params: [
    pf('stDensity', 'Density', 0, 1, .35, { r: [.15, .6] }), pf('stSize', 'Size', .1, 3, 1, { log: true }), pf('stVar', 'Brightness variation', 0, 1, .8),
    pf('stGlow', 'Glow', 0, 3, 1), pf('stFlare', 'Cross flare', 0, 2, .2, { r: [0, .6] }), pi('stLayers', 'Depth layers', 1, 4, 3), pf('stTwinkle', 'Twinkle', 0, 1, 0, { norand: true })] },
  stripes: { name: 'Lines & Grids', desc: 'Stripes, grids, dots, checker, rings and zigzag', params: [
    ps('lnMode', 'Pattern', ['Stripes', 'Grid', 'Dots', 'Checker', 'Rings', 'Zigzag'], 0),
    pf('lnDuty', 'Weight', .02, 1, .5), pf('lnSoft', 'Softness', 0, 1, 0, { r: [0, .2] }), pf('lnWave', 'Wave', 0, 2, 0, { r: [0, .8] }),
    pf('lnWaveFreq', 'Wave frequency', .1, 6, 1, { log: true }), pf('lnVar', 'Colour variation', 0, 1, .6), pf('lnGrad', 'Vertical gradient', 0, 1, 0),
    pf('lnSeam', 'Gap darkness', 0, 1, 0), pb('lnCut', 'Transparent gaps', 1)] },
  strings: { name: 'Line Waves', desc: 'Stacked waveform lines and ridge plots', alpha: true, params: [
    pi('sgCount', 'Lines', 2, 64, 28), pf('sgAmp', 'Amplitude', 0, 3, 1, { r: [.5, 1.8] }), pf('sgFreq', 'Frequency', .2, 8, 1.6, { log: true }),
    pf('sgSpread', 'Spread', .1, 2, 1), pf('sgWidth', 'Line width', .2, 8, 1, { log: true }), pf('sgGlow', 'Glow', 0, 2, .3),
    pf('sgFocus', 'Centre focus', 0, 3, 1), pf('sgCoh', 'Line coherence', 0, 1, .12, { r: [.04, .3] }), pf('sgDetail', 'Detail', 0, 1.5, .5),
    pb('sgRidge', 'Ridges only', 0), pf('sgOcc', 'Occlusion', 0, 1, 1)] },
  dither: { name: 'Dither', desc: 'Pixel-art shading: a smooth field broken into ordered dots', params: [
    ps('dField', 'Field', ['Horizon', 'Glow', 'Clouds', 'Waves', 'Planet'], 0), ps('dMatrix', 'Pattern', ['Bayer 2×2', 'Bayer 4×4', 'Bayer 8×8', 'Scattered', 'Clustered dots'], 1),
    pf('dCells', 'Pixels across height', 20, 540, 135, { log: true, r: [72, 216] }), pi('dLevels', 'Colour levels', 2, 12, 4), pf('dContrast', 'Contrast', .3, 3, 1, { r: [.8, 1.4] }), pf('dBias', 'Brightness', -.5, .5, 0, { r: [-.12, .12] }),
    pf('dFScale', 'Field scale', .2, 5, 1, { log: true, r: [.6, 1.8] }), pf('dGap', 'Pixel gap', 0, .8, 0, { norand: true }), pb('dRound', 'Round pixels', 0), pb('dCut', 'Transparent darks', 0)] },
  polygon: { name: 'Polygon', desc: 'Nested, twisting and overlapping polygons', params: [
    ps('gyMode', 'Mode', ['Nested whirl', 'Tunnel', 'Rosette'], 0), pi('gySides', 'Sides', 3, 12, 6, { r: [3, 8] }), pi('gyRings', 'Count', 2, 60, 28, { r: [10, 48] }),
    pf('gyTwist', 'Twist', -60, 60, 8, { deg: true, unit: '°', r: [3, 16] }), pf('gyAlt', 'Alternate colours', 0, 1, .35), pf('gyVar', 'Colour variation', 0, 1, 0, { r: [0, .3] }), pf('gyLine', 'Outline', 0, 1, 0, { r: [0, .4] })] },
  veins: { name: 'Veins', desc: 'Leaf venation, marble veining and capillary networks', params: [
    ps('vnMode', 'Mode', ['Leaf', 'Marble', 'Capillaries'], 0), pf('vnDensity', 'Density', .3, 4, 1, { log: true, r: [.6, 1.8] }), pf('vnWidth', 'Vein width', .2, 4, 1, { log: true, r: [.6, 1.7] }),
    pi('vnLevels', 'Branching', 1, 4, 3), pf('vnWarp', 'Wander', 0, 1, .4), pf('vnVar', 'Colour variation', 0, 1, .6), pb('vnSink', 'Engraved', 0), pb('vnCut', 'Transparent ground', 0)] },
  carpet: { name: 'Carpet', desc: 'Knotted rugs, kilims and shag pile', params: [
    ps('rgStyle', 'Style', ['Medallion', 'Kilim', 'Lattice', 'Shag'], 0), pf('rgKnots', 'Knots across height', 40, 500, 170, { log: true, r: [110, 240] }), pf('rgMotif', 'Motif scale', .3, 4, 1, { log: true, r: [.7, 1.5] }),
    pi('rgColors', 'Yarn colours', 2, 9, 6), pf('rgPile', 'Pile depth', 0, 1, .6), pf('rgVar', 'Yarn variation', 0, 1, .5), pf('rgWear', 'Wear', 0, 1, .15, { r: [0, .4] })] },
  transit: { name: 'Transit Map', desc: 'Subway lines with stations and interchanges', alpha: true, params: [
    pi('trLines', 'Lines', 1, 14, 8), pf('trWidth', 'Line width', .3, 3, 1, { log: true, r: [.7, 1.4] }), pf('trWander', 'Wander', 0, 1, .6), pf('trRound', 'Corner radius', 0, 2, .8, { r: [.4, 1.4] }),
    pf('trStops', 'Stations', 0, 1, .55), pf('trCasing', 'Crossing gap', 0, 1, .35)] },
  cans: { name: 'Cans', desc: 'Drink-can lids, stacked cans and crumpled metal', alpha: true, params: [
    ps('cnMode', 'Mode', ['Lids', 'Stacked', 'Crumpled'], 0), pf('cnCoh', 'Colour coherence', 0, 1, .4), pf('cnTurn', 'Turn / stagger', 0, 1, 1), pf('cnTab', 'Tab colour / shine', 0, 1, .7)] },
  windows: { name: 'Windows', desc: 'Lit façades, night skylines and light falling through panes', params: [
    ps('wdMode', 'Mode', ['Façade', 'Skyline', 'Window light'], 0), pf('wdLit', 'Lights on', 0, 1, .4), pf('wdGap', 'Spacing', .05, .8, .32, { r: [.2, .5] }), pf('wdFrame', 'Frame', 0, 2, .8), pf('wdCurtain', 'Blinds / softness', 0, 1, .6),
    pf('wdVar', 'Variation', 0, 1, .7), pi('wdLayers', 'Skyline depth', 1, 5, 4, { show: p => p.wdMode == 1 })] },
  textile: { name: 'Woven Textile', desc: 'Houndstooth, gingham, tartan, herringbone, argyle and basket weave', params: [
    ps('txWeave', 'Weave', ['Houndstooth', 'Gingham', 'Tartan', 'Herringbone', 'Argyle', 'Basket'], 0), pi('txThreads', 'Threads', 2, 48, 8, { r: [4, 28] }), pf('txThread', 'Thread depth', 0, 1, .5), pf('txVar', 'Yarn variation', 0, 1, .4), pf('txLow', 'Dark yarn colour', 0, .8, .05, { r: [0, .2] }), pf('txFuzz', 'Brushed nap', 0, 1.5, 0, { r: [0, .6] })] },
  wood: { name: 'Wood', desc: 'Wood grain, planks, chevron parquet and tree rings', params: [
    ps('woMode', 'Cut', ['Solid board', 'Planks', 'Chevron parquet', 'Tree rings'], 0), pf('woRings', 'Ring density', .3, 4, 1, { log: true, r: [.6, 1.7] }), pf('woFigure', 'Figure', 0, 2, 1, { r: [.5, 1.5] }), pf('woContrast', 'Grain contrast', 0, 1.6, 1, { r: [.7, 1.2] }),
    pf('woFibre', 'Fibres & pores', 0, 1.5, .8), pf('woKnots', 'Knots / checks', 0, 1, .2, { r: [0, .5] }), pf('woPlank', 'Board size', .3, 3, 1, { log: true, show: p => p.woMode == 1 || p.woMode == 2 }), pf('woTone', 'Board variation', 0, 1, .5), pf('woGap', 'Joint width', 0, 2, .5)] },
  mesh: { name: 'Mesh & Fence', desc: 'Woven wire, perforated and expanded metal, chain-link, chainmail and pickets', alpha: true, params: [
    ps('meMode', 'Type', ['Woven wire', 'Perforated plate', 'Expanded metal', 'Chain-link', 'Chainmail', 'Picket fence'], 0), pf('meWire', 'Thickness', .3, 2.2, 1, { log: true, r: [.6, 1.5] }), pf('meVar', 'Colour variation', 0, 1, .4)] },
  stitch: { name: 'Stitch', desc: 'Cross-stitch, fair-isle knit, sashiko embroidery and quilting', params: [
    ps('smMode', 'Technique', ['Cross-stitch', 'Knit', 'Sashiko', 'Quilted'], 0), ps('smPat', 'Embroidery pattern', ['Linked circles', 'Sea waves', 'Diamond lattice'], 0, { show: p => p.smMode == 2 }), pf('smCount', 'Stitches across height', 20, 160, 60, { log: true, r: [40, 90] }), pf('smFill', 'Motif density', 0, 1, .6), pf('smCloth', 'Cloth colour', 0, 1, .06, { norand: true })] },
  arcade: { name: 'Arcade', desc: 'Pixel sprites, mazes, stacked blocks and pixel landscapes', params: [
    ps('acMode', 'Scene', ['Sprites', 'Maze', 'Blocks', 'Pixel hills'], 0), pf('acCells', 'Pixels across height', 24, 240, 90, { log: true, r: [70, 135] }), pf('acFill', 'Density', 0, 1, .7, { r: [.4, .9] }), pf('acGap', 'Pixel gap', 0, .6, .08, { r: [0, .2] }), pb('acCut', 'Transparent background', 0)] },
  circuit: { name: 'Circuit', desc: 'Board traces, solder pads and chips', params: [
    pf('ciScale', 'Trace scale', .3, 4, 1, { log: true, r: [.7, 1.6] }), pf('ciDensity', 'Trace density', .1, .95, .55, { r: [.42, .7] }), pf('ciWidth', 'Trace width', .4, 2.5, 1, { log: true, r: [.7, 1.4] }), pf('ciChips', 'Chips', 0, 1, .2, { r: [0, .4] }), pf('ciFine', 'Fine traces', 0, 1, .7), pf('ciGlow', 'Signal glow', 0, 1, .5)] },
  neural: { name: 'Neural Network', desc: 'Linked nodes with signals passing between them', alpha: true, params: [
    ps('nuMode', 'Layout', ['Web', 'Layered'], 0), pf('nuNode', 'Node size', .3, 3, 1, { log: true, r: [.7, 1.6] }), pf('nuWire', 'Link width', .3, 4, 1, { log: true, r: [.7, 1.6] }), pf('nuPulse', 'Signals', 0, 1.5, .8), pi('nuLayers', 'Depth', 1, 3, 2, { show: p => p.nuMode == 0 })] },
  bolt: { name: 'Electricity', desc: 'Lightning, plasma arcs and heartbeat traces', alpha: true, params: [
    ps('boMode', 'Type', ['Lightning', 'Plasma arcs', 'Heartbeat'], 0), pi('boCount', 'Count', 1, 4, 1), pi('boBranch', 'Branches', 0, 9, 6, { show: p => p.boMode == 0 }), pf('boJag', 'Jaggedness', 0, 2.5, 1, { r: [.6, 1.5] }), pf('boWidth', 'Width', .3, 5, 1, { log: true, r: [.8, 1.8] }), pf('boGlow', 'Glow', 0, 2, 1, { r: [.6, 1.3] })] },
  elements: { name: 'Elements', desc: 'Fire, wind, water and earth', params: [
    ps('elMode', 'Element', ['Fire', 'Wind', 'Water', 'Earth'], 0), pf('elForce', 'Force', 0, 2, 1, { r: [.5, 1.4] }), pf('elDetail', 'Detail', .3, 4, 1, { log: true, r: [.7, 1.6] }), pf('elHeight', 'Height / depth', .1, 1.6, .8, { r: [.5, 1] })] },
  sport: { name: 'Sports Balls', desc: 'Laces, seams, felt and dimples, close up', params: [
    ps('spBall', 'Ball', ['Football', 'Baseball', 'Basketball', 'Tennis', 'Golf', 'Soccer', 'Volleyball'], 0), pf('spStitch', 'Stitch / seam size', .4, 2, 1, { log: true, r: [.8, 1.25] }), pf('spGrain', 'Surface grain', 0, 1.5, 1, { r: [.6, 1.2] })] },
  gems: { name: 'Gemstones', desc: 'Faceted stones: scattered, pavé-set or one large cut', alpha: true, params: [
    ps('gmMode', 'Setting', ['Scattered', 'Pavé', 'Single stone'], 0), ps('gmCut', 'Cut', ['Brilliant', 'Emerald', 'Hexagon', 'Princess', 'Trillion', 'Mixed'], 5), pf('gmFire', 'Fire', 0, 1.2, .85, { r: [.6, 1] }), pf('gmFill', 'Density', 0, 1, .8, { r: [.5, 1] }), pf('gmCoh', 'Colour coherence', 0, 1, .3)] },
  potions: { name: 'Potions', desc: 'Shelves of bubbling bottles', alpha: true, params: [
    pf('poFill', 'Bottles', .1, 1, .9, { r: [.7, 1] }), pf('poBubble', 'Bubbles', 0, 1, .5), pf('poGlow', 'Glow', 0, 1.5, .7, { r: [.3, 1] })] },
  keys: { name: 'Keys', desc: 'Piano keys and computer keycaps', params: [
    ps('kyMode', 'Type', ['Piano', 'Keyboard'], 0), pf('kyTint', 'Colour the keys', 0, 1, 0), pf('kyPress', 'Pressed / wide keys', 0, 1, .15, { r: [0, .35] }), pf('kyLegend', 'Letters', 0, 1, 1, { norand: true, show: p => p.kyMode == 1 }), pf('kyGlow', 'Backlight', 0, 1, .5, { show: p => p.kyMode == 1 })] },
  farm: { name: 'Farm', desc: 'A barn and silo, barn doors, and standing wheat', alpha: true, params: [
    ps('faMode', 'Subject', ['Barn', 'Barn door', 'Wheat'], 0), pf('faDetail', 'Detail', .4, 2.5, 1, { log: true, r: [.75, 1.3] }), pf('faWind', 'Wind', 0, 1.5, .5, { show: p => p.faMode == 2 })] },
  sketch: { name: 'Sketch', desc: 'Crosshatching, charcoal and stippling on paper', params: [
    ps('skMode', 'Medium', ['Crosshatch', 'Charcoal', 'Stipple'], 0), ps('skField', 'Subject', ['Folds', 'Spheres', 'Hills', 'Clouds'], 0), pf('skDense', 'Stroke density', .3, 3, 1, { log: true, r: [.7, 1.5] }), pf('skPen', 'Pen weight', .3, 2.5, 1, { log: true, r: [.8, 1.4] }),
    pf('skContrast', 'Contrast', .4, 2.5, 1, { r: [.8, 1.4] }), pf('skWobble', 'Hand wobble', 0, 2, .8), pf('skTint', 'Ink colour range', 0, 1.5, .3), pb('skCut', 'Transparent paper', 0)] },
  concrete: { name: 'Concrete', desc: 'Cast, board-formed and weathered concrete', params: [
    ps('ccMode', 'Finish', ['Smooth cast', 'Board-formed', 'Weathered'], 0), pf('ccStain', 'Staining', 0, 1.5, .7), pf('ccPits', 'Air holes', 0, 1, .4), pf('ccCrack', 'Cracks', 0, 1, .5, { show: p => p.ccMode == 2 }), pb('ccPanel', 'Panel joints', 1)] },
  molten: { name: 'Molten', desc: 'Lava, glowing coals, patterned steel and sparks', params: [
    ps('moMode', 'Type', ['Lava', 'Coals', 'Pattern-welded steel', 'Sparks'], 0), pf('moHeat', 'Heat', 0, 1, .55, { r: [.35, .85] }), pf('moScale', 'Detail', .3, 4, 1, { log: true, r: [.7, 1.5] })] },
  ink: { name: 'Cartoon Ink', desc: 'Wobbly hand-inked outlines, stripes, noir shadows and marker doodles', params: [
    ps('ikMode', 'Drawing', ['Patches', 'Stripes', 'Noir', 'Doodles'], 0), pf('ikLine', 'Line weight', .2, 3, 1, { log: true, r: [.75, 1.4] }), pf('ikWobble', 'Wobble', 0, 2.5, 1, { r: [.6, 1.5] }), pf('ikFill', 'Pattern / detail', 0, 1, .6, { r: [.4, .9] }), pb('ikCut', 'Transparent paper', 0, { show: p => p.ikMode == 3 })] },
  relief: { name: 'Carved Relief', desc: 'Chiselled scrolls, invented glyph walls and beaded collars', params: [
    ps('reMode', 'Carving', ['Scrollwork', 'Glyph wall', 'Beaded collar'], 0), pf('reDense', 'Density', .4, 2, 1, { log: true, r: [.75, 1.3] }), pf('reDepth', 'Depth', 0, 1.5, 1, { r: [.7, 1.2] }), pf('reWear', 'Weathering', 0, 1.5, .6, { r: [.3, 1], show: p => p.reMode < 2 }), pf('reTint', 'Paint in the glyphs', 0, 1, .5, { show: p => p.reMode == 1 }), pf('reGlow', 'Glowing inlay', 0, 1, 0, { show: p => p.reMode < 2 })] },
  scales: { name: 'Scales', desc: 'Overlapping fish, dragon and serpent scales', params: [
    ps('scMode', 'Type', ['Fish', 'Dragon', 'Serpent'], 1), pf('scKeel', 'Centre ridge', 0, 1, .6), pf('scVar', 'Colour variation', 0, 1.5, .7, { r: [.3, 1] }), pf('scFlow', 'Body curve', 0, 2, 1, { r: [.4, 1.5] })] },
  crystal: { name: 'Crystals', desc: 'Bursting shards, crystal growths and floating splinters', alpha: true, params: [
    ps('crMode', 'Growth', ['Burst', 'Cluster', 'Scattered'], 0), pi('crCount', 'Crystals', 5, 48, 26, { r: [16, 40] }), pf('crWidth', 'Thickness', .3, 2.5, 1, { log: true, r: [.75, 1.35] }), pf('crGlow', 'Edge glow', 0, 1.2, .7, { r: [.3, 1] }), pf('crCeil', 'From the ceiling', 0, 1, .35, { show: p => p.crMode == 1 })] },
  rope: { name: 'Rope', desc: 'Nets, ship rigging and coiled rope', alpha: true, params: [
    ps('rpMode', 'Arrangement', ['Net', 'Rigging', 'Coil'], 0), pf('rpThick', 'Thickness', .3, 3, 1, { log: true, r: [.75, 1.4] }), pf('rpTwist', 'Twist', .3, 2.5, 1, { r: [.8, 1.3] }), pf('rpSlack', 'Slack', 0, 2, .8, { r: [.4, 1.3] })] },
  paint: { name: 'Paint', desc: 'Drips, splatter, dry-brush strokes and painted palms', alpha: true, params: [
    ps('paMode', 'Mark', ['Drips', 'Splatter', 'Dry brush', 'Palms'], 0), pi('paCount', 'Layers / strokes', 1, 8, 5, { r: [3, 7] }), pf('paFlow', 'Length / amount', .1, 2, 1, { r: [.6, 1.3], show: p => p.paMode < 3 }), pf('paRough', 'Roughness', 0, 2, .8, { r: [.4, 1.2] }), pf('paAngle', 'Brush angle', -90, 90, -12, { deg: true, unit: '°', show: p => p.paMode == 2 })] },
  label: { name: 'Tech Labels', desc: 'Warning tape, barcodes and packaging graphics with invented lettering', alpha: true, params: [
    ps('laMode', 'Layout', ['Label sheet', 'Warning tape', 'Barcodes'], 0), pf('laDense', 'Density', .3, 2.5, 1, { log: true, r: [.7, 1.3] }), pf('laWear', 'Wear', 0, 1, .25), pb('laCut', 'Transparent gaps', 0, { show: p => p.laMode != 1 })] },
  puffy: { name: 'Puffy Stars', desc: 'Inflated stars, sparkles and hearts, scattered or streaking by', alpha: true, params: [
    ps('puMode', 'Motion', ['Scattered', 'Comets'], 0), ps('puShape', 'Shape', ['Star', 'Sparkle', 'Heart', 'Mixed'], 0), pf('puFill', 'Density', 0, 1, .65, { r: [.4, .85] }), pf('puRound', 'Puffiness', 0, 2, 1, { r: [.6, 1.4] }), pf('puLine', 'Outline', 0, 2, 0, { r: [0, 1] }), pf('puShine', 'Shine', 0, 1, .6)] },
  cavern: { name: 'Cavern', desc: 'Layered cave mouths with spikes, vines and light beyond', alpha: true, params: [
    pi('cvLayers', 'Depth layers', 1, 8, 6, { r: [4, 7] }), pf('cvOpen', 'Opening', .3, 1.6, 1, { r: [.8, 1.2] }), pf('cvSpike', 'Spikes', 0, 2, 1, { r: [.5, 1.4] }), pf('cvVine', 'Vines', 0, 1, .5), pf('cvGlow', 'Rim light', 0, 1.5, .7, { r: [.4, 1] })] },
  disco: { name: 'Disco', desc: 'Mirror ball, mirror-tile walls and the light spots they throw', alpha: true, params: [
    ps('diMode', 'Piece', ['Mirror ball', 'Mirror wall', 'Light spots'], 0), pf('diTiles', 'Tile count', .4, 2.5, 1, { log: true, r: [.75, 1.35] }), pf('diJitter', 'Tile wobble', 0, 2, 1, { r: [.5, 1.4], show: p => p.diMode < 2 }), pf('diColor', 'Coloured light', 0, 1, .8, { show: p => p.diMode < 2 }), pf('diSpark', 'Glints', 0, 1, .7, { show: p => p.diMode < 2 })] },
  groovy: { name: 'Groovy', desc: 'Supergraphic stripes, retro flowers, melting checks and leopard print', params: [
    ps('gvMode', 'Pattern', ['Supergraphic', 'Flower power', 'Melting checks', 'Leopard'], 0), pf('gvBands', 'Stripes / checks', 2, 12, 4, { r: [3, 7], show: p => p.gvMode == 0 || p.gvMode == 2 }), pf('gvMelt', 'Melt', 0, 2, 1, { r: [.6, 1.5], show: p => p.gvMode > 1 }), pf('gvLine', 'Line weight', 0, 2, .3, { r: [0, .8], show: p => p.gvMode != 2 }), pb('gvCut', 'Transparent background', 0)] },
  funk: { name: 'Funky Things', desc: 'Googly eyes, trippy mushrooms, vinyl, roller-rink squiggles and cassettes', alpha: true, params: [
    ps('fkMode', 'Subject', ['Googly eyes', 'Mushrooms', 'Vinyl record', 'Squiggles', 'Cassettes'], 0), pf('fkDense', 'Density', .4, 2.5, 1, { log: true, r: [.75, 1.3], show: p => p.fkMode != 2 }), pf('fkMood', 'Mood', 0, 1, .5, { tip: 'Sleepy eyelids, rainbow shine, neon glow or messy stacking, depending on the subject', show: p => p.fkMode != 1 })] },
  blacklight: { name: 'Blacklight Carpet', desc: 'Arcade, bowling-alley and cinema carpet in glow-in-the-dark colours', alpha: true, params: [
    ps('blMode', 'Carpet', ['Cosmic bowl', 'Strike night', 'Token alley', 'Laser tag', 'Galaxy swirl', 'Party streamers', 'Atomic lanes', 'Geo clash', 'Fireworks', 'Cinema lobby', 'Carpet pile only'], 0), pf('blDense', 'Density', .4, 2.5, 1, { log: true, r: [.75, 1.3] }), pf('blGlow', 'Glow', 0, 2, .8, { r: [.3, 1.3], show: p => p.blMode < 10 }), pf('blDust', 'Flecks', 0, 1, .5, { show: p => p.blMode < 10 }), pf('blPile', 'Carpet pile', 0, 1, .7)] },
  acid: { name: 'Acid', desc: 'Chrome thorns, slime, corrosion, light-show oils and other warped trips', alpha: true, params: [
    ps('acMode', 'Trip', ['Chrome thorns', 'Tunnel', 'Slime', 'Corrosion', 'Blotter sheet', 'Acid rain', 'Warp grid', 'Liquid light', 'Tracers', 'Bassline'], 0), pf('acDense', 'Density', .4, 2.5, 1, { log: true, r: [.75, 1.3] }), pf('acTrip', 'Trip', 0, 2, 1, { r: [.6, 1.4], tip: 'How far the pattern bends, swirls or resonates', show: p => p.acMode != 0 && p.acMode != 2 }), pf('acMelt', 'Melt', 0, 2, 1, { r: [.6, 1.4], tip: 'Gooeyness, how much is eaten away, missing tabs or filled squares, depending on the trip', show: p => [0, 2, 3, 4, 6].includes(p.acMode) }), pf('acBands', 'Bands', 1, 10, 4, { r: [2.5, 6], show: p => [1, 6, 8].includes(p.acMode) }), pf('acLine', 'Line weight', 0, 2.5, 1, { r: [.6, 1.4], show: p => [1, 4, 6, 8, 9].includes(p.acMode) }), pf('acGlow', 'Glow', 0, 2, .8, { r: [.4, 1.2], show: p => [2, 3, 5, 6, 9].includes(p.acMode) })] },
  chrome: { name: 'Chrome', desc: 'Mercury beads, woven tubes, foil balloons, ripples and hot-rod trim', alpha: true, params: [
    ps('crmMode', 'Form', ['Mercury beads', 'Tubes', 'Foil balloons', 'Ripples', 'Hot-rod trim'], 0), pf('crmDense', 'Density', .4, 2.5, 1, { log: true, r: [.75, 1.35] }), pf('crmFlow', 'Flow', 0, 2, 1, { r: [.6, 1.4], tip: 'Drop size, pipe width, foil crinkle, ripple height or how much the trim curves' })] },
  mica: { name: 'Mica Powder', desc: 'Shimmering pigment in resin, thrown in the air, pressed in pans and layered in soap', params: [
    ps('miMode', 'Use', ['Resin swirl', 'Powder burst', 'Petri blooms', 'Pigment pans', 'Layered soap'], 0), pf('miGrain', 'Flake fineness', .5, 2, 1, { log: true, r: [.8, 1.25] }), pf('miSpark', 'Sparkle', 0, 2, 1, { r: [.6, 1.5] }), pf('miFlow', 'Flow', 0, 2, 1, { r: [.6, 1.4], tip: 'Stirring, spread or mess, depending on the use' })] },
  fasten: { name: 'Fasteners', desc: 'Zippers, buttons, snaps, screws, nails and riveted metal', alpha: true, params: [
    ps('fsMode', 'Fastener', ['Zippers', 'Buttons', 'Snaps', 'Screws', 'Nails', 'Rivets'], 0), pf('fsDense', 'Density', .4, 2.5, 1, { log: true, r: [.75, 1.35] }), pf('fsMess', 'Mess', 0, 1.6, .9, { r: [.4, 1.2], tip: 'Open zips, scattered pieces, popped snaps, dents and weathering' })] },
  flooring: { name: 'Flooring', desc: 'Patterned tile, linoleum, yoga mats, nap mats and nested squares', params: [
    ps('foMode', 'Floor', ['Patterned tile', 'Linoleum', 'Yoga mats', 'Nap mats', 'Nested squares'], 0), pf('foDense', 'Density', .4, 2.5, 1, { log: true, r: [.75, 1.35] }), pf('foWear', 'Wear and wrinkles', 0, 1.6, .7, { r: [.3, 1.1] })] },
  tabletop: { name: 'Tabletop', desc: 'Cookies, blue-and-white china, disks and game pads', alpha: true, params: [
    ps('tbMode', 'Things', ['Cookies', 'Fine china', 'Disks', 'Game pads'], 0), pf('tbDense', 'Density', .4, 2.5, 1, { log: true, r: [.75, 1.35] })] },
  wild: { name: 'Sand, Hair and Horn', desc: 'Raked sand, whiskers on fur, flowing hair, horns and tusks', alpha: true, params: [
    ps('wdMode', 'Material', ['Raked sand', 'Whiskers', 'Hair', 'Horns', 'Tusks'], 0), pf('wdDense', 'Density', .4, 2.5, 1, { log: true, r: [.75, 1.35] }), pf('wdFlow', 'Flow and texture', 0, 1.6, 1, { r: [.6, 1.3], tip: 'Bend of the sand lines, whiskers and hair; depth of the ridges and cracks' })] },
  showtime: { name: 'Showtime', desc: 'Marquee bulbs, avant-garde geometry, a neon beach strip, hazard armour and energy blades', alpha: true, params: [
    ps('swMode', 'Scene', ['Marquee', 'Avant-garde', 'Neon coast', 'Hazard armour', 'Energy blades'], 0), pf('swDense', 'Density', .4, 2.2, 1, { log: true, r: [.75, 1.35] }), pf('swGlow', 'Glow / wear', 0, 1.8, .9, { r: [.5, 1.3] })] },
  brutal: { name: 'Brutalism', desc: 'Raw concrete towers, coffers, stairs and drums, plus loud neo-brutalist graphics and type', alpha: true, params: [
    ps('brMode', 'Form', ['Tower block', 'Monoliths', 'Waffle ceiling', 'Stacked dwellings', 'Stairs', 'Ribbed drums', 'Neo-brutalist cards', 'Huge type'], 0), pf('brDense', 'Density', .4, 2.5, 1, { log: true, r: [.75, 1.35] }), pf('brWear', 'Weathering', 0, 1.8, .8, { r: [.4, 1.3], tip: 'Water stains and pits in the concrete, outline weight on the cards, worn ink on the type' })] },
  aero: { name: 'Frutiger Aero', desc: 'Meadows, glossy bubbles, sunlit water, reef fish, ribbons of light and dew', alpha: true, params: [
    ps('aeMode', 'Scene', ['Meadow', 'Glossy orbs', 'Sunlit water', 'Reef fish', 'Light ribbons', 'Dewy leaf'], 0), pf('aeDense', 'Density', .4, 2.5, 1, { log: true, r: [.75, 1.35] }), pf('aeFill', 'Amount', 0, 1, 1, { r: [.6, 1], show: p => p.aeMode == 1 }), pf('aeGel', 'Gel instead of glass', 0, 1, .5, { show: p => p.aeMode == 1 })] },
  metro: { name: 'Frutiger Metro', desc: 'Flat, bright vector art: flourishes, rings, arrows, skylines and speakers', alpha: true, params: [
    ps('mtMode', 'Motif', ['Flourishes', 'Rings', 'Arrows', 'Skyline', 'Sound'], 0), pf('mtDense', 'Density', .4, 2.5, 1, { log: true, r: [.75, 1.35] })] },
  graph: { name: 'Node Graph', desc: 'Your own generator, wired from source, math and domain nodes', graph: true, params: [] }
};
for (const t in TYPES) {
  TYPES[t].params.forEach(p => { p.g = 'gen'; });
  TYPES[t].all = COMMON.concat(TYPES[t].params);
  TYPES[t].idx = {}; TYPES[t].all.forEach((p, i) => { TYPES[t].idx[p.id] = i; p.kdefs = null; });
  TYPES[t].byId = {}; TYPES[t].all.forEach(p => { TYPES[t].byId[p.id] = p; });
}

const FX = [
  pf('exposure', 'Exposure', -3, 3, 0, { g: 'Tone', unit: ' EV', r: [-.2, .2] }),
  ps('tonemap', 'Tone mapping', ['None', 'ACES', 'Filmic', 'Reinhard'], 0, { g: 'Tone' }),
  pf('contrast', 'Contrast', .5, 2, 1, { g: 'Tone', r: [.95, 1.2] }), pf('pivot', 'Contrast pivot', .2, .8, .5, { g: 'Tone', norand: true }),
  pf('saturation', 'Saturation', 0, 2, 1, { g: 'Tone', r: [.9, 1.25] }), pf('vibrance', 'Vibrance', -1, 1, 0, { g: 'Tone', r: [0, .4] }),
  pf('temp', 'Temperature', -1, 1, 0, { g: 'Tone', r: [-.15, .15] }), pf('tint', 'Tint', -1, 1, 0, { g: 'Tone', norand: true }),
  pf('hue', 'Hue rotate', -180, 180, 0, { g: 'Tone', deg: true, unit: '°', norand: true }),
  pf('gamma', 'Gamma', .4, 2.5, 1, { g: 'Tone', norand: true }), pf('fade', 'Fade', 0, 1, 0, { g: 'Tone', r: [0, .25] }),
  pf('splitSh', 'Shadow tint', 0, 1, 0, { g: 'Split tone', r: [0, .3] }), pc('splitShColor', 'Shadow colour', '#2b3a67', { g: 'Split tone' }),
  pf('splitHi', 'Highlight tint', 0, 1, 0, { g: 'Split tone', r: [0, .3] }), pc('splitHiColor', 'Highlight colour', '#ffd9a0', { g: 'Split tone' }),
  pf('splitBal', 'Balance', -1, 1, 0, { g: 'Split tone', norand: true }),
  pf('gmap', 'Gradient map', 0, 1, 0, { g: 'Gradient map', norand: true }), { id: 'gmapPal', label: 'Palette', k: 'pal', def: 0, g: 'Gradient map' },
  pf('bloom', 'Bloom', 0, 2, 0, { g: 'Bloom', r: [0, .6] }), pf('bloomThr', 'Threshold', 0, 1.5, .75, { g: 'Bloom', r: [.5, .9] }),
  pf('bloomRad', 'Radius', 0, 1, .6, { g: 'Bloom' }), pf('bloomTint', 'Tint', 0, 1, 0, { g: 'Bloom', norand: true }), pc('bloomColor', 'Tint colour', '#ffb070', { g: 'Bloom' }),
  pf('diff', 'Diffusion', 0, 1, 0, { g: 'Bloom', r: [0, .3], tip: 'Soft-focus glow over the whole image' }), pf('diffRad', 'Diffusion radius', 0, 1, .5, { g: 'Bloom' }),
  pf('ca', 'Chromatic aberration', 0, 1, 0, { g: 'Lens', r: [0, .25] }), ps('caMode', 'Aberration type', ['Radial', 'Lateral'], 0, { g: 'Lens' }),
  pf('sharpen', 'Sharpen', 0, 1, 0, { g: 'Lens', norand: true }),
  pf('vig', 'Vignette', -1, 1, .25, { g: 'Vignette', r: [0, .5] }), pf('vigMid', 'Midpoint', 0, 2, .9, { g: 'Vignette' }),
  pf('vigRound', 'Roundness', 0, 1, .5, { g: 'Vignette' }), pf('vigFeather', 'Feather', 0, 2, 1, { g: 'Vignette' }), pc('vigColor', 'Colour', '#000000', { g: 'Vignette' }),
  pf('grain', 'Grain', 0, 1, .12, { g: 'Grain', r: [.04, .25] }), pf('grainSize', 'Size', .5, 6, 1.2, { g: 'Grain' }),
  pf('grainColor', 'Chroma', 0, 1, .3, { g: 'Grain' }), pf('grainResp', 'Midtone bias', 0, 1, .6, { g: 'Grain' }),
  pf('halftone', 'Halftone', 0, 1, 0, { g: 'Stylize', norand: true }), pf('htSize', 'Halftone cell', 2, 40, 8, { g: 'Stylize' }),
  pf('htAngle', 'Halftone angle', 0, 90, 30, { g: 'Stylize', deg: true, unit: '°' }), ps('htMode', 'Halftone shape', ['Dots', 'Lines'], 0, { g: 'Stylize' }),
  pi('posterize', 'Posterize', 0, 16, 0, { g: 'Stylize', norand: true }), pf('scan', 'Scanlines', 0, 1, 0, { g: 'Stylize', norand: true }),
  pf('scanDensity', 'Scanline density', 50, 1200, 400, { g: 'Stylize', log: true }),
  pf('border', 'Matte border', 0, .2, 0, { g: 'Stylize', norand: true, tip: 'Uses the vignette colour' }), pf('borderRound', 'Border radius', 0, .2, 0, { g: 'Stylize', norand: true }),
  pb('dither', 'Debanding dither', 1, { g: 'Output' })
];
const VIEW = [
  pf('zoom', 'Zoom', .2, 5, 1, { log: true, r: [.8, 1.4] }), pf('panX', 'Pan X', -2, 2, 0), pf('panY', 'Pan Y', -2, 2, 0),
  pf('rot', 'Rotate', -180, 180, 0, { deg: true, unit: '°' }), pf('lens', 'Lens distortion', -1, 1, 0), pf('swirl', 'Swirl', -6, 6, 0),
  ps('mirror', 'Mirror', ['None', 'Horizontal', 'Vertical', 'Quad', 'Kaleidoscope'], 0), pi('kSeg', 'Segments', 2, 24, 6, { show: p => p.mirror == 4 }),
  pi('mosaic', 'Mosaic', 0, 200, 0, { tip: 'Pixel-block size across the image height; 0 = off' })
];
const LIGHT = [
  pf('az', 'Key direction', -180, 180, 125, { deg: true, unit: '°', g: 'Key light' }), pf('el', 'Key height', 5, 90, 50, { deg: true, unit: '°', g: 'Key light' }),
  pf('int', 'Key intensity', 0, 3, 1, { g: 'Key light', r: [.8, 1.3] }), pc('color', 'Key colour', '#ffffff', { g: 'Key light' }),
  pf('fAz', 'Fill direction', -180, 180, -45, { deg: true, unit: '°', g: 'Fill light' }), pf('fEl', 'Fill height', 5, 90, 30, { deg: true, unit: '°', g: 'Fill light' }),
  pf('fInt', 'Fill intensity', 0, 2, .15, { g: 'Fill light', r: [0, .4] }), pc('fColor', 'Fill colour', '#9bb8ff', { g: 'Fill light' }),
  pf('amb', 'Ambient', 0, 1, .35, { g: 'Environment', r: [.2, .5] }), pc('ambColor', 'Ambient colour', '#ffffff', { g: 'Environment' }),
  ps('env', 'Reflection map', ['Studio', 'Sunset', 'Daylight', 'Neon', 'Spectrum', 'From palette'], 0, { g: 'Environment' }),
  pf('envRot', 'Map rotation', -180, 180, 0, { deg: true, unit: '°', g: 'Environment' }), pf('envInt', 'Map intensity', 0, 3, 1, { g: 'Environment', r: [.7, 1.4] })
];
const MODDEF = [
  ps('type', 'Field', ['Noise', 'Ridged', 'Linear ramp', 'Radial', 'Angular', 'Sine bands', 'Cells', 'Rings'], 0),
  pf('scale', 'Scale', .1, 12, 1, { log: true, r: [.5, 4] }), pf('angle', 'Angle', -180, 180, 0, { deg: true, unit: '°' }),
  pf('ox', 'Offset X', -1.5, 1.5, 0), pf('oy', 'Offset Y', -1, 1, 0), pf('contrast', 'Contrast', .2, 6, 1.5, { log: true }),
  pf('phase', 'Phase', 0, 20, 0), pf('speed', 'Timeline speed', -2, 2, 0, { norand: true }), pb('invert', 'Invert', 0)
];
[FX, VIEW, LIGHT, MODDEF].forEach(list => list.forEach(p => { if (p.k == 'f' || p.k == 'i') p.mod = false; }));
const byId = list => { const m = {}; list.forEach(p => m[p.id] = p); return m; };
const FXM = byId(FX), VIEWM = byId(VIEW), LIGHTM = byId(LIGHT), MODM = byId(MODDEF);

/* ---------- Resolutions ---------- */
const RES = [
  ['Desktop 16:9', [[1280, 720, 'HD'], [1366, 768, 'WXGA'], [1600, 900, 'HD+'], [1920, 1080, 'Full HD'], [2560, 1440, 'QHD'], [3200, 1800, 'QHD+'], [3840, 2160, '4K UHD'], [5120, 2880, '5K'], [6016, 3384, '6K'], [7680, 4320, '8K UHD'], [10240, 5760, '10K'], [15360, 8640, '16K']]],
  ['Desktop 16:10', [[1280, 800, 'WXGA'], [1440, 900, 'WXGA+'], [1680, 1050, 'WSXGA+'], [1920, 1200, 'WUXGA'], [2560, 1600, 'WQXGA'], [2880, 1800, 'Retina 15'], [3072, 1920, '3K'], [3456, 2160, '3.5K'], [3840, 2400, 'WQUXGA'], [5120, 3200, '5K 16:10']]],
  ['Ultrawide 21:9', [[2560, 1080, 'UW-FHD'], [3440, 1440, 'UW-QHD'], [3840, 1600, 'UW-QHD+'], [5120, 2160, 'UW 5K2K'], [6880, 2880, 'UW 7K'], [10240, 4320, 'UW 10K']]],
  ['Super ultrawide 32:9', [[3840, 1080, 'DFHD'], [5120, 1440, 'DQHD'], [7680, 2160, 'DUHD'], [3840, 1200, '32:10'], [5760, 1600, 'DWQXGA+']]],
  ['Classic 4:3 & 5:4', [[1024, 768, 'XGA'], [1280, 960, 'SXGA-'], [1280, 1024, 'SXGA'], [1400, 1050, 'SXGA+'], [1600, 1200, 'UXGA'], [2048, 1536, 'QXGA'], [3200, 2400, 'QUXGA']]],
  ['3:2 laptops', [[1920, 1280, 'FHD 3:2'], [2160, 1440, '2K 3:2'], [2256, 1504, 'Framework 13'], [2496, 1664, 'Surface Laptop'], [2736, 1824, 'Surface Pro'], [2880, 1920, '3K 3:2'], [3000, 2000, 'Surface Book'], [3240, 2160, 'Surface Book 15'], [4500, 3000, 'Surface Studio']]],
  ['Notebook panels', [[2304, 1440, 'Retina 12'], [2560, 1664, 'Air 13'], [2880, 1864, 'Air 15'], [3024, 1964, 'Pro 14'], [3456, 2234, 'Pro 16'], [4096, 2304, 'Retina 4K'], [4480, 2520, 'Retina 4.5K'], [2880, 1620, '2.8K OLED'], [3200, 2000, '3.2K 16:10']]],
  ['Handheld & deck', [[1280, 800, 'Steam Deck'], [1920, 1080, 'ROG Ally'], [2560, 1600, 'Legion Go'], [1920, 1200, 'Deck class 16:10']]],
  ['Phones', [[720, 1600, 'HD+ 20:9'], [1080, 1920, 'FHD 16:9'], [1080, 2340, 'FHD+ 19.5:9'], [1080, 2400, 'FHD+ 20:9'], [1080, 2412, 'FHD+ tall'], [1170, 2532, '6.1" Retina'], [1179, 2556, '6.1" Pro'], [1206, 2622, '6.3" Pro'], [1284, 2778, '6.7" Retina'], [1290, 2796, '6.7" Pro Max'], [1320, 2868, '6.9" Pro Max'], [1344, 2992, 'Pixel Pro'], [1440, 2560, 'QHD 16:9'], [1440, 3088, 'QHD+ 19.3:9'], [1440, 3120, 'QHD+ 19.5:9'], [1440, 3200, 'QHD+ 20:9'], [1644, 3840, '4K 21:9'], [1812, 2176, 'Fold inner'], [2208, 1768, 'Fold landscape']]],
  ['Tablets', [[1536, 2048, '9.7"'], [1620, 2160, '10.2"'], [1640, 2360, '10.9"'], [1668, 2388, '11"'], [2048, 2732, '12.9"'], [2064, 2752, '13"'], [1600, 2560, 'WQXGA tablet'], [1752, 2800, '12.4"'], [1848, 2960, '14.6"'], [2000, 3000, '3:2 tablet']]],
  ['Multi-monitor spans', [[3840, 1080, '2 × FHD'], [5760, 1080, '3 × FHD'], [5120, 1440, '2 × QHD'], [7680, 1440, '3 × QHD'], [7680, 2160, '2 × 4K'], [11520, 2160, '3 × 4K'], [3840, 2160, '2 × FHD stacked ×2'], [6400, 1440, 'UW-QHD + QHD'], [4480, 1440, 'QHD + FHD'], [3000, 1920, '2 × FHD portrait+landscape']]],
  ['Cinema & video', [[2048, 1080, 'DCI 2K'], [4096, 2160, 'DCI 4K'], [8192, 4320, 'DCI 8K'], [1920, 800, 'Scope 2.40'], [3840, 1600, 'Scope 4K'], [2560, 1440, 'Stream banner']]],
  ['Square & social', [[1080, 1080, 'Square'], [2048, 2048, 'Square 2K'], [4096, 4096, 'Square 4K'], [8192, 8192, 'Square 8K'], [1080, 1350, 'Portrait 4:5'], [1080, 1920, 'Story 9:16'], [1500, 500, 'Header 3:1'], [1584, 396, 'Cover 4:1'], [2560, 1440, 'Channel art']]],
  ['Print @ 300 dpi', [[2480, 3508, 'A4'], [3508, 4961, 'A3'], [4961, 7016, 'A2'], [7016, 9933, 'A1'], [2550, 3300, 'US Letter'], [3300, 5100, 'Tabloid'], [5400, 7200, '18 × 24 in'], [7200, 10800, '24 × 36 in']]],
  ['Extreme', [[12288, 6480, '12K'], [15360, 8640, '16K UHD'], [16384, 16384, '16K square'], [23040, 4320, '3 × 8K'], [30720, 4320, 'Video wall 4 × 8K']]]
];

/* ---------- Palette presets ---------- */
const PALETTES = [
  ['Midnight Aurora', '050a1f,0b2a5b,0f6e8c,22c7a9,b6f2c3'], ['Ember', '0d0208,3b0d11,8c1c13,d9480f,ffb347,fff1c1'],
  ['Sunset Boulevard', '1a1040,5b2a86,c2408c,f2785c,ffc66d'], ['Ocean Depth', '01101f,04364a,0a6a7d,35a7a0,a8e6cf'],
  ['Vaporwave', '2b1055,7597de,ff6ad5,c774e8,94d0ff'], ['Forest Mist', '0b1a14,1f4d3a,4c8c5e,a3c9a8,eef5db'],
  ['Ink', '0a0a0a,3a3a3a,8a8a8a,d9d9d9,fafafa'], ['Rose Gold', '2d1b24,7a4b55,c98b8b,f0c9b5,fff0e6'],
  ['Arctic', '0b132b,1c2541,3a506b,5bc0be,e0fbfc'], ['Citrus Pop', '14213d,d62828,f77f00,fca311,ffd166'],
  ['Lavender Haze', '1b1530,4a3f8f,8d7fd1,d6bdf5,fdeff9'], ['Copper Patina', '0f2b2a,1f6f66,6fb7a0,c97b4a,f3d9b1'],
  ['Neon Tokyo', '05010d,2a0a4a,ff0f7b,f89b29,00f0ff'], ['Desert Dusk', '2b1a2f,6b3a4a,c0684b,e8a87c,f6e1c3'],
  ['Deep Space', '000004,0c0a3e,7b1e7a,b33f62,f9564f,f3c677'], ['Emerald City', '011c15,034c3c,0b8457,5fd38d,eafff1'],
  ['Bauhaus', '111111,1d5fa8,e63946,f1c40f,f4f1de'], ['Peach Sorbet', '7a4a8c,d86b8c,ff8a80,fcb69f,ffecd2'],
  ['Glacier', '0b3954,3f7cac,8fbfe8,cfe8ff,f8fbff'], ['Blood Moon', '050005,2b0510,6d0f1b,c1272d,f7931e'],
  ['Mint Chip', '0e1b17,214e45,3fa796,a4f1d1,fdfffc'], ['Indigo Dye', '030518,0f1b5c,2541b2,5c8dff,d6e4ff'],
  ['Retro Print', '264653,2a9d8f,e9c46a,f4a261,e76f51'], ['Oil Slick', '0a0a12,1b3a57,3c8d8a,9ac23c,d9b23c,c2466b,5a2d82'],
  ['Cotton Candy', 'a1c4fd,c2e9fb,ffd1ff,fad0c4,ffffff'], ['Gold Leaf', '120c02,4a3208,9a6c12,d9a520,ffe38a,fff8dc'],
  ['Graphite', '0d0f12,1f242b,3d4652,7a8696,c9d1db'], ['Coral Reef', '03254c,1167b1,2a9df4,ff7f6b,ffd3b6'],
  ['Matcha', '1c2b1a,4a6b3a,8fae5d,d4dfa0,f7f5e6'], ['Infrared', '10002b,5a189a,e0aaff,ff5d8f,ffd166'],
  ['Nordic Dawn', '1d2b3a,4b6584,a5b1c2,f7d794,f19066'], ['Plum Wine', '0f0a14,3c1642,86003c,e41f7b,ff8ba0'],
  ['Sandstone', '3b2c23,7d5a44,b98b68,e0c097,f5e9d4'], ['Electric Lime', '06090f,0f2d3a,1c7c54,a4de02,f4ffb3'],
  ['Cobalt & Clay', '0a1128,001f54,034078,d58936,f2e8cf'], ['Opal', 'f6f0ff,cde7f0,b8e0d2,eac4d5,d6eadf'],
  ['Aurora Borealis', '020a13,0b3d4f,1b998b,8fe388,f2f7a1'], ['Kintsugi', '0c0c0e,1e1f24,3a3b42,c9a227,f6e7a8'],
  ['Terracotta', '2a1a14,7b3f2a,c8643c,e9a178,f7dcc4'], ['Nightshade', '07030f,22103d,4b1d6e,8e3fa8,e6a4f0'],
  ['Seafoam', '1b5e7a,3a9fa8,7ad3c8,b8f0e0,e8fff7'], ['Risograph', '2d3142,00a6a6,ff5a5f,ffb400,f4ede0'],
  ['Synthwave', '0d0221,261447,ff3864,ff9e64,2de2e6'], ['Moss & Stone', '15170f,3b4a2a,78866b,b7b7a4,e9e5d6'],
  ['Candy Shop', 'c7ceea,b5ead7,e2f0cb,ffdac1,ffb7b2,ff9aa2'], ['Carbon', '050505,141414,2a2a2a,474747,6b6b6b'],
  ['Lagoon', '001219,005f73,0a9396,94d2bd,e9d8a6,ee9b00'], ['Dragonfruit', '1a0b1e,5c1a55,d12e7a,ff7aa8,ffe3d1']
];
const PAL = name => { const p = PALETTES.find(x => x[0] == name) || PALETTES[0]; return Color.fromHexList(p[0], p[1]); };
const HARMONIES = { Monochrome: [0], Analogous: [-32, 0, 32], Complementary: [0, 180], 'Split complement': [0, 150, 210], Triadic: [0, 120, 240], Tetradic: [0, 60, 180, 240], Square: [0, 90, 180, 270], 'Accented analogous': [-30, 0, 30, 180] };
