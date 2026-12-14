/* Auralith — dock panels: layers, layer inspector, palette, light, modulators, effects, canvas, styles. */
const rngNow = () => mulberry((Date.now() ^ (Math.random() * 1e9)) >>> 0);
const palCss = (doc, L) => L.colorMode ? L.solid : Color.cssGradient(doc.palettes[L.palette] || doc.palettes[0]);

/* ---------- layers ---------- */
App.addLayer = function (type) {
  const d = this.doc, L = Model.layer(type, type == 'graph' ? { relief: .5 } : {}, { palette: 0, mat: type == 'graph' ? 'Satin' : undefined });
  if (d.layers.length && TYPES[type].alpha !== true && !['gradient'].includes(type)) { /* full-field layers keep full opacity */ }
  const i = d.layers.findIndex(l => l.id == this.sel); d.layers.splice(i < 0 ? d.layers.length : i + 1, 0, L); this.sel = L.id;
  this.prefs.tabR = 'layer'; if (innerWidth <= 980) this.prefs.tabM = 'layer'; this.showTabs(); this.commit(); this.rebuild(); this.touch();
};
App.moveLayer = function (id, to) { const a = this.doc.layers, i = a.findIndex(l => l.id == id); if (i < 0) return; const [L] = a.splice(i, 1); a.splice(clamp(to, 0, a.length), 0, L); this.commit(); this.rebuild(['layers']); this.touch(); };
App.dupLayer = function () { const L = this.layer(); if (!L) return; const n = Model.clone(L); n.id = Model.uid(); n.name = L.name + ' copy'; const a = this.doc.layers; a.splice(a.indexOf(L) + 1, 0, n); this.sel = n.id; this.commit(); this.rebuild(); this.touch(); };
App.delLayer = function () { const L = this.layer(); if (!L) return; const a = this.doc.layers, i = a.indexOf(L); a.splice(i, 1); for (const k in this.doc.locks) if (k.includes(':' + L.id)) delete this.doc.locks[k]; this.sel = a.length ? a[Math.max(0, i - 1)].id : null; this.commit(); this.rebuild(); this.touch(); toast('Layer deleted', { action: 'Undo', fn: () => this.undo() }); };
App.panels.layers = p => {
  const d = App.doc, sl = d.locks['S:layers'];
  const addBtn = el('button', { class: 'btn', html: icon('plus') + '<span>Add layer</span>', onclick: e => popover(e.currentTarget, pp => { pp.style.width = '290px'; Object.keys(TYPES).forEach(t => pp.append(menuItem(TYPES[t].name, TYPES[t].desc, () => App.addLayer(t)))); }) });
  const lockS = ib(sl ? 'lock' : 'unlock', 'Lock the layer stack: Surprise me keeps these layers and only changes their unlocked values', () => { Model.Lock.toggle(d, 'S:layers'); App.commit(); App.rebuild(['layers']); }, sl ? 'on' : ''); if (sl) lockS.style.color = 'var(--lock)';
  p.append(el('div', { class: 'lbar' }, addBtn, el('span', { class: 'sp' }), ib('copy', 'Duplicate layer (Ctrl+D)', () => App.dupLayer()), ib('up', 'Move up', () => { const i = d.layers.findIndex(l => l.id == App.sel); App.moveLayer(App.sel, i + 1); }), ib('down', 'Move down', () => { const i = d.layers.findIndex(l => l.id == App.sel); App.moveLayer(App.sel, i - 1); }), ib('trash', 'Delete layer (Del)', () => App.delLayer()), lockS));
  const list = el('div', { id: 'layerList', role: 'listbox', 'aria-label': 'Layers, top first' }); p.append(list);
  if (!d.layers.length) list.append(el('div', { class: 'empty', text: 'No layers yet. Add one, or press Surprise me.' }));
  [...d.layers].reverse().forEach(L => {
    const row = el('div', { class: 'ly' + (L.id == App.sel ? ' sel' : '') + (L.visible ? '' : ' hid'), role: 'option', 'aria-selected': L.id == App.sel, tabindex: 0, 'data-id': L.id });
    const grip = el('span', { class: 'grip', html: icon('grip'), title: 'Drag to reorder' });
    const nm = el('b', { text: L.name });
    const modN = Object.keys(L.mod).filter(k => L.mod[k].some(x => x)).length;
    row.append(grip, el('span', { class: 'glyph', style: 'background:' + palCss(d, L) }),
      el('span', { class: 'nm' }, nm, el('span', { text: TYPES[L.type].name + ' · ' + BLEND_MODES[L.blend] + ' · ' + Math.round(L.p.opacity * 100) + '%' + (modN ? ' · ~' + modN : '') })),
      ib('solo', 'Solo', () => { L.solo = !L.solo; App.commit(); App.rebuild(['layers']); App.touch(); }, L.solo ? 'on' : ''),
      ib(d.locks['L:' + L.id] ? 'lock' : 'unlock', 'Lock layer against randomising', () => { Model.Lock.toggle(d, 'L:' + L.id); App.commit(); App.rebuild(['layers', 'layer']); }, d.locks['L:' + L.id] ? 'on' : ''),
      ib(L.visible ? 'eye' : 'eyeoff', 'Show / hide', () => { L.visible = !L.visible; App.commit(); App.rebuild(['layers']); App.touch(); }));
    if (d.locks['L:' + L.id]) row.children[4].style.color = 'var(--lock)';
    const pick = () => { App.sel = L.id; App.rebuild(['layers', 'layer']); };
    row.onclick = pick; row.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); pick(); } };
    row.ondblclick = () => { const inp = el('input', { class: 'txt', value: L.name, 'aria-label': 'Layer name' }); nm.replaceWith(inp); inp.focus(); inp.select(); const ok = () => { L.name = inp.value.trim() || L.name; App.commit(); App.rebuild(['layers', 'layer']); }; inp.onblur = ok; inp.onkeydown = e => { e.stopPropagation(); if (e.key == 'Enter') inp.blur(); }; inp.onclick = e => e.stopPropagation(); };
    grip.onpointerdown = e => {
      e.preventDefault(); e.stopPropagation(); grip.setPointerCapture(e.pointerId); let tgt = null, after = false;
      const mv = ev => { $$('.ly', list).forEach(r => r.classList.remove('drop-a', 'drop-b')); const rows = $$('.ly', list); tgt = null; for (const r of rows) { const b = r.getBoundingClientRect(); if (ev.clientY >= b.top - 2 && ev.clientY <= b.bottom + 2) { tgt = r; after = ev.clientY > b.top + b.height / 2; r.classList.add(after ? 'drop-b' : 'drop-a'); break; } } };
      const up = () => { grip.removeEventListener('pointermove', mv); grip.removeEventListener('pointerup', up); if (!tgt || tgt.dataset.id == L.id) { $$('.ly', list).forEach(r => r.classList.remove('drop-a', 'drop-b')); return; } const a = d.layers, from = a.indexOf(L); a.splice(from, 1); let ti = a.findIndex(l => l.id == tgt.dataset.id); a.splice(after ? ti : ti + 1, 0, L); App.commit(); App.rebuild(['layers']); App.touch(); };
      grip.addEventListener('pointermove', mv); grip.addEventListener('pointerup', up);
    };
    list.append(row);
  });
};
App.refreshLayers = function () { clearTimeout(this._rl); this._rl = setTimeout(() => { if (!this.drags) this.rebuild(['layers']); }, 250); };

