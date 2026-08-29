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
      site.style.transform = "none";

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
        ease: "power2.out"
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
      site.style.transform = "none";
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
  buildMarquee();
  buildGlyphBar();
  initReveal();
  initWork();
  initClock();
  initCursor();
  initMagnetic();
  initTilt();
  initScrollProgress();
  initActiveNav();
  initMobileMenu();
  initToTop();
  initRepelText();
  initPageWipe();
  initFooterPing();
  initSpotlight();
  initThemeToggle();
}

function buildMarquee() {
  const items = ['Figma', 'Adobe XD', 'Illustrator', 'Photoshop', 'UI / UX Design', 'Data Analytics', 'SQL', 'Power BI', 'Excel', 'Branding'];
  const wrap = document.getElementById('marq');
  const seq = [...items, ...items].map(t => `<span>${t}</span><span class="dot">◆</span>`).join('');
  wrap.innerHTML = seq;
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
  });

  function loop() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  }
  loop();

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
    node.childNodes.forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split('').forEach(ch => {
          const s = document.createElement('span');
          s.className = 'ch' + (ch === ' ' ? ' sp' : '');
          s.textContent = ch === ' ' ? '\u00A0' : ch;
          frag.appendChild(s);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) {
        walker(child);
      }
    });
  };
  walker(el);
}

function initRepelText() {
  const isFinePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const targets = [document.getElementById('repelTitle'), document.getElementById('repelRole')].filter(Boolean);
  targets.forEach(t => splitToChars(t));
  if (!isFinePointer) return;

  const chars = [];
  targets.forEach(t => {
    t.querySelectorAll('.ch').forEach(c => chars.push({ el: c, cx: 0, cy: 0 }));
  });

  const RADIUS = 90;
  const STRENGTH = 22;
  let active = false;

  function measure() {
    chars.forEach(c => {
      const r = c.el.getBoundingClientRect();
      c.cx = r.left + r.width / 2;
      c.cy = r.top + r.height / 2;
    });
  }
  measure();

  let measureQueued = false;
  function queueMeasure() {
    if (measureQueued) return;
    measureQueued = true;
    requestAnimationFrame(() => { measure(); measureQueued = false; });
  }
  
  window.addEventListener('resize', queueMeasure, { passive: true });
  window.addEventListener('scroll', queueMeasure, { passive: true });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      active = entries.some(e => e.isIntersecting);
    });
    targets.forEach(t => io.observe(t));
  } else {
    active = true; 
  }

  function applyRepel(mouseX, mouseY) {
    chars.forEach(({ el, cx, cy }) => {
      const dx = cx - mouseX;
      const dy = cy - mouseY;
      const dist = Math.hypot(dx, dy);
      if (dist < RADIUS) {
        const force = (1 - dist / RADIUS) * STRENGTH;
        const angle = Math.atan2(dy, dx);
        el.style.transform = `translate(${Math.cos(angle) * force}px, ${Math.sin(angle) * force}px)`;
      } else {
        el.style.transform = 'translate(0,0)';
      }
    });
  }

  let pendingX = 0, pendingY = 0, frameQueued = false;
  function scheduleRepel(x, y) {
    pendingX = x; pendingY = y;
    if (frameQueued) return;
    frameQueued = true;
    requestAnimationFrame(() => { applyRepel(pendingX, pendingY); frameQueued = false; });
  }

  window.addEventListener('mousemove', (e) => {
    if (!active) return;
    scheduleRepel(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener('mouseleave', () => {
    if (!active) return;
    scheduleRepel(-9999, -9999);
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