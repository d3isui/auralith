/* Auralith — top bar, tabs, evolution lab, export, shortcuts, boot. */
const TABS_L = [['layers', 'Layers'], ['styles', 'Styles'], ['shots', 'Snapshots']], TABS_R = [['layer', 'Layer'], ['palette', 'Colour'], ['light', 'Light'], ['mod', 'Mods'], ['fx', 'Effects'], ['canvas', 'Canvas']];
const TABS_M = [TABS_L[0], ...TABS_R, TABS_L[1], TABS_L[2]];
const slug = s => (s || 'auralith').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'auralith';
App.isMobile = () => matchMedia('(max-width:980px)').matches;
App.showTabs = function () {
  const mob = this.isMobile(), P = this.prefs;
  const mk = (host, tabs, key) => { host.innerHTML = ''; tabs.forEach(([id, label]) => host.append(el('button', { class: 'tab' + (P[key] == id ? ' on' : ''), role: 'tab', 'aria-selected': P[key] == id, text: label, onclick: () => { P[key] = id; this.savePrefs(); this.showTabs(); } }))); };
  mk($('#dockL .tabs'), TABS_L, 'tabL'); mk($('#dockR .tabs'), TABS_R, 'tabR'); mk($('#mtabs'), TABS_M, 'tabM');
  const fresh = [];
  $$('.panel').forEach(p => { const id = p.id.slice(2), on = mob ? P.tabM == id : (P.tabL == id || P.tabR == id); if (on && !p.classList.contains('on')) fresh.push(id); p.classList.toggle('on', on); });
  if (fresh.length && this.doc) this.rebuild(fresh);
  const act = $('#mtabs .tab.on'); if (act && mob) act.scrollIntoView({ block: 'nearest', inline: 'nearest' });
};
{ const base = App.rebuild; App.rebuild = function (only) { const vis = $$('.panel.on').map(p => p.id.slice(2)); base.call(this, only ? only.filter(i => vis.includes(i)) : vis); if (this.nodes.open && (!only || only.includes('layer'))) this.nodes.build(); }; }
{ const base = App.frame; App.frame = function (t) {
    const need = this.doc && this.doc.layers.some(L => L.visible && !this.E.hasProg(L));
    if (need && this.dirty && !this._cmp) { this._cmp = true; this._raf = null; this.showBusy('Compiling shaders…'); this._raf = requestAnimationFrame(() => requestAnimationFrame(t2 => this.frame(t2))); return; }
    this._cmp = false; base.call(this, t); }; }
App.surprise = function (style) { const d = Model.surprise(this.doc, rngNow(), style); if (this.colorsOn()) Model.applyColors(d, this.prefs.colors, rngNow()); this.sel = null; this.setDoc(d); status(d.name); };
App.togglePlay = function () { this.playing = !this.playing; this._lt = 0; if (!this.playing) this.commit(); this.rebuild(['canvas']); const b = $('#bPlay'); if (b) b.innerHTML = icon(this.playing ? 'pause' : 'play'); this.touch(); };
const THEMES = [['graphite', 'Graphite'], ['obsidian', 'Obsidian'], ['midnight', 'Midnight'], ['dusk', 'Dusk'], ['paper', 'Paper'], ['porcelain', 'Porcelain']], THEME_ACC = { paper: '#c9741f', porcelain: '#2f6fd6', dusk: '#eaa0c4' };
App.applyTheme = function () { const r = document.documentElement, P = this.prefs, acc = P.acc == '#f2a65a' && THEME_ACC[P.ui] ? THEME_ACC[P.ui] : P.acc; r.setAttribute('data-ui', P.ui); r.style.setProperty('--acc', acc); r.style.setProperty('--acc-a', acc + '2b'); this.touch(); };
App.hostChanged = function () { this.rebuild(['canvas']); if (Host.canInstall && !store.get('installHint')) { store.set('installHint', 1); toast('Auralith can be installed as a desktop app.', { action: 'Install', fn: () => Host.install.request().catch(() => { }), ms: 9000 }); } };

/* ---------- project files ---------- */
App.saveProject = async function () { try { const r = await Host.save(slug(this.doc.name) + '.auralith.json', new Blob([JSON.stringify(this.doc)], { type: 'application/json' })); if (r) toast('Project saved' + (r.path && r.path.includes('/') ? ' to ' + r.path : '')); } catch (e) { toast(e.message, { err: true }); } };
App.openFile = async function (file) { try { const d = await Exporter.readProject(file); this.sel = null; this.setDoc(d); toast('Opened ' + file.name); } catch (e) { toast(e.message || 'Could not open that file.', { err: true }); } };
App.detectDisplays = async function () {
  let list = null; try { list = await Host.displays(); } catch (e) { }
  if (!list || !list.length) return toast('This view cannot read your display layout. Enter the monitors by hand, or use the desktop app.');
  const x0 = Math.min(...list.map(a => a.x)), y0 = Math.min(...list.map(a => a.y)); list.forEach(a => { a.x -= x0; a.y -= y0; });
  const m = this.doc.monitors;
  if (list.length == 1) { m.enabled = false; this.setRes(list[0].w, list[0].h, list[0].name); return toast('One display found: ' + list[0].w + ' × ' + list[0].h); }
  m.list = list; m.enabled = true; this.view.fit = true; this.commit(); this.rebuild(['canvas']); this.touch(); toast(list.length + ' displays found');
};

