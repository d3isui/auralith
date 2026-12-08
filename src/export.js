/* Auralith — tiled full-resolution export, streaming PNG encoder, host integration. */
const Exporter = (() => {
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (buf, c = 0xFFFFFFFF) => { for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8); return c; };
  function chunk(type, data) {
    const out = new Uint8Array(12 + data.length), dv = new DataView(out.buffer); dv.setUint32(0, data.length);
    for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i); out.set(data, 8);
    dv.setUint32(8 + data.length, (crc32(out.subarray(4, 8 + data.length)) ^ 0xFFFFFFFF) >>> 0); return out;
  }
  const latin = s => { const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; };
  const asciiJson = o => JSON.stringify(o).replace(/[\u007f-￿]/g, c => '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4));
  /* Streams scanlines through the browser's zlib; memory stays near the size of the compressed file. */
  class PngSink {
    constructor(w, h, meta) {
      this.w = w; this.h = h; this.parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])];
      const ih = new Uint8Array(13), dv = new DataView(ih.buffer); dv.setUint32(0, w); dv.setUint32(4, h); ih[8] = 8; ih[9] = 2; this.parts.push(chunk('IHDR', ih));
      this.parts.push(chunk('tEXt', latin('Software\0Auralith')));
      if (meta) this.parts.push(chunk('tEXt', latin('auralith\0' + meta)));
      const cs = new CompressionStream('deflate'); this.wr = cs.writable.getWriter(); const rd = cs.readable.getReader();
      this.pump = (async () => { for (;;) { const { done, value } = await rd.read(); if (done) break; this.parts.push(chunk('IDAT', value)); } })();
    }
    async rows(rgba, n, w) {
      const stride = 1 + w * 3, out = new Uint8Array(stride * n);
      for (let y = 0; y < n; y++) { let o = y * stride, i = y * w * 4; out[o++] = 1; let pr = 0, pg = 0, pb = 0; for (let x = 0; x < w; x++, i += 4) { const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2]; out[o++] = r - pr; out[o++] = g - pg; out[o++] = b - pb; pr = r; pg = g; pb = b; } }
      await this.wr.write(out);
    }
    async finish() { await this.wr.close(); await this.pump; this.parts.push(chunk('IEND', new Uint8Array(0))); return new Blob(this.parts, { type: 'image/png' }); }
  }
  class CanvasSink {
    constructor(w, h, type, quality) { if (w > 16384 || h > 16384 || w * h > 2.6e8) throw new Error('That size is too large for ' + (type == 'image/jpeg' ? 'JPEG' : 'WebP') + ' in this browser. Use PNG, which has no size limit here.'); this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.cx = this.cv.getContext('2d'); this.y = 0; this.type = type; this.q = quality; }
    async rows(rgba, n, w) { this.cx.putImageData(new ImageData(new Uint8ClampedArray(rgba.buffer, rgba.byteOffset, w * n * 4), w, n), this.ox || 0, this.y); this.y += n; }
    finish() { return new Promise((res, rej) => this.cv.toBlob(b => b ? res(b) : rej(new Error('The browser could not encode this image.')), this.type, this.q)); }
  }
  /* job: {fullW, fullH, rx, ry, rw, rh, ss, seedOff, time} — region is in top-left image coordinates. */
  async function render(E, doc, job, sink, onProgress, cancelled) {
    const { fullW, fullH, rx = 0, ry = 0, rw = fullW, rh = fullH, ss = 1, seedOff = 0, time = 0 } = job;
    E.setPalettes(doc);
    const ctx = E.prepareCtx(doc, fullW, fullH, 1024, time, seedOff), pad = E.padFor(doc, fullW, fullH, ss);
    const fbo = Math.min(E.maxTex, pad * ss > 384 || ss > 2 ? 4096 : 2048), inner = Math.max(64, Math.floor(fbo / ss) - 2 * pad);
    const lim = job.maxTile || inner, tw = Math.min(inner, lim, rw), th = Math.min(inner, lim, rh); let band = null, tile = null;
    const total = Math.ceil(rw / tw) * Math.ceil(rh / th); let done = 0;
    for (let y = 0; y < rh; y += th) {
      const bh = Math.min(th, rh - y); if (!band || band.length != rw * bh * 4) band = new Uint8Array(rw * bh * 4);
      for (let x = 0; x < rw; x += tw) {
        if (cancelled && cancelled()) throw new Error('cancelled');
        const cw = Math.min(tw, rw - x); if (!tile || tile.length != cw * bh * 4) tile = new Uint8Array(cw * bh * 4);
        E.pixels(doc, { fullW, fullH, x: rx + x, y: fullH - (ry + y + bh), w: cw, h: bh, ss, time, seedOff, ctx, slot: 'ex', into: tile });
        if (cw == rw) band.set(tile); else for (let r = 0; r < bh; r++) band.set(tile.subarray(r * cw * 4, (r + 1) * cw * 4), (r * rw + x) * 4);
        done++; onProgress && onProgress(done / total); await new Promise(r => setTimeout(r, 0));
      }
      await sink.rows(band, bh, rw);
    }
    E.freeTargets('ex');
  }
  async function image(E, doc, job, o = {}, onProgress, cancelled) {
    const fmt = o.format || 'png', w = job.rw || job.fullW, h = job.rh || job.fullH; let sink;
    if (fmt == 'png' && typeof CompressionStream != 'undefined') sink = new PngSink(w, h, o.embed ? asciiJson(doc) : null);
    else sink = new CanvasSink(w, h, fmt == 'jpg' ? 'image/jpeg' : fmt == 'webp' ? 'image/webp' : 'image/png', o.quality || .92);
    await render(E, doc, job, sink, onProgress, cancelled); return sink.finish();
  }
  /* Several independently framed regions composited onto one image (independent monitors, spanned file). */
  async function composite(E, doc, W, H, parts, o, onProgress, cancelled) {
    const sink = new CanvasSink(W, H, o.format == 'jpg' ? 'image/jpeg' : o.format == 'webp' ? 'image/webp' : 'image/png', o.quality || .92);
    sink.cx.fillStyle = '#000'; sink.cx.fillRect(0, 0, W, H);
    for (let i = 0; i < parts.length; i++) { const p = parts[i]; sink.ox = p.x; sink.y = p.y; await render(E, doc, p.job, sink, f => onProgress && onProgress((i + f) / parts.length), cancelled); }
    return sink.finish();
  }
  async function readProject(file) {
    const buf = new Uint8Array(await file.arrayBuffer());
    if (buf[0] == 137 && buf[1] == 80) {
      const dv = new DataView(buf.buffer); let p = 8;
      while (p + 12 <= buf.length) { const len = dv.getUint32(p), type = String.fromCharCode(buf[p + 4], buf[p + 5], buf[p + 6], buf[p + 7]);
        if (type == 'tEXt') { let s = ''; const d = buf.subarray(p + 8, p + 8 + len); const z = d.indexOf(0); for (let i = 0; i < z; i++) s += String.fromCharCode(d[i]); if (s == 'auralith') { let t = ''; for (let i = z + 1; i < d.length; i += 8192) t += String.fromCharCode.apply(null, d.subarray(i, i + 8192)); return JSON.parse(t); } }
        if (type == 'IDAT' || type == 'IEND') break; p += 12 + len; }
      throw new Error('This PNG has no Auralith project inside. Only PNGs exported with "Embed project" can be reopened.');
    }
    const d = JSON.parse(new TextDecoder().decode(buf)); if (!d || !d.layers) throw new Error('That file is not an Auralith project.'); return d;
  }
  /* ---- looping video: WebCodecs encoder + a minimal WebM (Matroska) writer ---- */
  const vint = n => { let len = 1; while (n >= Math.pow(2, 7 * len) - 1 && len < 8) len++; const out = new Uint8Array(len); for (let i = len - 1; i >= 0; i--) { out[i] = n % 256; n = Math.floor(n / 256); } out[0] |= 1 << (8 - len); return out; };
  const cat = parts => { let n = 0; parts.forEach(p => n += p.length); const out = new Uint8Array(n); let o = 0; parts.forEach(p => { out.set(p, o); o += p.length; }); return out; };
  const ebml = (id, data) => { const d = Array.isArray(data) ? cat(data) : data; return cat([new Uint8Array(id), vint(d.length), d]); };
  const uintB = n => { const b = []; do { b.unshift(n % 256); n = Math.floor(n / 256); } while (n > 0); return new Uint8Array(b); };
  const f64 = x => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, x); return b; };
  function webm(chunks, o) {
    const head = ebml([0x1A, 0x45, 0xDF, 0xA3], [ebml([0x42, 0x86], uintB(1)), ebml([0x42, 0xF7], uintB(1)), ebml([0x42, 0xF2], uintB(4)), ebml([0x42, 0xF3], uintB(8)), ebml([0x42, 0x82], latin('webm')), ebml([0x42, 0x87], uintB(2)), ebml([0x42, 0x85], uintB(2))]);
    const info = ebml([0x15, 0x49, 0xA9, 0x66], [ebml([0x2A, 0xD7, 0xB1], uintB(1000000)), ebml([0x4D, 0x80], latin('Auralith')), ebml([0x57, 0x41], latin('Auralith')), ebml([0x44, 0x89], f64(o.durMs))]);
    const tracks = ebml([0x16, 0x54, 0xAE, 0x6B], [ebml([0xAE], [ebml([0xD7], uintB(1)), ebml([0x73, 0xC5], uintB(1)), ebml([0x9C], uintB(0)), ebml([0x86], latin(o.codecId)), ebml([0x83], uintB(1)), ebml([0x23, 0xE3, 0x83], uintB(Math.round(1e9 / o.fps))), ebml([0xE0], [ebml([0xB0], uintB(o.w)), ebml([0xBA], uintB(o.h))])])]);
    const clusters = []; let cur = null, base = 0;
    const flush = () => { if (cur) clusters.push(ebml([0x1F, 0x43, 0xB6, 0x75], [ebml([0xE7], uintB(base)), ...cur])); };
    chunks.forEach(c => { const ms = Math.round(c.t / 1000); if (!cur || c.key || ms - base > 30000) { flush(); cur = []; base = ms; }
      const hd = new Uint8Array(4); hd[0] = 0x81; new DataView(hd.buffer).setInt16(1, ms - base); hd[3] = c.key ? 0x80 : 0; cur.push(ebml([0xA3], cat([hd, c.data]))); });
    flush();
    return new Blob([head, ebml([0x18, 0x53, 0x80, 0x67], [info, tracks, ...clusters])], { type: 'video/webm' });
  }
  const canVideo = () => typeof VideoEncoder != 'undefined' && typeof VideoFrame != 'undefined';
  /* o: {w, h, fps, secs, speed, pingpong} */
  async function video(E, doc, o, onProgress, cancelled) {
    if (!canVideo()) throw new Error('This browser cannot encode video.');
    const w = o.w & ~1, h = o.h & ~1, fps = o.fps, N = Math.max(2, Math.round(fps * o.secs)), bitrate = Math.round(Math.min(40e6, Math.max(2e6, w * h * fps * .09)));
    let codec = null, codecId = '';
    for (const [c, id] of [['vp09.00.40.08', 'V_VP9'], ['vp8', 'V_VP8']]) { try { const s = await VideoEncoder.isConfigSupported({ codec: c, width: w, height: h, bitrate, framerate: fps }); if (s && s.supported) { codec = c; codecId = id; break; } } catch (e) { } }
    if (!codec) throw new Error('No VP9 or VP8 encoder is available for ' + w + ' × ' + h + '. Try a smaller size.');
    const chunks = []; let err = null;
    const enc = new VideoEncoder({ output: c => { const b = new Uint8Array(c.byteLength); c.copyTo(b); chunks.push({ data: b, t: c.timestamp, key: c.type == 'key' }); }, error: e => { err = e; } });
    enc.configure({ codec, width: w, height: h, bitrate, framerate: fps });
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'), buf = new Uint8Array(w * h * 4), t0 = doc.canvas.time || 0;
    E.setPalettes(doc);
    for (let i = 0; i < N; i++) {
      if (cancelled && cancelled()) { try { enc.close(); } catch (e) { } throw new Error('cancelled'); } if (err) throw err;
      const ph = i / N, time = t0 + o.speed * o.secs * (o.pingpong ? .5 * (.5 - .5 * Math.cos(ph * 2 * Math.PI)) : ph);
      const ctx = E.prepareCtx(doc, w, h, 512, time, 0);
      E.pixels(doc, { fullW: w, fullH: h, x: 0, y: 0, w, h, ss: 1, time, seedOff: 0, ctx, slot: 'vid', into: buf });
      cx.putImageData(new ImageData(new Uint8ClampedArray(buf.buffer), w, h), 0, 0);
      const fr = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(fr, { keyFrame: i % (fps * 2) == 0 }); fr.close();
      onProgress && onProgress((i + 1) / N); await new Promise(r => setTimeout(r, 0));
      while (enc.encodeQueueSize > 3) await new Promise(r => setTimeout(r, 8));
    }
    await enc.flush(); enc.close(); E.freeTargets('vid'); if (err) throw err;
    chunks.sort((a, b) => a.t - b.t);
    return webm(chunks, { w, h, fps, codecId, durMs: N * 1000 / fps });
  }
  return { PngSink, CanvasSink, render, image, composite, readProject, asciiJson, video, canVideo };
})();

