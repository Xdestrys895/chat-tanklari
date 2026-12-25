/** Küçük olay yayıcı: tarayıcıda da Node'da da çalışır. */
export class Olay {
  #d = new Map();
  on(ad, f) { if (!this.#d.has(ad)) this.#d.set(ad, new Set()); this.#d.get(ad).add(f); return this; }
  off(ad, f) { this.#d.get(ad)?.delete(f); return this; }
  emit(ad, x) { for (const f of [...(this.#d.get(ad) ?? [])]) f(x); }
}