/* ---------- export ---------- */
App.exportTasks = function (what, sizes) {
  const d = this.doc, m = d.monitors, sz = this.size(), o = d.out, base = slug(d.name), ext = o.format, time = d.canvas.time, ss = o.ss, T = [];
  const one = (name, job) => T.push({ name: base + '-' + name + '.' + ext, job: { ss, time, ...job } });
  if (what == 'batch') sizes.forEach(([w, h]) => one(w + 'x' + h, { fullW: w, fullH: h }));
  else if (what == 'each') m.list.forEach((mo, i) => m.mode == 'independent' ? one(slug(mo.name || 'monitor-' + (i + 1)) + '-' + mo.w + 'x' + mo.h, { fullW: mo.w, fullH: mo.h, seedOff: m.vary ? i + 1 : 0 }) : one(slug(mo.name || 'monitor-' + (i + 1)) + '-' + mo.w + 'x' + mo.h, { fullW: sz.W, fullH: sz.H, rx: mo.x - sz.ox, ry: mo.y - sz.oy, rw: mo.w, rh: mo.h }));
  else if (m.enabled && m.mode == 'independent') T.push({ name: base + '-span-' + sz.W + 'x' + sz.H + '.' + ext, W: sz.W, H: sz.H, parts: m.list.map((mo, i) => ({ x: mo.x - sz.ox, y: mo.y - sz.oy, job: { ss, time, fullW: mo.w, fullH: mo.h, seedOff: m.vary ? i + 1 : 0 } })) });
  else one((m.enabled ? 'span-' : '') + sz.W + 'x' + sz.H, { fullW: sz.W, fullH: sz.H });
  return T;
};
App.runTasks = async function (tasks, opt, each) {
  let cancel = false; const M = modal('Rendering', { sticky: true }), bar = el('i'), lbl = el('p', { class: 'hint', text: 'Starting…' });
  M.body.append(lbl, el('div', { class: 'prog' }, bar), el('p', { class: 'hint', text: 'Full-resolution tiles are rendered one at a time. Large sizes with heavy generators can take a while; the app stays responsive.' }));
  M.foot.append(el('button', { class: 'btn', text: 'Cancel', onclick: () => { cancel = true; } })); $('.modal .ib', $('#scrim')).style.display = 'none';
  const t0 = performance.now(); let ok = 0;
  try {
    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i], prog = f => { bar.style.width = ((i + f) / tasks.length * 100).toFixed(1) + '%'; lbl.textContent = t.name + ' — ' + Math.round(f * 100) + '%' + (tasks.length > 1 ? '  (' + (i + 1) + ' of ' + tasks.length + ')' : ''); };
      prog(0); await new Promise(r => setTimeout(r, 30));
      const blob = t.video ? await Exporter.video(this.E, t.video.doc, t.video, prog, () => cancel) : t.parts ? await Exporter.composite(this.E, this.doc, t.W, t.H, t.parts, opt, prog, () => cancel) : await Exporter.image(this.E, this.doc, t.job, opt, prog, () => cancel);
      lbl.textContent = 'Saving ' + t.name + '…'; const r = await each(t, blob); if (r !== false) ok++;
    }
    M.close(); this.touch(); return { ok, secs: (performance.now() - t0) / 1000 };
  } catch (e) { M.close(); this.touch(); if (e.message != 'cancelled') { console.error(e); toast(e.message || 'Export failed.', { err: true }); } else toast('Export cancelled'); return null; }
};
App.exportDialog = function () {
  const d = this.doc, m = d.monitors, sz = this.size(), o = d.out, M = modal('Export');
  let what = m.enabled ? 'span' : 'canvas', embed = store.get('embed', true); const vid = store.get('vid', { h: 1080, secs: 8, fps: 30, speed: 1, pingpong: true });
  const moving = d.layers.some(L => L.visible && L.p.drift) || d.mods.some(x => x.speed);
  const vsize = () => { let s = Math.min(1, vid.h / sz.H); s = Math.min(s, 4096 / sz.W); return [Math.max(2, Math.round(sz.W * s / 2) * 2), Math.max(2, Math.round(sz.H * s / 2) * 2)]; }; const picks = new Set(store.get('batch', ['1920x1080', '2560x1440', '3840x2160']));
  const BATCH = [[1920, 1080, 'Full HD'], [2560, 1440, 'QHD'], [3840, 2160, '4K UHD'], [5120, 2880, '5K'], [7680, 4320, '8K UHD'], [1920, 1200, 'WUXGA'], [2560, 1600, 'WQXGA'], [3440, 1440, 'UW-QHD'], [5120, 1440, 'DQHD'], [3840, 1080, 'DFHD'], [2256, 1504, '3:2 laptop'], [1290, 2796, 'Phone'], [2048, 2732, 'Tablet']];
  const body = M.body, draw = () => {
    body.innerHTML = '';
    const opts = m.enabled ? [['span', 'One spanned image', sz.W + ' × ' + sz.H + ' across ' + m.list.length + ' monitors'], ['each', 'One file per monitor', m.list.map(a => a.w + '×' + a.h).join(', ')], ['batch', 'A set of sizes', 'The same artwork re-framed for each']] : [['canvas', 'Current canvas', sz.W + ' × ' + sz.H + ' · ' + (sz.W * sz.H / 1e6).toFixed(1) + ' MP'], ['batch', 'A set of sizes', 'The same artwork re-framed for each']];
    if (Exporter.canVideo()) opts.push(['video', 'Looping video', 'WebM clip of the timeline, for wallpaper apps that play video']);
    body.append(el('div', { role: 'radiogroup', 'aria-label': 'What to export', style: 'display:flex;flex-direction:column;gap:4px;margin-bottom:10px' }, opts.map(([v, t, s]) => el('button', { class: 'pslot' + (what == v ? ' sel' : ''), role: 'radio', 'aria-checked': what == v, style: 'background:none;color:inherit;text-align:left;padding:8px 10px;width:100%', onclick: () => { what = v; draw(); } }, el('span', { style: 'flex:1' }, el('b', { style: 'font:600 12.5px var(--f-ui);color:var(--tx);width:auto;display:block;text-align:left', text: t }), el('span', { class: 'hint', style: 'margin:2px 0 0;display:block', text: s }))))));
    if (what == 'batch') body.append(el('div', { class: 'chips', style: 'margin-bottom:10px' }, BATCH.map(([w, h, n]) => { const k = w + 'x' + h; return el('button', { class: 'chip' + (picks.has(k) ? ' on' : ''), 'aria-pressed': picks.has(k), text: n + ' ' + w + '×' + h, onclick: e => { picks.has(k) ? picks.delete(k) : picks.add(k); e.currentTarget.classList.toggle('on'); store.set('batch', [...picks]); } }); })));
    if (what == 'video') {
      const sv = () => store.set('vid', vid), [vw, vh] = vsize();
      const hs = el('select', { 'aria-label': 'Video height', id: 'xVh' }, [[720, '720p'], [1080, '1080p'], [1440, '1440p'], [2160, '2160p (4K)']].map(([v, t]) => el('option', { value: v, text: t, selected: vid.h == v }))); hs.onchange = () => { vid.h = +hs.value; sv(); draw(); };
      const fp = el('select', { 'aria-label': 'Frames per second', id: 'xFps' }, [24, 30, 60].map(v => el('option', { value: v, text: v + ' fps', selected: vid.fps == v }))); fp.onchange = () => { vid.fps = +fp.value; sv(); draw(); };
      const sw = el('button', { class: 'sw' + (vid.pingpong ? ' on' : ''), role: 'switch', 'aria-checked': !!vid.pingpong, 'aria-label': 'Seamless loop', onclick: () => { vid.pingpong = !vid.pingpong; sv(); draw(); } });
      body.append(el('div', { style: 'display:flex;flex-direction:column;gap:4px' }, el('div', { class: 'row' }, el('span', { class: 'lab', text: 'Size' }), hs), el('div', { class: 'row' }, el('span', { class: 'lab', text: 'Frame rate' }), fp),
        mkField({ label: 'Length', min: 2, max: 30, unit: ' s', dp: 1, get: () => vid.secs, set: v => vid.secs = v, done: () => { sv(); draw(); } }),
        mkField({ label: 'Motion speed', min: .1, max: 4, dp: 2, log: true, get: () => vid.speed, set: v => vid.speed = v, done: sv }),
        el('div', { class: 'row' }, el('span', { class: 'lab', style: 'flex:1', text: 'Seamless loop (eases forward, then back)' }), sw)),
        el('p', { class: 'hint', style: 'margin-top:10px', text: vw + ' × ' + vh + ', ' + Math.round(vid.fps * vid.secs) + ' frames. ' + (moving ? 'Motion comes from the layers’ Drift speeds and the modulators’ Timeline speeds.' : 'Nothing in this piece is set to move yet, so every layer will drift gently for the clip. Set Drift speed on layers to choreograph it yourself.') }));
      return;
    }
    const fs = el('select', { 'aria-label': 'Format', id: 'xFmt' }, [['png', 'PNG (lossless)'], ['jpg', 'JPEG'], ['webp', 'WebP']].map(([v, t]) => el('option', { value: v, text: t, selected: o.format == v }))); fs.onchange = () => { o.format = fs.value; this.commit(); draw(); };
    const ss = el('select', { 'aria-label': 'Anti-aliasing', id: 'xSS' }, [[1, 'Standard (1×)'], [2, 'High (2× supersampled)'], [3, 'Ultra (3× supersampled)']].map(([v, t]) => el('option', { value: v, text: t, selected: o.ss == v }))); ss.onchange = () => { o.ss = +ss.value; this.commit(); };
    body.append(el('div', { style: 'display:flex;flex-direction:column;gap:4px' }, el('div', { class: 'row' }, el('span', { class: 'lab', text: 'Format' }), fs),
      o.format != 'png' ? mkField({ label: 'Quality', min: .3, max: 1, dp: 2, get: () => o.quality, set: v => o.quality = v, done: () => this.commit() }) : null,
      el('div', { class: 'row' }, el('span', { class: 'lab', text: 'Anti-aliasing' }), ss),
      o.format == 'png' ? el('div', { class: 'row' }, el('span', { class: 'lab', style: 'flex:1', text: 'Embed the project in the PNG so it can be reopened' }), (() => { const b = el('button', { class: 'sw' + (embed ? ' on' : ''), role: 'switch', 'aria-checked': embed, 'aria-label': 'Embed project', onclick: () => { embed = !embed; store.set('embed', embed); b.classList.toggle('on', embed); b.setAttribute('aria-checked', embed); } }); return b; })()) : null));
    const mp = sz.W * sz.H / 1e6; if (what != 'batch' && mp > 150) body.append(el('p', { class: 'hint', style: 'margin-top:10px;color:var(--lock)', text: 'This is a ' + mp.toFixed(0) + ' megapixel render. It needs several gigabytes of free memory and may take minutes.' }));
  }; draw();
  const go = async () => {
    const sizes = BATCH.filter(([w, h]) => picks.has(w + 'x' + h)); if (what == 'batch' && !sizes.length) return toast('Pick at least one size.');
    let tasks;
    if (what == 'video') { const [vw, vh] = vsize(), vdoc = Model.clone(d); if (!moving) vdoc.layers.forEach(L => { L.p.drift = .3; }); tasks = [{ name: slug(d.name) + '-' + vw + 'x' + vh + '-loop.webm', video: { doc: vdoc, w: vw, h: vh, fps: vid.fps, secs: vid.secs, speed: vid.speed, pingpong: vid.pingpong } }]; }
    else tasks = this.exportTasks(what, sizes);
    const opt = { format: o.format, quality: o.quality, embed: embed && o.format == 'png' }; let last = null;
    const r = await this.runTasks(tasks, opt, async (t, blob) => { const s = await Host.save(t.name, blob); if (!s) return false; last = s; });
    if (r && r.ok) toast(r.ok + (what == 'video' ? ' video' : r.ok == 1 ? ' image' : ' images') + ' exported in ' + r.secs.toFixed(1) + ' s' + (last && last.path && /[\\/]/.test(last.path) ? ' → ' + last.path : ''), last && last.reveal ? { action: 'Show in folder', fn: () => last.reveal().catch(() => { }), ms: 9000 } : {});
    else if (r) toast('Nothing was saved.');
  };
  M.foot.append(...[el('button', { class: 'btn', text: 'Cancel', onclick: M.close }), Host.canWallpaper ? el('button', { class: 'btn', html: icon('wall') + '<span>Set as wallpaper</span>', onclick: () => { M.close(); this.setWallpaper(); } }) : null, el('button', { class: 'btn pri', html: icon('dl') + '<span>Export</span>', onclick: go })].filter(Boolean));
};
App.setWallpaper = async function () {
  const m = this.doc.monitors, tasks = this.exportTasks(m.enabled ? 'span' : 'canvas').map(t => { if (t.job) { t.name = t.name.replace(/\.\w+$/, '.png'); t.job.ss = Math.max(t.job.ss || 1, 2); } (t.parts || []).forEach(q => { q.job.ss = Math.max(q.job.ss || 1, 2); }); return t; }); let path = null, err = null;
  const r = await this.runTasks(tasks, { format: 'png', embed: false }, async (t, blob) => { try { path = await Host.setWallpaper(blob, m.enabled); } catch (e) { err = e; return false; } });
  if (err) toast('Could not set the wallpaper: ' + err.message, { err: true }); else if (r && r.ok) toast('Wallpaper set' + (path ? ' · ' + path : ''));
};

