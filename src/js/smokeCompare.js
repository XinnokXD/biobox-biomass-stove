/**
 * Interactive Split-Screen Live Canvas:
 * Left = Open Field Biomass Burning (Thick Smoke, PM2.5 ~385 µg/m³)
 * Right = BIOBOX Gasifier Stove (Clean Secondary Burn, PM2.5 ~26 µg/m³)
 */
export function initSmokeCompare(container) {
  if (!container) return;

  const canvas = container.querySelector('#smoke-compare-canvas');
  const divider = container.querySelector('#smoke-divider');
  const handle = container.querySelector('#smoke-handle');
  const pmLeftVal = container.querySelector('#pm-left-val');
  const pmRightVal = container.querySelector('#pm-right-val');

  if (!canvas || !divider) return;
  const ctx = canvas.getContext('2d');

  let split = 0.5;
  let dragging = false;
  let w = 800;
  let h = 420;

  // Smoke particles (left side)
  const smokes = Array.from({ length: 65 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 22 + Math.random() * 52,
    vy: 0.14 + Math.random() * 0.18,
    vx: (Math.random() - 0.5) * 0.08,
    alpha: 0.18 + Math.random() * 0.3,
  }));

  // Dirty orange low-oxygen flames (left side)
  const dirtyFlames = Array.from({ length: 24 }, () => ({
    x: 0.25 + (Math.random() - 0.5) * 0.22,
    y: Math.random() * 0.35,
    r: 14 + Math.random() * 20,
    vy: 0.35 + Math.random() * 0.35,
  }));

  // Clean high-temp jet flames (right side)
  const cleanFlames = Array.from({ length: 48 }, () => ({
    x: (Math.random() - 0.5) * 0.14,
    y: Math.random() * 0.55,
    r: 10 + Math.random() * 18,
    vy: 0.65 + Math.random() * 0.55,
  }));

  // Clean sparks (right side)
  const sparks = Array.from({ length: 26 }, () => ({
    x: (Math.random() - 0.5) * 0.16,
    y: Math.random() * 0.85,
    vy: 0.5 + Math.random() * 0.6,
    wobble: Math.random() * Math.PI * 2,
  }));

  function resize() {
    const rect = container.getBoundingClientRect();
    w = Math.max(320, Math.floor(rect.width));
    h = Math.max(300, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function setSplitFromClientX(clientX) {
    const rect = container.getBoundingClientRect();
    split = Math.max(0.08, Math.min(0.92, (clientX - rect.left) / rect.width));
    divider.style.left = `${split * 100}%`;
  }

  const onDown = (e) => {
    dragging = true;
    setSplitFromClientX(e.clientX);
  };
  const onMove = (e) => {
    if (!dragging) return;
    setSplitFromClientX(e.clientX);
  };
  const onUp = () => {
    dragging = false;
  };

  container.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

  if (handle) {
    handle.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        split = Math.max(0.08, split - 0.05);
        divider.style.left = `${split * 100}%`;
      } else if (e.key === 'ArrowRight') {
        split = Math.min(0.92, split + 0.05);
        divider.style.left = `${split * 100}%`;
      }
    });
  }

  let last = performance.now();
  let pmTimer = 0;

  function draw(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now / 1000;
    const splitX = w * split;

    ctx.clearRect(0, 0, w, h);

    // =========================================================================
    // LEFT WORLD: OPEN FIELD BURNING (HAZY, SMOKY, POLLUTED)
    // =========================================================================
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();

    const leftBg = ctx.createLinearGradient(0, 0, 0, h);
    leftBg.addColorStop(0, '#1e1c1a');
    leftBg.addColorStop(0.65, '#2b2420');
    leftBg.addColorStop(1, '#14110f');
    ctx.fillStyle = leftBg;
    ctx.fillRect(0, 0, w, h);

    const cxLeft = w * 0.34;
    const baseY = h * 0.84;

    // Pile of raw branches
    ctx.fillStyle = '#2e221b';
    ctx.beginPath();
    ctx.ellipse(cxLeft, baseY + 12, 95, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smoldering dirty flame
    dirtyFlames.forEach((f) => {
      f.y += f.vy * dt;
      if (f.y > 0.35) {
        f.y = 0;
        f.x = (Math.random() - 0.5) * 0.18;
      }
      const life = f.y / 0.35;
      const fx = cxLeft + f.x * w * (1 - life * 0.4);
      const fy = baseY - f.y * h;
      const rad = ctx.createRadialGradient(fx, fy, 2, fx, fy, f.r * (1 - life * 0.3));
      rad.addColorStop(0, `rgba(255, 130, 30, ${0.7 * (1 - life)})`);
      rad.addColorStop(1, 'rgba(180, 50, 10, 0)');
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(fx, fy, f.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Heavy billowing PM2.5 smoke plumes
    smokes.forEach((s) => {
      s.y += s.vy * dt;
      s.x += (s.vx + Math.sin(t + s.r) * 0.02) * dt;
      if (s.y > 1.05) {
        s.y = 0.05;
        s.x = 0.34 + (Math.random() - 0.5) * 0.22;
      }
      const sx = s.x * w;
      const sy = baseY - s.y * h * 0.95;
      const rad = ctx.createRadialGradient(sx, sy, 4, sx, sy, s.r * (0.7 + s.y * 0.8));
      rad.addColorStop(0, `rgba(130, 124, 118, ${s.alpha})`);
      rad.addColorStop(0.6, `rgba(92, 88, 84, ${s.alpha * 0.55})`);
      rad.addColorStop(1, 'rgba(60, 56, 52, 0)');
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r * (0.7 + s.y * 0.8), 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();

    // =========================================================================
    // RIGHT WORLD: BIOBOX GASIFIER (CLEAN AIR, HIGH-TEMP SECONDARY JET)
    // =========================================================================
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, w - splitX, h);
    ctx.clip();

    const rightBg = ctx.createLinearGradient(0, 0, 0, h);
    rightBg.addColorStop(0, '#0a1622');
    rightBg.addColorStop(0.6, '#0f2233');
    rightBg.addColorStop(1, '#09121a');
    ctx.fillStyle = rightBg;
    ctx.fillRect(0, 0, w, h);

    const cxRight = w * 0.68;

    // Ambient clean orange + eco glow behind stove
    const halo = ctx.createRadialGradient(cxRight, baseY - 125, 14, cxRight, baseY - 125, 240);
    halo.addColorStop(0, 'rgba(249, 115, 22, 0.42)');
    halo.addColorStop(0.5, 'rgba(34, 197, 94, 0.14)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    // Stylized silhouette of the BIOBOX rectangular tin stove
    const stoveW = 114;
    const stoveH = 152;
    const sx0 = cxRight - stoveW / 2;
    const sy0 = baseY - stoveH + 22;

    const metalGrad = ctx.createLinearGradient(sx0, sy0, sx0 + stoveW, sy0);
    metalGrad.addColorStop(0, '#64748b');
    metalGrad.addColorStop(0.45, '#cbd5e1');
    metalGrad.addColorStop(1, '#475569');
    ctx.fillStyle = metalGrad;
    ctx.fillRect(sx0, sy0, stoveW, stoveH);

    // Top ring collar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cxRight - 38, sy0 - 8, 76, 10);

    // Bottom air intake slot
    ctx.fillStyle = '#090d12';
    ctx.fillRect(cxRight - 36, sy0 + stoveH - 36, 72, 26);

    // Clean roaring gasification flame jet
    ctx.globalCompositeOperation = 'lighter';
    cleanFlames.forEach((f) => {
      f.y += f.vy * dt;
      if (f.y > 0.55) {
        f.y = 0;
        f.x = (Math.random() - 0.5) * 0.09;
      }
      const life = f.y / 0.55;
      const fx = cxRight + f.x * w * (1 - life * 0.72) + Math.sin(t * 7 + f.r) * 3;
      const fy = sy0 - 4 - f.y * h * 0.65;
      const r = f.r * (1 - life * 0.55);
      const rad = ctx.createRadialGradient(fx, fy, 1, fx, fy, r);
      if (life < 0.25) {
        rad.addColorStop(0, 'rgba(180, 230, 255, 0.92)');
        rad.addColorStop(0.5, 'rgba(255, 160, 40, 0.65)');
      } else {
        rad.addColorStop(0, `rgba(255, 225, 120, ${0.85 * (1 - life)})`);
        rad.addColorStop(0.55, `rgba(249, 115, 22, ${0.55 * (1 - life)})`);
      }
      rad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Crisp ember sparks
    sparks.forEach((sp) => {
      sp.y += sp.vy * dt;
      if (sp.y > 0.85) {
        sp.y = 0;
        sp.x = (Math.random() - 0.5) * 0.08;
      }
      const px = cxRight + sp.x * w + Math.sin(t * 5 + sp.wobble) * 8;
      const py = sy0 - 10 - sp.y * h * 0.72;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.beginPath();
      ctx.arc(px, py, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();

    // Update live oscillating PM2.5 sensor readouts every ~0.35s
    pmTimer += dt;
    if (pmTimer > 0.35) {
      pmTimer = 0;
      if (pmLeftVal) pmLeftVal.textContent = String(378 + Math.floor(Math.random() * 19));
      if (pmRightVal) pmRightVal.textContent = String(24 + Math.floor(Math.random() * 6));
    }

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}
