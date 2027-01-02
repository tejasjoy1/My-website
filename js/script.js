gsap.registerPlugin(ScrollTrigger);
console.log("GSAP Loaded Successfully");

/* =========================================================
   PORTFOLIO INTRO
========================================================= */

let portfolioStarted = false;

window.addEventListener("load", () => {
  const intro = document.getElementById("portfolio-intro");
  const image = document.getElementById("portfolio-loading-image");
  const site = document.getElementById("site");
  const loader = document.getElementById("loader");
  
  // Safely define laptop and fallback to prevent ReferenceErrors
  const laptop = document.getElementById("laptop");
  const fallback = document.getElementById("fallback");

  console.log("Portfolio intro loaded");

  if (!intro || !image || !site) {
    console.error("Portfolio intro elements are missing.");
    return;
  }
  /* =====================================================
   INITIAL BOOT SCREEN (PROGRESS COUNTER)
===================================================== */
  if (loader) {
    const progressEl = document.getElementById("loader-progress");
    const barFillEl = document.getElementById("loader-bar-fill");
    let currentProgress = 0;

    const progressInterval = setInterval(() => {
      const increment = Math.floor(Math.random() * 16) + 10;
      currentProgress = Math.min(currentProgress + increment, 100);

      if (progressEl) progressEl.textContent = `${currentProgress}%`;
      if (barFillEl) barFillEl.style.width = `${currentProgress}%`;

      if (currentProgress >= 100) {
        clearInterval(progressInterval);
        setTimeout(() => {
          loader.classList.add("hide");
        }, 180);
      }
    }, 65);
  }
  /* =====================================================
   LOADER ENTER CURSOR
===================================================== */

const loaderCursor =
    document.querySelector(".loader-enter-cursor");
    const finePointer = window.matchMedia(
    '(hover: hover) and (pointer: fine)'
).matches;


if (loaderCursor && finePointer) {

    let mouseX = 0;
    let mouseY = 0;

    window.addEventListener("mousemove", (e) => {

        mouseX = e.clientX;
        mouseY = e.clientY;

        if (intro) {
          intro.style.setProperty("--loader-mouse-x", `${mouseX}px`);
          intro.style.setProperty("--loader-mouse-y", `${mouseY}px`);
        }

        loaderCursor.style.left = `${mouseX}px`;
        loaderCursor.style.top = `${mouseY}px`;

        /*
         * Central laptop hotspot.
         * Adjust these four values later if needed.
         */
        const inLaptopArea =
            mouseX > window.innerWidth * 0.28 &&
            mouseX < window.innerWidth * 0.72 &&
            mouseY > window.innerHeight * 0.30 &&
            mouseY < window.innerHeight * 0.78;

        if (inLaptopArea && !portfolioStarted) {
            loaderCursor.classList.add("visible");
        } else {
            loaderCursor.classList.remove("visible");
        }

    }, { passive: true });
}

const enterPrompt =
    document.querySelector(".loader-enter-prompt");

if (loaderCursor && enterPrompt && finePointer) {

    window.addEventListener("mousemove", (e) => {

        const inLaptopArea =
            e.clientX > window.innerWidth * 0.28 &&
            e.clientX < window.innerWidth * 0.72 &&
            e.clientY > window.innerHeight * 0.30 &&
            e.clientY < window.innerHeight * 0.78;

        enterPrompt.classList.toggle(
            "active",
            inLaptopArea && !portfolioStarted
        );

    }, { passive: true });

}
  /* =====================================================
   SUBTLE LOADER MOUSE PARALLAX
===================================================== */

if (finePointer) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    window.addEventListener("mousemove", (e) => {
        const x = (e.clientX / window.innerWidth) - 0.5;
        const y = (e.clientY / window.innerHeight) - 0.5;

        targetX = x * 5;
        targetY = y * 5;
    }, { passive: true });

function loaderParallaxLoop() {
    if (portfolioStarted || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    currentX += (targetX - currentX) * 0.05;
    currentY += (targetY - currentY) * 0.05;

    if (!portfolioStarted) {

        const time = performance.now();

        // Very slow breathing
        const breath =
            1 + Math.sin(time * 0.00045) * 0.006;

        // Very subtle brightness breathing
        const brightness =
            1 + Math.sin(time * 0.00045 + 0.8) * 0.012;

        image.style.transform =
            `translate3d(${currentX}px, ${currentY}px, 0) scale(${breath})`;

        image.style.filter =
            `brightness(${brightness})`;
    }

    requestAnimationFrame(loaderParallaxLoop);
}

    loaderParallaxLoop();
}
  /* Hide actual portfolio initially */
  site.style.opacity = "0";
  site.style.transform = "scale(0.985)";
  site.style.transition = "opacity 0.6s ease, transform 0.6s ease";

  /* =====================================================
     ENTER PORTFOLIO (GSAP 3 CINEMATIC TIMELINE)
  ===================================================== */
  function enterPortfolio() {
    if (portfolioStarted) return;
    portfolioStarted = true;

    const music = document.getElementById("portfolio-music");
    const lightFlash = document.querySelector(".loader-light-flash");
    const dust = document.querySelector(".loader-dust");
    const coffeeSteam = document.querySelector(".coffee-steam");
    const enterPrompt = document.querySelector(".loader-enter-prompt");
    const enterCursor = document.querySelector(".loader-enter-cursor");
    const sunlight = document.querySelector(".loader-sunlight");
    const sunbeams = document.querySelector(".window-sunbeams");
    const topMeta = document.querySelectorAll(".intro-top, .intro-bottom");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (music) {
      music.volume = 0;
      music.play().then(() => {
        if (window.gsap) {
          gsap.to(music, { volume: 0.18, duration: 2.0, ease: "power1.out" });
        } else {
          let volume = 0;
          const fadeIn = setInterval(() => {
            volume += 0.02;
            music.volume = Math.min(volume, 0.18);
            if (volume >= 0.18) clearInterval(fadeIn);
          }, 80);
        }
      }).catch(() => {
        console.log("Audio playback was blocked or pending user interaction.");
      });
    }

    console.log("ENTER PORTFOLIO - Launching GSAP Cinematic Transition");

    /* Disable further interactions */
    intro.style.pointerEvents = "none";
    intro.classList.add("entering");

    const finishTransition = () => {
      if (intro && intro.parentNode) {
        intro.remove();
      }
      site.style.opacity = "1";
      site.style.transform = "";
      site.style.removeProperty("transform");
      if (window.gsap) {
        gsap.set(site, { clearProps: "transform,scale" });
      }

      if (typeof initAll === "function") {
        initAll();
      }
      console.log("PORTFOLIO READY");
    };

    if (window.gsap && !reducedMotion) {
      const tl = gsap.timeline({
        onComplete: finishTransition
      });

      // 1. Stagger UI overlay exit (prompt, cursor, dust, coffee steam, meta)
      tl.to([enterPrompt, enterCursor, sunlight, sunbeams, coffeeSteam, topMeta], {
        opacity: 0,
        scale: 0.92,
        y: -12,
        duration: 0.35,
        stagger: 0.04,
        ease: "power2.in"
      }, 0);

      if (dust) {
        tl.to(dust, { opacity: 0, duration: 0.4, ease: "power1.out" }, 0);
      }

      // 2. Smooth exponential camera zoom into workspace screen
      tl.to(image, {
        scale: 2.45,
        duration: 1.15,
        ease: "expo.inOut",
        transformOrigin: "52% 54%"
      }, 0.05);

      // 3. Focal depth-of-field lens blur
      tl.to(image, {
        filter: "brightness(1.1) blur(12px)",
        duration: 0.5,
        ease: "power2.in"
      }, 0.6);

      // 4. Light bloom flare burst
      if (lightFlash) {
        tl.to(lightFlash, {
          opacity: 0.9,
          duration: 0.45,
          ease: "sine.in"
        }, 0.35)
        .to(lightFlash, {
          opacity: 0,
          duration: 0.45,
          ease: "sine.out"
        }, 0.75);
      }

      // 5. Reveal main portfolio site smoothly
      tl.to(site, {
        opacity: 1,
        scale: 1,
        duration: 0.6,
        ease: "power2.out",
        clearProps: "transform,scale"
      }, 0.65);

      // 6. Fade intro overlay
      tl.to(intro, {
        opacity: 0,
        duration: 0.45,
        ease: "power2.inOut"
      }, 0.75);

    } else {
      // Accessible / Reduced motion fallback
      site.style.opacity = "1";
      site.style.transform = "";
      site.style.removeProperty("transform");
      intro.classList.add("hidden");
      setTimeout(finishTransition, 850);
    }
  }

  /* =====================================================
     CLICK LAPTOP SCREEN ONLY TO ENTER
  ===================================================== */
  const laptopHotspot = document.getElementById("laptop-screen-hotspot");

  if (laptopHotspot) {
    laptopHotspot.addEventListener("click", (e) => {
      e.stopPropagation();
      enterPortfolio();
    });

    laptopHotspot.addEventListener("touchend", (event) => {
      event.preventDefault();
      event.stopPropagation();
      enterPortfolio();
    }, { passive: false });

    laptopHotspot.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        enterPortfolio();
      }
    });
  }

  if (laptop) {
    laptop.addEventListener("click", (e) => {
      e.stopPropagation();
      enterPortfolio();
    });
    laptop.addEventListener("touchend", (e) => {
      e.preventDefault();
      e.stopPropagation();
      enterPortfolio();
    }, { passive: false });
  }

  if (fallback) {
    fallback.addEventListener("click", (e) => {
      e.stopPropagation();
      enterPortfolio();
    });
  }
});