/* ---------- evolution lab ---------- */
App.lab = {
  open() { this.parent = Model.clone(App.doc); this.stack = []; this.sel = []; this.gen = 1; this.o = store.get('lab', { strength: .5, rate: .5, scope: { gen: 1, color: 1, mat: 0, xf: 1, light: 0, fx: 0, palette: 1, mod: 1 } }); this.ui(); this.spawn(); },
  ui() {
    const M = this.M = modal('Evolution lab', { wide: true, onclose: () => { App.thumbQueue.length = 0; } }), o = this.o, save = () => store.set('lab', o);
    this.grid = el('div', { class: 'lab-grid' }); this.info = el('p', { class: 'hint' });
    const scopes = [['gen', 'Shape'], ['color', 'Colour mapping'], ['palette', 'Palette'], ['mat', 'Material'], ['xf', 'Layout'], ['mod', 'Modulation'], ['light', 'Light'], ['fx', 'Effects']];
    this.bNext = el('button', { class: 'btn pri', onclick: () => this.next() }); this.bUse = el('button', { class: 'btn', onclick: () => this.apply() }); this.bBack = el('button', { class: 'btn', text: 'Back one generation', onclick: () => { if (this.stack.length) { this.parent = this.stack.pop(); this.gen--; this.spawn(); } } });
    M.body.append(el('div', { class: 'lab-wrap' }, this.grid, el('div', { class: 'lab-side' },
      el('p', { class: 'hint', text: 'Eight offspring surround their parent, from gentle (top left) to bold (bottom right). Pick one to breed the next generation from it, or pick two to cross them. Locked values never change.' }), this.info,
      mkField({ label: 'Mutation strength', min: .05, max: 1.5, dp: 2, get: () => o.strength, set: v => o.strength = v, done: save }),
      mkField({ label: 'Mutation rate', min: .05, max: 1, dp: 2, get: () => o.rate, set: v => o.rate = v, done: save, tip: 'Share of values that change in each offspring' }),
      el('p', { class: 'hint', style: 'margin-top:8px', text: 'What may change' }),
      el('div', { class: 'chips' }, scopes.map(([k, t]) => el('button', { class: 'chip' + (o.scope[k] ? ' on' : ''), 'aria-pressed': !!o.scope[k], text: t, onclick: e => { o.scope[k] = o.scope[k] ? 0 : 1; e.currentTarget.classList.toggle('on'); e.currentTarget.setAttribute('aria-pressed', !!o.scope[k]); save(); } }))),
      el('div', { class: 'btnrow', style: 'margin-top:10px;flex-direction:column' }, this.bNext, this.bUse, this.bBack))));
  },
  spawn() { const o = this.o; this.vars = Array.from({ length: 8 }, (_, i) => { const v = Model.mutate(this.parent, { strength: o.strength * (.5 + i / 7), rate: o.rate, scope: o.scope }, rngNow()); if (App.colorsOn() && o.scope.palette) Model.applyColors(v, App.prefs.colors, rngNow()); return v; }); this.sel = []; this.paint(); },
  paint() {
    const { W, H } = App.size(this.parent), tw = W >= H ? 320 : Math.max(96, Math.round(320 * W / H)), th = Math.max(64, Math.round(tw * H / W));
    this.grid.innerHTML = ''; App.thumbQueue.length = 0;
    const order = [0, 1, 2, 3, -1, 4, 5, 6, 7];
    order.forEach(i => { const cv = el('canvas'), doc = i < 0 ? this.parent : this.vars[i];
      const b = el('button', { class: 'vt' + (i < 0 ? ' parent' : '') + (this.sel.includes(i) ? ' sel' : ''), 'aria-label': i < 0 ? 'Parent' : 'Offspring ' + (i + 1), 'aria-pressed': this.sel.includes(i), onclick: () => { if (i < 0) return; const k = this.sel.indexOf(i); if (k >= 0) this.sel.splice(k, 1); else { this.sel.push(i); if (this.sel.length > 2) this.sel.shift(); } $$('.vt', this.grid).forEach((x, j) => { const on = this.sel.includes(order[j]); x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); }); this.sync(); }, ondblclick: () => { if (i >= 0) { this.sel = [i]; this.next(); } } }, cv, i < 0 ? el('em', { text: 'PARENT' }) : null);
      this.grid.append(b); App.queueThumb(cv, doc, tw, th, null); });
    this.sync();
  },
  sync() { const n = this.sel.length; this.bNext.textContent = n == 0 ? 'Mutate again' : n == 1 ? 'Evolve from this pick' : 'Cross the two picks'; this.bUse.textContent = n ? 'Use pick on canvas' : 'Keep parent on canvas'; this.bBack.disabled = !this.stack.length; this.info.textContent = 'Generation ' + this.gen + (n ? ' · ' + n + ' picked' : ''); },
  next() { const n = this.sel.length; if (n) { this.stack.push(this.parent); this.parent = n == 1 ? this.vars[this.sel[0]] : Model.breed(this.vars[this.sel[0]], this.vars[this.sel[1]], App.doc, rngNow()); this.gen++; } this.spawn(); },
  apply() { const d = this.sel.length ? this.vars[this.sel[0]] : this.parent; this.M.close(); App.setDoc(Model.clone(d)); toast('Applied generation ' + this.gen, { action: 'Undo', fn: () => App.undo() }); }
};