/* ---------- layer inspector ---------- */
App.panels.layer = p => {
  const d = App.doc, L = App.layer();
  if (!L) { p.append(el('div', { class: 'empty' }, 'Select a layer to edit it.', el('div', { class: 'btnrow', style: 'justify-content:center;margin-top:12px' }, el('button', { class: 'btn', text: 'Add a layer', onclick: e => popover(e.currentTarget, pp => Object.keys(TYPES).forEach(t => pp.append(menuItem(TYPES[t].name, TYPES[t].desc, () => App.addLayer(t))))) })))); return; }
  const T = TYPES[L.type], rebuild = () => App.rebuild(['layer', 'layers']);
  const sig = () => T.all.map(x => !x.show || x.show(L.p) ? 1 : 0).join(''), sig0 = sig();
  const C = g => ({ obj: L.p, layer: L, showMods: true, rebuild, onset: (def) => { if (def.g == 'mat') L.mat = 'Custom'; } });
  const rows = g => T.all.filter(x => x.g == g && x.id != 'opacity' && (!x.show || x.show(L.p))).map(x => { const c = C(g); c.lockKey = 'P:' + L.id + ':' + x.id; const r = paramRow(x, c); const f = r.querySelector('.fld'); if (f) f.addEventListener('pointerup', () => setTimeout(() => { if (sig() != sig0) rebuild(); }, 0)); return r; });
  const name = el('input', { class: 'txt', value: L.name, 'aria-label': 'Layer name', id: 'lyName' }); name.onchange = () => { L.name = name.value.trim() || L.name; App.commit(); App.rebuild(['layers']); };
  const tsel = el('select', { 'aria-label': 'Generator', id: 'lyType' }, Object.keys(TYPES).map(t => el('option', { value: t, text: TYPES[t].name, selected: t == L.type })));
  tsel.onchange = () => { const old = TYPES[L.type], nt = TYPES[tsel.value]; if (L.name == old.name) L.name = nt.name; old.params.forEach(x => { delete L.p[x.id]; delete L.mod[x.id]; }); L.type = tsel.value; nt.params.forEach(x => L.p[x.id] = x.def); if (nt.graph) { L.graph = L.graph || Graph.template('Marble veins'); } else delete L.graph; App.commit(); App.rebuild(); App.touch(); };
  const bsel = el('select', { 'aria-label': 'Blend mode', id: 'lyBlend' }, BLEND_MODES.map((t, i) => el('option', { value: i, text: t, selected: i == L.blend }))); bsel.onchange = () => { L.blend = +bsel.value; App.commit(); App.touch(); };
  const oc = C('mask'); oc.lockKey = 'P:' + L.id + ':opacity';
  p.append(el('div', { class: 'lhead' },
    el('div', { class: 'row' }, lockBtn('L:' + L.id, 'Lock the whole layer against randomising'), name),
    el('div', { class: 'row' }, el('span', { class: 'lk ph' }), el('span', { class: 'lab', text: 'Generator' }), tsel),
    el('div', { class: 'row' }, el('span', { class: 'lk ph' }), el('span', { class: 'lab', text: 'Blend' }), bsel),
    paramRow(T.byId.opacity, oc),
    el('div', { class: 'row' }, el('span', { class: 'lk ph' }), mkField({ label: 'Seed', min: 0, max: 99999, int: true, nofill: true, get: () => L.seed, set: v => { L.seed = v; App.touch(); }, done: () => App.commit() }), ib('dice', 'New seed (R)', () => { L.seed = Math.floor(Math.random() * 99999); App.commit(); App.rebuild(['layer']); App.touch(); }))));
  const rnd = g => () => { Model.randomizeLayer(d, L, rngNow(), [g]); if (g == 'color' && App.colorsOn()) L.p.hue = 0; App.commit(); App.rebuild(['layer', 'layers']); App.touch(); };
  p.append(section({ id: 'ly-gen', title: T.name, lockKey: 'Q:' + L.id + ':gen', onRand: rnd('gen') }, [el('p', { class: 'hint', text: T.desc + '.' }), ...(T.graph ? [el('div', { class: 'btnrow' }, el('button', { class: 'btn pri', html: icon('nodes') + '<span>Open node editor</span>', onclick: () => App.nodes.openFor(L) })), el('p', { class: 'hint', text: L.graph.nodes.length + ' nodes, ' + L.graph.links.length + ' connections. The dice jitters every node value and keeps the wiring.' })] : rows('gen'))]));
  p.append(section({ id: 'ly-xf', title: 'Transform & warp', open: false, lockKey: 'Q:' + L.id + ':xf', onRand: rnd('xf') }, rows('xf')));
  const src = el('select', { 'aria-label': 'Colour source', id: 'lySrc' }, ['Palette', 'Solid colour'].map((t, i) => el('option', { value: i, text: t, selected: i == L.colorMode }))); src.onchange = () => { L.colorMode = +src.value; App.commit(); rebuild(); App.touch(); };
  const colRows = [el('div', { class: 'row' }, el('span', { class: 'lk ph' }), el('span', { class: 'lab', text: 'Source' }), src)];
  if (L.colorMode) colRows.push(el('div', { class: 'row' }, el('span', { class: 'lk ph' }), el('span', { class: 'lab', text: 'Colour' }), colorCtl(() => L.solid, v => { L.solid = v; App.touch(); }, () => { App.commit(); })));
  else { const ps = el('select', { 'aria-label': 'Palette', id: 'lyPal' }, d.palettes.map((pl, i) => el('option', { value: i, text: (i + 1) + ' · ' + pl.name, selected: i == L.palette }))); ps.onchange = () => { L.palette = +ps.value; App.commit(); rebuild(); App.touch(); };
    colRows.push(el('div', { class: 'row' }, el('span', { class: 'lk ph' }), el('span', { class: 'lab', text: 'Palette' }), ps), el('div', { style: 'height:10px;border-radius:4px;margin:0 0 3px 21px;border:1px solid #0007;background:' + Color.cssGradient(d.palettes[L.palette] || d.palettes[0]) })); }
  p.append(section({ id: 'ly-color', title: 'Colour mapping', lockKey: 'Q:' + L.id + ':color', onRand: rnd('color') }, [...colRows, ...rows('color')]));
  const ms = el('select', { 'aria-label': 'Material preset', id: 'lyMat' }, [...Object.keys(MATERIALS), 'Custom'].map(t => el('option', { value: t, text: t, selected: t == L.mat }))); ms.onchange = () => { if (ms.value != 'Custom') Model.applyMaterial(L, ms.value); App.commit(); rebuild(); App.touch(); };
  p.append(section({ id: 'ly-mat', title: 'Material', lockKey: 'Q:' + L.id + ':mat' }, [el('div', { class: 'row' }, el('span', { class: 'lk ph' }), el('span', { class: 'lab', text: 'Preset' }), ms), ...rows('mat')]));
  p.append(section({ id: 'ly-mask', title: 'Cut-out & mask', open: false, lockKey: 'Q:' + L.id + ':mask' }, rows('mask')));
  p.append(section({ id: 'ly-shadow', title: 'Drop shadow', open: false, lockKey: 'Q:' + L.id + ':shadow' }, rows('shadow')));
};

