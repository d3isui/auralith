/* Auralith — UI core: helpers, widgets, app state, history, viewport. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function el(tag, a = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in a) { const v = a[k]; if (v == null || v === false) continue; if (k == 'class') e.className = v; else if (k == 'text') e.textContent = v; else if (k == 'html') e.innerHTML = v; else if (k == 'style') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
  kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
}
const IC = {
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z', eyeoff: 'M3 3l18 18 M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1 M6.5 6.6C3.7 8.6 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.4 4.5-1.1',
  lock: 'M6 11h12v9H6z M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11', unlock: 'M6 11h12v9H6z M8.5 11V7.5a3.5 3.5 0 0 1 6.6-1.6', wave: 'M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.3-4.5 5-3',
  plus: 'M12 5v14 M5 12h14', trash: 'M4 7h16 M9 7V4h6v3 M6.5 7l1 13h9l1-13', copy: 'M9 9h11v11H9z M5 15H4V4h11v1', up: 'M12 19V5 M6 11l6-6 6 6', down: 'M12 5v14 M6 13l6 6 6-6',
  dice: 'M4 4h16v16H4z M8.5 8.5h.01 M15.5 8.5h.01 M12 12h.01 M8.5 15.5h.01 M15.5 15.5h.01', undo: 'M9 14 4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3', redo: 'M15 14l5-5-5-5 M20 9H10a6 6 0 0 0 0 12h3',
  dl: 'M12 3v12 M7 10l5 5 5-5 M4 20h16', play: 'M7 4l13 8-13 8z', pause: 'M7 4v16 M17 4v16', chev: 'M9 6l6 6-6 6', chevd: 'M6 9l6 6 6-6', x: 'M6 6l12 12 M18 6L6 18', dots: 'M5 12h.01 M12 12h.01 M19 12h.01',
  fit: 'M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5', zin: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z M20 20l-4-4 M11 8v6 M8 11h6', zout: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z M20 20l-4-4 M8 11h6',
  mon: 'M3 5h18v11H3z M8 20h8 M12 16v4', dna: 'M7 3c0 6 10 6 10 12 M17 3c0 6-10 6-10 12 M7 21c0-2 1.2-3.3 3-4.4 M17 21c0-2-1.2-3.3-3-4.4 M8.5 6h7 M8.5 18h7',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z', reset: 'M4 12a8 8 0 1 0 2.6-5.9 M4 4v4.5h4.5',
  grip: 'M9 6h.01 M15 6h.01 M9 12h.01 M15 12h.01 M9 18h.01 M15 18h.01', solo: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z',
  folder: 'M3 6h6l2 2h10v11H3z', save: 'M5 4h11l3 3v13H5z M8 4v5h7V4 M8 20v-6h8v6', sliders: 'M4 7h10 M18 7h2 M4 17h4 M12 17h8 M14 5v4 M8 15v4', wall: 'M3 5h18v14H3z M3 15l5-5 4 4 3-3 6 6',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 11v6 M12 7.5h.01', swap: 'M7 4 3 8l4 4 M3 8h14 M17 20l4-4-4-4 M21 16H7'
};
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${/h\.01/.test(IC[n]) && !/[zZ]/.test(IC[n]) ? 2.6 : 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const ib = (ic, title, fn, cls = '') => el('button', { class: 'ib ' + cls, title, 'aria-label': title, html: icon(ic), onclick: e => { e.stopPropagation(); fn(e); } });
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const store = { get(k, d) { try { const v = localStorage.getItem('auralith.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('auralith.' + k, JSON.stringify(v)); } catch (e) { } } };

function toast(msg, o = {}) {
  const t = el('div', { class: 'toast' + (o.err ? ' err' : ''), role: 'status' }, msg);
  if (o.action) t.append(el('button', { text: o.action, onclick: () => { o.fn(); t.remove(); } }));
  $('#toasts').append(t); setTimeout(() => t.remove(), o.ms || (o.err ? 7000 : 3200)); return t;
}
function status(msg) { const m = $('#status .msg'); if (m) m.textContent = msg || ''; }
/* popover anchored to an element */
function popover(anchor, build) {
  closePop(); const p = el('div', { class: 'pop', role: 'menu' }); build(p); document.body.append(p);
  const r = anchor.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
  p.style.left = clamp(r.left, 6, innerWidth - w - 6) + 'px';
  p.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(6, r.top - h - 4) : r.bottom + 4) + 'px';
  setTimeout(() => document.addEventListener('pointerdown', popOut, true), 0); popover.cur = p; return p;
}
function popOut(e) { if (popover.cur && !popover.cur.contains(e.target)) closePop(); }
function closePop() { if (popover.cur) { popover.cur.remove(); popover.cur = null; document.removeEventListener('pointerdown', popOut, true); } }
const menuItem = (title, sub, fn) => el('button', { class: 'it', role: 'menuitem', onclick: () => { closePop(); fn(); } }, el('b', { text: title }), sub ? el('span', { text: sub }) : null);
function modal(title, o = {}) {
  const sc = $('#scrim'); sc.innerHTML = ''; const body = el('div', { class: 'mb' }), foot = el('footer');
  const close = () => { sc.classList.remove('on'); sc.innerHTML = ''; o.onclose && o.onclose(); modal.cur = null; };
  const m = el('div', { class: 'modal' + (o.wide ? ' wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, el('header', {}, el('h2', { text: title }), o.head || null, ib('x', 'Close', close)), body, foot);
  sc.append(m); sc.classList.add('on'); sc.onpointerdown = e => { if (e.target == sc && !o.sticky) close(); };
  modal.cur = { close, body, foot, m }; return modal.cur;
}

/* ---------- number field: drag to scrub, click to type, right-click to reset ---------- */
function fmtNum(v, o) {
  if (o.int) return String(Math.round(v)) + (o.unit || '');
  const r = Math.abs(o.max - o.min), d = o.dp != null ? o.dp : r >= 100 ? (o.log ? 1 : 0) : r >= 10 ? 2 : r >= 2 ? 2 : 3;
  return v.toFixed(Math.abs(v) >= 100 ? Math.min(d, 1) : d) + (o.unit || '');
}
function mkField(o) {
  const fill = el('div', { class: 'fill' }), n = el('span', { class: 'n', text: o.label }), v = el('span', { class: 'v' });
  const f = el('div', { class: 'fld' + (o.bipolar ? ' bi' : '') + (o.nofill ? ' nofill' : ''), tabindex: 0, role: 'slider', 'aria-label': o.label, 'aria-valuemin': o.min, 'aria-valuemax': o.max, title: o.tip || '' }, fill, n, v);
  const toT = x => o.log ? Math.log(Math.max(x, 1e-9) / o.min) / Math.log(o.max / o.min) : (x - o.min) / (o.max - o.min);
  const fromT = t => o.log ? o.min * Math.pow(o.max / o.min, t) : o.min + (o.max - o.min) * t;
  const fix = x => { x = clamp(x, o.min, o.max); return o.int ? Math.round(x) : x; };
  const paint = () => {
    const val = o.get(), t = clamp(toT(val), 0, 1);
    if (o.bipolar) { const c = toT(0); fill.style.left = Math.min(c, t) * 100 + '%'; fill.style.width = Math.abs(t - c) * 100 + '%'; } else fill.style.width = t * 100 + '%';
    v.textContent = fmtNum(val, o); f.setAttribute('aria-valuenow', val);
  };
  let sx = 0, st = 0, moved = false, pid = null;
  f.addEventListener('pointerdown', e => { if (e.button || f.querySelector('input')) return; sx = e.clientX; st = toT(o.get()); moved = false; pid = e.pointerId; f.setPointerCapture(pid); });
  f.addEventListener('pointermove', e => {
    if (pid == null) return; const dx = e.clientX - sx; if (!moved && Math.abs(dx) < 4) return;
    if (!moved) { moved = true; App.beginDrag(); }
    o.set(fix(fromT(clamp(st + dx / Math.max(f.clientWidth, 60) * (e.shiftKey ? .1 : 1), 0, 1)))); paint();
  });
  const end = e => { if (pid == null) return; try { f.releasePointerCapture(pid); } catch (x) { } pid = null; if (moved) { App.endDrag(); o.done && o.done(); } else if (e.type == 'pointerup') edit(); };
  f.addEventListener('pointerup', end); f.addEventListener('pointercancel', end);
  f.addEventListener('contextmenu', e => { e.preventDefault(); if (o.def != null) { o.set(o.def); paint(); o.done && o.done(); } });
  f.addEventListener('keydown', e => {
    if (e.target != f) return; const stp = o.int ? 1 : (o.max - o.min) / 100;
    if (e.key == 'ArrowRight' || e.key == 'ArrowUp' || e.key == 'ArrowLeft' || e.key == 'ArrowDown') {
      const dir = (e.key == 'ArrowRight' || e.key == 'ArrowUp') ? 1 : -1; let val = o.get();
      val = o.log && !o.int ? fromT(clamp(toT(val) + dir * (e.shiftKey ? .1 : .01), 0, 1)) : val + dir * stp * (e.shiftKey ? 10 : 1);
      o.set(fix(val)); paint(); o.done && o.done(); e.preventDefault();
    } else if (e.key == 'Enter') { edit(); e.preventDefault(); } else if (e.key == 'Delete' || e.key == 'Backspace') { if (o.def != null) { o.set(o.def); paint(); o.done && o.done(); } }
  });
  function edit() {
    const inp = el('input', { type: 'text', inputmode: 'decimal', 'aria-label': o.label, value: String(+(+o.get()).toFixed(4)) }); f.append(inp); inp.focus(); inp.select();
    let fin = false; const ok = c => { if (fin) return; fin = true; const x = parseFloat(inp.value.replace(',', '.')); inp.remove(); if (c && isFinite(x)) { o.set(fix(x)); paint(); o.done && o.done(); } };
    inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key == 'Enter') { ok(true); f.focus(); } else if (e.key == 'Escape') { ok(false); f.focus(); } });
    inp.addEventListener('blur', () => ok(true)); inp.addEventListener('pointerdown', e => e.stopPropagation());
  }
  f._paint = paint; paint(); return f;
}
const lockBtn = (key, title) => {
  if (!key) return el('span', { class: 'lk ph' });
  const b = el('button', { class: 'lk' + (App.doc.locks[key] ? ' on' : ''), title: title || 'Lock: keep this value when randomising or evolving', 'aria-label': 'Lock', 'aria-pressed': !!App.doc.locks[key] });
  const paint = () => { const on = !!App.doc.locks[key]; b.classList.toggle('on', on); b.innerHTML = icon(on ? 'lock' : 'unlock'); b.setAttribute('aria-pressed', on); b.parentElement && b.parentElement.classList.toggle('locked', on); };
  b.onclick = e => { e.stopPropagation(); Model.Lock.toggle(App.doc, key); paint(); App.commit(); };
  setTimeout(paint, 0); b.innerHTML = icon(App.doc.locks[key] ? 'lock' : 'unlock'); return b;
};
/* Generic parameter row. c: {obj, lockKey, layer (enables modulation), struct (rebuild on change)} */
function paramRow(d, c) {
  const obj = c.obj, done = () => { App.commit(); if (d.k == 's' || d.k == 'b' || c.struct) c.rebuild && c.rebuild(); };
  const set = v => { obj[d.id] = v; if (c.onset) c.onset(d, v); App.touch(); };
  const row = el('div', { class: 'row' + (c.lockKey && App.doc.locks[c.lockKey] ? ' locked' : '') }, lockBtn(c.lockKey));
  if (d.k == 'f' || d.k == 'i') {
    row.append(mkField({ label: d.label, min: d.min, max: d.max, def: d.def, log: d.log, int: d.k == 'i', unit: d.unit, tip: d.tip, get: () => obj[d.id], set, done }));
    if (c.layer && d.mod) {
      const L = c.layer, has = () => !!(L.mod[d.id] && L.mod[d.id].some(x => x));
      const mb = el('button', { class: 'md' + (has() ? ' on' : ''), title: 'Modulate with a field (M1–M4)', 'aria-label': 'Modulate ' + d.label, html: icon('wave') });
      let box = null;
      const open = () => {
        if (box) { box.remove(); box = null; return; }
        box = el('div', { class: 'modbox' });
        box.append(el('div', { class: 'cap' }, el('span', { text: 'Driven across the image by modulators' }), el('button', { text: 'Clear', onclick: () => { delete L.mod[d.id]; mb.classList.remove('on'); box.remove(); box = null; App.touch(); App.commit(); } })));
        for (let k = 0; k < 4; k++) box.append(mkField({ label: 'M' + (k + 1), min: -1, max: 1, def: 0, bipolar: true, dp: 2, get: () => (L.mod[d.id] || [])[k] || 0,
          set: v => { if (!L.mod[d.id]) { if (Object.keys(L.mod).filter(id => L.mod[id].some(x => x)).length >= 8) { toast('A layer can drive up to 8 parameters.'); return; } L.mod[d.id] = [0, 0, 0, 0]; } L.mod[d.id][k] = Math.abs(v) < .015 ? 0 : v; mb.classList.toggle('on', has()); App.touch(); }, done: () => App.commit() }));
        row.after(box);
      };
      mb.onclick = open; row.append(mb); if (has() && c.showMods) setTimeout(open, 0);
    }
  } else if (d.k == 's') {
    const s = el('select', { 'aria-label': d.label, class: 'grow' }, d.opts.map((t, i) => el('option', { value: i, text: t, selected: obj[d.id] == i })));
    s.onchange = () => { set(+s.value); done(); }; row.append(el('span', { class: 'lab', text: d.label, title: d.tip || '' }), s);
  } else if (d.k == 'b') {
    const b = el('button', { class: 'sw' + (obj[d.id] ? ' on' : ''), role: 'switch', 'aria-checked': !!obj[d.id], 'aria-label': d.label });
    b.onclick = () => { set(obj[d.id] ? 0 : 1); b.classList.toggle('on', !!obj[d.id]); b.setAttribute('aria-checked', !!obj[d.id]); done(); };
    row.append(el('span', { class: 'lab grow', text: d.label, title: d.tip || '', style: 'flex:1' }), b);
  } else if (d.k == 'c') {
    row.append(el('span', { class: 'lab', text: d.label }), colorCtl(() => obj[d.id], v => set(v), () => App.commit()));
  } else if (d.k == 'pal') {
    const s = el('select', { 'aria-label': d.label, class: 'grow' }, App.doc.palettes.map((p, i) => el('option', { value: i, text: (i + 1) + ' · ' + p.name, selected: obj[d.id] == i })));
    s.onchange = () => { set(+s.value); App.commit(); }; row.append(el('span', { class: 'lab', text: d.label }), s);
  }
  return row;
}
function colorCtl(get, set, done) {
  const c = el('input', { type: 'color', class: 'col', value: get(), 'aria-label': 'Colour' }), t = el('input', { class: 'txt', value: get(), 'aria-label': 'Hex colour', spellcheck: 'false', maxlength: 7 });
  c.oninput = () => { set(c.value); t.value = c.value; }; c.onchange = () => done && done();
  t.onchange = () => { let v = t.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (/^#[0-9a-f]{6}$/i.test(v)) { set(v.toLowerCase()); c.value = v; done && done(); } else t.value = get(); };
  return el('span', { class: 'grow', style: 'display:flex;gap:4px;flex:1' }, c, t);
}
/* Collapsible section. o: {id, title, open, lockKey, onRand, onReset, tools[]} */
function section(o, kids) {
  const key = 'sec.' + o.id, open = App.prefs.sec[o.id] != null ? App.prefs.sec[o.id] : o.open !== false;
  const body = el('div', { class: 'body' }, kids), head = el('header', { role: 'button', tabindex: 0, 'aria-expanded': open },
    el('span', { class: 'tw', html: icon('chev') }), el('h3', { text: o.title }));
  if (o.tools) head.append(...o.tools);
  if (o.onReset) head.append(ib('reset', 'Reset section', o.onReset));
  if (o.onRand) head.append(ib('dice', 'Randomise unlocked values', o.onRand));
  if (o.lockKey) { const b = ib(App.doc.locks[o.lockKey] ? 'lock' : 'unlock', 'Lock this whole section against randomising', () => { Model.Lock.toggle(App.doc, o.lockKey); App.commit(); App.rebuild(); }, App.doc.locks[o.lockKey] ? 'on' : ''); if (App.doc.locks[o.lockKey]) b.style.color = 'var(--lock)'; head.append(b); }
  const s = el('section', { class: 'sec' + (open ? ' open' : '') }, head, body);
  const tog = () => { const on = s.classList.toggle('open'); App.prefs.sec[o.id] = on; head.setAttribute('aria-expanded', on); App.savePrefs(); };
  head.onclick = tog; head.onkeydown = e => { if (e.target == head && (e.key == 'Enter' || e.key == ' ')) { e.preventDefault(); tog(); } };
  return s;
}

/* ---------- application ---------- */
const App = {
  doc: null, E: null, sel: null, hist: [], hi: -1, dirty: false, drags: 0, playing: false, palSel: 0, stopSel: 0,
  view: { fit: true, z: 1, cx: 0, cy: 0 }, prefs: { sec: {}, lw: 268, rw: 352, ui: 'graphite', acc: '#f2a65a', iq: .5, tabL: 'layers', tabR: 'layer', tabM: 'layer', overlay: true, maxDpr: 2, aa: 2 },
  panels: {}, lastMs: 0,
  savePrefs() { store.set('prefs', this.prefs); },
  layer() { return this.doc.layers.find(l => l.id == this.sel) || null; },
  size(doc = this.doc) {
    const m = doc.monitors; if (!m.enabled || !m.list.length) return { W: doc.canvas.w, H: doc.canvas.h, ox: 0, oy: 0 };
    const x0 = Math.min(...m.list.map(a => a.x)), y0 = Math.min(...m.list.map(a => a.y)), x1 = Math.max(...m.list.map(a => a.x + a.w)), y1 = Math.max(...m.list.map(a => a.y + a.h));
    return { W: x1 - x0, H: y1 - y0, ox: x0, oy: y0 };
  },
  setDoc(d, o = {}) {
    this.doc = Model.normalize(d);
    if (!this.layer()) this.sel = this.doc.layers.length ? this.doc.layers[this.doc.layers.length - 1].id : null;
    this.palSel = Math.min(this.palSel, this.doc.palettes.length - 1); this.stopSel = 0;
    if (o.history !== false) this.push();
    this.rebuild(); this.touch();
  },
  push() {
    const s = JSON.stringify(this.doc); if (this.hist[this.hi] === s) return;
    this.hist.length = this.hi + 1; this.hist.push(s); if (this.hist.length > 80) this.hist.shift(); this.hi = this.hist.length - 1;
    clearTimeout(this._as); this._as = setTimeout(() => store.set('doc', this.doc), 600); this.syncTop();
  },
  commit() { this.push(); this.refreshLayers && this.refreshLayers(); },
  undo() { if (this.hi > 0) { this.hi--; this.setDoc(JSON.parse(this.hist[this.hi]), { history: false }); this.syncTop(); } },
  redo() { if (this.hi < this.hist.length - 1) { this.hi++; this.setDoc(JSON.parse(this.hist[this.hi]), { history: false }); this.syncTop(); } },
  syncTop() { const u = $('#bUndo'), r = $('#bRedo'); if (u) { u.disabled = this.hi <= 0; r.disabled = this.hi >= this.hist.length - 1; } const n = $('#pname'); if (n && document.activeElement != n) n.value = this.doc.name; },
  rebuild(only) {
    for (const id in this.panels) { if (only && !only.includes(id)) continue; const p = $('#p-' + id); if (!p) continue; const st = p.scrollTop; p.innerHTML = ''; try { this.panels[id](p); } catch (e) { console.error(e); p.append(el('div', { class: 'empty', text: 'Panel error: ' + e.message })); } p.scrollTop = st; }
    this.syncTop();
  },
  beginDrag() { this.drags++; },
  endDrag() { this.drags = Math.max(0, this.drags - 1); this.touch(); },
  touch() { this.dirty = true; if (!this._raf) this._raf = requestAnimationFrame(t => this.frame(t)); },
  frame(t) {
    this._raf = null;
    if (this.playing) { const dt = Math.min((t - (this._lt || t)) / 1000, .1); this._lt = t; this.doc.canvas.time += dt; this.dirty = true; const tf = $('#timeFld'); tf && tf._paint && tf._paint(); }
    if (this.dirty) {
      this.dirty = false; const inter = this.drags > 0 || this.playing || this.panning;
      try { this.render(inter ? this.prefs.iq : 1); } catch (e) { console.error(e); status('Render error: ' + e.message); this.showBusy('Render error: ' + e.message.slice(0, 200)); return; }
      clearTimeout(this._aaT);
      /* once the view is at rest, redraw it supersampled so edges are smooth */
      if (!inter && this.prefs.aa > 1) this._aaT = setTimeout(() => { if (this.drags > 0 || this.playing || this.panning || this.dirty || this._cmp) return; try { this.render(1, this.prefs.aa); if (this.lastMs > 3000 && !this._aaWarned) { this._aaWarned = true; this.prefs.aa = 1; this.savePrefs(); toast('Edge smoothing in the preview was slow on this device, so it is now off. Exports still use it. You can turn it back on under Interface.', { ms: 9000 }); } } catch (e) { console.error(e); } }, 240);
      clearTimeout(this._ref); if (inter) this._ref = setTimeout(() => { if (!(this.drags > 0 || this.playing || this.panning)) this.touch(); }, 180);
    }
    if (this.playing) this._raf = requestAnimationFrame(t2 => this.frame(t2));
  },
  showBusy(t) { const b = $('#busy'); b.textContent = t || ''; b.classList.toggle('on', !!t); },
  geom(q) {
    const st = $('#stage'), dpr = Math.min(window.devicePixelRatio || 1, this.prefs.maxDpr) * q;
    const cw = Math.max(2, Math.round(st.clientWidth * dpr)), ch = Math.max(2, Math.round(st.clientHeight * dpr)), { W, H, ox, oy } = this.size();
    const fitS = Math.min(cw / W, ch / H) * .9, s = this.view.fit ? fitS : this.view.z * dpr, cx = this.view.fit ? W / 2 : this.view.cx, cy = this.view.fit ? H / 2 : this.view.cy;
    return { cw, ch, W, H, mox: ox, moy: oy, s, dpr, fitS, ix: Math.round(cw / 2 - cx * s), iy: Math.round(ch / 2 - cy * s) };
  },
  render(q, ss = 1) {
    const E = this.E, gl = E.gl, cv = E.canvas, g = this.geom(q), doc = this.doc, t0 = performance.now();
    if (cv.width != g.cw || cv.height != g.ch) { cv.width = g.cw; cv.height = g.ch; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, g.cw, g.ch);
    const bg = Color.hex2rgb(getComputedStyle(document.documentElement).getPropertyValue('--stage').trim() || '#0b0c0e'); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
    const region = (vw, vh, ox, oy, seedOff) => {
      const fw = Math.max(1, Math.round(vw * g.s)), fh = Math.max(1, Math.round(vh * g.s));
      const x0 = Math.max(0, -ox), y0 = Math.max(0, -oy), x1 = Math.min(fw, g.cw - ox), y1 = Math.min(fh, g.ch - oy); if (x1 <= x0 || y1 <= y0) return;
      let s2 = ss; const pad = E.padFor(doc, fw, fh, 1); while (s2 > 1 && ((Math.max(x1 - x0, y1 - y0) + 2 * pad) * s2 > E.maxTex || (x1 - x0 + 2 * pad) * (y1 - y0 + 2 * pad) * s2 * s2 > 4e7)) s2--;
      this._ss = s2;
      const ctx = E.prepareCtx(doc, fw, fh, q < 1 ? 384 : 768, doc.canvas.time, seedOff);
      E.renderView(doc, { fullW: fw, fullH: fh, x: x0, y: fh - y1, w: x1 - x0, h: y1 - y0, ss: s2, dstFb: null, dstX: ox + x0, dstY: g.ch - (oy + y1), time: doc.canvas.time, seedOff, ctx, slot: 'main' });
    };
    const m = doc.monitors;
    if (this.modPreview != null) { /* handled by overlay thumbnails */ }
    if (m.enabled && m.mode == 'independent') m.list.forEach((mo, i) => region(mo.w, mo.h, g.ix + Math.round((mo.x - g.mox) * g.s), g.iy + Math.round((mo.y - g.moy) * g.s), m.vary ? i + 1 : 0));
    else region(g.W, g.H, g.ix, g.iy, 0);
    E.sync(); this.lastMs = performance.now() - t0; this.showBusy('');
    if (q == 1 && ss == 1 && this.lastMs > 500 && this.prefs.iq > .34) { this.prefs.iq = .34; }
    this.overlay(g, q); this.statusBar(g);
  },
  overlay(g, q) {
    const o = $('#ovl'), k = 1 / g.dpr, doc = this.doc; o.innerHTML = '';
    const m = doc.monitors;
    if (m.enabled && this.prefs.overlay) m.list.forEach((mo, i) => o.append(el('div', { class: 'mon', style: `left:${(g.ix + (mo.x - g.mox) * g.s) * k}px;top:${(g.iy + (mo.y - g.moy) * g.s) * k}px;width:${mo.w * g.s * k}px;height:${mo.h * g.s * k}px` }, el('b', { text: (mo.name || 'Monitor ' + (i + 1)) + ' · ' + mo.w + '×' + mo.h }))));
    const z = $('#zoomLbl'); if (z) z.textContent = Math.round(g.s / (q || 1) * 100) + '%';
  },
  statusBar(g) {
    const s = $('#status'); if (!s || s.offsetParent === null) return; const d = this.doc, mp = g.W * g.H / 1e6, gcd = (a, b) => b ? gcd(b, a % b) : a, k = gcd(g.W, g.H);
    let ar = (g.W / k) + ':' + (g.H / k); if (g.W / k > 64 || g.H / k > 64) ar = (g.W / g.H).toFixed(2) + ':1';
    s.firstChild.innerHTML = `<b>${g.W} × ${g.H}</b> px &nbsp;${mp >= 10 ? mp.toFixed(0) : mp.toFixed(1)} MP &nbsp;${ar}`;
    s.children[1].innerHTML = `layers <b>${d.layers.length}</b>`; s.children[2].innerHTML = `seed <b>${d.seed}</b>`; s.children[3].innerHTML = `preview <b>${this.lastMs.toFixed(0)} ms</b>${this._ss > 1 ? ' · smoothed ' + this._ss + '×' : ''}`;
  },
  setZoom(z, px, py) {
    const g = this.geom(1), st = $('#stage'), dpr = g.dpr; const cur = g.s / dpr;
    z = clamp(z, .01, 16); if (px == null) { px = st.clientWidth / 2; py = st.clientHeight / 2; }
    const imx = (px * dpr - g.ix) / g.s, imy = (py * dpr - g.iy) / g.s;
    this.view.fit = false; this.view.z = z; this.view.cx = imx - (px - st.clientWidth / 2) / z; this.view.cy = imy - (py - st.clientHeight / 2) / z; this.touch();
  },
  fit() { this.view.fit = true; this.touch(); },
  actual() { const { W, H } = this.size(); this.view.fit = false; this.view.z = 1 / Math.min(window.devicePixelRatio || 1, this.prefs.maxDpr); this.view.cx = W / 2; this.view.cy = H / 2; this.touch(); },
  bindStage() {
    const st = $('#stage'), cv = $('#view'), pts = new Map(); let last = null, pinch = 0;
    cv.addEventListener('wheel', e => { e.preventDefault(); const g = this.geom(1), r = st.getBoundingClientRect(); this.setZoom(g.s / g.dpr * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0018)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, e); last = { x: e.clientX, y: e.clientY }; if (pts.size == 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); } });
    cv.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
      if (pts.size == 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), r = st.getBoundingClientRect(), g = this.geom(1); if (pinch > 0) { this.panning = true; this.setZoom(g.s / g.dpr * d / pinch, (a.clientX + b.clientX) / 2 - r.left, (a.clientY + b.clientY) / 2 - r.top); } pinch = d; return; }
      const dx = e.clientX - last.x, dy = e.clientY - last.y; if (!this.panning && Math.hypot(dx, dy) < 3) return;
      if (this.view.fit) { const g = this.geom(1); this.view.fit = false; this.view.z = g.s / g.dpr; this.view.cx = g.W / 2; this.view.cy = g.H / 2; }
      this.panning = true; cv.classList.add('pan'); this.view.cx -= dx / this.view.z; this.view.cy -= dy / this.view.z; last = { x: e.clientX, y: e.clientY }; this.touch();
    });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (!pts.size) { cv.classList.remove('pan'); if (this.panning) { this.panning = false; this.touch(); } } else { const p = [...pts.values()][0]; last = { x: p.clientX, y: p.clientY }; } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('dblclick', () => this.view.fit ? this.actual() : this.fit());
    new ResizeObserver(() => this.touch()).observe(st);
  }
};