/* =========================================================
   INITIALIZATION
========================================================= */
function initAll() {
  const features = [
    buildMarquee,
    buildGlyphBar,
    initReveal,
    initWork,
    initClock,
    initCursor,
    initMagnetic,
    initTilt,
    initScrollProgress,
    initActiveNav,
    initMobileMenu,
    initToTop,
    initRepelText,
    initPageWipe,
    initFooterPing,
    initSpotlight,
    initThemeToggle
  ];

  features.forEach(feature => {
    try {
      feature();
    } catch (error) {
      console.error("Portfolio feature error:", error);
    }
  });
}
function buildMarquee() {
  const items = ['Figma', 'Adobe XD', 'Illustrator', 'Photoshop', 'UI / UX Design', 'Data Analytics', 'SQL', 'Power BI', 'Excel', 'Branding'];
  const wrap = document.getElementById('marq');
  const seq = [...items, ...items].map(t => `<span>${t}</span><span class="dot">◆</span>`).join('');
  wrap.innerHTML = seq;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { wrap.style.animationPlayState = e.isIntersecting ? '' : 'paused'; })
      .observe(wrap.parentElement);
  }
}

function buildGlyphBar() {
  const bar = document.getElementById('glyphBar');
  const count = 48;
  let html = '';
  
  for (let i = 0; i < count; i++) {
    const delay = (i * 0.09).toFixed(2);
    html += `<span style="animation-delay:${delay}s"></span>`;
  }
  bar.innerHTML = html;

  const isFinePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (!isFinePointer) return;
  
  const dots = [...bar.querySelectorAll('span')];
  bar.addEventListener('mousemove', (e) => {
    const r = bar.getBoundingClientRect();
    const mx = e.clientX - r.left;
    dots.forEach((d, idx) => {
      const dx = Math.abs((idx / count) * r.width - mx);
      const scale = Math.max(1, 2.4 - dx / 60);
      d.style.transform = `scale(${scale})`;
    });
  });
  bar.addEventListener('mouseleave', () => {
    dots.forEach(d => d.style.transform = 'scale(1)');
  });
}