/* ---------- palette ---------- */
App.harm = { hue: 220, type: 'Analogous', stops: 5, chroma: .16, lMin: .12, lMax: .92, shape: 'ramp', hueDrift: 12 };
App.panels.palette = p => {
  const d = App.doc; App.palSel = clamp(App.palSel, 0, d.palettes.length - 1); const pal = d.palettes[App.palSel]; App.stopSel = clamp(App.stopSel, 0, pal.stops.length - 1);
  const re = () => App.rebuild(['palette', 'layers', 'layer']), live = () => { App.touch(); }, fin = () => { App.commit(); re(); };
  /* slots */
  const slots = d.palettes.map((pl, i) => el('div', { class: 'pslot' + (i == App.palSel ? ' sel' : ''), role: 'button', tabindex: 0, 'aria-label': 'Palette ' + (i + 1) + ' ' + pl.name, onclick: () => { App.palSel = i; App.stopSel = 0; App.rebuild(['palette']); } }, el('b', { text: i + 1 }), el('span', { class: 'gb', style: 'background:' + Color.cssGradient(pl) }), el('span', { style: 'font-size:11px;color:var(--tx2);width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', text: pl.name })));
  const addP = () => { if (d.palettes.length >= 8) return toast('Up to 8 palettes per project.'); d.palettes.push(App.colorsOn() ? Model.colorPalette(App.prefs.colors, Model.H(rngNow()), d.palettes.length) : Model.randPalette(Model.H(rngNow()), 'vivid')); App.palSel = d.palettes.length - 1; fin(); };
  const dupP = () => { if (d.palettes.length >= 8) return toast('Up to 8 palettes per project.'); const n = Model.clone(pal); n.name += ' copy'; d.palettes.push(n); App.palSel = d.palettes.length - 1; fin(); };
  const delP = () => { if (d.palettes.length < 2) return toast('A project needs at least one palette.'); const i = App.palSel; d.palettes.splice(i, 1); d.layers.forEach(L => { if (L.palette == i) L.palette = 0; else if (L.palette > i) L.palette--; }); if (d.fx.gmapPal >= i && d.fx.gmapPal > 0) d.fx.gmapPal--; App.palSel = Math.max(0, i - 1); fin(); App.touch(); };
  p.append(section({ id: 'pal-slots', title: 'Project palettes', lockKey: 'S:palettes', onRand: () => { if (d.locks['S:palettes']) return toast('Palettes are locked.'); const h = Model.H(rngNow()); d.palettes[App.palSel] = App.colorsOn() ? Model.colorPalette(App.prefs.colors, h, App.palSel + 1) : Model.randPalette(h, h.pick(['night', 'vivid', 'vivid', 'pastel', 'deep'])); fin(); App.touch(); } },
    [...slots, el('div', { class: 'btnrow' }, el('button', { class: 'btn', text: 'New', onclick: addP }), el('button', { class: 'btn', text: 'Duplicate', onclick: dupP }), el('button', { class: 'btn', text: 'Delete', onclick: delP }), el('button', { class: 'btn', text: 'From image…', title: 'Extract a palette from a photo', onclick: () => App.paletteFromImage() }))]));
  /* gradient editor */
  const bar = el('div', { class: 'bar' }), ge = el('div', { class: 'gedit' }, bar), ctl = el('div', { style: 'display:flex;flex-direction:column;gap:3px' });
  const sorted = () => pal.stops.sort((a, b) => a.p - b.p);
  const paintBar = () => { bar.style.background = Color.cssGradient(pal); $$('.pslot.sel .gb', p).forEach(g => g.style.background = Color.cssGradient(pal)); };
  const edited = () => { delete pal.gen; paintBar(); live(); };
  const drawStops = () => {
    $$('.stop', ge).forEach(s => s.remove());
    pal.stops.forEach((s, i) => {
      const b = el('button', { class: 'stop' + (i == App.stopSel ? ' sel' : ''), style: `left:${s.p * 100}%;background:${s.c}`, 'aria-label': 'Colour stop ' + (i + 1) });
      b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); App.stopSel = i; let moved = false; $$('.stop', ge).forEach(x => x.classList.toggle('sel', x == b));
        const mv = ev => { const r = bar.getBoundingClientRect(); s.p = clamp((ev.clientX - r.left) / r.width, 0, 1); b.style.left = s.p * 100 + '%'; if (!moved) { moved = true; App.beginDrag(); } edited(); };
        const up = () => { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); if (moved) App.endDrag(); const cur = s; sorted(); App.stopSel = pal.stops.indexOf(cur); App.commit(); App.rebuild(['palette']); };
        b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); };
      ge.append(b);
    });
  };
  bar.onclick = e => { const r = bar.getBoundingClientRect(), t = clamp((e.clientX - r.left) / r.width, 0, 1); if (pal.stops.length >= 12) return toast('Up to 12 stops.'); const c = Color.rgb2hex(Color.sample(pal, t)); pal.stops.push({ p: t, c }); sorted(); App.stopSel = pal.stops.findIndex(s => s.p == t); delete pal.gen; fin(); App.touch(); };
  const st = pal.stops[App.stopSel], lch = () => Color.rgb2oklch(Color.hex2rgb(st.c));
  const setLch = (i, v) => { const a = lch(); a[i] = v; st.c = Color.oklchHex(a[0], a[1], a[2]); const sb = $$('.stop', ge)[App.stopSel]; if (sb) sb.style.background = st.c; const ci = $('.col', ctl); if (ci) { ci.value = st.c; ci.nextSibling.value = st.c; } edited(); };
  ctl.append(el('div', { class: 'row' }, el('span', { class: 'lab', text: 'Stop ' + (App.stopSel + 1) + ' colour' }), colorCtl(() => st.c, v => { st.c = v; const sb = $$('.stop', ge)[App.stopSel]; if (sb) sb.style.background = v; edited(); }, fin)),
    mkField({ label: 'Position', min: 0, max: 1, dp: 3, get: () => st.p, set: v => { st.p = v; const sb = $$('.stop', ge)[App.stopSel]; if (sb) sb.style.left = v * 100 + '%'; edited(); }, done: () => { sorted(); fin(); } }),
    mkField({ label: 'Lightness (OKLCH)', min: 0, max: 1, dp: 3, get: () => lch()[0], set: v => setLch(0, v), done: fin }),
    mkField({ label: 'Chroma', min: 0, max: .37, dp: 3, get: () => lch()[1], set: v => setLch(1, v), done: fin }),
    mkField({ label: 'Hue', min: 0, max: 360, unit: '°', get: () => lch()[2], set: v => setLch(2, v), done: fin }));
  const all = fn => { pal.stops.forEach(s => { const [L, C, H] = Color.rgb2oklch(Color.hex2rgb(s.c)); const r = fn(L, C, H); s.c = Color.oklchHex(clamp(r[0], 0, 1), Math.max(r[1], 0), (r[2] + 360) % 360); }); delete pal.gen; fin(); App.touch(); };
  const isel = el('select', { 'aria-label': 'Interpolation space', id: 'palInterp' }, [['oklab', 'OKLab (perceptual)'], ['oklch', 'OKLCH (hue arc)'], ['linear', 'Linear light'], ['rgb', 'sRGB'], ['hsv', 'HSV']].map(([v, t]) => el('option', { value: v, text: t, selected: pal.interp == v }))); isel.onchange = () => { pal.interp = isel.value; fin(); App.touch(); };
  const esel = el('select', { 'aria-label': 'Easing', id: 'palEase' }, [['linear', 'Linear'], ['smooth', 'Smooth'], ['step', 'Stepped']].map(([v, t]) => el('option', { value: v, text: t, selected: pal.ease == v }))); esel.onchange = () => { pal.ease = esel.value; fin(); App.touch(); };
  const pn = el('input', { class: 'txt', value: pal.name, 'aria-label': 'Palette name', id: 'palName' }); pn.onchange = () => { pal.name = pn.value.trim() || pal.name; fin(); };
  p.append(section({ id: 'pal-edit', title: 'Gradient editor' }, [el('div', { class: 'row' }, el('span', { class: 'lab', text: 'Name' }), pn), ge, ctl,
    el('div', { class: 'btnrow' }, el('button', { class: 'btn', text: 'Delete stop', onclick: () => { if (pal.stops.length < 2) return; pal.stops.splice(App.stopSel, 1); delete pal.gen; App.stopSel = 0; fin(); App.touch(); } }),
      el('button', { class: 'btn', text: 'Reverse', onclick: () => { pal.stops.forEach(s => s.p = 1 - s.p); sorted(); delete pal.gen; fin(); App.touch(); } }),
      el('button', { class: 'btn', text: 'Distribute', onclick: () => { pal.stops.forEach((s, i) => s.p = pal.stops.length == 1 ? 0 : i / (pal.stops.length - 1)); delete pal.gen; fin(); App.touch(); } }),
      el('button', { class: 'btn', text: 'Sort by lightness', onclick: () => { const ps = pal.stops.map(s => s.p), cs = pal.stops.map(s => s.c).sort((a, b) => Color.rgb2oklab(Color.hex2rgb(a))[0] - Color.rgb2oklab(Color.hex2rgb(b))[0]); pal.stops = ps.map((pp, i) => ({ p: pp, c: cs[i] })); delete pal.gen; fin(); App.touch(); } })),
    el('div', { class: 'row' }, el('span', { class: 'lab', text: 'Blend in' }), isel), el('div', { class: 'row' }, el('span', { class: 'lab', text: 'Easing' }), esel),
    el('div', { class: 'btnrow' }, el('button', { class: 'btn', text: 'Hue −15°', onclick: () => all((L, C, H) => [L, C, H - 15]) }), el('button', { class: 'btn', text: 'Hue +15°', onclick: () => all((L, C, H) => [L, C, H + 15]) }),
      el('button', { class: 'btn', text: 'Lighter', onclick: () => all((L, C, H) => [L + .04, C, H]) }), el('button', { class: 'btn', text: 'Darker', onclick: () => all((L, C, H) => [L - .04, C, H]) }),
      el('button', { class: 'btn', text: 'More chroma', onclick: () => all((L, C, H) => [L, C * 1.15 + .004, H]) }), el('button', { class: 'btn', text: 'Less chroma', onclick: () => all((L, C, H) => [L, C * .85, H]) }))]));
  setTimeout(() => { paintBar(); drawStops(); }, 0);
  /* harmony */
  const hg = pal.gen ? pal.gen : App.harm, wheel = el('canvas', { id: 'wheel', width: 264, height: 264, style: 'width:132px;height:132px', role: 'img', 'aria-label': 'Hue wheel showing the harmony' });
  const drawWheel = () => { const c = wheel.getContext('2d'), R = 132; c.clearRect(0, 0, 264, 264);
    for (let a = 0; a < 360; a += 3) { c.beginPath(); c.strokeStyle = Color.oklchHex(.72, .15, a); c.lineWidth = 30; c.arc(R, R, 106, (a - 1.6) * Math.PI / 180 * -1, (a + 1.6) * Math.PI / 180 * -1, true); c.stroke(); }
    (HARMONIES[hg.type] || [0]).forEach((o, i) => { const a = -(hg.hue + o) * Math.PI / 180, x = R + Math.cos(a) * 106, y = R + Math.sin(a) * 106; c.beginPath(); c.arc(x, y, i ? 9 : 13, 0, 7); c.fillStyle = Color.oklchHex(.72, .17, hg.hue + o); c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 1.5; c.strokeStyle = '#000'; c.stroke(); if (i) { c.beginPath(); c.moveTo(R, R); c.lineTo(x, y); c.strokeStyle = '#fff5'; c.lineWidth = 2; c.stroke(); } });
    const sw = Color.harmony(hg).stops; sw.forEach((s, i) => { c.fillStyle = s.c; const w = 110 / sw.length; c.fillRect(R - 55 + i * w, R - 16, w + 1, 32); }); };
  const applyH = () => { if (d.locks['S:palettes']) return; const n = Color.harmony(hg); pal.stops = n.stops; pal.gen = n.gen; if (/°$/.test(pal.name) || pal.name == 'Palette') pal.name = n.name; App.harm = { ...hg }; paintBar(); drawStops(); drawWheel(); live(); };
  const pick = e => { const r = wheel.getBoundingClientRect(); hg.hue = (Math.atan2(-(e.clientY - r.top - r.height / 2), e.clientX - r.left - r.width / 2) * 180 / Math.PI + 360) % 360; applyH(); $$('.fld', hbox).forEach(f => f._paint && f._paint()); };
  wheel.onpointerdown = e => { wheel.setPointerCapture(e.pointerId); App.beginDrag(); pick(e); const mv = ev => pick(ev), up = () => { wheel.removeEventListener('pointermove', mv); wheel.removeEventListener('pointerup', up); App.endDrag(); fin(); }; wheel.addEventListener('pointermove', mv); wheel.addEventListener('pointerup', up); };
  const hs = el('select', { 'aria-label': 'Harmony', id: 'harmType' }, Object.keys(HARMONIES).map(t => el('option', { value: t, text: t, selected: t == hg.type }))); hs.onchange = () => { hg.type = hs.value; applyH(); fin(); };
  const shs = el('select', { 'aria-label': 'Lightness shape', id: 'harmShape' }, [['ramp', 'Dark → light'], ['reverse', 'Light → dark'], ['arc', 'Dark · light · dark'], ['valley', 'Light · dark · light'], ['flat', 'Even lightness']].map(([v, t]) => el('option', { value: v, text: t, selected: hg.shape == v }))); shs.onchange = () => { hg.shape = shs.value; applyH(); fin(); };
  const hf = (label, key, min, max, o = {}) => mkField({ label, min, max, ...o, get: () => hg[key], set: v => { hg[key] = v; applyH(); }, done: fin });
  const hbox = el('div', { style: 'display:flex;flex-direction:column;gap:3px;flex:1;min-width:0' }, hs, shs, hf('Base hue', 'hue', 0, 360, { unit: '°' }), hf('Stops', 'stops', 2, 9, { int: true }));
  p.append(section({ id: 'pal-harm', title: 'Colour harmony' }, [el('p', { class: 'hint', text: 'Build the selected palette from a harmony rule in OKLCH. Drag the wheel to turn the base hue.' }), el('div', { class: 'wheelwrap' }, wheel, hbox),
    hf('Chroma', 'chroma', 0, .32, { dp: 3 }), hf('Darkest', 'lMin', 0, 1, { dp: 2 }), hf('Lightest', 'lMax', 0, 1, { dp: 2 }), hf('Hue drift', 'hueDrift', -90, 90, { unit: '°' })]));
  setTimeout(drawWheel, 0);
  /* library */
  p.append(section({ id: 'pal-lib', title: 'Library', open: false }, [el('div', { class: 'pgrid' }, PALETTES.map(([n, list]) => { const pl = Color.fromHexList(n, list); return el('button', { class: 'pchip', style: 'background:' + Color.cssGradient(pl), title: n, 'aria-label': 'Use palette ' + n, onclick: () => { if (d.locks['S:palettes']) return toast('Palettes are locked.'); d.palettes[App.palSel] = pl; fin(); App.touch(); } }, el('span', { text: n })); }))]));
  p.append(section({ id: 'pal-bg', title: 'Canvas background', open: false }, [el('div', { class: 'row' }, el('span', { class: 'lab', text: 'Colour' }), colorCtl(() => d.canvas.bg, v => { d.canvas.bg = v; live(); }, () => App.commit())),
    el('div', { class: 'btnrow' }, el('button', { class: 'btn', text: 'Palette start', onclick: () => { d.canvas.bg = Model.palHex(pal, 0); fin(); App.touch(); } }), el('button', { class: 'btn', text: 'Palette end', onclick: () => { d.canvas.bg = Model.palHex(pal, 1); fin(); App.touch(); } }))]));
};

