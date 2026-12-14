/* Auralith — snapshots with hold-to-compare, palette from an image, command palette. */
IC.cam = 'M4 8h3l2-3h6l2 3h3v11H4z M12 10.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z';
IC.cmd = 'M5 7l5 5-5 5 M12 17h7';

/* ---------- snapshots ---------- */
App.shots = store.get('shots', []);
App.takeShot = function () {
  const d = Model.clone(this.doc), t = new Date();
  this.shots.unshift({ id: Model.uid(), name: d.name + ' · ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0'), doc: d });
  this.shots.length = Math.min(this.shots.length, 16); store.set('shots', this.shots); this.rebuild(['shots']); toast('Snapshot saved');
};
{ const base = App.render; App.render = function (q, ss) {
    if (!this.peek) return base.call(this, q, ss);
    const d = this.doc; this.doc = this.peek; try { base.call(this, q, ss); } finally { this.doc = d; } this.showBusy('Comparing with snapshot. Release to return.'); }; }
App.panels.shots = p => {
  p.append(el('div', { class: 'pad', style: 'border-bottom:1px solid var(--line)' }, el('p', { class: 'hint', style: 'margin:0 0 6px' }, 'Keep a version before you experiment. Click a snapshot to go back to it; hold the eye to compare it with what is on the canvas now.'),
    el('div', { class: 'btnrow' }, el('button', { class: 'btn', html: icon('cam') + '<span>Take snapshot</span>', title: 'Take snapshot (S)', onclick: () => App.takeShot() }))));
  if (!App.shots.length) { p.append(el('div', { class: 'empty', text: 'No snapshots yet. They are kept on this device, up to 16.' })); return; }
  const g = el('div', { class: 'cards' });
  App.shots.forEach((s, i) => {
    const cv = el('canvas'), card = el('button', { class: 'card', title: 'Restore ' + s.name, onclick: () => { App.sel = null; App.setDoc(Model.clone(s.doc)); toast('Snapshot restored', { action: 'Undo', fn: () => App.undo() }); } }, cv, el('span', { text: s.name }));
    const cmp = el('button', { class: 'ib cmp', title: 'Hold to compare', 'aria-label': 'Hold to compare with ' + s.name, html: icon('eye') });
    const on = e => { e.preventDefault(); e.stopPropagation(); try { cmp.setPointerCapture(e.pointerId); } catch (x) { } App.peek = Model.normalize(Model.clone(s.doc)); App.touch(); }, off = () => { if (App.peek) { App.peek = null; App.touch(); } };
    cmp.addEventListener('pointerdown', on); cmp.addEventListener('pointerup', off); cmp.addEventListener('pointercancel', off); cmp.addEventListener('click', e => e.stopPropagation());
    cmp.addEventListener('keydown', e => { if ((e.key == ' ' || e.key == 'Enter') && !App.peek) { e.preventDefault(); App.peek = Model.normalize(Model.clone(s.doc)); App.touch(); } }); cmp.addEventListener('keyup', off); cmp.addEventListener('blur', off);
    g.append(el('div', { class: 'shot' }, card, cmp, ib('x', 'Delete snapshot', () => { App.shots.splice(i, 1); store.set('shots', App.shots); delete App.thumbs['s:' + s.id]; App.rebuild(['shots']); }, 'x')));
    App.queueThumb(cv, Model.normalize(Model.clone(s.doc)), 224, 126, 's:' + s.id);
  });
  p.append(g);
};

/* ---------- palette from an image: k-means in OKLab ---------- */
App.paletteFromImage = function () {
  const d = this.doc; if (d.locks['S:palettes']) return toast('Palettes are locked.');
  const inp = el('input', { type: 'file', accept: 'image/*' });
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    try {
      const bm = await createImageBitmap(f), S = 56, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.drawImage(bm, 0, 0, S, S);
      const px = g.getImageData(0, 0, S, S).data, pts = []; for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 128) pts.push(Color.rgb2oklab([px[i] / 255, px[i + 1] / 255, px[i + 2] / 255]));
      if (pts.length < 8) throw new Error('empty');
      const k = clamp(d.palettes[this.palSel].stops.length, 4, 7), sorted = pts.slice().sort((a, b) => a[0] - b[0]);
      let cen = Array.from({ length: k }, (_, i) => sorted[Math.floor((i + .5) / k * sorted.length)].slice());
      for (let it = 0; it < 12; it++) {
        const sum = cen.map(() => [0, 0, 0, 0]);
        pts.forEach(q => { let bi = 0, bd = 1e9; cen.forEach((m, j) => { const dd = (q[0] - m[0]) ** 2 * .6 + (q[1] - m[1]) ** 2 + (q[2] - m[2]) ** 2; if (dd < bd) { bd = dd; bi = j; } }); const s = sum[bi]; s[0] += q[0]; s[1] += q[1]; s[2] += q[2]; s[3]++; });
        cen = cen.map((m, j) => sum[j][3] ? [sum[j][0] / sum[j][3], sum[j][1] / sum[j][3], sum[j][2] / sum[j][3]] : m);
      }
      cen.sort((a, b) => a[0] - b[0]);
      d.palettes[this.palSel] = { name: (f.name.replace(/\.\w+$/, '') || 'From image').slice(0, 24), interp: 'oklab', ease: 'linear', stops: cen.map((m, i) => ({ p: i / (k - 1), c: Color.rgb2hex(Color.oklab2rgb(m).map(Color.clamp01)) })) };
      this.stopSel = 0; this.commit(); this.rebuild(['palette', 'layers', 'layer']); this.touch(); toast('Palette taken from ' + f.name);
    } catch (e) { toast('Could not read colours from that image.', { err: true }); }
  };
  inp.click();
};

