/* Auralith — "Your colours": choose 1-5 colours, lock them in, and every new piece is built from them. */
App.prefs.colors = { list: [], on: 0, shades: 1 };
App.colorsOn = function () { const c = this.prefs.colors; return !!(c && c.on && c.list && c.list.length); };
App.colorsCfg = function () { const c = this.prefs.colors || (this.prefs.colors = { list: [], on: 0, shades: 1 }); c.list = (c.list || []).slice(0, 5); return c; };
App.saveColors = function () { this.savePrefs(); this.paintColorChip(); };
App.paintColorChip = function () {
  const b = $('#bColors'); if (!b) return; const c = this.colorsCfg(), on = this.colorsOn();
  b.hidden = !on; b.innerHTML = ''; if (!on) return;
  b.append(...c.list.map(x => el('i', { style: 'background:' + x })));
  b.title = 'New pieces use your ' + c.list.length + (c.list.length == 1 ? ' colour' : ' colours') + '. Click to change.';
};
App.recolorNow = function () {
  if (!this.colorsCfg().list.length) return toast('Add a colour first.');
  if (this.doc.locks['S:palettes']) return toast('This piece’s palettes are locked. Unlock them in Colour → Project palettes first.');
  Model.applyColors(this.doc, this.prefs.colors, rngNow()); this.commit(); this.rebuild(); this.touch();
};
App.openColors = function () { if (this.isMobile()) this.prefs.tabM = 'palette'; else this.prefs.tabR = 'palette'; this.prefs.sec['pal-mine'] = true; this.savePrefs(); this.showTabs(); this.rebuild(['palette']); };
{
  const base = App.panels.palette;
  App.panels.palette = p => {
    const c = App.colorsCfg(), on = App.colorsOn(), re = () => { App.saveColors(); App.rebuild(['palette']); };
    const rows = c.list.map((hex, i) => el('div', { class: 'row mycol' },
      colorCtl(() => c.list[i], v => { c.list[i] = v; App.paintColorChip(); }, () => { App.saveColors(); App.rebuild(['palette']); }),
      ib('x', 'Remove this colour', () => { c.list.splice(i, 1); if (!c.list.length) c.on = 0; re(); })));
    const add = () => {
      if (c.list.length >= 5) return;
      let next = '#f2a65a';
      if (c.list.length) { const [L, C, H] = Color.rgb2oklch(Color.hex2rgb(c.list[c.list.length - 1])); next = Color.oklchHex(L > .5 ? Math.max(.25, L - .35) : Math.min(.85, L + .35), Math.max(C, .08), (H + 150) % 360); }
      c.list.push(next); re();
    };
    const fromPal = () => {
      const pal = App.doc.palettes[App.palSel], seen = [];
      pal.stops.forEach(s => { const a = Color.rgb2oklab(Color.hex2rgb(s.c)); if (!seen.some(q => Math.hypot(q.a[0] - a[0], q.a[1] - a[1], q.a[2] - a[2]) < .06)) seen.push({ c: s.c, a }); });
      if (seen.length > 5) { const pick = []; for (let k = 0; k < 5; k++) pick.push(seen[Math.round(k * (seen.length - 1) / 4)]); seen.length = 0; seen.push(...pick); }
      c.list = seen.map(s => s.c.toLowerCase()); re(); toast('Took ' + c.list.length + ' colours from “' + pal.name + '”');
    };
    const drop = async () => { try { const r = await new EyeDropper().open(); if (r && r.sRGBHex) { if (c.list.length >= 5) c.list[4] = r.sRGBHex; else c.list.push(r.sRGBHex); re(); } } catch (e) { } };
    const lockBtn = el('button', { class: 'btn' + (on ? ' on' : ''), 'aria-pressed': on, id: 'myLock', html: icon(on ? 'lock' : 'unlock') + '<span>' + (on ? 'Locked in for new pieces' : 'Lock in for new pieces') + '</span>',
      onclick: () => { if (!c.list.length) return toast('Add at least one colour first.'); c.on = c.on ? 0 : 1; re(); toast(c.on ? 'Surprise me, styles and Evolve now use your colours' : 'New pieces use random palettes again'); } });
    if (on) lockBtn.style.cssText = 'color:var(--lock);border-color:var(--lock);background:color-mix(in srgb,var(--lock) 14%,transparent)';
    const mode = el('div', { class: 'chips', role: 'radiogroup', 'aria-label': 'How strictly to use your colours' }, [[0, 'Exactly these'], [1, 'These plus their shades']].map(([v, t]) =>
      el('button', { class: 'chip' + ((c.shades ? 1 : 0) == v ? ' on' : ''), role: 'radio', 'aria-checked': (c.shades ? 1 : 0) == v, text: t, onclick: () => { c.shades = v; re(); } })));
    let sample = null;
    if (c.list.length) { const pal = Model.colorPalette({ ...c }, Model.H(mulberry(7)), 0); sample = el('div', { class: 'mysample', title: 'One palette built from your colours', style: 'background:' + Color.cssGradient(pal) }); }
    const body = [
      el('p', { class: 'hint', text: 'Pick one to five colours and lock them in. Surprise me, every style and the evolution lab then build each new piece from them.' }),
      ...rows,
      c.list.length < 5 ? el('div', { class: 'btnrow' }, el('button', { class: 'btn', html: icon('plus') + '<span>Add colour</span>', id: 'myAdd', onclick: add }),
        el('button', { class: 'btn', text: 'From current palette', title: 'Take up to five colours from the palette selected below', onclick: fromPal }),
        window.EyeDropper ? el('button', { class: 'btn', text: 'Pick from screen', onclick: drop }) : null) : el('p', { class: 'hint', text: 'Five colours is the most.' }),
      c.list.length ? mode : null,
      c.list.length ? el('p', { class: 'hint', text: c.list.length == 1 ? 'With one colour, its darker and lighter shades are always included.' : c.shades ? 'Adds deeper and paler tones of your colours for depth and lighting. No new hues.' : 'Only your colours and the blends between them. Shine, shadow and glow can still lighten or darken them.' }) : null,
      sample,
      c.list.length ? el('div', { class: 'btnrow' }, lockBtn, el('button', { class: 'btn', text: 'Recolour this piece', onclick: () => App.recolorNow() })) : null
    ].filter(Boolean);
    const sec = section({ id: 'pal-mine', title: on ? 'Your colours · locked in' : 'Your colours' }, body);
    p.append(sec);
    base(p);
  };
}