/* ---------- light ---------- */
App.panels.light = p => {
  const d = App.doc, Lg = d.light, pad = el('canvas', { id: 'lightpad', width: 280, height: 280, style: 'width:140px;height:140px', role: 'img', 'aria-label': 'Light direction pad' });
  const pos = (az, e) => { const r = Math.cos(e * Math.PI / 180) * 118, a = az * Math.PI / 180; return [140 + Math.cos(a) * r, 140 - Math.sin(a) * r]; };
  const draw = () => { const c = pad.getContext('2d'); c.clearRect(0, 0, 280, 280); const [kx, ky] = pos(Lg.az, Lg.el), [fx, fy] = pos(Lg.fAz, Lg.fEl);
    const g = c.createRadialGradient(kx, ky, 4, 140, 140, 150); g.addColorStop(0, '#f4f1ea'); g.addColorStop(.45, '#8d8f95'); g.addColorStop(1, '#16171a'); c.fillStyle = g; c.beginPath(); c.arc(140, 140, 132, 0, 7); c.fill();
    c.strokeStyle = '#fff2'; c.lineWidth = 1; [44, 88, 132].forEach(r => { c.beginPath(); c.arc(140, 140, r, 0, 7); c.stroke(); });
    const dot = (x, y, col, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = '#000'; c.stroke(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); };
    dot(fx, fy, Lg.fColor, 9); dot(kx, ky, Lg.color, 13); };
  let grab = null;
  const mv = e => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 280 - 140, y = 140 - (e.clientY - r.top) / r.height * 280; const rr = Math.min(Math.hypot(x, y) / 118, .996), az = Math.atan2(y, x) * 180 / Math.PI, elv = clamp(Math.acos(rr) * 180 / Math.PI, 5, 90);
    if (grab == 'k' && !Model.Lock.sect(d, 'light', 'az')) { Lg.az = az; Lg.el = elv; } else if (grab == 'f') { Lg.fAz = az; Lg.fEl = elv; } draw(); $$('.fld', p).forEach(f => f._paint && f._paint()); App.touch(); };
  pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 280, y = (e.clientY - r.top) / r.height * 280, [fx, fy] = pos(Lg.fAz, Lg.fEl); grab = Math.hypot(x - fx, y - fy) < 22 ? 'f' : 'k'; App.beginDrag(); mv(e); const up = () => { pad.removeEventListener('pointermove', mv); pad.removeEventListener('pointerup', up); App.endDrag(); App.commit(); }; pad.addEventListener('pointermove', mv); pad.addEventListener('pointerup', up); };
  p.append(el('div', { class: 'pad', style: 'display:flex;gap:12px;align-items:center;border-bottom:1px solid var(--line)' }, pad, el('p', { class: 'hint', style: 'margin:0' }, 'Drag the large dot to aim the key light and the small dot for the fill. The centre is straight on; the rim is a grazing angle. Lighting affects layers whose material has Lighting above zero.')));
  setTimeout(draw, 0);
  const groups = {}; LIGHT.forEach(x => (groups[x.g] = groups[x.g] || []).push(x));
  Object.keys(groups).forEach((g, i) => p.append(section({ id: 'lt-' + i, title: g, lockKey: i == 0 ? 'S:light' : null, onRand: i == 0 ? () => { Model.randomizeList(d, Lg, LIGHT, 'light', rngNow()); const h = Model.H(rngNow()); if (!Model.Lock.sect(d, 'light', 'az')) { Lg.az = h.R(-180, 180); Lg.el = h.R(30, 70); } App.commit(); App.rebuild(['light']); App.touch(); } : null },
    groups[g].map(x => paramRow(x, { obj: Lg, lockKey: 'G:' + x.id, onset: () => draw(), rebuild: () => App.rebuild(['light']) })))));
};

