// Núcleo: eventos, serviços, modos e carregador de módulos.
// Contrato completo em docs/CONTRATOS.md
export class Game {
  constructor() {
    this.handlers = new Map();
    this.services = new Map();
    this.mode = 'boot';
    this.time = 0;
    this.loaded = [];    // ids iniciados
    this.absent = [];    // pastas ainda não instaladas
    this.skipped = [];   // ignorados por falta de dependência
    this.failed = [];    // erros
    this._errs = {};
  }

  on(evt, fn, prio = 0) {
    const l = this.handlers.get(evt) || [];
    const h = { fn, prio };
    l.push(h); l.sort((a, b) => a.prio - b.prio);
    this.handlers.set(evt, l);
    return () => { const i = l.indexOf(h); if (i >= 0) l.splice(i, 1); };
  }
  emit(evt, ...args) {
    const l = this.handlers.get(evt);
    if (!l) return;
    for (const h of [...l]) {
      try { h.fn(...args); } catch (e) { this.reportError(evt, e); }
    }
  }
  provide(name, svc) { this.services.set(name, svc); return svc; }
  use(name) {
    if (!this.services.has(name)) throw new Error(`Serviço "${name}" não existe (módulo ausente?)`);
    return this.services.get(name);
  }
  tryUse(name) { return this.services.get(name) ?? null; }
  has(name) { return this.services.has(name); }

  setMode(m) {
    if (m === this.mode) return;
    const old = this.mode; this.mode = m;
    this.emit('mode', m, old);
  }
  reportError(ctx, e) {
    const k = ctx + ':' + (e && e.message);
    const n = (this._errs[k] = (this._errs[k] || 0) + 1);
    if (n <= 3) console.error(`[${ctx}]`, e);
  }
  loadCSS(url) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = url.href || url;
    document.head.appendChild(l);
  }

  async loadModules(manifestUrl) {
    const manifest = await (await fetch(manifestUrl)).json();
    const defs = [];
    for (const entry of manifest.modules) {
      const url = new URL(`../modules/${entry.id}/index.js`, import.meta.url);
      let exists = false;
      try { exists = (await fetch(url, { method: 'HEAD' })).ok; } catch { /* sem rede/servidor */ }
      if (!exists) { this.absent.push(entry.id); continue; }
      try {
        const mod = await import(url.href);
        for (const d of [].concat(mod.default)) { d.folder = entry.id; d.stage = entry.stage; defs.push(d); }
      } catch (e) {
        this.failed.push({ id: entry.id, error: e });
        console.error(`Falha ao importar módulo "${entry.id}":`, e);
      }
    }

    // 1) remove módulos cujas dependências obrigatórias não existem (repete até estabilizar)
    let set = defs.slice();
    for (;;) {
      const ids = new Set(set.map(d => d.id));
      const keep = set.filter(d => (d.requires || []).every(r => ids.has(r)));
      if (keep.length === set.length) break;
      for (const d of set) if (!keep.includes(d)) {
        const missing = (d.requires || []).filter(r => !ids.has(r));
        this.skipped.push({ id: d.id, missing });
      }
      set = keep;
    }

    // 2) ordena por dependência (requires + optional presentes)
    const byId = new Map(set.map(d => [d.id, d]));
    const done = new Set(), order = [];
    const visit = (d, stack) => {
      if (done.has(d.id)) return;
      if (stack.has(d.id)) throw new Error('Dependência circular em: ' + d.id);
      stack.add(d.id);
      for (const r of [...(d.requires || []), ...(d.optional || [])]) {
        const m = byId.get(r); if (m) visit(m, stack);
      }
      stack.delete(d.id); done.add(d.id); order.push(d);
    };
    set.forEach(d => visit(d, new Set()));

    // 3) inicia
    for (const d of order) {
      try { await d.init(this); this.loaded.push(d.id); }
      catch (e) { this.failed.push({ id: d.id, error: e }); console.error(`Falha ao iniciar "${d.id}":`, e); }
    }
    this.emit('ready');
  }

  start() {
    let last = performance.now();
    const loop = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      this.time += dt;
      this.emit('update', dt);
      this.emit('frame', dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}
