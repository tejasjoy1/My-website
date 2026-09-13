/* ============================================================
   SCROLL-EFFECTS.JS
   ------------------------------------------------------------
   Two independent features, both opt-in via markup so nothing
   breaks if a section doesn't have the right attributes yet:

   1. Pinned sidebar (#pinnedCard) — shows a profile card by
      default, swaps to "currently viewed project" content while
      scrolling through #work, reverts once you leave it.

   2. Word-reveal ([data-word-reveal]) — splits a paragraph into
      per-word spans and brightens them in sequence, scroll-scrubbed,
      as the paragraph passes through the viewport.

   Depends on GSAP + ScrollTrigger already being loaded as classic
   scripts (same as scroll-animation.js) — reads window.gsap /
   window.ScrollTrigger rather than importing them.
   ============================================================ */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------
   1. PINNED SIDEBAR
   ------------------------------------------------------------ */
function initPinnedSidebar() {
  const card = document.getElementById('pinnedCard');
  const workSection = document.getElementById('work');
  if (!card || !workSection) return;

  const mediaEl = card.querySelector('.pinned-card-media');
  const eyebrowEl = card.querySelector('.pinned-card-eyebrow');
  const titleEl = card.querySelector('.pinned-card-title');
  const subEl = card.querySelector('.pinned-card-sub');
  const ctaEl = card.querySelector('.pinned-card-cta');
  if (!mediaEl || !eyebrowEl || !titleEl || !subEl || !ctaEl) return;

  // The card's resting state — pulled from data attributes on #pinnedCard
  // itself (set in the HTML) so this file doesn't hardcode your name/email.
  const DEFAULT_STATE = {
    eyebrow: card.dataset.defaultEyebrow || 'Available for work',
    title: card.dataset.defaultTitle || '',
    sub: card.dataset.defaultSub || '',
    image: card.dataset.defaultImage || null,
    href: card.dataset.defaultHref || '#contact',
    ctaLabel: card.dataset.defaultCta || 'Get in touch →'
  };

  function swap(state) {
    card.classList.add('swapping');
    window.setTimeout(() => {
      eyebrowEl.textContent = state.eyebrow;
      titleEl.textContent = state.title;
      subEl.textContent = state.sub;
      ctaEl.textContent = state.ctaLabel;
      ctaEl.setAttribute('href', state.href);

      if (state.image) {
        mediaEl.innerHTML = `<img src="${state.image}" alt="${state.title}" loading="lazy">`;
      } else {
        const initial = (state.title || '?').trim().charAt(0).toUpperCase();
        mediaEl.innerHTML = `<div class="pinned-card-placeholder">${initial}</div>`;
      }

      card.classList.remove('swapping');
    }, 180); // matches the CSS opacity transition on .swapping content
  }

  // Derives swap content from a .work-item's own markup so this works with
  // zero HTML changes — but data-preview-image / data-preview-href on the
  // work item (if you add them) always take priority over the derived guess.
  function stateFromWorkItem(item) {
    const title = item.querySelector('.work-main h3')?.textContent.trim() || 'Project';
    const descText = item.querySelector('.work-desc span')?.textContent.trim() || '';
    const sub = descText.split(/(?<=\.)\s/)[0] || descText.slice(0, 90);
    const image = item.dataset.previewImage || null;
    const linkHref = item.querySelector('.project-btn[href]')?.getAttribute('href');
    const href = item.dataset.previewHref || linkHref || '#work';
    const ctaLabel = /^https?:\/\//.test(href) ? 'View live project →' : 'See details →';

    return { eyebrow: 'Case study', title, sub, image, href, ctaLabel };
  }

  const foundItems = workSection.querySelectorAll('.work-item');
  const workItems = Array.from(foundItems.length > 0 ? foundItems : document.querySelectorAll('.work-item'));
  let activeItem = null;

  const itemObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.target !== activeItem) {
        activeItem = entry.target;
        swap(stateFromWorkItem(activeItem));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' }); // same "centered in viewport" convention as initActiveNav in script.js

  workItems.forEach((item) => itemObserver.observe(item));

  // Revert to the profile card once the Work section is fully left (in
  // either scroll direction), not just when a specific item scrolls out.
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting && activeItem) {
        activeItem = null;
        swap(DEFAULT_STATE);
      }
    });
  }, { threshold: 0 });
  sectionObserver.observe(workSection);

  // Paint the resting state immediately — before this, the card shows
  // whatever's hardcoded in the HTML as a no-JS fallback.
  swap(DEFAULT_STATE);
}

/* ------------------------------------------------------------
   2. WORD-REVEAL TEXT
   ------------------------------------------------------------ */
function splitWords(el) {
  const text = el.textContent;
  const tokens = text.split(/(\s+)/); // captures whitespace as its own tokens
  el.innerHTML = '';
  const words = [];

  tokens.forEach((token) => {
    if (token.trim() === '') {
      el.appendChild(document.createTextNode(token)); // preserve real spaces/line-wrap
      return;
    }
    const span = document.createElement('span');
    span.className = 'word';
    span.textContent = token;
    el.appendChild(span);
    words.push(span);
  });

  el.classList.add('word-reveal');
  return words;
}

function initWordReveal() {
  if (prefersReducedMotion) return; // CSS also forces opacity:1 as a belt-and-suspenders fallback
  if (!window.gsap || !window.ScrollTrigger) {
    console.warn('[scroll-effects] GSAP / ScrollTrigger not found — skipping word-reveal.');
    return;
  }

  const gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger); // idempotent if scroll-animation.js already called this

  document.querySelectorAll('[data-word-reveal]').forEach((el) => {
    const words = splitWords(el);
    if (!words.length) return;

    gsap.set(words, { opacity: 0.22 });
    gsap.to(words, {
      opacity: 1,
      stagger: 0.025,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        end: 'bottom 55%',
        scrub: 0.6
      }
    });
  });
}

window.initPinnedSidebar = initPinnedSidebar;
initPinnedSidebar();
initWordReveal();