/* ---------- modulators ---------- */
App.drawModThumb = function (k) { const c = $('#mth' + k); if (!c) return; try { const px = this.E.modPixels(this.doc, k, 160, 90, this.doc.canvas.time), id = new ImageData(160, 90); for (let y = 0; y < 90; y++) id.data.set(px.subarray((89 - y) * 640, (90 - y) * 640), y * 640); c.getContext('2d').putImageData(id, 0, 0); } catch (e) { console.error(e); } };
App.panels.mod = p => {
  const d = App.doc;
  p.append(el('div', { class: 'pad', style: 'border-bottom:1px solid var(--line)' }, el('p', { class: 'hint', style: 'margin:0' }, 'Modulators are four greyscale fields laid over the image. Any layer value with a ', el('span', { html: icon('wave'), style: 'display:inline-block;width:12px;height:12px;color:var(--mod);vertical-align:-2px' }), ' button can be driven by them, so it changes from place to place: thicker lines toward the centre, rougher metal in the corners, colour that drifts along a ramp.')));
  d.mods.forEach((m, k) => {
    const routes = []; d.layers.forEach(L => { for (const id in L.mod) { const a = L.mod[id][k]; if (a) routes.push(el('button', { class: 'chip on', title: 'Remove this route', text: L.name + ' › ' + TYPES[L.type].byId[id].label + ' ' + (a > 0 ? '+' : '') + a.toFixed(2) + ' ×', onclick: () => { L.mod[id][k] = 0; if (!L.mod[id].some(x => x)) delete L.mod[id]; App.commit(); App.rebuild(['mod', 'layer', 'layers']); App.touch(); } })); } });
    const th = el('canvas', { class: 'mthumb', id: 'mth' + k, width: 160, height: 90, role: 'img', 'aria-label': 'Preview of modulator ' + (k + 1) });
    p.append(section({ id: 'mod-' + k, title: 'M' + (k + 1) + ' · ' + MODM.type.opts[m.type] + (routes.length ? '  (' + routes.length + ')' : ''), open: k == 0 || routes.length > 0, lockKey: k == 0 ? 'S:mods' : null,
      onRand: () => { const h = Model.H(rngNow()); MODDEF.forEach(x => { if (x.k == 'f' && !x.norand && !Model.Lock.mod(d, k, x.id)) m[x.id] = x.r ? h.R(x.r[0], x.r[1]) : h.R(x.min, x.max) * (x.id == 'ox' || x.id == 'oy' ? .3 : 1); }); App.commit(); App.rebuild(['mod']); App.touch(); } },
      [el('div', { class: 'grid2', style: 'align-items:start' }, th, el('div', { class: 'chips' }, routes.length ? routes : el('span', { class: 'hint', text: 'Not driving anything yet. Open a layer and press ~ on a value.' }))),
      ...MODDEF.map(x => paramRow(x, { obj: m, lockKey: 'M:' + k + ':' + x.id, onset: () => App.drawModThumb(k), rebuild: () => App.rebuild(['mod']) }))]));
    setTimeout(() => App.drawModThumb(k), 30 + k * 20);
  });
};

