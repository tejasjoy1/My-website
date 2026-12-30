(() => {
  const card = document.getElementById('gdCard');
  const toggle = document.getElementById('gdToggle');
  const panel = document.getElementById('gdPanel');
  if (!card || !toggle || !panel) return;
  const grid = card.parentElement;

  function setOpen(open) {
    grid.classList.toggle('gd-open', open);
    panel.inert = !open;
    toggle.setAttribute('aria-expanded', open);
    card.dataset.cursor = open ? 'Close' : 'Open';
    const label = document.getElementById('cursorLabel');
    if (label && card.matches(':hover')) label.textContent = card.dataset.cursor;
  }
  const isOpen = () => grid.classList.contains('gd-open');

  // The toggle button's click (mouse, Enter, Space) bubbles up to the card
  card.addEventListener('click', () => setOpen(!isOpen()));

  function closeAndReturn() {
    setOpen(false);
    toggle.focus({ preventScroll: true });
    card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  document.getElementById('gdClose').addEventListener('click', closeAndReturn);
  grid.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) closeAndReturn(); });

  // Page height changes, so recalculate scroll animations
  panel.addEventListener('transitionend', e => {
    if (e.target === panel && e.propertyName === 'grid-template-rows') window.ScrollTrigger?.refresh();
  });
})();