/* ---------- menus and dialogs ---------- */
App.menu = function (anchor) {
  popover(anchor, p => {
    p.append(menuItem('Commands…', 'Search every action, style, material and size (Ctrl+K)', () => this.cmd()), el('hr'));
    p.append(menuItem('Open project…', 'A .auralith.json file or an exported PNG', () => $('#fileIn').click()), menuItem('Save project', 'Everything in this document as one file', () => this.saveProject()), menuItem('Export…', 'Render at full resolution', () => this.exportDialog()));
    if (Host.canWallpaper) p.append(menuItem('Set as wallpaper', 'Render and apply to this computer', () => this.setWallpaper()));
    if (Host.canInstall) p.append(menuItem('Install as desktop app', 'Own window, saves to Pictures, sets wallpaper', () => Host.install.request().catch(() => { })));
    p.append(el('hr'), menuItem('Reseed everything', 'Same design, new random arrangement', () => { this.doc.seed = Math.floor(Math.random() * 99999); this.commit(); this.touch(); }),
      menuItem('Interface…', 'Theme, accent and preview quality', () => this.settings()), menuItem('Keyboard shortcuts', '', () => this.keysHelp()), menuItem('About Auralith', '', () => this.about()));
  });
};
App.settings = function () {
  const M = modal('Interface'), P = this.prefs, draw = () => {
    M.body.innerHTML = '';
    M.body.append(el('p', { class: 'hint', text: 'Theme' }), el('div', { class: 'chips', style: 'margin-bottom:12px' }, THEMES.map(([v, t]) => el('button', { class: 'chip' + (P.ui == v ? ' on' : ''), text: t, onclick: () => { P.ui = v; this.savePrefs(); this.applyTheme(); draw(); } }))),
      el('p', { class: 'hint', text: 'Accent' }), el('div', { class: 'chips', style: 'margin-bottom:12px' }, ['#f2a65a', '#ef7a68', '#b99cff', '#6fd3e8', '#7fd6a2', '#e8e3d8'].map(c => el('button', { class: 'chip' + (P.acc == c ? ' on' : ''), 'aria-label': 'Accent ' + c, style: 'width:34px;padding:0;background:' + c + ';border-color:' + (P.acc == c ? 'var(--tx)' : 'transparent'), onclick: () => { P.acc = c; this.savePrefs(); this.applyTheme(); draw(); } }))),
      el('p', { class: 'hint', text: 'Smooth edges in the preview (redrawn when the view is at rest)' }), el('div', { class: 'chips', style: 'margin-bottom:12px' }, [[1, 'Off'], [2, '2× supersampling'], [3, '3× supersampling']].map(([v, t]) => el('button', { class: 'chip' + (P.aa == v ? ' on' : ''), text: t, onclick: () => { P.aa = v; this._aaWarned = false; this.savePrefs(); this.touch(); draw(); } }))),
      el('div', { style: 'display:flex;flex-direction:column;gap:4px' },
        mkField({ label: 'Preview while dragging', min: .2, max: 1, dp: 2, get: () => P.iq, set: v => P.iq = v, done: () => this.savePrefs(), tip: 'Fraction of full preview resolution used during interaction' }),
        mkField({ label: 'Preview pixel density cap', min: 1, max: 3, dp: 1, get: () => P.maxDpr, set: v => { P.maxDpr = v; this.touch(); }, done: () => this.savePrefs() })),
      el('p', { class: 'hint', style: 'margin-top:10px', text: 'Lower these if the preview feels slow. Exports use their own anti-aliasing setting.' }));
  }; draw(); M.foot.append(el('button', { class: 'btn pri', text: 'Done', onclick: M.close }));
};
App.keysHelp = function () {
  const M = modal('Keyboard shortcuts'), K = [['Space', 'Surprise me'], ['E', 'Open the evolution lab'], ['N', 'Open or close the node editor'], ['S', 'Take a snapshot'], ['Ctrl K', 'Command palette (also /)'], ['R', 'New seed for the selected layer'], ['L', 'Lock or unlock the selected layer'], ['P', 'Play or pause the timeline'], ['F', 'Fit the canvas to the view'], ['1', 'Zoom to 100%'], ['Ctrl Z', 'Undo'], ['Ctrl Shift Z', 'Redo'], ['Ctrl S', 'Save project'], ['Ctrl O', 'Open project'], ['Ctrl E', 'Export'], ['Ctrl D', 'Duplicate layer'], ['Del', 'Delete layer']];
  M.body.append(el('table', { class: 'keys' }, K.map(([k, t]) => el('tr', {}, el('td', {}, k.split(' ').map(x => [el('span', { class: 'kbd', text: x }), ' '])), el('td', { text: t })))),
    el('p', { class: 'hint', style: 'margin-top:10px', text: 'On any value: drag to scrub, hold Shift for fine steps, click to type, right-click to reset. Scroll or pinch the canvas to zoom; drag to pan; double-click to toggle fit and 100%.' }));
};
App.about = function () {
  const M = modal('About Auralith'), E = this.E, gl = E.gl; let gpu = ''; try { const x = gl.getExtension('WEBGL_debug_renderer_info'); gpu = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (e) { }
  M.body.append(el('p', { style: 'font-size:13px;line-height:1.5;margin:0 0 10px', text: 'A procedural studio for abstract wallpapers. Every image is computed from layered generators, simulated materials, modulators and a finishing stack; nothing is sampled from photographs.' }),
    el('p', { class: 'hint', text: Object.keys(TYPES).length + ' generators · ' + Object.keys(MATERIALS).length + ' material presets · ' + BLEND_MODES.length + ' blend modes · ' + RES.reduce((s, r) => s + r[1].length, 0) + ' resolution presets · ' + Object.keys(Model.RECIPES).length + ' styles' }),
    el('p', { class: 'hint', text: 'Renderer: ' + (gpu || 'WebGL2') + ' · max texture ' + E.maxTex + ' px · ' + (E.float ? 'HDR float pipeline' : '8-bit pipeline') + ' · running as ' + Host.kind }));
};

App.menuAction = function (a) { const M = { surprise: () => this.surprise(), open: () => $('#fileIn').click(), save: () => this.saveProject(), export: () => this.exportDialog(), wallpaper: () => this.setWallpaper(), undo: () => this.undo(), redo: () => this.redo(), lab: () => this.lab.open(), fit: () => this.fit(), actual: () => this.actual(), keys: () => this.keysHelp(), about: () => this.about() }; M[a] && M[a](); };
/* ---------- boot ---------- */
App.start = function (hot) {
  this.prefs = { ...this.prefs, ...store.get('prefs', {}) }; this.prefs.sec = this.prefs.sec || {}; this.applyTheme();
  document.documentElement.style.setProperty('--lw', this.prefs.lw + 'px'); document.documentElement.style.setProperty('--rw', this.prefs.rw + 'px');
  const cv = $('#view');
  try { this.E = new Engine(cv); } catch (e) { $('#stage').append(el('div', { class: 'empty', style: 'position:absolute;inset:0;display:grid;place-items:center', text: 'Auralith needs WebGL 2, which this device or browser did not provide. Try a current version of Chrome, Edge or Firefox with graphics acceleration turned on.' })); return; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.showBusy('Graphics context lost. Restoring…'); });
  cv.addEventListener('webglcontextrestored', () => { this.E = new Engine(cv); this.thumbs = {}; this.touch(); });
  Host.init(); if (Host.native && Host.native.onMenu) Host.native.onMenu(a => this.menuAction(a));
  $('#bSurprise').onclick = () => this.surprise();
  $('#bStyle').onclick = e => popover(e.currentTarget, p => Object.keys(Model.RECIPES).forEach(id => p.append(el('button', { class: 'it row1', role: 'menuitem', onclick: () => { closePop(); this.surprise(id); } }, el('b', { text: Model.RECIPES[id].name })))));
  $('#bNodes').onclick = () => this.nodes.toggle();
  $('#bColors').onclick = () => this.openColors();
  if (this.prefs.gh) document.documentElement.style.setProperty('--gh', this.prefs.gh + 'px');
  $('#bUndo').onclick = () => this.undo(); $('#bRedo').onclick = () => this.redo(); $('#bLab').onclick = () => this.lab.open();
  $('#bExport').onclick = () => this.exportDialog(); $('#bMenu').onclick = e => this.menu(e.currentTarget);
  $('#bOpen').onclick = () => $('#fileIn').click(); $('#bSave').onclick = () => this.saveProject();
  $('#fileIn').onchange = e => { const f = e.target.files[0]; if (f) this.openFile(f); e.target.value = ''; };
  $('#pname').onchange = e => { this.doc.name = e.target.value.trim() || 'Untitled'; this.commit(); };
  $('#bFit').onclick = () => this.fit(); $('#bOne').onclick = () => this.actual(); $('#bPlay').onclick = () => this.togglePlay();
  $('#bZin').onclick = () => { const g = this.geom(1); this.setZoom(g.s / g.dpr * 1.4); }; $('#bZout').onclick = () => { const g = this.geom(1); this.setZoom(g.s / g.dpr / 1.4); };
  const st = $('#stage'); st.addEventListener('dragover', e => e.preventDefault()); st.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) this.openFile(f); });
  $$('.rz').forEach(rz => { rz.onpointerdown = e => { rz.setPointerCapture(e.pointerId); const left = rz.parentElement.id == 'dockL', key = left ? 'lw' : 'rw', sx = e.clientX, sw = this.prefs[key]; const mv = ev => { this.prefs[key] = clamp(sw + (ev.clientX - sx) * (left ? 1 : -1), 210, 560); document.documentElement.style.setProperty('--' + key, this.prefs[key] + 'px'); }; const up = () => { rz.removeEventListener('pointermove', mv); rz.removeEventListener('pointerup', up); this.savePrefs(); this.touch(); }; rz.addEventListener('pointermove', mv); rz.addEventListener('pointerup', up); }; });
  this.bindStage();
  matchMedia('(max-width:980px)').addEventListener('change', () => { this.showTabs(); this.touch(); });
  window.addEventListener('keydown', e => {
    const t = e.target, typing = t.tagName == 'INPUT' || t.tagName == 'TEXTAREA' || t.tagName == 'SELECT', mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), inGraph = !!(t.closest && t.closest('#graph'));
    if (e.key == 'Escape') { if (popover.cur) closePop(); else if (modal.cur && !$('#scrim .prog')) modal.cur.close(); return; }
    if (mod && k == 'z') { e.preventDefault(); e.shiftKey ? this.redo() : this.undo(); return; } if (mod && k == 'y') { e.preventDefault(); this.redo(); return; }
    if (mod && k == 'k') { e.preventDefault(); this.cmd(); return; }
    if (mod && k == 's') { e.preventDefault(); this.saveProject(); return; } if (mod && k == 'o') { e.preventDefault(); $('#fileIn').click(); return; }
    if (mod && k == 'e') { e.preventDefault(); this.exportDialog(); return; } if (mod && k == 'd') { e.preventDefault(); inGraph ? this.nodes.dup() : this.dupLayer(); return; }
    if (typing || mod || e.altKey || modal.cur || t.classList.contains('fld') || inGraph) return;
    if (e.key == ' ' && t.tagName != 'BUTTON') { e.preventDefault(); this.surprise(); } else if (k == 'e') this.lab.open(); else if (k == 'n') this.nodes.toggle(); else if (k == 's') this.takeShot(); else if (e.key == '/') { e.preventDefault(); this.cmd(); } else if (k == 'f') this.fit(); else if (k == '1') this.actual(); else if (k == 'p') this.togglePlay();
    else if (k == 'r') { const L = this.layer(); if (L) { L.seed = Math.floor(Math.random() * 99999); this.commit(); this.rebuild(['layer']); this.touch(); } }
    else if (k == 'l') { const L = this.layer(); if (L) { Model.Lock.toggle(this.doc, 'L:' + L.id); this.commit(); this.rebuild(['layers', 'layer']); } }
    else if ((e.key == 'Delete') && t.tagName != 'BUTTON') this.delLayer(); else if (e.key == '?') this.keysHelp();
  });
  const saved = (hot && hot.doc) || store.get('doc', null);
  this.showTabs();
  if (saved && saved.layers && saved.layers.length) { try { this.setDoc(saved); } catch (e) { this.setDoc(Model.fromRecipe('silkDunes', Model.rngFor(4))); } }
  else this.setDoc(Model.fromRecipe('liquidMarble', Model.rngFor(21)));
  this.showTabs(); this.paintColorChip();
  if (!store.get('tip1')) { store.set('tip1', 1); setTimeout(() => toast(this.isMobile() ? 'Drag any value sideways to change it, tap it to type. Tap the lock beside a value to keep it when you press Surprise me.' : 'Drag any value to scrub it, click to type, right-click to reset. Lock a value to keep it through Surprise me and Evolve.', { ms: 9000 }), 1800); }
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) try { window.claude.hot.snapshot(() => ({ doc: this.doc })); } catch (e) { }
};
(function boot() { const go = d => App.start(d || {}); const h = window.claude && window.claude.hot; if (h && h.ready) h.ready(go); else go(h && h.data); })();