/* ---------- effects ---------- */
App.panels.fx = p => {
  const d = App.doc, groups = {}; FX.forEach(x => (groups[x.g] = groups[x.g] || []).push(x));
  const sl = d.locks['S:fx'];
  p.append(el('div', { class: 'lbar' }, el('span', { style: 'font:600 11px var(--f-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--tx2);padding-left:4px', text: 'Finishing' }), el('span', { class: 'sp' }),
    ib('reset', 'Reset all effects', () => { FX.forEach(x => { if (!Model.Lock.sect(d, 'fx', x.id)) d.fx[x.id] = x.def; }); App.commit(); App.rebuild(['fx']); App.touch(); }),
    ib('dice', 'Randomise unlocked effects', () => { Model.randomizeList(d, d.fx, FX, 'fx', rngNow()); App.commit(); App.rebuild(['fx']); App.touch(); }),
    (() => { const b = ib(sl ? 'lock' : 'unlock', 'Lock all effects against randomising', () => { Model.Lock.toggle(d, 'S:fx'); App.commit(); App.rebuild(['fx']); }, sl ? 'on' : ''); if (sl) b.style.color = 'var(--lock)'; return b; })()));
  Object.keys(groups).forEach(g => p.append(section({ id: 'fx-' + g, title: g, open: ['Tone', 'Bloom', 'Grain', 'Vignette'].includes(g), onReset: () => { groups[g].forEach(x => { if (!Model.Lock.sect(d, 'fx', x.id)) d.fx[x.id] = x.def; }); App.commit(); App.rebuild(['fx']); App.touch(); } },
    groups[g].map(x => paramRow(x, { obj: d.fx, lockKey: 'F:' + x.id, rebuild: () => App.rebuild(['fx']) })))));
};

