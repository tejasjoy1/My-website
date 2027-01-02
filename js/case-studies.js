/* ============================================
   CASE STUDIES + CONTACT INTERACTIONS
============================================ */

(() => {
  const studies = [...document.querySelectorAll('.cs')];

  const reduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* PROJECT EXPANSION */

  function setOpen(cs, open) {
    const row = cs.querySelector('.work-item');
    const btn = cs.querySelector('.cs-toggle');
    const panel = cs.querySelector('.cs-panel');

    if (!row || !btn || !panel) return;

    cs.classList.toggle('is-open', open);
    row.classList.toggle('open', open);

    btn.setAttribute('aria-expanded', String(open));
    panel.inert = !open;

    row.dataset.cursor = open ? 'Close' : 'Open';
    btn.dataset.cursor = open ? 'Close' : 'Open';

    const label = document.getElementById('cursorLabel');

    if (label && row.matches(':hover')) {
      label.textContent = row.dataset.cursor;
    }
  }

  studies.forEach(cs => {
    const row = cs.querySelector('.work-item');
    const btn = cs.querySelector('.cs-toggle');
    const panel = cs.querySelector('.cs-panel');
    const closeBtn = cs.querySelector('.cs-close');

    if (!row || !btn || !panel) return;

    const close = () => {
      setOpen(cs, false);
      btn.focus({ preventScroll: true });
      row.scrollIntoView({ block: 'nearest' });
    };

    row.addEventListener('click', () => {
      const open = !cs.classList.contains('is-open');

      studies.forEach(other => {
        setOpen(other, other === cs && open);
      });
    });

    closeBtn?.addEventListener('click', close);

    cs.addEventListener('keydown', event => {
      if (
        event.key === 'Escape' &&
        cs.classList.contains('is-open')
      ) {
        close();
      }
    });

    panel.addEventListener('transitionend', event => {
      if (
        event.target !== panel ||
        event.propertyName !== 'grid-template-rows'
      ) return;

      window.ScrollTrigger?.refresh();

      if (
        cs.classList.contains('is-open') &&
        row.getBoundingClientRect().top < 0
      ) {
        row.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth'
        });
      }
    });
  });

  /* COPY EMAIL — OPTIONAL */

  const copy = document.getElementById('ctCopy');
  const address = document.getElementById('ctAddress');
  const status = document.getElementById('ctStatus');

  if (copy && address && status) {
    let timer;

    function fallbackCopy(text) {
      const area = document.createElement('textarea');

      area.value = text;
      area.style.cssText = 'position:fixed;opacity:0';

      document.body.appendChild(area);
      area.select();

      let ok = false;

      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }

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

      if (!ok) {
        window.getSelection().selectAllChildren(address);
      }

      status.textContent = ok
        ? 'Email copied!'
        : 'Copy failed. The address is selected, so copy it manually.';

      clearTimeout(timer);

      timer = setTimeout(() => {
        status.textContent = '';
      }, 3000);
    });
  }
})();


