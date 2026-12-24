/* ==========================================================================
   Jeremy QR · App-Like SPA Controller (Cinematic Neo-Noir Studio)
   - 5 Views synced with browser hash history (Back/Forward support)
   - Physically sliding Dock indicator (desktop & mobile bottom dock)
   - 60fps 3D Vortex Fragment Canvas transition (~720ms, 0% idle CPU)
   - FLIP-inspired Morphing Project Detail Modal
   - Magnetic CTAs, Spotlight border lighting, Tech Filters & Web3Forms
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const VIEWS = ['inicio', 'portafolio', 'sobre-mi', 'tecnologias', 'contacto'];
  const VIEW_TITLES = {
    inicio: 'Jeremy Quispitira · Desarrollador Web Full-Stack',
    portafolio: 'Portafolio · Jeremy Quispitira',
    'sobre-mi': 'Sobre Mí · Jeremy Quispitira',
    tecnologias: 'Tecnologías · Jeremy Quispitira',
    contacto: 'Contacto · Jeremy Quispitira',
  };

  // Subtle ambient crimson/electric studio light moods per view
  const VIEW_AMBIENT = {
    inicio: { cx: '0px', cy: '0px', co: '1', ex: '0px', ey: '0px', eo: '0.92' },
    portafolio: { cx: '-40px', cy: '30px', co: '0.88', ex: '40px', ey: '-24px', eo: '1' },
    'sobre-mi': { cx: '20px', cy: '50px', co: '0.82', ex: '20px', ey: '10px', eo: '0.95' },
    tecnologias: { cx: '-60px', cy: '20px', co: '0.78', ex: '50px', ey: '-40px', eo: '1' },
    contacto: { cx: '10px', cy: '60px', co: '0.96', ex: '-20px', ey: '20px', eo: '0.82' },
  };

  const viewEls = new Map();
  VIEWS.forEach((v) => {
    const el = document.getElementById(`view-${v}`);
    if (el) viewEls.set(v, el);
  });

  const desktopTrack = document.getElementById('dock-nav-track');
  const desktopIndicator = document.getElementById('dock-indicator');
  const mobileTrack = document.getElementById('mobile-dock-inner');
  const mobileIndicator = document.getElementById('mobile-dock-indicator');
  const vortexCanvas = document.getElementById('vortex-transition');
  const vortexCtx = vortexCanvas ? vortexCanvas.getContext('2d') : null;
  const rootEl = document.documentElement;

  let currentView = null;
  let isTransitioning = false;
  let vortexRafId = null;

  /* 1. Sliding Dock Indicator Positioner (Desktop & Mobile) */
  function positionIndicator(track, indicator, activeLink) {
    if (!track || !indicator || !activeLink) return;
    const trackRect = track.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    if (linkRect.width === 0) return;

    const left = linkRect.left - trackRect.left;
    indicator.style.width = `${linkRect.width.toFixed(1)}px`;
    indicator.style.transform = `translate3d(${left.toFixed(1)}px, 0, 0)`;
    indicator.classList.add('is-ready');
  }

  function syncDockUI(view) {
    let activeDesktop = null;
    let activeMobile = null;

    document.querySelectorAll('[data-view-link]').forEach((link) => {
      const target = link.getAttribute('data-view-link');
      const isMatch = target === view;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
        if (link.classList.contains('dock-link')) activeDesktop = link;
        if (link.classList.contains('mobile-dock-link')) activeMobile = link;
      } else {
        link.removeAttribute('aria-current');
      }
    });

    window.requestAnimationFrame(() => {
      positionIndicator(desktopTrack, desktopIndicator, activeDesktop);
      positionIndicator(mobileTrack, mobileIndicator, activeMobile);
    });
  }

  function applyAmbient(view) {
    const m = VIEW_AMBIENT[view] || VIEW_AMBIENT.inicio;
    rootEl.style.setProperty('--halo-crimson-x', m.cx);
    rootEl.style.setProperty('--halo-crimson-y', m.cy);
    rootEl.style.setProperty('--halo-crimson-opacity', m.co);
    rootEl.style.setProperty('--halo-electric-x', m.ex);
    rootEl.style.setProperty('--halo-electric-y', m.ey);
    rootEl.style.setProperty('--halo-electric-opacity', m.eo);
  }

  function activateViewDOM(view, useCrossfade) {
    viewEls.forEach((el, key) => {
      const isTarget = key === view;
      el.classList.toggle('is-active', isTarget);
      el.classList.remove('is-crossfading');
      if (isTarget) {
        el.removeAttribute('hidden');
        if (useCrossfade) el.classList.add('is-crossfading');
      } else {
        el.setAttribute('hidden', '');
      }
    });

    currentView = view;
    document.title = VIEW_TITLES[view] || VIEW_TITLES.inicio;
    applyAmbient(view);
    syncDockUI(view);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* 2. 60fps High-Density 3D Vortex Micro-Square Transition (~700ms, 0% idle CPU) */
  const VORTEX_DURATION = 700;
  const VORTEX_SWAP_MS = 340;

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInCubic(t) {
    return t * t * t;
  }

  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function pickFragmentStyle() {
    const r = Math.random();
    // ~9% fine luminous crimson & electric-blue glints (5.5% crimson, 3.5% electric)
    if (r < 0.055) {
      return {
        fill: '#FF2A4B',
        stroke: 'rgba(255, 175, 190, 0.35)',
        glow: true,
      };
    }
    if (r < 0.09) {
      return {
        fill: '#38BDF8',
        stroke: 'rgba(186, 230, 253, 0.32)',
        glow: true,
      };
    }
    // ~91% refined deep obsidian/slate dark squares (minimal or zero border noise)
    if (r < 0.51) {
      return { fill: '#05060A', stroke: null, glow: false };
    }
    if (r < 0.82) {
      return { fill: '#0B0E17', stroke: null, glow: false };
    }
    return {
      fill: '#12172A',
      stroke: 'rgba(255, 255, 255, 0.045)',
      glow: false,
    };
  }

  function createVortexFragments(width, height) {
    const isMobile = width < 768;
    // Strict 1:1 square micro-tiles: 26px on desktop (~56x35), 28px on mobile
    const cellSize = isMobile ? 28 : 26;
    const cols = Math.ceil(width / cellSize);
    const rows = Math.ceil(height / cellSize);
    const offsetX = (width - cols * cellSize) * 0.5;
    const offsetY = (height - rows * cellSize) * 0.5;
    const tileSize = cellSize * 1.08;
    const fragments = [];

    for (let row = 0; row < rows; row++) {
      const ny = rows > 1 ? (row / (rows - 1) - 0.5) * 2 : 0; // -1 (top) to +1 (bottom)
      const cy = offsetY + (row + 0.5) * cellSize;

      for (let col = 0; col < cols; col++) {
        const nx = cols > 1 ? col / (cols - 1) : 0.5; // 0 (left) to 1 (right)
        const cx = offsetX + (col + 0.5) * cellSize;
        const style = pickFragmentStyle();

        // Progressive organic right-to-left cyclone wave
        const waveDelay = Math.max(
          0,
          (1 - nx) * 185 + Math.abs(ny) * 28 + (Math.random() - 0.5) * 34
        );
        const maxSafeLife = Math.max(330, VORTEX_DURATION - waveDelay - 12);
        const life = Math.min(maxSafeLife, 430 + Math.random() * 75);
        const swirlDir = ny === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(ny);
        const speedVar = 0.82 + Math.random() * 0.42;

        fragments.push({
          cx,
          cy,
          size: tileSize,
          half: tileSize * 0.5,
          delay: waveDelay,
          life,
          enterShiftX: (80 + (1 - nx) * 85 + Math.random() * 65) * speedVar,
          enterShiftY: (-ny * (48 + Math.random() * 58) + swirlDir * (20 + Math.random() * 28)) * speedVar,
          exitShiftX: -(210 + (1 - nx) * 210 + Math.random() * 150) * speedVar,
          exitShiftY: (ny * (95 + Math.random() * 95) + Math.sin(nx * Math.PI) * swirlDir * 60) * speedVar,
          rotStart: (0.45 + Math.random() * 1.15) * swirlDir,
          rotEnd: -(1.2 + Math.random() * 2.8) * swirlDir,
          flipSpeed: 1.7 + Math.random() * 2.1,
          flipPhase: Math.random() * Math.PI,
          swirlAmp: (16 + Math.random() * 34) * swirlDir,
          fill: style.fill,
          stroke: style.stroke,
          glow: style.glow,
        });
      }
    }

    return fragments;
  }

  function runVortexTransition(targetView) {
    if (!vortexCanvas || !vortexCtx) {
      activateViewDOM(targetView, true);
      return;
    }

    if (vortexRafId) {
      window.cancelAnimationFrame(vortexRafId);
      vortexRafId = null;
    }

    isTransitioning = true;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    vortexCanvas.width = Math.round(width * dpr);
    vortexCanvas.height = Math.round(height * dpr);

    const fragments = createVortexFragments(width, height);
    const total = fragments.length;
    const startTime = performance.now();
    let swapped = false;

    const renderFrame = (now) => {
      const elapsed = now - startTime;

      // Swap view invisibly at peak vortex density (~340ms)
      if (!swapped && elapsed >= VORTEX_SWAP_MS) {
        swapped = true;
        activateViewDOM(targetView, false);
      }

      // Reset transform for full-frame clear & subtle flicker-free veil
      vortexCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      vortexCtx.globalAlpha = 1;
      vortexCtx.clearRect(0, 0, width, height);

      const globalP = Math.min(1, elapsed / VORTEX_DURATION);
      const veilAlpha = Math.pow(Math.sin(globalP * Math.PI), 2.15) * 0.9;
      if (veilAlpha > 0.005) {
        vortexCtx.fillStyle = `rgba(5, 6, 10, ${veilAlpha.toFixed(3)})`;
        vortexCtx.fillRect(0, 0, width, height);
      }

      vortexCtx.lineWidth = 0.5;

      // Direct setTransform inner loop (zero save/restore allocations -> solid 60fps)
      for (let i = 0; i < total; i++) {
        const f = fragments[i];
        const localMs = elapsed - f.delay;
        if (localMs <= 0 || localMs >= f.life) continue;

        const u = localMs / f.life;
        let x, y, scale, alpha, rot, flipCos;

        if (u < 0.5) {
          const p = easeOutCubic(u * 2);
          const inv = 1 - p;
          const arc = Math.sin(p * Math.PI);
          x = f.cx + f.enterShiftX * inv;
          y = f.cy + f.enterShiftY * inv + f.swirlAmp * arc;
          scale = 0.22 + 0.94 * p;
          alpha = p < 0.65 ? p * 1.54 : 1;
          rot = f.rotStart * inv;
          flipCos = Math.cos(inv * f.flipSpeed + f.flipPhase * inv);
        } else {
          const tOut = (u - 0.5) * 2;
          const p = easeInCubic(tOut);
          const arc = Math.sin(p * Math.PI);
          x = f.cx + f.exitShiftX * p;
          y = f.cy + f.exitShiftY * p - f.swirlAmp * 1.25 * arc;
          scale = 1.16 - 1.0 * easeInOutQuad(tOut);
          alpha = 1 - p * 1.18;
          rot = f.rotEnd * p;
          flipCos = Math.cos(p * f.flipSpeed * 1.4);
        }

        if (alpha <= 0.015 || scale <= 0.05) continue;

        const absFlip = Math.abs(flipCos);
        const sx = scale * (0.24 + 0.76 * absFlip) * dpr;
        const sy = scale * (0.9 + 0.14 * (1 - absFlip)) * dpr;
        const cosR = Math.cos(rot);
        const sinR = Math.sin(rot);

        vortexCtx.setTransform(
          cosR * sx,
          sinR * sx,
          -sinR * sy,
          cosR * sy,
          x * dpr,
          y * dpr
        );

        vortexCtx.globalAlpha = f.glow ? alpha * 0.9 : alpha;
        vortexCtx.fillStyle = f.fill;
        vortexCtx.fillRect(-f.half, -f.half, f.size, f.size);

        if (f.stroke) {
          vortexCtx.strokeStyle = f.stroke;
          vortexCtx.strokeRect(-f.half, -f.half, f.size, f.size);
        }
      }

      if (elapsed < VORTEX_DURATION) {
        vortexRafId = window.requestAnimationFrame(renderFrame);
      } else {
        if (!swapped) {
          activateViewDOM(targetView, false);
        }
        vortexCtx.setTransform(1, 0, 0, 1, 0, 0);
        vortexCtx.globalAlpha = 1;
        vortexCtx.clearRect(0, 0, vortexCanvas.width, vortexCanvas.height);
        vortexRafId = null;
        isTransitioning = false;
      }
    };

    vortexRafId = window.requestAnimationFrame(renderFrame);
  }

  function navigateToView(targetView, pushHash = true) {
    const view = VIEWS.includes(targetView) ? targetView : 'inicio';

    // Block overlapping clicks while vortex transition is active
    if (isTransitioning) {
      return;
    }

    if (pushHash) {
      const desiredHash = `#${view}`;
      if (window.location.hash !== desiredHash) {
        try {
          window.history.pushState(
            { view },
            '',
            `${window.location.pathname}${window.location.search}${desiredHash}`
          );
        } catch (_) {
          window.location.hash = view;
        }
      }
    }

    if (view === currentView) {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      return;
    }

    // Immediately slide the Dock indicator for instant tactile response
    syncDockUI(view);

    // Initial load or reduced motion: fast 180ms crossfade instead of vortex
    if (!currentView || prefersReduced || !vortexCanvas || !vortexCtx) {
      activateViewDOM(view, Boolean(currentView));
      return;
    }

    runVortexTransition(view);
  }

  function resolveViewFromHash() {
    const raw = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
    if (raw === 'proyectos') return 'portafolio';
    return VIEWS.includes(raw) ? raw : 'inicio';
  }

  // Intercept SPA navigation links
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-view-nav]');
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    const target = link.getAttribute('data-view-nav');
    if (target && VIEWS.includes(target)) {
      e.preventDefault();
      navigateToView(target, true);
    }
  });

  window.addEventListener('hashchange', () => {
    navigateToView(resolveViewFromHash(), false);
  });

  window.addEventListener('popstate', () => {
    navigateToView(resolveViewFromHash(), false);
  });

  window.addEventListener(
    'resize',
    () => {
      if (currentView) syncDockUI(currentView);
    },
    { passive: true }
  );

  // Initialize first view immediately (no curtain on initial load)
  navigateToView(resolveViewFromHash(), false);

  // Re-measure dock indicator once web fonts finish loading
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (currentView) syncDockUI(currentView);
    });
  }

  /* 3. FLIP-Inspired Morphing Project Expansion Modal */
  let activeModal = null;
  let lastTriggerEl = null;
  let lastSourceCard = null;

  function computeMorphTransform(panel, sourceEl) {
    if (!panel || !sourceEl) return null;
    const src = sourceEl.getBoundingClientRect();
    const dst = panel.getBoundingClientRect();
    if (!src.width || !dst.width) return null;

    const dx = src.left + src.width / 2 - (dst.left + dst.width / 2);
    const dy = src.top + src.height / 2 - (dst.top + dst.height / 2);
    const sx = Math.max(0.35, Math.min(1, src.width / dst.width));
    const sy = Math.max(0.35, Math.min(1, src.height / dst.height));
    return `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
  }

  function openMorphModal(modalId, triggerEl, sourceCard) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    const panel = modal.querySelector('.modal-panel');
    lastTriggerEl = triggerEl || document.activeElement;
    lastSourceCard = sourceCard || triggerEl;
    activeModal = modal;

    modal.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';

    if (panel && !prefersReduced) {
      panel.classList.remove('is-morphing');
      panel.style.transform = '';
      panel.style.opacity = '0';
      const invert = computeMorphTransform(panel, lastSourceCard) || 'translate3d(0, 16px, 0) scale(0.94)';
      panel.style.transform = invert;
      void panel.offsetWidth;

      panel.classList.add('is-morphing');
      modal.classList.add('is-open');
      panel.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
      panel.style.opacity = '1';
    } else {
      modal.classList.add('is-open');
      if (panel) {
        panel.style.transform = '';
        panel.style.opacity = '1';
      }
    }

    const closeBtn = modal.querySelector('[data-close-modal]');
    if (closeBtn) closeBtn.focus();
  }

  function closeMorphModal(modal) {
    if (!modal) return;
    const panel = modal.querySelector('.modal-panel');
    modal.classList.remove('is-open');
    document.body.style.overflow = '';

    if (panel && !prefersReduced) {
      const invert = computeMorphTransform(panel, lastSourceCard) || 'translate3d(0, 14px, 0) scale(0.95)';
      panel.classList.add('is-morphing');
      panel.style.transform = invert;
      panel.style.opacity = '0';
    }

    window.setTimeout(
      () => {
        if (!modal.classList.contains('is-open')) {
          modal.setAttribute('hidden', '');
          if (panel) {
            panel.classList.remove('is-morphing');
            panel.style.transform = '';
            panel.style.opacity = '';
          }
        }
      },
      prefersReduced ? 0 : 250
    );

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
    activeModal = null;
  }

  // Open via explicit "Ver detalles" button
  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const modalId = btn.getAttribute('data-open-modal');
      const card = btn.closest('.project-morph-card') || btn;
      openMorphModal(modalId, btn, card);
    });
  });

  // Open via clicking anywhere on a project card (ignoring clicks on direct links/buttons)
  document.querySelectorAll('.project-morph-card[data-card-modal]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      const modalId = card.getAttribute('data-card-modal');
      openMorphModal(modalId, card, card);
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((modal) => {
    modal.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeMorphModal(modal));
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeMorphModal(modal);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeModal) {
      closeMorphModal(activeModal);
    }
  });

  /* 4. Magnetic CTA Buttons (Desktop fine pointer) */
  if (finePointer && !prefersReduced) {
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      let magRaf = null;
      const strength = 6;

      btn.addEventListener('pointermove', (e) => {
        if (magRaf) return;
        const cx = e.clientX;
        const cy = e.clientY;
        magRaf = window.requestAnimationFrame(() => {
          magRaf = null;
          const rect = btn.getBoundingClientRect();
          const dx = ((cx - rect.left) / rect.width - 0.5) * 2 * strength;
          const dy = ((cy - rect.top) / rect.height - 0.5) * 2 * strength;
          btn.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        });
      });

      btn.addEventListener('pointerleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* 5. Cursor Spotlight on Smoked-Glass Cards & Portrait Frame */
  if (finePointer && !prefersReduced) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      let spotRaf = null;

      card.addEventListener('pointermove', (e) => {
        if (spotRaf) return;
        const cx = e.clientX;
        const cy = e.clientY;
        spotRaf = window.requestAnimationFrame(() => {
          spotRaf = null;
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--spot-x', `${(cx - rect.left).toFixed(1)}px`);
          card.style.setProperty('--spot-y', `${(cy - rect.top).toFixed(1)}px`);
          card.style.setProperty('--spot-opacity', '1');
        });
      });

      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--spot-opacity', '0');
      });
    });
  }

  /* 6. Technologies Filter with Animated Card Re-entry & Dynamic Category Counts */
  const filterContainer = document.getElementById('tech-filters');
  if (filterContainer) {
    const filterButtons = Array.from(filterContainer.querySelectorAll('[data-filter]'));
    const categoryCards = Array.from(document.querySelectorAll('[data-category-card]'));
    const countLabel = document.getElementById('tech-visible-count');

    const applyFilter = (filter, animateItems, syncUrl) => {
      let visibleCount = 0;

      filterButtons.forEach((btn) => {
        const isSelected = btn.getAttribute('data-filter') === filter;
        btn.setAttribute('aria-pressed', String(isSelected));
      });

      categoryCards.forEach((card) => {
        const cardCat = card.getAttribute('data-category-card');
        const itemsInCard = Array.from(card.querySelectorAll('[data-tech-item]'));
        let cardVisibleCount = 0;

        itemsInCard.forEach((item) => {
          const tags = (item.getAttribute('data-tags') || '').split(/\s+/).filter(Boolean);
          const matches =
            filter === 'all' || filter === cardCat || tags.includes(filter);
          item.classList.toggle('hidden', !matches);

          if (matches) {
            if (animateItems && !prefersReduced) {
              item.classList.remove('is-entering');
              void item.offsetWidth;
              item.style.animationDelay = `${Math.min(cardVisibleCount * 24, 140)}ms`;
              item.classList.add('is-entering');
            }
            cardVisibleCount += 1;
            visibleCount += 1;
          }
        });

        const badge = card.querySelector('[data-category-count]');
        if (badge) badge.textContent = String(cardVisibleCount);

        card.classList.toggle('hidden', cardVisibleCount === 0);
      });

      if (countLabel) {
        countLabel.textContent = `${visibleCount} ${
          visibleCount === 1 ? 'tecnología' : 'tecnologías'
        }`;
      }

      if (syncUrl && window.history && window.history.replaceState) {
        try {
          const url = new URL(window.location.href);
          if (filter === 'all') {
            url.searchParams.delete('filter');
          } else {
            url.searchParams.set('filter', filter);
          }
          window.history.replaceState({}, '', url.toString());
        } catch (_) {
          // Ignore file:// restrictions
        }
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.getAttribute('data-filter') || 'all', true, true);
      });
    });

    const params = new URLSearchParams(window.location.search);
    const initialFilter = params.get('filter') || 'all';
    const validFilters = filterButtons.map((b) => b.getAttribute('data-filter'));
    applyFilter(validFilters.includes(initialFilter) ? initialFilter : 'all', false, false);
  }

  /* 7. Contact View: Copy Email & Web3Forms Submission */
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    const emailAddress = 'jeremyqr54@gmail.com';
    const copyFeedback = document.getElementById('copy-feedback');
    let copyTimer = null;

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(emailAddress);
        copyBtn.innerHTML =
          '<i class="fas fa-check text-xs" aria-hidden="true"></i><span>Copiado</span>';
        copyBtn.classList.add('border-emerald-500/45', 'text-emerald-300');
        if (copyFeedback) copyFeedback.textContent = 'Correo copiado al portapapeles.';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          copyBtn.innerHTML =
            '<i class="far fa-copy text-xs" aria-hidden="true"></i><span>Copiar</span>';
          copyBtn.classList.remove('border-emerald-500/45', 'text-emerald-300');
          if (copyFeedback) copyFeedback.textContent = '';
        }, 2200);
      } catch (_) {
        window.location.href = `mailto:${emailAddress}`;
      }
    });
  }

  const form = document.getElementById('contact-form');
  if (form) {
    const msg = document.getElementById('form-msg');
    const submitBtn = document.getElementById('submit-btn');
    const submitBtnText = document.getElementById('submit-btn-text');
    const submitBtnIcon = document.getElementById('submit-btn-icon');
    const hiddenSubject = document.getElementById('hidden-subject');
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const subjectInput = document.getElementById('contact-subject');
    const messageInput = document.getElementById('contact-message');

    const setFieldError = (input, errId, text) => {
      const errEl = document.getElementById(errId);
      if (input) input.setAttribute('aria-invalid', text ? 'true' : 'false');
      if (errEl) {
        errEl.textContent = text || '';
        errEl.classList.toggle('hidden', !text);
      }
    };

    [
      [nameInput, 'error-name'],
      [emailInput, 'error-email'],
      [messageInput, 'error-message'],
    ].forEach(([input, errId]) => {
      if (!input) return;
      input.addEventListener('input', () => setFieldError(input, errId, ''));
    });

    const setMsg = (html, status) => {
      const styles = {
        success:
          'p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-emerald-300 text-sm font-medium',
        error:
          'p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-200 text-sm font-medium',
        info: 'p-3 rounded-xl bg-[#090B12] border border-white/10 text-slate-300 text-sm',
      };
      msg.className = styles[status] || styles.info;
      msg.innerHTML = html;
    };

    const setLoading = (loading) => {
      if (!submitBtn) return;
      submitBtn.disabled = loading;
      submitBtn.setAttribute('aria-busy', String(loading));
      if (submitBtnText) {
        submitBtnText.textContent = loading ? 'Enviando mensaje…' : 'Enviar Mensaje';
      }
      if (submitBtnIcon) {
        submitBtnIcon.className = loading
          ? 'fas fa-circle-notch fa-spin text-xs'
          : 'fas fa-paper-plane text-xs';
      }
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = (nameInput?.value || '').trim();
      const email = (emailInput?.value || '').trim();
      const customSubject = (subjectInput?.value || '').trim();
      const message = (messageInput?.value || '').trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      let firstInvalid = null;

      if (!name) {
        setFieldError(nameInput, 'error-name', 'Ingresa tu nombre para poder responderte.');
        firstInvalid = firstInvalid || nameInput;
      } else {
        setFieldError(nameInput, 'error-name', '');
      }

      if (!email || !emailRegex.test(email)) {
        setFieldError(emailInput, 'error-email', 'Ingresa un correo electrónico válido.');
        firstInvalid = firstInvalid || emailInput;
      } else {
        setFieldError(emailInput, 'error-email', '');
      }

      if (!message) {
        setFieldError(messageInput, 'error-message', 'Cuéntame brevemente sobre tu proyecto o consulta.');
        firstInvalid = firstInvalid || messageInput;
      } else {
        setFieldError(messageInput, 'error-message', '');
      }

      if (firstInvalid) {
        firstInvalid.focus();
        setMsg('Revisa los campos marcados antes de enviar tu mensaje.', 'error');
        return;
      }

      if (hiddenSubject) {
        hiddenSubject.value = customSubject
          ? `Portafolio (${name}): ${customSubject}`
          : `Nuevo mensaje del Portafolio - ${name}`;
      }

      setLoading(true);
      setMsg('Enviando tu mensaje…', 'info');

      try {
        const formData = new FormData(form);
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData,
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok && data.success) {
          setMsg(
            '¡Mensaje enviado correctamente! Te responderé pronto a tu correo.',
            'success'
          );
          form.reset();
        } else {
          const detail = data.message ? ` (${data.message})` : '';
          setMsg(
            `No se pudo enviar el mensaje${detail}. Intenta de nuevo o escríbeme directo a <a href="mailto:jeremyqr54@gmail.com" class="underline text-white hover:text-[#FF2A4B]">jeremyqr54@gmail.com</a>.`,
            'error'
          );
        }
      } catch (_) {
        setMsg(
          'Error de conexión al enviar el mensaje. Intenta nuevamente o escríbeme a <a href="mailto:jeremyqr54@gmail.com" class="underline text-white hover:text-[#FF2A4B]">jeremyqr54@gmail.com</a>.',
          'error'
        );
      } finally {
        setLoading(false);
      }
    });
  }
})();
