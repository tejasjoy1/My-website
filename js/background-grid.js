/**
 * Premium Grid Interaction Controller
 * Manages ambient spotlight, reverse-parallax pan, and the high-performance electrical glow trail.
 */

(function () {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.addEventListener('DOMContentLoaded', initAestheticGrid);

  function initAestheticGrid() {
    const wrapper = document.querySelector('.background-grid-wrapper');
    const grid = document.querySelector('.background-grid');
    if (!wrapper || !grid) return;

    // Dynamically inject the glow layer to respect modularity (No index.html edits)
    const glowLayer = document.createElement('div');
    glowLayer.className = 'background-grid-glow';
    grid.appendChild(glowLayer);

    // Configuration
    const GRID_INSET = 150;    // Matches the -150px inset in CSS
    const PAN_DISTANCE = 25;   // Max pixel movement for parallax
    const SPOT_EASE = 0.12;    // Ambient spotlight catch-up speed
    const PAN_EASE = 0.04;     // Grid pan catch-up speed (deep feel)
    const GLOW_EASE = 0.05;    // Lerp rate for the 150ms trailing energy flow effect

    // Viewport dimensions
    let winW = window.innerWidth;
    let winH = window.innerHeight;

    // Mouse coordinates (start centered)
    let targetX = winW / 2;
    let targetY = winH / 2;

    // Interpolation state
    let spotX = targetX;
    let spotY = targetY;
    let panX = 0;
    let panY = 0;
    let glowX = targetX;
    let glowY = targetY;

    let isRunning = false;
    let animationFrameId = null;

    function onResize() {
      winW = window.innerWidth;
      winH = window.innerHeight;
    }

    function onMouseMove(e) {
      targetX = e.clientX;
      targetY = e.clientY;

      if (!isRunning) {
        isRunning = true;
        render();
      }
    }

    function render() {
      // 1. Lerp Ambient Spotlight (Wide)
      spotX += (targetX - spotX) * SPOT_EASE;
      spotY += (targetY - spotY) * SPOT_EASE;

      wrapper.style.setProperty('--spotlight-x', `${spotX.toFixed(2)}px`);
      wrapper.style.setProperty('--spotlight-y', `${spotY.toFixed(2)}px`);

      // 2. Lerp Parallax Panning (Reverse direction for depth)
      const normX = (targetX / winW) - 0.5;
      const normY = (targetY / winH) - 0.5;
      
      const targetPanX = normX * -PAN_DISTANCE * 2;
      const targetPanY = normY * -PAN_DISTANCE * 2;

      panX += (targetPanX - panX) * PAN_EASE;
      panY += (targetPanY - panY) * PAN_EASE;

      grid.style.transform = `translate3d(${panX.toFixed(2)}px, ${panY.toFixed(2)}px, 0)`;

      // 3. Lerp Electrical Grid Glow (Trails the cursor gracefully)
      glowX += (targetX - glowX) * GLOW_EASE;
      glowY += (targetY - glowY) * GLOW_EASE;

      // Because the parent grid is translated by parallax AND offset by -150px, 
      // we must map the absolute screen coordinates back into local grid coordinates
      // to keep the mask perfectly aligned with the cursor physically.
      const maskX = glowX + GRID_INSET - panX;
      const maskY = glowY + GRID_INSET - panY;

      wrapper.style.setProperty('--glow-x', `${maskX.toFixed(2)}px`);
      wrapper.style.setProperty('--glow-y', `${maskY.toFixed(2)}px`);

      // 4. Optimization: Auto-pause loop when motion settles
      const spotDist = Math.abs(targetX - spotX) + Math.abs(targetY - spotY);
      const panDist = Math.abs(targetPanX - panX) + Math.abs(targetPanY - panY);
      const glowDist = Math.abs(targetX - glowX) + Math.abs(targetY - glowY);

      if (spotDist > 0.1 || panDist > 0.1 || glowDist > 0.1) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        isRunning = false;
      }
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        isRunning = false;
      }
    });
  }
})();