/* ---------- canvas / output ---------- */
const MON_TEMPLATES = {
  'Dual 1080p': [[1920, 1080, 0, 0], [1920, 1080, 1920, 0]], 'Dual 1440p': [[2560, 1440, 0, 0], [2560, 1440, 2560, 0]], 'Dual 4K': [[3840, 2160, 0, 0], [3840, 2160, 3840, 0]],
  'Triple 1080p': [[1920, 1080, 0, 0], [1920, 1080, 1920, 0], [1920, 1080, 3840, 0]], 'Triple 1440p': [[2560, 1440, 0, 0], [2560, 1440, 2560, 0], [2560, 1440, 5120, 0]],
  'Laptop below 1440p': [[2560, 1440, 0, 0], [1920, 1200, 320, 1440]], 'Ultrawide + portrait 1080p': [[3440, 1440, 0, 240], [1080, 1920, 3440, 0]], '4K + portrait 1440p': [[3840, 2160, 0, 200], [1440, 2560, 3840, 0]],
  '1440p flanked by portraits': [[1080, 1920, 0, 0], [2560, 1440, 1080, 240], [1080, 1920, 3640, 0]], '2 × 2 video wall 1080p': [[1920, 1080, 0, 0], [1920, 1080, 1920, 0], [1920, 1080, 0, 1080], [1920, 1080, 1920, 1080]]
};
App.setRes = function (w, h, label) { const c = this.doc.canvas; c.w = clamp(Math.round(w), 16, 32768); c.h = clamp(Math.round(h), 16, 32768); c.label = label || 'Custom'; this.view.fit = true; this.commit(); this.rebuild(['canvas']); this.touch(); };
App.panels.canvas = p => {
  const d = App.doc, c = d.canvas, m = d.monitors, sz = App.size(), re = () => App.rebuild(['canvas']);
  /* resolution */
  const flt = el('input', { class: 'txt', placeholder: 'Filter: 4k, ultrawide, 1440, phone…', 'aria-label': 'Filter resolutions', id: 'resFilter', value: App._resQ || '' });
  const list = el('div', { class: 'reslist', role: 'listbox', 'aria-label': 'Resolution presets' });
  const fill = () => { list.innerHTML = ''; const q = (flt.value || '').toLowerCase().trim(); let n = 0;
    RES.forEach(([cat, items]) => { const hit = items.filter(([w, h, name]) => !q || (cat + ' ' + name + ' ' + w + 'x' + h + ' ' + w + '×' + h).toLowerCase().includes(q)); if (!hit.length) return; list.append(el('h4', { text: cat }));
      hit.forEach(([w, h, name]) => { n++; list.append(el('button', { class: c.w == w && c.h == h && !m.enabled ? 'on' : '', role: 'option', onclick: () => { if (m.enabled) { m.enabled = false; } App.setRes(w, h, name); } }, w + ' × ' + h, el('span', { text: name }))); }); });
    if (!n) list.append(el('div', { class: 'empty', text: 'No preset matches. Type any size in the fields above.' })); };
  flt.oninput = () => { App._resQ = flt.value; fill(); }; fill();
  const total = RES.reduce((s, r) => s + r[1].length, 0);
  const dim = (label, key) => mkField({ label, min: 16, max: 32768, int: true, unit: ' px', log: true, nofill: true, get: () => m.enabled ? (key == 'w' ? sz.W : sz.H) : c[key], set: v => { if (m.enabled) return; c[key] = v; c.label = 'Custom'; App.view.fit = true; App.touch(); }, done: () => { App.commit(); re(); } });
  p.append(section({ id: 'cv-res', title: 'Resolution' }, [
    m.enabled ? el('p', { class: 'hint', text: 'The canvas spans the monitor layout below (' + sz.W + ' × ' + sz.H + '). Pick a preset to go back to a single screen.' }) : null,
    el('div', { class: 'grid2' }, dim('Width', 'w'), dim('Height', 'h')),
    el('div', { class: 'btnrow' }, el('button', { class: 'btn', html: icon('swap') + '<span>Swap</span>', onclick: () => !m.enabled && App.setRes(c.h, c.w, c.label) }), el('button', { class: 'btn', text: '½×', onclick: () => !m.enabled && App.setRes(c.w / 2, c.h / 2) }), el('button', { class: 'btn', text: '2×', onclick: () => !m.enabled && App.setRes(c.w * 2, c.h * 2) }),
      el('button', { class: 'btn', text: 'This screen', onclick: () => { const r = window.devicePixelRatio || 1; m.enabled = false; App.setRes(Math.round(screen.width * r), Math.round(screen.height * r), 'This screen'); } })),
    flt, list, el('p', { class: 'hint', text: total + ' presets, or any size from 16 to 32,768 px per side. The composition is measured in image heights from the centre, so it re-frames itself for every aspect ratio.' })]));
  /* framing */
  p.append(section({ id: 'cv-view', title: 'Framing', open: false, lockKey: 'S:view', onReset: () => { VIEW.forEach(x => { if (!Model.Lock.sect(d, 'view', x.id)) d.view[x.id] = x.def; }); App.commit(); re(); App.touch(); } },
    VIEW.filter(x => !x.show || x.show(d.view)).map(x => paramRow(x, { obj: d.view, lockKey: 'V:' + x.id, rebuild: re }))));
  /* timeline */
  const tf = mkField({ label: 'Time', min: 0, max: 120, unit: ' s', dp: 2, get: () => c.time % 120, set: v => { c.time = v; App.touch(); App.drawModThumb && [0, 1, 2, 3].forEach(k => App.drawModThumb(k)); }, done: () => App.commit() }); tf.id = 'timeFld';
  p.append(section({ id: 'cv-time', title: 'Timeline', open: false }, [el('p', { class: 'hint', text: 'Layers with a Drift speed and modulators with a Timeline speed move as time advances. Play to explore, stop on the frame you like, then export it.' }),
    el('div', { class: 'row' }, tf, ib(App.playing ? 'pause' : 'play', 'Play / pause (P)', () => App.togglePlay()))]));
  /* monitors */
  const ed = el('canvas', { id: 'monEd', role: 'img', 'aria-label': 'Monitor arrangement' });
  const norm = () => { if (!m.list.length) return; const x0 = Math.min(...m.list.map(a => a.x)), y0 = Math.min(...m.list.map(a => a.y)); m.list.forEach(a => { a.x -= x0; a.y -= y0; }); };
  const drawEd = () => { const r = ed.getBoundingClientRect(); if (!r.width) return; const k = window.devicePixelRatio || 1; ed.width = r.width * k; ed.height = r.height * k; const g = ed.getContext('2d'); g.clearRect(0, 0, ed.width, ed.height); if (!m.list.length) return;
    const s2 = App.size(), sc = Math.min(ed.width / s2.W, ed.height / s2.H) * .86, ox = (ed.width - s2.W * sc) / 2 - s2.ox * sc, oy = (ed.height - s2.H * sc) / 2 - s2.oy * sc; ed._t = { sc, ox, oy, k };
    const cs = getComputedStyle(document.documentElement); m.list.forEach((a, i) => { g.fillStyle = cs.getPropertyValue('--bg3'); g.strokeStyle = i == App._monSel ? cs.getPropertyValue('--acc') : cs.getPropertyValue('--line2'); g.lineWidth = 2 * k; g.beginPath(); g.rect(ox + a.x * sc, oy + a.y * sc, a.w * sc, a.h * sc); g.fill(); g.stroke(); g.fillStyle = cs.getPropertyValue('--tx'); g.font = `500 ${11 * k}px IBM Plex Mono, monospace`; g.textAlign = 'center'; g.fillText((i + 1) + '', ox + (a.x + a.w / 2) * sc, oy + (a.y + a.h / 2) * sc - 2 * k); g.fillStyle = cs.getPropertyValue('--tx2'); g.font = `${9.5 * k}px IBM Plex Mono, monospace`; g.fillText(a.w + '×' + a.h, ox + (a.x + a.w / 2) * sc, oy + (a.y + a.h / 2) * sc + 11 * k); }); };
  ed.onpointerdown = e => { if (!ed._t) return; const r = ed.getBoundingClientRect(), t = ed._t, px = (e.clientX - r.left) * t.k, py = (e.clientY - r.top) * t.k; const i = m.list.findIndex(a => px >= t.ox + a.x * t.sc && px <= t.ox + (a.x + a.w) * t.sc && py >= t.oy + a.y * t.sc && py <= t.oy + (a.y + a.h) * t.sc); if (i < 0) return; App._monSel = i; ed.setPointerCapture(e.pointerId); const a = m.list[i], sx = e.clientX, sy = e.clientY, ax = a.x, ay = a.y, sc = t.sc / t.k;
    const mv = ev => { let nx = ax + (ev.clientX - sx) / sc, ny = ay + (ev.clientY - sy) / sc; const th = 60 / sc / 6;
      m.list.forEach((b, j) => { if (j == i) return; [[b.x + b.w, 0], [b.x - a.w, 0], [b.x, 0], [b.x + b.w - a.w, 0]].forEach(([v]) => { if (Math.abs(nx - v) < th) nx = v; }); [[b.y + b.h], [b.y - a.h], [b.y], [b.y + b.h - a.h]].forEach(([v]) => { if (Math.abs(ny - v) < th) ny = v; }); });
      a.x = Math.round(nx); a.y = Math.round(ny); App.view.fit = true; App.touch(); };
    const up = () => { ed.removeEventListener('pointermove', mv); ed.removeEventListener('pointerup', up); norm(); App.commit(); re(); App.touch(); }; ed.addEventListener('pointermove', mv); ed.addEventListener('pointerup', up); };
  const num = (a, key, min) => { const i = el('input', { class: 'txt', type: 'number', value: a[key], 'aria-label': key, min }); i.onchange = () => { a[key] = clamp(Math.round(+i.value) || 0, min, 32768); norm(); App.view.fit = true; App.commit(); re(); App.touch(); }; return i; };
  const mrows = m.list.map((a, i) => { const nm = el('input', { class: 'txt', value: a.name || 'Monitor ' + (i + 1), 'aria-label': 'Monitor name' }); nm.onchange = () => { a.name = nm.value; App.commit(); App.touch(); }; return el('div', { class: 'monrow' }, nm, num(a, 'w', 16), num(a, 'h', 16), num(a, 'x', -32768), num(a, 'y', -32768), ib('x', 'Remove monitor', () => { m.list.splice(i, 1); norm(); App.commit(); re(); App.touch(); })); });
  const tsel = el('select', { 'aria-label': 'Layout template', id: 'monTpl' }, [el('option', { value: '', text: 'Layout template…' }), ...Object.keys(MON_TEMPLATES).map(t => el('option', { value: t, text: t }))]);
  tsel.onchange = () => { const t = MON_TEMPLATES[tsel.value]; if (!t) return; m.list = t.map(([w, h, x, y], i) => ({ name: 'Monitor ' + (i + 1), w, h, x, y })); m.enabled = true; App.view.fit = true; App.commit(); re(); App.touch(); };
  const msel = el('select', { 'aria-label': 'Composition mode', id: 'monMode' }, [['span', 'One artwork spanning all monitors'], ['independent', 'Each monitor is its own full composition']].map(([v, t]) => el('option', { value: v, text: t, selected: m.mode == v }))); msel.onchange = () => { m.mode = msel.value; App.commit(); re(); App.touch(); };
  const sw = (label, get, set) => { const b = el('button', { class: 'sw' + (get() ? ' on' : ''), role: 'switch', 'aria-checked': !!get(), 'aria-label': label, onclick: () => { set(!get()); App.view.fit = true; App.commit(); re(); App.touch(); } }); return el('div', { class: 'row' }, el('span', { class: 'lab', style: 'flex:1', text: label }), b); };
  p.append(section({ id: 'cv-mon', title: 'Multi-monitor', open: m.enabled }, [
    sw('Compose for several monitors', () => m.enabled, v => { m.enabled = v; }),
    m.enabled ? [msel, m.mode == 'independent' ? sw('Give each monitor its own variation', () => m.vary, v => m.vary = v) : null,
      el('p', { class: 'hint', text: 'Drag monitors to match your desk. Edges snap together; leave a gap to compensate for bezels.' }), ed,
      el('div', { class: 'monrow', style: 'font:500 10px var(--f-mono);color:var(--tx3);padding:2px 0' }, el('span', { text: 'NAME' }), el('span', { text: 'W' }), el('span', { text: 'H' }), el('span', { text: 'X' }), el('span', { text: 'Y' }), el('span')),
      ...mrows,
      el('div', { class: 'btnrow' }, el('button', { class: 'btn', text: '+ Monitor', onclick: () => { const x1 = m.list.length ? Math.max(...m.list.map(a => a.x + a.w)) : 0; m.list.push({ name: 'Monitor ' + (m.list.length + 1), w: 1920, h: 1080, x: x1, y: 0 }); App.view.fit = true; App.commit(); re(); App.touch(); } }),
        el('button', { class: 'btn', text: 'Detect displays', onclick: () => App.detectDisplays() }),
        el('button', { class: 'btn' + (App.prefs.overlay ? ' on' : ''), text: 'Outlines', onclick: () => { App.prefs.overlay = !App.prefs.overlay; App.savePrefs(); re(); App.touch(); } })), tsel] : el('p', { class: 'hint', text: 'Lay out two or more screens, then export one spanned image or a separate file for each monitor.' })].flat()));
  if (m.enabled) setTimeout(drawEd, 0);
  /* export */
  const o = d.out;
  const fs = el('select', { 'aria-label': 'Format', id: 'outFmt' }, [['png', 'PNG (lossless)'], ['jpg', 'JPEG'], ['webp', 'WebP']].map(([v, t]) => el('option', { value: v, text: t, selected: o.format == v }))); fs.onchange = () => { o.format = fs.value; App.commit(); re(); };
  const ss = el('select', { 'aria-label': 'Anti-aliasing', id: 'outSS' }, [[1, 'Standard (1×)'], [2, 'High (2× supersampled)'], [3, 'Ultra (3× supersampled)']].map(([v, t]) => el('option', { value: v, text: t, selected: o.ss == v }))); ss.onchange = () => { o.ss = +ss.value; App.commit(); };
  p.append(section({ id: 'cv-out', title: 'Export' }, [el('div', { class: 'row' }, el('span', { class: 'lab', text: 'Format' }), fs),
    o.format != 'png' ? mkField({ label: 'Quality', min: .3, max: 1, dp: 2, get: () => o.quality, set: v => o.quality = v, done: () => App.commit() }) : null,
    el('div', { class: 'row' }, el('span', { class: 'lab', text: 'Anti-aliasing' }), ss),
    el('div', { class: 'btnrow' }, el('button', { class: 'btn pri', html: icon('dl') + '<span>Export…</span>', onclick: () => App.exportDialog() }), Host.canWallpaper ? el('button', { class: 'btn', html: icon('wall') + '<span>Set as wallpaper</span>', onclick: () => App.setWallpaper() }) : null),
    el('p', { class: 'hint', text: Host.canWallpaper ? 'Exports render in tiles at full resolution, so very large sizes work on modest graphics cards.' : 'Exports render in tiles at full resolution. Setting the desktop wallpaper directly is available in the desktop app.' })]));
};

