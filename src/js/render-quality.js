// One meter per independently paced animation. Budget is the expected time
// between actual paints, not the refresh rate of the panel or the RAF loop.
const tiers = [
  { name:'light',    scale:.48, maxDpr:1,   raySteps:5, flameWidth:68,  sparks:5,  steam:4 },
  { name:'balanced', scale:.74, maxDpr:1.6, raySteps:7, flameWidth:104, sparks:10, steam:8 },
  { name:'high',     scale:1,   maxDpr:2.5, raySteps:10,flameWidth:144, sparks:20, steam:12 }
];

export class RenderQuality {
  constructor(element) {
    this.element = element;
    this.recovery = 5400;
    this.set(2);
  }
  set(level) {
    this.level = level;
    this.detail = tiers[level];
    this.element.dataset.quality = this.detail.name;
    this.pause();
  }
  pause() {
    this.last = null;
    this.good = this.elapsed = this.frames = this.slow = 0;
  }
  ratio(w, h, webgl = false) {
    const native = Math.min(devicePixelRatio, webgl ? 2.5 : 2,
      (webgl ? 1650 : 1450) / Math.max(1, w, h));
    // Keep the full CSS projection and pointer coordinates even on 1x screens.
    return Math.min(native, this.detail.maxDpr, Math.max(.8, native * this.detail.scale));
  }
  sample(now, budget = 1000/30) {
    const last = this.last;
    this.last = now;
    if (last == null || now <= last) return false;
    const delta = now - last;
    // A first shader compile, a single GC pause or a tab switch must not
    // lower quality. Sustained very long frames need faster relief.
    const dt = Math.min(delta, 120);
    this.elapsed += dt;
    this.frames++;
    this.slow = delta > 100 ? this.slow + 1 : 0;
    if (this.slow < 4 && this.elapsed < 1200) return false;

    const mean = this.elapsed / this.frames;
    const tooSlow = mean > budget * 1.36 || this.slow >= 4;
    const smooth = mean <= budget * 1.09 && this.slow === 0;
    this.good = smooth ? this.good + this.elapsed : 0;
    this.elapsed = this.frames = this.slow = 0;
    if (this.level > 0 && tooSlow) {
      // If a probe at higher detail was too expensive, space out retries.
      if (this.probe && now - this.probe < 4800) this.recovery = Math.min(45000, this.recovery * 2);
      this.probe = 0;
      this.set(this.level - 1);
      return true;
    }
    if (this.level < 2 && this.good >= this.recovery) {
      this.probe = now;
      this.set(this.level + 1);
      return true;
    }
    return false;
  }
}
