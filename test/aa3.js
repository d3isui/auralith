module.exports = async (p) => {
  console.log(JSON.stringify(await p.evaluate(() => {
    const mean = px => { let s = [0, 0, 0]; for (let i = 0; i < px.length; i += 4) { s[0] += px[i]; s[1] += px[i + 1]; s[2] += px[i + 2]; } return s.map(v => +(v / (px.length / 4)).toFixed(1)); };
    const out = {};
    const run = (tag, mod) => { const n = Model.fromRecipe('neonStrings', Model.rngFor(3)); n.fx.grain = 0; n.fx.dither = 0; mod(n); for (const ss of [1, 2]) { const ctx = App.E.prepareCtx(n, 3440, 1440, 512, 0, 0); out[tag + ss] = mean(App.E.pixels(n, { fullW: 3440, fullH: 1440, x: 1500, y: 600, w: 300, h: 200, ss, ctx, slot: 'aa' })); } };
    run('full', n => { }); run('nobloom', n => { n.fx.bloom = 0; }); run('novig', n => { n.fx.vig = 0; }); run('bare', n => { n.fx = Model.blank().fx; n.fx.grain = 0; n.fx.vig = 0; n.fx.dither = 0; }); run('onlyfloor', n => { n.layers.pop(); n.fx.bloom = 0; n.fx.vig = 0; });
    return out;
  })));
};