function initReveal() {
  const els = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
  }, { threshold: .15 });
  els.forEach(el => io.observe(el));
}

function initWork() {
  document.querySelectorAll('.work-item').forEach(item => {
    item.addEventListener('click', () => {
      if (item.dataset.idx === "0") {
        window.open("https://tejasjoy1.github.io/TimeToPrint/", "_blank");
        return;
      }
      
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.work-item').forEach(w => w.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });

    item.addEventListener('keydown', (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        item.click();
      }
    });
  });

  document.querySelectorAll('.project-btn').forEach(btn => {
    btn.addEventListener('click', (e) => { e.stopPropagation(); });
  });
}

function initClock() {
  const clockEl = document.getElementById('clockText');
  function tick() {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utc + 5.5 * 3600000);
    const h = String(ist.getHours()).padStart(2, '0');
    const m = String(ist.getMinutes()).padStart(2, '0');
    const s = String(ist.getSeconds()).padStart(2, '0');
    clockEl.textContent = `IST ${h}:${m}:${s}`;
  }
  tick();
  setInterval(tick, 1000);
}

function initCursor() {
  const isFinePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (!isFinePointer) return;

  document.body.classList.add('cursor-ready');
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  const label = document.getElementById('cursorLabel');

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; 
    my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    if (!ringRaf) ringRaf = requestAnimationFrame(loop);
  });

  let ringRaf = 0;
  function loop() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    ringRaf = (Math.abs(mx - rx) + Math.abs(my - ry) > 0.1) ? requestAnimationFrame(loop) : 0;
  }
  ringRaf = requestAnimationFrame(loop);

  window.addEventListener('mousedown', () => ring.classList.add('pressed'));
  window.addEventListener('mouseup', () => ring.classList.remove('pressed'));

  const hoverables = document.querySelectorAll('a, button, .work-item, .skill-col li, [data-cursor]');
  hoverables.forEach(el => {
    el.addEventListener('mouseenter', () => {
      ring.classList.add('hovering');
      label.textContent = el.getAttribute('data-cursor') || '';
    });
    el.addEventListener('mouseleave', () => {
      ring.classList.remove('hovering');
      label.textContent = '';
    });
  });

  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
}

