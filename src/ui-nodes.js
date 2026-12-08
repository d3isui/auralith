/* Auralith — node editor: a docked graph workspace for the selected Node Graph layer. */
IC.nodes = 'M3 5h6v5H3z M15 4h6v5h-6z M15 14h6v5h-6z M9 7.5h2.5a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 M9 7.5h3a2 2 0 0 0 2-1h1';
IC.tidy = 'M4 5h7v5H4z M4 14h7v5H4z M14 9.5h6v5h-6z M11 7.5h1.5v9H11 M12.5 12H14';
App.nodes = {
  open: false, sel: null, views: {},
  layer() { const L = App.layer(); return L && L.graph ? L : null; },
  toggle(on) {
    this.open = on == null ? !this.open : on; $('#app').classList.toggle('nodes', this.open); $('#bNodes').classList.toggle('on', this.open); $('#bNodes').setAttribute('aria-pressed', this.open);
    if (this.open) { this.build(); if (!this.layer()) { /* empty state explains */ } } else { let ch = false; App.doc.layers.forEach(L => { if (L.graph && L.graph.solo) { delete L.graph.solo; ch = true; } }); if (ch) App.commit(); }
    App.touch();
  },
  openFor(L) { App.sel = L.id; this.toggle(true); App.rebuild(['layers', 'layer']); },
  vw() { const L = this.layer(); return this.views[L.id] || (this.views[L.id] = { x: 0, y: 0, z: 1, fresh: true }); },
  apply() { const v = this.vw(); this.world.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`; this.view.style.backgroundPosition = `${v.x}px ${v.y}px`; this.view.style.backgroundSize = `${22 * v.z}px ${22 * v.z}px`; },
  toWorld(cx, cy) { const r = this.view.getBoundingClientRect(), v = this.vw(); return [(cx - r.left - v.x) / v.z, (cy - r.top - v.y) / v.z]; },
  fit() {
    const L = this.layer(); if (!L || !this.view) return; const v = this.vw(), els = $$('.gn', this.world); if (!els.length) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; L.graph.nodes.forEach((n, i) => { const e = els[i]; x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x + 190); y1 = Math.max(y1, n.y + (e ? e.offsetHeight : Graph.nodeH(n))); });
    const W = this.view.clientWidth, H = this.view.clientHeight; if (!W || !H) return; v.z = clamp(Math.min(W / (x1 - x0 + 60), H / (y1 - y0 + 40)), .3, 1); v.x = W / 2 - (x0 + x1) / 2 * v.z; v.y = H / 2 - (y0 + y1) / 2 * v.z; v.fresh = false; this.apply(); this.wires();
  },
  status() {
    const s = $('#gstat'), L = this.layer(); if (!s || !L) return; const c = Graph.compile(L.graph);
    s.textContent = c.err ? c.err : L.graph.nodes.length + ' nodes · ' + c.uni.length + ' of 192 values'; s.style.color = c.err ? 'var(--lock)' : '';
  },
  commit(rebuild) { App.commit(); App.touch(); if (rebuild) this.build(); else this.status(); },
  addNode(type, at) {
    const L = this.layer(); if (!L) return; const n = Graph.node(type), v = this.vw();
    const p = at || [(this.view.clientWidth / 2 - v.x) / v.z - 95 + (Math.random() - .5) * 40, (this.view.clientHeight / 2 - v.y) / v.z - 60 + (Math.random() - .5) * 40];
    n.x = Math.round(p[0]); n.y = Math.round(p[1]); L.graph.nodes.push(n); this.sel = n.id; this.commit(true);
  },
  del() { const L = this.layer(); if (!L || !this.sel) return; const n = L.graph.nodes.find(x => x.id == this.sel); if (!n || n.type == 'out') return toast('The Output node stays.'); Graph.remove(L.graph, this.sel); this.sel = null; this.commit(true); },
  dup() { const L = this.layer(); if (!L || !this.sel) return; const n = L.graph.nodes.find(x => x.id == this.sel); if (!n || n.type == 'out') return; const c = Model.clone(n); c.id = Graph.nid(); c.x += 26; c.y += 26; L.graph.nodes.push(c); L.graph.links.filter(l => l.t == n.id).forEach(l => L.graph.links.push({ ...l, t: c.id })); this.sel = c.id; this.commit(true); },
  addMenu(anchor, at) {
    popover(anchor, p => { p.style.width = '230px'; Graph.CATS.forEach(([cat, label]) => { p.append(el('div', { style: 'font:600 10px var(--f-ui);letter-spacing:.07em;text-transform:uppercase;color:var(--tx3);padding:6px 9px 2px', text: label }));
      Object.keys(Graph.N).filter(t => Graph.N[t].cat == cat).forEach(t => p.append(el('button', { class: 'it row1', role: 'menuitem', onclick: () => { closePop(); this.addNode(t, at); } }, el('i', { class: 'cat-' + cat, style: 'width:8px;height:8px;border-radius:50%;background:var(--nc);flex:none' }), el('b', { text: Graph.N[t].name })))); }); });
  },
  build() {
    const host = $('#graph'); if (!host || !this.open) return; host.innerHTML = ''; const L = this.layer();
    const bar = el('div', { class: 'gbar' }, el('h3', { text: 'Nodes' })); host.append(bar);
    const close = ib('x', 'Close node editor', () => this.toggle(false));
    if (!L) {
      const cur = App.layer();
      bar.append(el('span', { class: 'sp' }), close);
      host.append(el('div', { class: 'empty', style: 'margin:auto;max-width:420px' }, 'The node editor works on Node Graph layers: generators you wire yourself from sources, math and domain nodes. The result gets the same palette, material, lighting and blending as any other layer.',
        el('div', { class: 'btnrow', style: 'justify-content:center;margin-top:12px' }, el('button', { class: 'btn pri', text: 'Add a Node Graph layer', onclick: () => App.addLayer('graph') }),
          ...App.doc.layers.filter(x => x.graph).map(x => el('button', { class: 'btn', text: 'Edit “' + x.name + '”', onclick: () => this.openFor(x) })))));
      return;
    }
    const g = L.graph, v = this.vw();
    const tpl = el('button', { class: 'btn', text: 'Templates', onclick: e => popover(e.currentTarget, p => Object.keys(Graph.TEMPLATES).forEach(t => p.append(el('button', { class: 'it row1', role: 'menuitem', onclick: () => { closePop(); L.graph = Graph.template(t); this.sel = null; v.fresh = true; this.commit(true); } }, el('b', { text: t }))))) });
    bar.append(...[el('span', { style: 'font-size:12px;color:var(--tx3);white-space:nowrap;margin-right:6px', text: L.name }),
      el('button', { class: 'btn', html: icon('plus') + '<span>Add node</span>', onclick: e => this.addMenu(e.currentTarget) }), tpl,
      ib('copy', 'Duplicate node (Ctrl+D)', () => this.dup()), ib('trash', 'Delete node (Del)', () => this.del()), ib('tidy', 'Tidy layout', () => { Graph.layout(g); v.fresh = true; this.commit(true); }),
      ib('zout', 'Zoom out', () => this.zoomBy(1 / 1.25)), ib('zin', 'Zoom in', () => this.zoomBy(1.25)), ib('fit', 'Fit graph', () => this.fit()),
      g.solo ? el('button', { class: 'chip on', text: 'Previewing one node ×', title: 'Back to the full graph', onclick: () => { delete g.solo; this.commit(true); } }) : null,
      el('span', { class: 'sp' }), el('span', { id: 'gstat', role: 'status', style: 'font:400 11px var(--f-mono);color:var(--tx3);white-space:nowrap;margin-right:4px' }), close].filter(Boolean));
    const view = this.view = el('div', { class: 'gview', tabindex: 0, 'aria-label': 'Node graph. Drag from a socket to another to connect.' }), world = this.world = el('div', { class: 'gworld' });
    const svg = this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'gwires'); world.append(svg);
    view.append(world); host.append(view, el('div', { class: 'rzh', title: 'Drag to resize', onpointerdown: e => this.resize(e) }));
    const linkedIn = {}, linkedOut = {}; g.links.forEach(l => { linkedIn[l.t + ':' + l.i] = l; linkedOut[l.f + ':' + l.o] = 1; });
    g.nodes.forEach(n => {
      const d = Graph.N[n.type], body = el('div', { class: 'gb' });
      const head = el('header', { title: d.tip || '' }, el('span', { text: d.name }), n.type != 'out' ? ib(g.solo == n.id ? 'eye' : 'eyeoff', 'Preview this node’s output on the canvas', () => { if (g.solo == n.id) delete g.solo; else g.solo = n.id; this.commit(true); }, g.solo == n.id ? 'on' : '') : null);
      d.outs.forEach((name, o) => body.append(el('div', { class: 'gr o' }, name, el('i', { class: 'sock out' + (linkedOut[n.id + ':' + o] ? ' on' : ''), 'data-o': o, role: 'button', 'aria-label': d.name + ' output ' + name }))));
      d.ins.forEach((q, i) => { const lk = linkedIn[n.id + ':' + i];
        body.append(el('div', { class: 'gr' }, el('i', { class: 'sock in' + (lk ? ' on' : ''), 'data-i': i, role: 'button', 'aria-label': d.name + ' input ' + q.n }),
          lk || q.def == null ? el('span', { text: q.n }) : mkField({ label: q.n, min: q.min, max: q.max, def: q.def, dp: 2, get: () => n.p['in' + i], set: x => { n.p['in' + i] = x; App.touch(); }, done: () => this.commit() }))); });
      d.params.forEach(q => {
        if (q.k == 's') { const s = el('select', { 'aria-label': q.label }, q.opts.map((t, k) => el('option', { value: k, text: t, selected: n.p[q.id] == k }))); s.onchange = () => { n.p[q.id] = +s.value; this.commit(); }; s.onpointerdown = e => e.stopPropagation(); body.append(el('div', { class: 'gr' }, s)); }
        else if (q.k == 'b') { const b = el('button', { class: 'sw' + (n.p[q.id] ? ' on' : ''), role: 'switch', 'aria-checked': !!n.p[q.id], 'aria-label': q.label, onclick: () => { n.p[q.id] = n.p[q.id] ? 0 : 1; b.classList.toggle('on', !!n.p[q.id]); this.commit(); } }); body.append(el('div', { class: 'gr' }, el('span', { style: 'flex:1', text: q.label }), b)); }
        else body.append(el('div', { class: 'gr' }, mkField({ label: q.label, min: q.min, max: q.max, def: q.def, log: q.log, int: q.k == 'i', unit: q.unit, get: () => n.p[q.id], set: x => { n.p[q.id] = x; App.touch(); }, done: () => this.commit() })));
      });
      const e = el('div', { class: 'gn cat-' + d.cat + (n.id == this.sel ? ' sel' : ''), style: `left:${n.x}px;top:${n.y}px`, 'data-id': n.id }, head, body);
      e.addEventListener('pointerdown', () => { this.sel = n.id; $$('.gn', world).forEach(x => x.classList.toggle('sel', x == e)); }, true);
      head.addEventListener('pointerdown', ev => { if (ev.button || ev.target.closest('.ib')) return; ev.preventDefault(); head.setPointerCapture(ev.pointerId); const sx = ev.clientX, sy = ev.clientY, nx = n.x, ny = n.y; let moved = false;
        const mv = m => { const z = this.vw().z; n.x = Math.round(nx + (m.clientX - sx) / z); n.y = Math.round(ny + (m.clientY - sy) / z); moved = true; e.style.left = n.x + 'px'; e.style.top = n.y + 'px'; this.wires(); };
        const up = () => { head.removeEventListener('pointermove', mv); head.removeEventListener('pointerup', up); head.removeEventListener('pointercancel', up); if (moved) App.commit(); };
        head.addEventListener('pointermove', mv); head.addEventListener('pointerup', up); head.addEventListener('pointercancel', up); view.focus({ preventScroll: true }); });
      world.append(e);
    });
    /* sockets: drag out → in, or in → out; dragging a connected input lifts its wire */
    world.addEventListener('pointerdown', ev => {
      const s = ev.target.closest('.sock'); if (!s || ev.button) return; ev.preventDefault(); ev.stopPropagation();
      const id = s.closest('.gn').dataset.id; let from = null, rev = null, changed = false;
      if (s.classList.contains('out')) from = { f: id, o: +s.dataset.o };
      else { const i = +s.dataset.i, lk = g.links.find(l => l.t == id && l.i == i); if (lk) { from = { f: lk.f, o: lk.o }; g.links = g.links.filter(l => l != lk); changed = true; s.classList.remove('on'); this.wires(); } else rev = { t: id, i }; }
      const anchorEl = from ? $(`.gn[data-id="${from.f}"] .sock.out[data-o="${from.o}"]`, world) : s, a = this.sockPos(anchorEl);
      const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); tmp.setAttribute('class', 'tmp'); svg.append(tmp); view.setPointerCapture(ev.pointerId);
      const mv = m => { const b = this.toWorld(m.clientX, m.clientY); tmp.setAttribute('d', from ? this.curve(a, b) : this.curve(b, a)); };
      const up = m => { view.removeEventListener('pointermove', mv); view.removeEventListener('pointerup', up); view.removeEventListener('pointercancel', up); tmp.remove();
        const hit = document.elementFromPoint(m.clientX, m.clientY), row = hit && hit.closest('.gr'), nodeEl = hit && hit.closest('.gn');
        if (row && nodeEl) { const tid = nodeEl.dataset.id;
          if (from) { const si = row.querySelector('.sock.in'); if (si) { if (Graph.connect(g, from.f, from.o, tid, +si.dataset.i)) changed = true; else toast('That connection would make a loop.'); } }
          else { const so = row.querySelector('.sock.out'); if (so) { if (Graph.connect(g, tid, +so.dataset.o, rev.t, rev.i)) changed = true; else toast('That connection would make a loop.'); } } }
        if (changed) this.commit(true); else this.wires(); };
      mv(ev); view.addEventListener('pointermove', mv); view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    });
    /* pan, pinch and wheel zoom on the background */
    const pts = new Map(); let pinch = 0;
    view.addEventListener('pointerdown', ev => { if (ev.target.closest('.gn') || ev.button) return; view.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, [ev.clientX, ev.clientY]); let moved = false; view.style.cursor = 'grabbing';
      const mv = m => { if (!pts.has(m.pointerId)) return; const pv = pts.get(m.pointerId), vv = this.vw();
        if (pts.size == 2) { pts.set(m.pointerId, [m.clientX, m.clientY]); const [p1, p2] = [...pts.values()], dd = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]); if (pinch) this.zoomBy(dd / pinch, (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2); pinch = dd; return; }
        vv.x += m.clientX - pv[0]; vv.y += m.clientY - pv[1]; pts.set(m.pointerId, [m.clientX, m.clientY]); moved = true; this.apply(); };
      const up = m => { pts.delete(m.pointerId); pinch = 0; if (pts.size) return; view.removeEventListener('pointermove', mv); view.removeEventListener('pointerup', up); view.removeEventListener('pointercancel', up); view.style.cursor = ''; if (!moved) { this.sel = null; $$('.gn', world).forEach(x => x.classList.remove('sel')); } };
      if (pts.size == 1) { view.addEventListener('pointermove', mv); view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up); } });
    view.addEventListener('wheel', ev => { ev.preventDefault(); this.zoomBy(Math.exp(-ev.deltaY * .0016), ev.clientX, ev.clientY); }, { passive: false });
    view.addEventListener('dblclick', ev => { if (ev.target.closest('.gn')) return; const at = this.toWorld(ev.clientX, ev.clientY); const a = el('span', { style: `position:fixed;left:${ev.clientX}px;top:${ev.clientY}px` }); document.body.append(a); this.addMenu(a, [at[0] - 95, at[1] - 20]); a.remove(); });
    view.addEventListener('keydown', ev => { if (ev.target != view) return; if (ev.key == 'Delete' || ev.key == 'Backspace') { ev.preventDefault(); ev.stopPropagation(); this.del(); } else if (ev.key.toLowerCase() == 'f') { ev.stopPropagation(); this.fit(); } });
    this.apply(); requestAnimationFrame(() => { if (v.fresh) this.fit(); else this.wires(); this.status(); });
  },
  zoomBy(k, cx, cy) { const v = this.vw(), r = this.view.getBoundingClientRect(); if (cx == null) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; } const z = clamp(v.z * k, .25, 2), px = cx - r.left, py = cy - r.top; v.x = px - (px - v.x) * z / v.z; v.y = py - (py - v.y) * z / v.z; v.z = z; this.apply(); },
  sockPos(s) { const r = s.getBoundingClientRect(); return this.toWorld(r.left + r.width / 2, r.top + r.height / 2); },
  curve(a, b) { const dx = Math.max(36, Math.abs(b[0] - a[0]) * .5); return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}C${(a[0] + dx).toFixed(1)} ${a[1].toFixed(1)},${(b[0] - dx).toFixed(1)} ${b[1].toFixed(1)},${b[0].toFixed(1)} ${b[1].toFixed(1)}`; },
  wires() {
    const L = this.layer(); if (!L || !this.svg) return; $$('path:not(.tmp)', this.svg).forEach(p => p.remove());
    L.graph.links.forEach(l => { const a = $(`.gn[data-id="${l.f}"] .sock.out[data-o="${l.o}"]`, this.world), b = $(`.gn[data-id="${l.t}"] .sock.in[data-i="${l.i}"]`, this.world); if (!a || !b) return;
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', this.curve(this.sockPos(a), this.sockPos(b))); const src = L.graph.nodes.find(n => n.id == l.f); p.setAttribute('class', 'cat-' + (src ? Graph.N[src.type].cat : 'src')); this.svg.append(p); });
  },
  resize(e) { const h = $('#graph'), sy = e.clientY, sh = h.offsetHeight; e.currentTarget.setPointerCapture(e.pointerId); const t = e.currentTarget;
    const mv = m => { App.prefs.gh = clamp(sh - (m.clientY - sy), 180, innerHeight * .7); document.documentElement.style.setProperty('--gh', App.prefs.gh + 'px'); App.touch(); }, up = () => { t.removeEventListener('pointermove', mv); t.removeEventListener('pointerup', up); App.savePrefs(); };
    t.addEventListener('pointermove', mv); t.addEventListener('pointerup', up); }
};
{ const base = App.render; App.render = function (q, ss) { base.call(this, q, ss); if (this.nodes.open) this.nodes.status(); }; }
