(() => {
  const studies = [...document.querySelectorAll('.cs')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setOpen(cs, open) {
    const row = cs.querySelector('.work-item');
    const btn = cs.querySelector('.cs-toggle');
    cs.classList.toggle('is-open', open);
    row.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    cs.querySelector('.cs-panel').inert = !open;
    row.dataset.cursor = btn.dataset.cursor = open ? 'Close' : 'Open';
    const label = document.getElementById('cursorLabel');
    if (label && row.matches(':hover')) label.textContent = row.dataset.cursor;
  }

  studies.forEach((cs) => {
    const row = cs.querySelector('.work-item');
    const btn = cs.querySelector('.cs-toggle');
    const panel = cs.querySelector('.cs-panel');
    const close = () => {
      setOpen(cs, false);
      btn.focus({ preventScroll: true });
      row.scrollIntoView({ block: 'nearest' });
    };

    // The button's click (mouse, Enter, Space) bubbles up to the row
    row.addEventListener('click', () => {
      const open = !cs.classList.contains('is-open');
      studies.forEach((other) => setOpen(other, other === cs && open));
    });
    cs.querySelector('.cs-close').addEventListener('click', close);
    cs.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && cs.classList.contains('is-open')) close();
    });
    panel.addEventListener('transitionend', (e) => {
      if (e.target !== panel || e.propertyName !== 'grid-template-rows') return;
      window.ScrollTrigger?.refresh();
      // Closing a study above can push the new one off screen
      if (cs.classList.contains('is-open') && row.getBoundingClientRect().top < 0) {
        row.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      }
    });
  });

  /* Copy email */
  const copy = document.getElementById('ctCopy');
  const address = document.getElementById('ctAddress');
  const status = document.getElementById('ctStatus');
  if (!copy || !address || !status) return;
  let timer;

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    copy.focus({ preventScroll: true });
    return ok;
  }

  copy.addEventListener('click', async () => {
    const text = address.textContent.trim();
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = fallbackCopy(text);
    }
    if (!ok) window.getSelection().selectAllChildren(address);
    status.textContent = ok ? 'Email copied!' : 'Copy failed. The address is selected, so copy it manually.';
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 3000);
  });
})();
/* ============================================
   TEJAS — INTERACTIVE PARTICLE SIGNATURE
============================================ */

(() => {
  const signature = document.getElementById('ctSignature');
  const canvas = document.getElementById('ctParticles');

  if (!signature || !canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const ink = getComputedStyle(signature)
    .getPropertyValue('--ink').trim() || '#151515';

  const accent = getComputedStyle(signature)
    .getPropertyValue('--accent').trim() || '#e5251f';

  const pointer = {
    x: -1000,
    y: -1000,
    active: false
  };

  let particles = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let animationId = null;
  let visible = true;

  const sampleCanvas = document.createElement('canvas');
  const sampleCtx = sampleCanvas.getContext('2d');

  if (!sampleCtx) return;

  function buildParticles() {
    const rect = signature.getBoundingClientRect();

    width = Math.floor(rect.width);
    height = Math.floor(rect.height);

    if (!width || !height) return;

    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    sampleCanvas.width = width;
    sampleCanvas.height = height;

    sampleCtx.clearRect(0, 0, width, height);

    const fontFamily =
      getComputedStyle(signature)
        .getPropertyValue('--font-pixel').trim() ||
      '"DotGothic16", sans-serif';

    const fontSize = Math.min(height * 0.76, width * 0.20);

    sampleCtx.font = `900 ${fontSize}px ${fontFamily}`;
    sampleCtx.textAlign = 'center';
    sampleCtx.textBaseline = 'middle';
    sampleCtx.fillStyle = '#fff';

    const word = 'TEJAS';
    const measuredWidth = sampleCtx.measureText(word).width;
    const targetWidth = Math.min(width * 0.82, height * 5);

    const scaleX = Math.min(
      targetWidth / measuredWidth,
      2.2
    );

    sampleCtx.translate(width / 2, 0);
    sampleCtx.scale(scaleX, 1);
    sampleCtx.fillText(word, 0, height / 2);

    // Sample the rendered letters to create particles.
    const pixels = sampleCtx.getImageData(
      0, 0, width, height
    ).data;

    const step = width < 600 ? 5 : 7;
    const nextParticles = [];

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const index = (y * width + x) * 4;

        if (pixels[index + 3] > 100) {
          const isAccent = Math.random() < 0.17;

          nextParticles.push({
            homeX: x,
            homeY: y,
            x,
            y,
            vx: 0,
            vy: 0,
            accent: isAccent
          });
        }
      }
    }

    particles = nextParticles;

    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach(p => {
      if (!reducedMotion) {
        // Magnetic repulsion around the cursor.
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          const radius = 95;

          if (distance < radius && distance > 0.1) {
            const strength =
              Math.pow(1 - distance / radius, 2) * 1.2;

            p.vx += (dx / distance) * strength;
            p.vy += (dy / distance) * strength;
          }
        }

        // Spring force pulls particles back home.
        p.vx += (p.homeX - p.x) * 0.045;
        p.vy += (p.homeY - p.y) * 0.045;

        // Friction makes the return smooth.
        p.vx *= 0.84;
        p.vy *= 0.84;

        p.x += p.vx;
        p.y += p.vy;
      }
    });

    // Draw regular particles.
    ctx.fillStyle = ink;
    ctx.beginPath();

    particles.forEach(p => {
      if (!p.accent) {
        ctx.moveTo(p.x + 1.25, p.y);
        ctx.arc(p.x, p.y, 1.25, 0, Math.PI * 2);
      }
    });

    ctx.fill();

    // Draw red accent particles.
    ctx.fillStyle = accent;
    ctx.beginPath();

    particles.forEach(p => {
      if (p.accent) {
        ctx.moveTo(p.x + 1.35, p.y);
        ctx.arc(p.x, p.y, 1.35, 0, Math.PI * 2);
      }
    });

    ctx.fill();
  }

  function animate() {
    animationId = null;

    if (!visible) return;

    draw();

    if (!reducedMotion) {
      animationId = requestAnimationFrame(animate);
    }
  }

  function startAnimation() {
    if (visible && !reducedMotion && !animationId) {
      animationId = requestAnimationFrame(animate);
    }
  }

  function handlePointerMove(event) {
    if (event.pointerType === 'touch' || reducedMotion) return;

    const rect = canvas.getBoundingClientRect();

    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;

    startAnimation();
  }

  function handlePointerLeave() {
    pointer.active = false;
    startAnimation();
  }

  canvas.addEventListener('pointermove', handlePointerMove, {
    passive: true
  });

  canvas.addEventListener('pointerleave', handlePointerLeave);

  // Rebuild particles when the layout changes.
  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(() => {
      buildParticles();
    });

    resizeObserver.observe(signature);
  } else {
    window.addEventListener('resize', buildParticles, {
      passive: true
    });
  }

  // Pause the animation when the section is off-screen.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;

      if (visible) {
        if (reducedMotion) draw();
        else startAnimation();
      } else if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    });

    observer.observe(signature);
  }

  // Wait for the pixel font before creating the particles.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(buildParticles);
  } else {
    buildParticles();
  }
})();