/* ---------- command palette ---------- */
App.commands = function () {
  const A = [], add = (label, hint, fn) => A.push({ label, hint, fn, key: (label + ' ' + hint).toLowerCase() }), L = this.layer(), d = this.doc;
  add('Surprise me', 'Space', () => this.surprise()); add('Open the evolution lab', 'E', () => this.lab.open()); add('Toggle the node editor', 'N', () => this.nodes.toggle());
  add('Export…', 'Ctrl E', () => this.exportDialog()); add('Take snapshot', 'S', () => this.takeShot()); add('Save project', 'Ctrl S', () => this.saveProject()); add('Open project…', 'Ctrl O', () => $('#fileIn').click());
  add('Undo', 'Ctrl Z', () => this.undo()); add('Redo', 'Ctrl Shift Z', () => this.redo()); add('Fit canvas to view', 'F', () => this.fit()); add('Zoom to actual pixels', '1', () => this.actual());
  add('Play or pause the timeline', 'P', () => this.togglePlay()); add('Reseed everything', '', () => { d.seed = Math.floor(Math.random() * 99999); this.commit(); this.touch(); });
  add('Palette from an image…', '', () => this.paletteFromImage());
  add('Your colours: choose…', 'colour', () => this.openColors()); if (this.colorsCfg().list.length) { add(this.colorsOn() ? 'Your colours: unlock' : 'Your colours: lock in for new pieces', 'colour', () => { const c = this.colorsCfg(); c.on = c.on ? 0 : 1; this.saveColors(); this.rebuild(['palette']); }); add('Your colours: recolour this piece', 'colour', () => this.recolorNow()); } add('Interface settings', '', () => this.settings()); add('Keyboard shortcuts', '?', () => this.keysHelp());
  if (Host.canWallpaper) add('Set as wallpaper', '', () => this.setWallpaper());
  Object.keys(Model.RECIPES).forEach(id => add('New piece: ' + Model.RECIPES[id].name, 'style', () => this.surprise(id)));
  Object.keys(TYPES).forEach(t => add('Add layer: ' + TYPES[t].name, 'layer', () => this.addLayer(t)));
  if (L) {
    Object.keys(MATERIALS).forEach(m => add('Material: ' + m, L.name, () => { Model.applyMaterial(L, m); this.commit(); this.rebuild(); this.touch(); }));
    BLEND_MODES.forEach((b, i) => add('Blend mode: ' + b, L.name, () => { L.blend = i; this.commit(); this.rebuild(); this.touch(); }));
    if (L.graph) Object.keys(Graph.TEMPLATES).forEach(t => add('Graph template: ' + t, L.name, () => { L.graph = Graph.template(t); this.commit(); this.rebuild(); this.touch(); }));
  }
  PALETTES.forEach(([n]) => add('Palette: ' + n, 'into palette ' + (this.palSel + 1), () => { if (d.locks['S:palettes']) return toast('Palettes are locked.'); d.palettes[this.palSel] = PAL(n); this.commit(); this.rebuild(); this.touch(); }));
  THEMES.forEach(([v, t]) => add('Theme: ' + t, 'interface', () => { this.prefs.ui = v; this.savePrefs(); this.applyTheme(); }));
  RES.forEach(([cat, items]) => items.forEach(([w, h, n]) => add('Canvas: ' + w + ' × ' + h + '  ' + n, cat, () => { d.monitors.enabled = false; this.setRes(w, h, n); })));
  Object.keys(MON_TEMPLATES).forEach(t => add('Monitor layout: ' + t, 'multi-monitor', () => { d.monitors.list = MON_TEMPLATES[t].map(([w, h, x, y], i) => ({ name: 'Monitor ' + (i + 1), w, h, x, y })); d.monitors.enabled = true; this.view.fit = true; this.commit(); this.rebuild(); this.touch(); }));
  return A;
};
App.cmd = function () {
  if (modal.cur) return; const all = this.commands(), M = modal('Commands'); let cur = 0, shown = [];
  const inp = el('input', { class: 'cmdin', placeholder: 'Type to search ' + all.length + ' commands: styles, layers, materials, palettes, sizes…', 'aria-label': 'Search commands', spellcheck: 'false', autocomplete: 'off' }), list = el('div', { class: 'cmdlist', role: 'listbox' });
  const run = c => { M.close(); c.fn(); };
  const draw = () => { const q = inp.value.toLowerCase().trim().split(/\s+/).filter(Boolean); shown = all.filter(c => q.every(w => c.key.includes(w))).slice(0, 80); cur = clamp(cur, 0, Math.max(0, shown.length - 1)); list.innerHTML = '';
    shown.forEach((c, i) => list.append(el('button', { class: 'it' + (i == cur ? ' cur' : ''), role: 'option', 'aria-selected': i == cur, onclick: () => run(c) }, el('b', { text: c.label }), el('span', { text: c.hint }))));
    if (!shown.length) list.append(el('div', { class: 'empty', text: 'Nothing matches.' })); };
  inp.oninput = () => { cur = 0; draw(); };
  inp.onkeydown = e => { e.stopPropagation(); if (e.key == 'ArrowDown' || e.key == 'ArrowUp') { e.preventDefault(); cur = clamp(cur + (e.key == 'ArrowDown' ? 1 : -1), 0, shown.length - 1); draw(); const c = list.children[cur]; c && c.scrollIntoView({ block: 'nearest' }); } else if (e.key == 'Enter') { e.preventDefault(); shown[cur] && run(shown[cur]); } else if (e.key == 'Escape') M.close(); };
  M.body.append(inp, list); draw(); inp.focus(); setTimeout(() => inp.focus(), 0);
};