/* ============================================
   TEJAS — RIOTTERS-INSPIRED WAVE FIELD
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

  const LIGHT = '#f4f1eb';
  const RED = '#e5251f';

  const pointer = {
    x: -1000,
    y: -1000,
    inside: false
  };

  const maskCanvas = document.createElement('canvas');
  const maskCtx = maskCanvas.getContext('2d');

  if (!maskCtx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;

  let textMask = null;
  let raf = null;
  let visible = false;

  // Interaction strength fades out after the pointer leaves.
  let interactionStrength = 0;

  /* ------------------------------------------
     BUILD THE TEJAS LETTER MASK
  ------------------------------------------ */

  function buildMask() {
    const rect = signature.getBoundingClientRect();

    const newWidth = Math.floor(rect.width);
    const newHeight = Math.floor(rect.height);

    if (!newWidth || !newHeight) return;

    width = newWidth;
    height = newHeight;

    // Limit canvas resolution to reduce rendering cost.
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    maskCanvas.width = width;
    maskCanvas.height = height;

    maskCtx.clearRect(0, 0, width, height);

    const fontFamily =
      getComputedStyle(signature)
        .getPropertyValue('--font-pixel')
        .trim() || '"DotGothic16", monospace';

    // Keep the word prominent but leave room around it.
    const fontSize = Math.min(height * 0.78, width * 0.20);

    maskCtx.font = `700 ${fontSize}px ${fontFamily}`;
    maskCtx.textAlign = 'center';
    maskCtx.textBaseline = 'middle';
    maskCtx.fillStyle = '#fff';

    const measuredWidth = maskCtx.measureText('TEJAS').width;

    const scaleX = Math.min(
      2.5,
      (width * 0.58) / measuredWidth
    );

    maskCtx.save();
    maskCtx.translate(width / 2, height / 2);
    maskCtx.scale(scaleX, 1);
    maskCtx.fillText('TEJAS', 0, 0);
    maskCtx.restore();

    textMask = maskCtx.getImageData(
      0,
      0,
      width,
      height
    ).data;

    render();
  }

  /* ------------------------------------------
     DRAW THE STROKE FIELD
  ------------------------------------------ */

  function render() {
    if (!width || !height || !textMask) return;

    ctx.clearRect(0, 0, width, height);

    const backgroundLines = new Path2D();
    const textLines = new Path2D();
    const redLines = new Path2D();

    // Stroke spacing controls the density.
    const stepX = width < 600 ? 10 : 12;
    const stepY = 10;

    const radius = 155;

    let col = 0;

    for (let x = 4; x < width; x += stepX, col++) {
      let row = 0;

      for (let y = 4; y < height; y += stepY, row++) {

        // Several combined sine waves create the flowing pattern.
        const waveA = Math.sin(
          x * 0.012 + y * 0.025
        ) * 8;

        const waveB = Math.sin(
          x * 0.007 - y * 0.035
        ) * 6;

        let px = x;
        let py = y + waveA + waveB;

        let influence = 0;

        /* Mouse distortion */

        if (
          pointer.inside &&
          !reducedMotion
        ) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;

          const distance = Math.hypot(dx, dy);

          if (distance < radius && distance > 0.1) {
            influence =
              Math.pow(1 - distance / radius, 2) *
              interactionStrength;

            // Push and bend nearby strokes.
            px += (dx / distance) * influence * 24;
            py += (dy / distance) * influence * 28;
          }
        }

        /* Diagonal stroke direction */

        const angle =
          -0.85 +
          Math.sin(x * 0.012 + y * 0.022) * 0.24 +
          influence * 0.65;

        const length = 5.5 + influence * 4;

        const dx = Math.cos(angle) * length;
        const dy = Math.sin(angle) * length;

        /* Determine whether this stroke belongs to TEJAS */

        const maskIndex = (y * width + x) * 4;

        const inLetter =
          textMask[maskIndex + 3] > 85;

        const redAccent =
          ((col * 7 + row * 11) % 43 === 0);

        let path;

        if (inLetter) {
          path = textLines;
        } else if (redAccent) {
          path = redLines;
        } else {
          path = backgroundLines;
        }

        path.moveTo(px - dx / 2, py - dy / 2);
        path.lineTo(px + dx / 2, py + dy / 2);
      }
    }

    /* Background flowing strokes */

    ctx.strokeStyle = 'rgba(244,241,235,0.38)';
    ctx.lineWidth = 0.9;
    ctx.stroke(backgroundLines);

    /* TEJAS typography */

    ctx.strokeStyle = LIGHT;
    ctx.lineWidth = 1.45;
    ctx.stroke(textLines);

    /* Red signature accents */

    ctx.strokeStyle = RED;
    ctx.lineWidth = 1.35;
    ctx.stroke(redLines);
  }

  /* ------------------------------------------
     CONTROLLED ANIMATION
  ------------------------------------------ */

  function animate() {
    raf = null;

    if (!visible || document.hidden) return;

    // Fade the mouse distortion away after leaving.
    if (!pointer.inside) {
      interactionStrength *= 0.72;

      if (interactionStrength < 0.015) {
        interactionStrength = 0;
      }
    }

    render();

    // Stop completely when the effect has settled.
    if (
      !pointer.inside &&
      interactionStrength > 0
    ) {
      raf = requestAnimationFrame(animate);
    }
  }

  function requestRender() {
    if (!visible || raf !== null || reducedMotion) return;

    raf = requestAnimationFrame(animate);
  }

  /* ------------------------------------------
     MOUSE MOVEMENT
  ------------------------------------------ */

  canvas.addEventListener('pointermove', event => {
    if (
      reducedMotion ||
      event.pointerType === 'touch'
    ) return;

    const rect = canvas.getBoundingClientRect();

    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.inside = true;

    interactionStrength = 1;

    requestRender();
  }, { passive: true });

  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    requestRender();
  });

  /* ------------------------------------------
     RESPONSIVE RESIZING
  ------------------------------------------ */

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(() => {
      buildMask();
    });

    resizeObserver.observe(signature);
  } else {
    window.addEventListener('resize', buildMask, {
      passive: true
    });
  }

  /* ------------------------------------------
     PAUSE WHEN OFF SCREEN
  ------------------------------------------ */

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;

      if (visible) {
        render();
      } else if (raf !== null) {
        cancelAnimationFrame(raf);
        raf = null;
      }
    });

    observer.observe(signature);
  } else {
    visible = true;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && raf !== null) {
      cancelAnimationFrame(raf);
      raf = null;
    }
  });

  /* ------------------------------------------
     LOAD FONT BEFORE DRAWING
  ------------------------------------------ */

  if (document.fonts?.ready) {
    document.fonts.ready.then(buildMask);
  } else {
    buildMask();
  }
})();