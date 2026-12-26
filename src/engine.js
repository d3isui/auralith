/* Auralith — WebGL2 render engine: layer compositor, materials, bloom, post, tiles. */
function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 is not available on this device.');
    this.float = !!gl.getExtension('EXT_color_buffer_float');
    gl.getExtension('OES_texture_float_linear');
    this.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    this.progs = {}; this.tg = {};
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.palTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.palTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 8, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.black = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.black);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.pixelStorei(gl.PACK_ALIGNMENT, 1);
    this._P = new Float32Array(96); this._ri = new Int32Array(8); this._rw = new Float32Array(32);
    this.palKey = '';
  }
  compile(key, fs) {
    if (this.progs[key]) return this.progs[key];
    const gl = this.gl, mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(sh); throw new Error('Shader ' + key + ': ' + log); } return sh; };
    const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, GLSL.VERT)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('Link ' + key + ': ' + gl.getProgramInfoLog(pr));
    const locs = {}; const P = { pr, u: n => (n in locs ? locs[n] : (locs[n] = gl.getUniformLocation(pr, n))) };
    return this.progs[key] = P;
  }
  /* Program for a layer. Graph layers compile their own generator; a broken graph returns null and is skipped. */
  layerProg(L) {
    const type = L.type, T = TYPES[type], defs = () => T.all.map((p, i) => '#define p_' + p.id + ' P[' + i + ']').join('\n');
    if (T.graph) {
      const c = Graph.compile(L.graph); if (c.err) return null; const key = 'G:' + c.hash;
      if (this.progs[key]) return this.progs[key];
      try { this.compile(key, GLSL.HEAD + 'uniform vec4 u_g[48];\n' + GLSL.LIB + defs() + '\n' + c.src + GLSL.LAYER); } catch (er) { c.err = 'Shader: ' + er.message.slice(0, 240); return null; }
      this.gkeys = this.gkeys || []; this.gkeys.push(key);
      if (this.gkeys.length > 28) { const old = this.gkeys.shift(); if (this.progs[old]) { this.gl.deleteProgram(this.progs[old].pr); delete this.progs[old]; } }
      return this.progs[key];
    }
    const key = 'L:' + type; if (this.progs[key]) return this.progs[key];
    return this.compile(key, GLSL.HEAD + GLSL.LIB + defs() + '\n' + GLSL.GEN[type] + GLSL.LAYER);
  }
  hasProg(L) { if (TYPES[L.type].graph) { const c = Graph.compile(L.graph); return !!c.err || !!this.progs['G:' + c.hash]; } return !!this.progs['L:' + L.type]; }
  target(name, w, h, opt = {}) {
    const gl = this.gl; let t = this.tg[name]; w = Math.max(1, w | 0); h = Math.max(1, h | 0);
    if (t && t.w == w && t.h == h) return t;
    if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    const fl = this.float && !opt.byte;
    gl.texImage2D(gl.TEXTURE_2D, 0, fl ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, fl ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return this.tg[name] = { tex, fb, w, h };
  }
  freeTargets(prefix) { const gl = this.gl; for (const k in this.tg) if (k.startsWith(prefix)) { gl.deleteTexture(this.tg[k].tex); gl.deleteFramebuffer(this.tg[k].fb); delete this.tg[k]; } }
  setPalettes(doc) {
    const key = JSON.stringify(doc.palettes); if (key == this.palKey) return; this.palKey = key;
    const gl = this.gl, data = new Uint8Array(256 * 8 * 4);
    for (let r = 0; r < 8; r++) { const pal = doc.palettes[r] || doc.palettes[0]; data.set(Color.lut(pal), r * 1024); }
    gl.bindTexture(gl.TEXTURE_2D, this.palTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 8, gl.RGBA, gl.UNSIGNED_BYTE, data);
  }
  draw() { this.gl.drawArrays(this.gl.TRIANGLES, 0, 3); }
  static lin(hex, k = 1) { return Color.hex2rgb(hex).map(v => Math.pow(v, 2.2) * k); }
  static dir(az, el) { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; }
  sceneUniforms(P, doc, o) {
    const gl = this.gl, L = doc.light, V = doc.view, D = Math.PI / 180;
    gl.uniform2f(P.u('u_res'), o.resW, o.resH); gl.uniform2f(P.u('u_tile'), o.tileX, o.tileY);
    gl.uniform4fv(P.u('u_view'), [V.zoom, V.panX, V.panY, V.rot * D, V.lens * .5, V.swirl, V.mirror, V.kSeg, V.mosaic, 0, 0, 0]);
    gl.uniform3fv(P.u('u_lk'), Engine.dir(L.az, L.el)); gl.uniform3fv(P.u('u_lkC'), Engine.lin(L.color, L.int));
    gl.uniform3fv(P.u('u_lf'), Engine.dir(L.fAz, L.fEl)); gl.uniform3fv(P.u('u_lfC'), Engine.lin(L.fColor, L.fInt));
    gl.uniform3fv(P.u('u_ambC'), Engine.lin(L.ambColor)); gl.uniform4f(P.u('u_env'), L.env, L.envRot * D, L.envInt, L.amb);
    const A = [], B = [];
    for (let k = 0; k < 4; k++) { const m = doc.mods[k]; A.push(m.type, m.scale, m.angle * D, m.contrast); B.push(m.ox, m.oy, m.phase + o.time * m.speed, m.invert ? 1 : 0); }
    gl.uniform4fv(P.u('u_mA'), A); gl.uniform4fv(P.u('u_mB'), B);
  }
  renderComposite(doc, o) {
    const gl = this.gl; let a = this.target(o.slot + 'A', o.w, o.h), b = this.target(o.slot + 'B', o.w, o.h);
    gl.bindVertexArray(this.vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, a.fb); gl.viewport(0, 0, o.w, o.h);
    const bg = Color.hex2rgb(doc.canvas.bg); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
    const solo = doc.layers.some(l => l.solo && l.visible);
    for (const Lr of doc.layers) {
      if (!Lr.visible || (solo && !Lr.solo) || !(Lr.p.opacity > 0)) continue;
      const T = TYPES[Lr.type], P = this.layerProg(Lr); if (!P) continue; gl.useProgram(P.pr);
      this.sceneUniforms(P, doc, o);
      const p = this._P, ri = this._ri, rw = this._rw; p.fill(0); ri.fill(-1); rw.fill(0);
      T.all.forEach((d, i) => { let v = Lr.p[d.id]; if (v === undefined) v = d.def; if (d.k == 'b') v = v ? 1 : 0; if (d.deg) v *= Math.PI / 180; p[i] = v; });
      p[T.idx.evolve] += o.time * (Lr.p.drift || 0);
      let k = 0; const use = [0, 0, 0, 0];
      for (const id in (Lr.mod || {})) {
        const d = T.byId[id], am = Lr.mod[id]; if (!d || !d.mod || !am || !am.some(x => x) || k >= 8) continue;
        ri[k] = T.idx[id]; const range = (d.max - d.min) * (d.deg ? Math.PI / 180 : 1);
        for (let j = 0; j < 4; j++) { rw[k * 4 + j] = (am[j] || 0) * range; if (am[j]) use[j] = 1; } k++;
      }
      const lit = Lr.p.lit > 0 || !!Lr.mod.lit, cav = lit && (Lr.p.cavity > 0 || !!Lr.mod.cavity), sh = Lr.p.shOp > 0 || !!Lr.mod.shOp;
      gl.uniform4i(P.u('u_ev'), 1 + (lit ? 2 : 0) + (cav ? 2 : 0) + (sh ? 1 : 0), lit ? 1 : 0, cav ? 1 : 0, sh ? 1 : 0);
      if (T.graph) { const gc = Graph.compile(Lr.graph); gl.uniform4fv(P.u('u_g'), Graph.values(Lr.graph, gc)); for (let j = 0; j < 4; j++) if (gc.modUse[j]) use[j] = 1; }
      gl.uniform4fv(P.u('u_p'), p); gl.uniform4iv(P.u('u_ri'), ri); gl.uniform4fv(P.u('u_rw'), rw); gl.uniform4fv(P.u('u_mUse'), use);
      const r = mulberry((doc.seed | 0) * 7919 + (Lr.seed | 0) * 104729 + (o.seedOff | 0) * 15485863 + 11);
      gl.uniform3f(P.u('u_sd'), r() * 61, r() * 61, r() * 61);
      gl.uniform1f(P.u('u_palRow'), ((Lr.palette | 0) % 8 + .5) / 8); gl.uniform1f(P.u('u_colorMode'), Lr.colorMode ? 1 : 0);
      gl.uniform3fv(P.u('u_solid'), Color.hex2rgb(Lr.solid || '#ffffff')); gl.uniform1i(P.u('u_blend'), Lr.blend | 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.tex); gl.uniform1i(P.u('u_dst'), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.palTex); gl.uniform1i(P.u('u_pal'), 1);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb); gl.viewport(0, 0, o.w, o.h); this.draw();
      const t = a; a = b; b = t;
    }
    return a;
  }
  bloomChain(src, slot, thr, knee, wUp) {
    const gl = this.gl; gl.bindVertexArray(this.vao);
    const P0 = this.compile('copy', GLSL.COPY), PD = this.compile('down', GLSL.DOWN), PU = this.compile('up', GLSL.UP);
    const pre = this.target(slot + 'P', src.w, src.h);
    gl.useProgram(P0.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, pre.fb); gl.viewport(0, 0, pre.w, pre.h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.tex); gl.uniform1i(P0.u('u_src'), 0);
    gl.uniform2f(P0.u('u_off'), 0, 0); gl.uniform1i(P0.u('u_ss'), 1); gl.uniform3f(P0.u('u_th'), thr, knee, 0); gl.uniform2i(P0.u('u_base'), 0, 0); gl.uniform1f(P0.u('u_fh'), 0); this.draw();
    const Ls = []; let cur = pre, w = src.w, h = src.h;
    gl.useProgram(PD.pr);
    for (let i = 0; i < 7; i++) {
      w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); const t = this.target(slot + 'L' + i, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, w, h);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cur.tex); gl.uniform1i(PD.u('u_src'), 0); gl.uniform2f(PD.u('u_px'), 1 / w, 1 / h); this.draw();
      Ls.push(t); cur = t; if (Math.min(w, h) <= 6) break;
    }
    gl.useProgram(PU.pr); let up = Ls[Ls.length - 1];
    for (let i = Ls.length - 2; i >= 0; i--) {
      const t = this.target(slot + 'U' + i, Ls[i].w, Ls[i].h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, t.w, t.h);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, up.tex); gl.uniform1i(PU.u('u_src'), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, Ls[i].tex); gl.uniform1i(PU.u('u_add'), 1);
      gl.uniform2f(PU.u('u_px'), 1 / t.w, 1 / t.h); gl.uniform1f(PU.u('u_w'), wUp); this.draw(); up = t;
    }
    return up;
  }
  /* Renders a low-res copy of the whole frame and derives the blur-based passes from it,
     so bloom and diffusion stay seamless across tiles and identical at every export size. */
  prepareCtx(doc, fullW, fullH, maxSide, time, seedOff) {
    const fx = doc.fx; if (!(fx.bloom > 0) && !(fx.diff > 0)) return null;
    this.setPalettes(doc);
    const s = Math.min(1, maxSide / Math.max(fullW, fullH)); const w = Math.max(8, Math.round(fullW * s)), h = Math.max(8, Math.round(fullH * s));
    const comp = this.renderComposite(doc, { resW: w, resH: h, tileX: 0, tileY: 0, w, h, slot: 'ctx', time, seedOff });
    const out = {};
    if (fx.bloom > 0) out.bloom = this.bloomChain(comp, 'bl', fx.bloomThr, .25, .6 + fx.bloomRad * 3.5).tex;
    if (fx.diff > 0) out.diff = this.bloomChain(comp, 'df', -1, 0, .6 + fx.diffRad * 4).tex;
    return out;
  }
  padFor(doc, fullW, fullH, ss) {
    const fx = doc.fx; let pad = 0;
    if (fx.ca > 0) pad = Math.max(pad, fx.ca * .012 * fullH * Math.max(fullW / fullH, 1) + 2);
    if (fx.sharpen > 0) pad = Math.max(pad, 2);
    let glass = 0; /* stacked glass refracts what the glass below already bent, so the reach adds up */
    for (const L of doc.layers) if (L.visible && L.p.trans > 0 && L.p.lit > 0) glass += (L.p.refract * 2.2 + (L.p.frost || 0)) * fullH + 2;
    pad = Math.max(pad, glass);
    return Math.max(ss > 1 ? 1 : 0, Math.min(Math.ceil(pad), Math.floor(1024 / ss)));
  }
  postUniforms(P, doc) {
    const gl = this.gl, f = doc.fx, D = Math.PI / 180;
    gl.uniform4fv(P.u('u_f'), [
      f.exposure, f.contrast, f.saturation, f.vibrance, f.temp, f.tint, f.hue * D, f.gamma, f.fade, f.tonemap, f.bloom, f.diff,
      f.ca, f.caMode, f.sharpen, f.vig, f.vigMid, f.vigRound, f.vigFeather, f.grain, f.grainSize, f.grainColor, f.grainResp, f.halftone,
      f.htSize, f.htAngle * D, f.posterize, f.scan, f.scanDensity, f.dither ? 1 : 0, f.gmap, ((f.gmapPal | 0) % 8 + .5) / 8, f.splitSh, f.splitHi, f.splitBal, f.pivot,
      f.htMode, f.bloomTint, f.border, f.borderRound, 0, 0, 0, 0, 0, 0, 0, 0]);
    gl.uniform3fv(P.u('u_c'), [...Color.hex2rgb(f.vigColor), ...Color.hex2rgb(f.splitShColor), ...Color.hex2rgb(f.splitHiColor), ...Color.hex2rgb(f.bloomColor)]);
    gl.uniform1f(P.u('u_seed'), (doc.seed % 977) * .731);
  }
  /* o: {fullW, fullH, x, y, w, h, ss, dstFb, dstX, dstY, flip, time, seedOff, ctx, slot} — x,y are GL (bottom-left) pixel coords in the full image. */
  renderView(doc, o) {
    const gl = this.gl, ss = o.ss || 1, slot = o.slot || 'main'; this.setPalettes(doc);
    const pad = this.padFor(doc, o.fullW, o.fullH, ss), cw = (o.w + 2 * pad) * ss, ch = (o.h + 2 * pad) * ss;
    const src = this.renderComposite(doc, { resW: o.fullW * ss, resH: o.fullH * ss, tileX: (o.x - pad) * ss, tileY: (o.y - pad) * ss, w: cw, h: ch, slot, time: o.time || 0, seedOff: o.seedOff || 0 });
    const P = this.compile('post', GLSL.POST);
    const post = q => {
      gl.useProgram(P.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, q.fb || null); gl.viewport(q.vx, q.vy, q.vw, q.vh);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.tex); gl.uniform1i(P.u('u_src'), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (o.ctx && o.ctx.bloom) || this.black); gl.uniform1i(P.u('u_bloom'), 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, (o.ctx && o.ctx.diff) || this.black); gl.uniform1i(P.u('u_diff'), 2);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.palTex); gl.uniform1i(P.u('u_pal'), 3);
      gl.uniform2f(P.u('u_full'), q.fullW, q.fullH); gl.uniform2f(P.u('u_tile'), q.tx, q.ty); gl.uniform1f(P.u('u_pad'), q.pad);
      gl.uniform2f(P.u('u_dstOff'), q.vx, q.vy); gl.uniform1f(P.u('u_flip'), q.flip ? 1 : 0); gl.uniform1f(P.u('u_th'), q.vh);
      this.postUniforms(P, doc);
      if (q.scissor) { gl.enable(gl.SCISSOR_TEST); gl.scissor(q.vx, q.vy, q.vw, q.vh); }
      this.draw(); if (q.scissor) gl.disable(gl.SCISSOR_TEST);
    };
    if (ss <= 1) return post({ fb: o.dstFb, vx: o.dstX || 0, vy: o.dstY || 0, vw: o.w, vh: o.h, fullW: o.fullW, fullH: o.fullH, tx: o.x, ty: o.y, pad, flip: o.flip, scissor: o.scissor });
    /* Supersampled: finish the image at ss x resolution (one output pixel of margin), then filter it down.
       Filtering the finished, display-range image is what makes clipped highlights and post patterns anti-alias cleanly. */
    const g = 1, S = this.target(slot + 'S', (o.w + 2 * g) * ss, (o.h + 2 * g) * ss, { byte: true });
    post({ fb: S.fb, vx: 0, vy: 0, vw: S.w, vh: S.h, fullW: o.fullW * ss, fullH: o.fullH * ss, tx: (o.x - g) * ss, ty: (o.y - g) * ss, pad: (pad - g) * ss, flip: false });
    const P0 = this.compile('copy', GLSL.COPY); gl.useProgram(P0.pr);
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.dstFb || null); gl.viewport(o.dstX || 0, o.dstY || 0, o.w, o.h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tex); gl.uniform1i(P0.u('u_src'), 0);
    gl.uniform2f(P0.u('u_off'), o.dstX || 0, o.dstY || 0); gl.uniform1i(P0.u('u_ss'), ss); gl.uniform3f(P0.u('u_th'), -1, 0, 0);
    gl.uniform2i(P0.u('u_base'), g * ss, g * ss); gl.uniform1f(P0.u('u_fh'), o.flip ? o.h : 0);
    if (o.scissor) { gl.enable(gl.SCISSOR_TEST); gl.scissor(o.dstX || 0, o.dstY || 0, o.w, o.h); }
    this.draw(); if (o.scissor) gl.disable(gl.SCISSOR_TEST);
  }
  /* Whole frame (or a region) to top-down RGBA bytes. */
  pixels(doc, o) {
    const gl = this.gl, out = this.target((o.slot || 'px') + 'O', o.w, o.h, { byte: true });
    this.renderView(doc, { ...o, dstFb: out.fb, dstX: 0, dstY: 0, flip: true });
    gl.bindFramebuffer(gl.FRAMEBUFFER, out.fb); const buf = o.into || new Uint8Array(o.w * o.h * 4);
    gl.readPixels(0, 0, o.w, o.h, gl.RGBA, gl.UNSIGNED_BYTE, buf); return buf;
  }
  thumb(doc, w, h, time = 0, seedOff = 0) {
    const ctx = this.prepareCtx(doc, w, h, 256, time, seedOff);
    return this.pixels(doc, { fullW: w, fullH: h, x: 0, y: 0, w, h, ss: 1, time, seedOff, ctx, slot: 'th' });
  }
  modPixels(doc, k, w, h, time = 0) {
    const gl = this.gl, P = this.compile('modview', GLSL.HEAD + GLSL.LIB + GLSL.MODVIEW), out = this.target('mvO', w, h, { byte: true });
    gl.bindVertexArray(this.vao); gl.useProgram(P.pr); this.sceneUniforms(P, doc, { resW: w, resH: h, tileX: 0, tileY: 0, time });
    gl.uniform4f(P.u('u_mUse'), k, 0, 0, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, out.fb); gl.viewport(0, 0, w, h); this.draw();
    const buf = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf); return buf;
  }
  sync() { const gl = this.gl, b = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); }
}