function initMagnetic() {
  const isFinePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (!isFinePointer) return;
  
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.28}px, ${y * 0.35}px)`;
    });
    el.addEventListener('mouseleave', () => { 
      el.style.transform = 'translate(0,0)'; 
    });
  });
}

function initTilt() {
  document.querySelectorAll('.svc, .work-item').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
  });
}

function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  function update() {
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    bar.style.width = scrolled + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}

function initActiveNav() {
  const sections = ['services', 'work', 'experience', 'about', 'contact'].map(id => document.getElementById(id)).filter(Boolean);
  const navLinks = document.querySelectorAll('[data-nav]');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => io.observe(s));
}

function initMobileMenu() {
  const burger = document.getElementById('burger');
  const menu = document.getElementById('mobileMenu');
  const backdrop = document.getElementById('menuBackdrop');
  
  function close() {
    burger.classList.remove('open');
    menu.classList.remove('open');
    backdrop.classList.remove('open');
  }
  
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
  });
  
  backdrop.addEventListener('click', close);
  document.querySelectorAll('[data-nav-mobile]').forEach(a => a.addEventListener('click', close));
}

function initToTop() {
  const btn = document.getElementById('toTop');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}
function splitToChars(el) {
  const walker = (node) => {
    const children = Array.from(node.childNodes);

    children.forEach(child => {
      if (child.nodeType === Node.TEXT_NODE) {

        let text = child.textContent;

        // Ignore whitespace-only HTML formatting nodes.
        if (!text.trim()) {
          child.remove();
          return;
        }

        // Remove indentation caused by multiline HTML.
        text = text
          .replace(/^\s*\r?\n[ \t]*/, '')
          .replace(/[ \t]*\r?\n\s*$/, '');

        if (!text) {
          child.remove();
          return;
        }

        const frag = document.createDocumentFragment();

        [...text].forEach(ch => {
          const span = document.createElement('span');

          span.className = 'ch' + (ch === ' ' ? ' sp' : '');
          span.textContent = ch === ' ' ? '\u00A0' : ch;

          frag.appendChild(span);
        });

        child.replaceWith(frag);

      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walker(child);
      }
    });
  };

  walker(el);
}
function initRepelText() {
  const isFinePointer = window.matchMedia(
    '(hover:hover) and (pointer:fine)'
  ).matches;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (!isFinePointer || prefersReducedMotion) return;

  const targets = [
    document.getElementById('repelTitle'),
    document.getElementById('repelRole')
  ].filter(Boolean);

  if (!targets.length) return;

  // Split text into individual characters only once.
  targets.forEach(target => {
    if (target.dataset.repelReady === 'true') return;

    splitToChars(target);
    target.dataset.repelReady = 'true';
  });

  const chars = targets.flatMap(target =>
    [...target.querySelectorAll('.ch')].map(el => ({
      el,
      x: 0,
      y: 0
    }))
  );

  if (!chars.length) return;

  // Effect settings
  const RADIUS = 150;
  const MAX_PUSH = 22;
  const MAX_ROTATION = 6;

  let pointerX = -9999;
  let pointerY = -9999;

  let frameQueued = false;
  let measureQueued = false;
  let active = true;

  // Record the original position of each character.
  function measureHomes() {
    chars.forEach(({ el }) => {
      el.style.transition = 'none';
      el.style.transform = 'none';
    });

    chars.forEach(char => {
      const rect = char.el.getBoundingClientRect();

      char.x = rect.left + rect.width / 2;
      char.y = rect.top + rect.height / 2;
    });

    chars.forEach(({ el }) => {
      el.style.removeProperty('transform');
      el.style.removeProperty('transition');
    });
  }

  // Move each character away from the cursor.
  function applyScatter() {
    frameQueued = false;

    chars.forEach(({ el, x, y }, index) => {
      const dx = x - pointerX;
      const dy = y - pointerY;

      const distance = Math.hypot(dx, dy);

      if (distance >= RADIUS) {
        el.style.transform =
          'translate3d(0, 0, 0) rotate(0deg)';
        return;
      }

      const intensity = 1 - distance / RADIUS;

      const force =
        Math.pow(intensity, 1.35) * MAX_PUSH;

      const angle = Math.atan2(dy, dx);

      const pushX = Math.cos(angle) * force;
      const pushY = Math.sin(angle) * force;

      const direction = index % 2 === 0 ? 1 : -1;

      const rotation =
        direction * intensity * MAX_ROTATION;

      el.style.transform =
        `translate3d(${pushX.toFixed(1)}px, ${pushY.toFixed(1)}px, 0) rotate(${rotation.toFixed(1)}deg)`;
    });
  }

  // Limit updates to one per animation frame.
  function scheduleScatter(x, y) {
    pointerX = x;
    pointerY = y;

    if (frameQueued) return;

    frameQueued = true;
    requestAnimationFrame(applyScatter);
  }

  // Recalculate positions when the layout changes.
  function queueMeasure() {
    if (measureQueued || !active) return;

    measureQueued = true;

    requestAnimationFrame(() => {
      measureHomes();
      measureQueued = false;

      scheduleScatter(
        active ? pointerX : -9999,
        active ? pointerY : -9999
      );
    });
  }

  measureHomes();

  window.addEventListener('resize', queueMeasure, {
    passive: true
  });

  window.addEventListener('scroll', queueMeasure, {
    passive: true
  });

  // Avoid unnecessary work when the text is off-screen.
  if ('IntersectionObserver' in window) {
    const visibleTargets = new Set();

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          visibleTargets.add(entry.target);
        } else {
          visibleTargets.delete(entry.target);
        }
      });

      active = visibleTargets.size > 0;

      if (active) {
        queueMeasure();
        scheduleScatter(pointerX, pointerY);
      } else {
        scheduleScatter(-9999, -9999);
      }
    });

    targets.forEach(target => observer.observe(target));
  }

  // Follow the mouse.
  window.addEventListener('pointermove', event => {
    if (!active) return;

    if (event.pointerType && event.pointerType !== 'mouse') {
      return;
    }

    scheduleScatter(event.clientX, event.clientY);
  }, { passive: true });

  // Return letters when the pointer leaves the page.
  window.addEventListener('blur', () => {
    scheduleScatter(-9999, -9999);
  });

  document.addEventListener('mouseleave', () => {
    scheduleScatter(-9999, -9999);
  });
}

function initPageWipe() {
  const wipe = document.getElementById('pageWipe');
  const links = document.querySelectorAll('a[href^="#"]');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      wipe.classList.add('active');
      setTimeout(() => {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        wipe.classList.remove('active');
        wipe.classList.add('out');
        setTimeout(() => { wipe.classList.remove('out'); }, 520);
      }, 420);
    });
  });
}

function initFooterPing() {
  const el = document.getElementById('lastPing');
  const messages = ['viewing now', 'session active', 'connection stable'];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % messages.length;
    el.style.opacity = '0';
    setTimeout(() => { 
      el.textContent = messages[i]; 
      el.style.transition = 'opacity .3s'; 
      el.style.opacity = '1'; 
    }, 300);
  }, 4000);
}

function initSpotlight() {
  const light = document.querySelector(".spotlight");
  if (!light) return;
  document.addEventListener("mousemove", (e) => {
    light.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
  }, { passive: true });
}

window.addEventListener("scroll", () => {
  const nav = document.querySelector("nav");
  nav.classList.toggle("scrolled", window.scrollY > 60);
});

function initThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      document.documentElement.removeAttribute('data-theme');
      try { localStorage.setItem('theme', 'dark'); } catch (e) {}
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      try { localStorage.setItem('theme', 'light'); } catch (e) {}
    }
  });
}

/* ===========================
   Animated Grid
=========================== */

const grid = document.querySelector(".animated-grid");

if(grid) {
  document.addEventListener("mousemove", (e) => {
    const x = (e.clientX / window.innerWidth - .5) * 15;
    const y = (e.clientY / window.innerHeight - .5) * 15;
    grid.style.transform = `translate(${x}px, ${y}px)`;
  });
}

/* ==========================
   Premium Work Hover
========================== */

document.querySelectorAll(".work-item").forEach(card => {
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let running = false;

  function animate() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;

    card.style.transform = `translateY(-4px) rotateX(${-currentY * 2}deg) rotateY(${currentX * 2}deg) scale(1.01)`;

    if (running) {
      requestAnimationFrame(animate);
    }
  }

  card.addEventListener("mousemove", e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);

    targetX = ((x / rect.width) - 0.5);
    targetY = ((y / rect.height) - 0.5);

    if (!running) {
      running = true;
      animate();
    }
  });

  card.addEventListener("mouseleave", () => {
    running = false;
    card.style.transform = "";
  });
});

/* ==========================
   Hero Image Dino Easter Egg
========================== */

(function initHeroDinoEasterEgg() {
  const heroVisual = document.querySelector('.hero-visual');
  if (!heroVisual) return;

  // Respect prefers-reduced-motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Create the overlay as a sibling of .hero-visual inside .hero-right,
  // so dinos can visually escape beyond the card's overflow:hidden boundary.
  const heroRight = heroVisual.closest('.hero-right') || heroVisual.parentElement;
  if (!heroRight) return;
  heroRight.style.position = 'relative';

  const overlay = document.createElement('div');
  overlay.className = 'hero-dino-overlay';
  // Position the overlay to exactly cover .hero-visual
  overlay.style.cssText = `
    position: absolute;
    pointer-events: none;
    z-index: 30;
    overflow: visible;
  `;
  heroRight.appendChild(overlay);

  // Sync overlay position with hero-visual on each click
  function syncOverlay() {
    const vr = heroVisual.getBoundingClientRect();
    const pr = heroRight.getBoundingClientRect();
    overlay.style.top = (vr.top - pr.top) + 'px';
    overlay.style.left = (vr.left - pr.left) + 'px';
    overlay.style.width = vr.width + 'px';
    overlay.style.height = vr.height + 'px';
  }

  // Dino SVGs — 4 variants
  const DINO_SVGS = {
    trex: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor">
      <!-- T-Rex silhouette -->
      <path d="M18 2c-1 0-2 .5-2.5 1.5L14 6H11l-1 2H8v2l2 1-1 3 2 1v3l-3 1v2l2 .5V22l-4 6h3l3-4 1 4h2v-5l2-1v-3h2l1-3-1-1 1-2h1V9h-2V7h-1V5.5C18.5 3.5 19 2 18 2z"/>
    </svg>`,
    veloci: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor">
      <!-- Velociraptor silhouette -->
      <path d="M22 3c-1.5 0-3 1-3 2.5V8l-3 1-2-1H9L8 10l2 2-1 2 1 2v3l-4 7h3l2-3 2 3h2l-1-6 2-2h3l2-4-1-2 2-1V7h-2V5C20 3.5 21 3 22 3z"/>
    </svg>`,
    baby: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor">
      <!-- Baby dino silhouette -->
      <circle cx="20" cy="7" r="3"/>
      <path d="M18 10c-2 0-4 1-4 3l-1 5-3 8h3l2-4 2 4h2l-1-8 2-2v-3C19 11 19 10 18 10z"/>
    </svg>`,
    ptero: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor">
      <!-- Pterodactyl silhouette -->
      <path d="M2 12l8 3 4-4 4 4 8-3-6 2-2 4-1 4h2l1-3 1 3h2l-1-5 2-2V12l-5 2-4-3-4 3L2 12z"/>
    </svg>`,
  };

  const DINO_TYPES = Object.keys(DINO_SVGS);

  // Dino colors — green & brown only
  const DINO_COLORS = [
    'rgba(56,120,40,0.92)',
    'rgba(101,67,33,0.90)',
    'rgba(80,160,60,0.88)',
    'rgba(139,90,43,0.88)',
    'rgba(34,100,24,0.90)',
    'rgba(160,110,55,0.85)',
    'rgba(60,140,50,0.92)',
  ];

  // Particle colors — green & brown only
  const PARTICLE_COLORS = [
    'rgba(56,120,40,0.95)',
    'rgba(101,67,33,0.92)',
    'rgba(80,160,60,0.90)',
    'rgba(139,90,43,0.88)',
  ];

  let animating = false;

  // Pre-load the click sound
  const dinoSound = new Audio('assets/audio/audd.mp3');
  dinoSound.preload = 'auto';
  dinoSound.volume = 0.8;

  heroVisual.addEventListener('click', function onDinoClick(e) {
    if (animating) return;
    if (prefersReducedMotion) return;
    animating = true;

    // Play audio (restart if already playing)
    dinoSound.currentTime = 0;
    dinoSound.play().catch(() => {}); // silently ignore autoplay policy errors

    // Sync overlay bounds with current card position
    syncOverlay();

    // 1. Impact pop on the card
    heroVisual.classList.remove('impact-pop');
    void heroVisual.offsetWidth; // force reflow
    heroVisual.classList.add('impact-pop');
    setTimeout(() => heroVisual.classList.remove('impact-pop'), 460);

    // Get visual center relative to overlay
    const rect = heroVisual.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    // 2. Spawn burst particles
    const PARTICLE_COUNT = 14;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = (2 * Math.PI / PARTICLE_COUNT) * i + (Math.random() - 0.5) * 0.5;
      const dist = 60 + Math.random() * 90;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      const size = 4 + Math.random() * 7;
      const dur = 0.45 + Math.random() * 0.3;
      const delay = Math.random() * 0.08;
      const color = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];

      const p = document.createElement('div');
      p.className = 'hero-burst-particle';
      p.style.cssText = `
        --ptx: ${tx}px;
        --pty: ${ty}px;
        --ps: ${size}px;
        --pdur: ${dur}s;
        --pdelay: ${delay}s;
        --pc: ${color};
        left: ${cx}px;
        top: ${cy}px;
      `;
      overlay.appendChild(p);
      p.addEventListener('animationend', () => p.remove(), { once: true });
    }

    // 3. Spawn escaping dinos
    const DINO_COUNT = 7;
    const baseAngles = Array.from({ length: DINO_COUNT }, (_, i) =>
      (2 * Math.PI / DINO_COUNT) * i
    );

    baseAngles.forEach((baseAngle, i) => {
      const angle = baseAngle + (Math.random() - 0.5) * 0.7;
      const dist = 130 + Math.random() * 110;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      const size = 22 + Math.random() * 18;
      const duration = 1.4 + Math.random() * 1.2;
      const delay = 0.06 + i * 0.04 + Math.random() * 0.1;
      const scale = 0.75 + Math.random() * 0.5;
      const rot = (Math.random() - 0.5) * 40;
      const type = DINO_TYPES[i % DINO_TYPES.length];
      const color = DINO_COLORS[i % DINO_COLORS.length];

      const dino = document.createElement('div');
      dino.className = 'hero-escaping-dino';
      dino.innerHTML = DINO_SVGS[type];
      dino.style.cssText = `
        --tx: ${tx}px;
        --ty: ${ty}px;
        --dino-size: ${size}px;
        --duration: ${duration}s;
        --delay: ${delay}s;
        --dino-scale: ${scale};
        --rot: ${rot}deg;
        color: ${color};
        left: ${cx}px;
        top: ${cy}px;
      `;

      overlay.appendChild(dino);
      dino.addEventListener('animationend', () => {
        dino.remove();
        // Only reset animating when last dino is removed
        if (overlay.querySelectorAll('.hero-escaping-dino').length === 0) {
          animating = false;
        }
      }, { once: true });
    });
  });
})();

/* =========================================================
   EASTER EGG TERMINAL — sudo hire-tejas
   Listens globally for the exact command typed anywhere on
   the page (no input focused), then runs the sequence.
========================================================= */
(function initHireTerminal() {
  const TRIGGER = 'sudo hire-tejas';
  let buffer = '';
  let isOpen = false;
  let isRunning = false;

  const backdrop  = document.getElementById('hire-terminal-backdrop');
  const terminal  = document.getElementById('hire-terminal');
  const body      = document.getElementById('ht-body');
  const closeBtn  = document.getElementById('ht-close-btn');

  if (!backdrop || !terminal || !body || !closeBtn) return;

  /* --- Utility: delay helper --- */
  const wait = ms => new Promise(res => setTimeout(res, ms));

  /* --- Append a generic text line --- */
  function addLine(text, classes = '') {
    const el = document.createElement('div');
    el.className = 'ht-line' + (classes ? ' ' + classes : '');
    el.textContent = text;
    body.appendChild(el);
    // Trigger reflow so transition fires
    void el.offsetWidth;
    el.classList.add('visible');
    return el;
  }

  /* --- Typewriter effect for the command line --- */
  async function typeCommand(text) {
    const el = document.createElement('div');
    el.className = 'ht-line command-line';
    // Prompt prefix
    const prompt = document.createElement('span');
    prompt.className = 'ht-prompt';
    prompt.textContent = '~ $';
    el.appendChild(prompt);
    // Typed text span
    const typed = document.createElement('span');
    typed.style.marginLeft = '6px';
    // Cursor
    const cursor = document.createElement('span');
    cursor.className = 'ht-cursor';
    el.appendChild(typed);
    el.appendChild(cursor);
    body.appendChild(el);
    void el.offsetWidth;
    el.classList.add('visible');

    // Type character by character
    for (let i = 0; i <= text.length; i++) {
      typed.textContent = text.slice(0, i);
      await wait(42 + Math.random() * 30);
    }
    // Remove cursor blink once done
    cursor.style.animation = 'none';
    cursor.style.opacity = '0';
    await wait(260);
  }

  /* --- Build and animate a progress bar row --- */
  async function addProgressBar(label) {
    const row = document.createElement('div');
    row.className = 'ht-bar-row';
    row.innerHTML = `
      <span class="ht-bar-label">${label}</span>
      <div class="ht-bar-track"><div class="ht-bar-fill"></div></div>
      <span class="ht-bar-pct">0%</span>
    `;
    body.appendChild(row);
    void row.offsetWidth;
    row.classList.add('visible');

    const fill = row.querySelector('.ht-bar-fill');
    const pct  = row.querySelector('.ht-bar-pct');

    await wait(80);
    fill.style.width = '100%';

    // Animate percentage counter
    let count = 0;
    const step = () => {
      count = Math.min(count + 4, 100);
      pct.textContent = count + '%';
      if (count < 100) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    await wait(950); // wait for bar transition
  }

  /* --- Main animation sequence --- */
  async function runSequence() {
    isRunning = true;
    body.innerHTML = '';

    // 1. Type the command
    await typeCommand('sudo hire-tejas');
    await wait(300);

    // 2. "Request received..."
    addLine('Request received...');
    await wait(520);

    // blank gap
    const blank = document.createElement('div');
    blank.className = 'ht-line blank visible';
    body.appendChild(blank);
    await wait(200);

    // 3. Three progress bars staggered
    await addProgressBar('Checking portfolio');
    await wait(180);
    await addProgressBar('Checking creativity');
    await wait(180);
    await addProgressBar('Checking availability');
    await wait(320);

    // blank gap
    const blank2 = blank.cloneNode();
    body.appendChild(blank2);

    // 4. ACCESS GRANTED with glitch
    const granted = addLine('ACCESS GRANTED ✓', 'granted');
    await wait(80);
    granted.classList.add('glitch');
    await wait(820);

    // 5. Final message card
    const card = document.createElement('div');
    card.className = 'ht-final';
    card.innerHTML = `
      <p class="ht-final-msg">You're officially on the shortlist. ;)</p>
      <a href="#contact" class="ht-cta" id="ht-cta-link">LET'S TALK ↗</a>
    `;
    body.appendChild(card);
    void card.offsetWidth;
    card.classList.add('visible');

    // Smooth scroll to contact when CTA clicked
    const ctaLink = card.querySelector('#ht-cta-link');
    if (ctaLink) {
      ctaLink.addEventListener('click', (e) => {
        e.preventDefault();
        closeTerminal();
        setTimeout(() => {
          const target = document.querySelector('#contact');
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 400);
      });
    }

    isRunning = false;
  }

  /* --- Open terminal --- */
  function openTerminal() {
    if (isOpen) return;
    isOpen = true;
    terminal.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('active');
    terminal.classList.add('active');
    // Focus the close button for a11y
    setTimeout(() => closeBtn.focus(), 420);
    runSequence();
  }

  /* --- Close / reset terminal --- */
  function closeTerminal() {
    if (!isOpen) return;
    isOpen = false;
    isRunning = false;
    backdrop.classList.remove('active');
    terminal.classList.remove('active');
    terminal.setAttribute('aria-hidden', 'true');
    // Clear body after transition
    setTimeout(() => { body.innerHTML = ''; }, 420);
  }

  /* --- Close triggers --- */
  closeBtn.addEventListener('click', closeTerminal);
  backdrop.addEventListener('click', closeTerminal);
  document.addEventListener('keydown', (e) => {
    if (isOpen && e.key === 'Escape') closeTerminal();
  });

  /* --- Global keystroke buffer — only fire outside inputs --- */
  document.addEventListener('keydown', (e) => {
    // Ignore when typing in inputs / textareas / contenteditable
    const tag = document.activeElement ? document.activeElement.tagName : '';
    const isEditable = document.activeElement
      && (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
        || document.activeElement.isContentEditable);
    if (isEditable) return;

    // Build buffer, keep only as long as the trigger
    if (e.key.length === 1) {
      buffer += e.key;
      if (buffer.length > TRIGGER.length) {
        buffer = buffer.slice(buffer.length - TRIGGER.length);
      }
    } else if (e.key === 'Backspace') {
      buffer = buffer.slice(0, -1);
    } else if (e.key === ' ') {
      buffer += ' ';
      if (buffer.length > TRIGGER.length) {
        buffer = buffer.slice(buffer.length - TRIGGER.length);
      }
    }

    if (buffer === TRIGGER) {
      buffer = '';
      if (!isOpen && !isRunning) openTerminal();
    }
  });
})();