/* ---------- styles gallery ---------- */
App.thumbs = {};
App.thumbQueue = [];
App.pumpThumbs = function () { if (this._tp || !this.thumbQueue.length) return; this._tp = setTimeout(() => { this._tp = null; const job = this.thumbQueue.shift(); if (job && job.cv.isConnected) { try { const px = this.E.thumb(job.doc, job.w, job.h, job.doc.canvas.time || 0); const id = new ImageData(new Uint8ClampedArray(px.buffer.slice(0)), job.w, job.h); job.cv.getContext('2d').putImageData(id, 0, 0); if (job.key) this.thumbs[job.key] = id; job.done && job.done(); } catch (e) { console.error(e); } } this.pumpThumbs(); }, 30); };
App.queueThumb = function (cv, doc, w, h, key, done) { cv.width = w; cv.height = h; if (key && this.thumbs[key]) { cv.getContext('2d').putImageData(this.thumbs[key], 0, 0); return; } this.thumbQueue.push({ cv, doc, w, h, key, done }); this.pumpThumbs(); };
App.panels.styles = p => {
  const d = App.doc, mine = store.get('styles', []);
  p.append(el('div', { class: 'pad', style: 'border-bottom:1px solid var(--line)' }, el('p', { class: 'hint', style: 'margin:0 0 6px' }, 'Each style is a recipe, so every click makes a new piece in that manner. Locked values and layers carry over.'),
    el('div', { class: 'btnrow' }, el('button', { class: 'btn', text: 'Save current as my style', onclick: () => { const list = store.get('styles', []); list.unshift({ name: d.name + ' · ' + new Date().toLocaleDateString(), doc: d }); store.set('styles', list.slice(0, 24)); App.rebuild(['styles']); toast('Saved to My styles on this device'); } }))));
  if (mine.length) { const g = el('div', { class: 'cards' }); mine.forEach((s, i) => { const cv = el('canvas'); const card = el('button', { class: 'card', title: s.name, onclick: () => { const nd = Model.normalize(Model.clone(s.doc)); nd.canvas = Model.clone(d.canvas); nd.monitors = Model.clone(d.monitors); nd.out = Model.clone(d.out); App.setDoc(nd); } }, cv, el('span', { text: s.name }));
      const wrap = el('div', { style: 'position:relative' }, card, ib('x', 'Remove', () => { const l = store.get('styles', []); l.splice(i, 1); store.set('styles', l); App.rebuild(['styles']); }, 'x')); g.append(wrap); App.queueThumb(cv, Model.normalize(Model.clone(s.doc)), 224, 126, null); });
    p.append(section({ id: 'st-mine', title: 'My styles' }, [g])); g.style.padding = '0'; }
  const g = el('div', { class: 'cards' });
  Object.keys(Model.RECIPES).forEach((id, i) => { const cv = el('canvas'); g.append(el('button', { class: 'card', title: 'New ' + Model.RECIPES[id].name, onclick: () => App.surprise(id) }, cv, el('span', { text: Model.RECIPES[id].name }))); App.queueThumb(cv, Model.fromRecipe(id, Model.rngFor(101 + i * 7)), 224, 126, 'r:' + id); });
  p.append(g);
};