/* ---------- where files go and what the machine can do ---------- */
const Host = {
  kind: 'browser', native: null, desk: null, dl: null, canWallpaper: false, canInstall: false, ready: null, platform: '',
  init() {
    if (window.auralithNative) { this.kind = 'electron'; this.native = window.auralithNative; this.canWallpaper = true; this.platform = this.native.platform; this.ready = Promise.resolve(); return; }
    if (window.claude && typeof window.claude.use == 'function') {
      this.kind = 'artifact';
      const a = window.claude.use('downloads').then(d => { this.dl = d; }).catch(() => { });
      const b = window.claude.use('desktop').then(async d => {
        if (!d) return;
        if (d.fs) { this.kind = 'claude-desktop'; this.desk = d; this.canWallpaper = true; try { this.platform = await d.os.platform(); } catch (e) { } try { await d.app.dock.setIcon(Host.iconPng()); } catch (e) { } }
        else if (d.install) { try { const s = await d.install.state(); this.install = d.install; this.canInstall = s == 'available'; this.installed = s == 'installed'; } catch (e) { } }
        App.hostChanged && App.hostChanged();
      }).catch(() => { });
      this.ready = Promise.race([Promise.all([a, b]), new Promise(r => setTimeout(r, 8000))]);
    } else this.ready = Promise.resolve();
  },
  iconPng() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.scale(.5, .5);
    g.fillStyle = '#111216'; g.beginPath(); g.roundRect ? g.roundRect(24, 24, 464, 464, 116) : g.rect(24, 24, 464, 464); g.fill();
    const gr = g.createLinearGradient(150, 380, 370, 130); gr.addColorStop(0, '#ffc56b'); gr.addColorStop(.5, '#f0806a'); gr.addColorStop(1, '#a98bf0');
    g.strokeStyle = gr; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 36; g.stroke(new Path2D('M148 372 L256 138 L364 372')); g.lineWidth = 22; g.stroke(new Path2D('M186 304 C 214 262, 238 264, 256 298 S 300 334, 326 292'));
    return c.toDataURL('image/png');
  },
  async save(name, blob) {
    if (this.kind == 'electron') { const path = await this.native.saveFile(name, await blob.arrayBuffer()); return path ? { path } : null; }
    if (this.kind == 'browser' && window.claude && typeof window.claude.use == 'function') this.init();
    await this.ready;
    if (this.kind == 'claude-desktop') {
      const fs = this.desk.fs, dir = '~/Pictures/Auralith'; await fs.mkdir(dir, { recursive: true });
      let path = dir + '/' + name; if (await fs.exists(path)) { const i = name.lastIndexOf('.'); path = dir + '/' + name.slice(0, i) + '-' + Date.now().toString(36) + name.slice(i); }
      await fs.writeFile(path, new Uint8Array(await blob.arrayBuffer())); return { path, reveal: () => this.desk.shell.showItemInFolder(path) };
    }
    if (this.dl) {
      try { await this.dl.save({ filename: name, data: blob }); return { path: name }; }
      catch (e) { if (e && e.code == 'declined') return null; if (e && e.code == 'too_large') throw new Error('This file is too large to save from this view. Try JPEG, or install the desktop app.'); if (e && (e.code == 'host_unavailable' || e.code == 'unavailable')) throw new Error('This app cannot save files here. Open Auralith in a browser or on a computer.'); throw new Error((e && e.message) || 'Saving failed.'); }
    }
    if (this.kind == 'artifact') throw new Error('Saving files is not available in this view.');
    const a = document.createElement('a'), url = URL.createObjectURL(blob); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); return { path: name };
  },
  async setWallpaper(blob, span) {
    const name = 'auralith-wallpaper-' + Date.now().toString(36) + '.png';
    if (this.kind == 'electron') return this.native.setWallpaper(name, await blob.arrayBuffer(), !!span);
    if (this.kind != 'claude-desktop') throw new Error('Setting the wallpaper needs the desktop app.');
    const d = this.desk, home = await d.os.homedir(), win = this.platform == 'win32', sep = win ? '\\' : '/', dir = home + sep + 'Pictures' + sep + 'Auralith';
    await d.fs.mkdir(dir, { recursive: true }); const path = dir + sep + name; await d.fs.writeFile(path, new Uint8Array(await blob.arrayBuffer()));
    const c = WallCmd.set(this.platform, path, span), r = await this.run(c);
    if (r.code !== 0) throw new Error((r.stderr || r.stdout || 'The system refused the wallpaper change.').trim().slice(0, 300)); return path;
  },
  run(c) { return new Promise((res, rej) => { let out = '', err = ''; const p = this.desk.childProcess.spawn(c.cmd, c.args); p.stdout.on('data', s => out += s); p.stderr.on('data', s => err += s); p.on('error', e => rej(e)); p.on('close', code => res({ code, stdout: out, stderr: err })); }); },
  async displays() {
    if (this.kind == 'electron') return this.native.getDisplays();
    if (this.kind == 'claude-desktop') { const win = this.platform == 'win32'; if (this.platform == 'darwin') return null; const r = await this.run(win ? WallCmd.winDisplays() : WallCmd.linuxDisplays()); const l = win ? WallCmd.parseWinDisplays(r.stdout) : WallCmd.parseXrandr(r.stdout); return l.length ? l : null; }
    if (window.getScreenDetails) { try { const sd = await window.getScreenDetails(); return sd.screens.map((s, i) => ({ name: s.label || 'Display ' + (i + 1), w: Math.round(s.width * s.devicePixelRatio), h: Math.round(s.height * s.devicePixelRatio), x: Math.round(s.left * s.devicePixelRatio), y: Math.round(s.top * s.devicePixelRatio) })); } catch (e) { } }
    return null;
  }
};
