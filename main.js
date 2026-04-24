/* ===========================
   HMTI WEBSITE — main.js
=========================== */

(function () {
  'use strict';

  /* ──────────────────────────
     1. CUSTOM CURSOR
  ────────────────────────── */
  const cursor     = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursor-ring');
  let mouseX = -100, mouseY = -100;
  let ringX  = -100, ringY  = -100;
  let rafId;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    // Dot follows instantly
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';

    // Ring lags behind
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';

    rafId = requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover effect on interactive elements
  const hoverTargets = 'a, button, .value-card, .struct-card, .gallery-item, .lpj-card, .filter-btn, .nav-logo';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.add('cursor-grow');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.remove('cursor-grow');
    }
  });

  /* ──────────────────────────
     2. PAGE NAVIGATION
  ────────────────────────── */
  const pages = {
    home:    document.getElementById('page-home'),
    about:   document.getElementById('page-about'),
    gallery: document.getElementById('page-gallery'),
    lpj:     document.getElementById('page-lpj'),
  };
  const navLinks = document.querySelectorAll('[data-nav]');
  const transition = document.getElementById('page-transition');

  let currentPage = 'home';
  let isTransitioning = false;

  function showPage(pageId) {
    if (pageId === currentPage || isTransitioning) return;
    isTransitioning = true;

    // Animate out
    transition.style.transition = 'transform 0.35s cubic-bezier(0.76, 0, 0.24, 1)';
    transition.style.transformOrigin = 'bottom';
    transition.style.transform = 'scaleY(1)';

    setTimeout(() => {
      // Swap pages
      pages[currentPage].classList.remove('active', 'visible');
      pages[currentPage].style.display = 'none';

      currentPage = pageId;
      const target = pages[pageId];
      target.style.display = 'block';
      target.classList.add('active');

      // Reset scroll
      window.scrollTo({ top: 0, behavior: 'instant' });

      // Animate in
      transition.style.transformOrigin = 'top';
      transition.style.transform = 'scaleY(0)';

      // Update nav active state
      navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.nav === pageId);
      });

      // Trigger page visible
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          target.classList.add('visible');
          // Re-run reveal for new page
          setTimeout(() => {
            initReveal();
            isTransitioning = false;
          }, 100);
        });
      });
    }, 380);
  }

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.dataset.nav;
      if (target && pages[target]) showPage(target);
    });
  });

  // Init first page
  setTimeout(() => {
    pages.home.classList.add('visible');
  }, 100);

  /* ──────────────────────────
     3. SCROLL REVEAL
  ────────────────────────── */
  function initReveal() {
    const revealEls = document.querySelectorAll('.page.active .reveal:not(.in-view)');
    if (!revealEls.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => observer.observe(el));
  }
  initReveal();

  /* ──────────────────────────
     4. NAV SCROLL BEHAVIOR
  ────────────────────────── */
  const nav = document.getElementById('main-nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      nav.style.background = 'rgba(10,10,10,0.97)';
    } else {
      nav.style.background = 'rgba(10,10,10,0.85)';
    }
  }, { passive: true });

  /* ──────────────────────────
     5. GALLERY FILTER
  ────────────────────────── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Active btn
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Filter items
      galleryItems.forEach((item, i) => {
        const cats = item.dataset.cat || '';
        const show = filter === 'all' || cats.includes(filter);

        if (show) {
          item.style.display = '';
          item.style.animation = `fadeInItem 0.4s ${(i % 4) * 0.06}s both`;
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Inject gallery filter keyframe
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    @keyframes fadeInItem {
      from { opacity: 0; transform: scale(0.95); }
      to   { opacity: 1; transform: scale(1); }
    }
  `;
  document.head.appendChild(styleEl);

  /* ──────────────────────────
     6. PARALLAX HERO BG
  ────────────────────────── */
  const heroBadge = document.querySelector('.hero-badge');
  if (heroBadge) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      heroBadge.style.transform = `translate(-50%, calc(-60% + ${scrollY * 0.15}px))`;
    }, { passive: true });
  }

  /* ──────────────────────────
     7. STAT COUNTER ANIMATION
  ────────────────────────── */
  function animateCounter(el, target, duration) {
    const isInfinity = target === '∞';
    if (isInfinity) return;

    const num = parseInt(target, 10);
    if (isNaN(num)) return;

    let start = 0;
    const step = Math.ceil(num / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= num) {
        el.textContent = num;
        clearInterval(timer);
      } else {
        el.textContent = start;
      }
    }, 16);
  }

  const statNums = document.querySelectorAll('.stat-num');
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        animateCounter(el, el.textContent.trim(), 800);
        statObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statNums.forEach(el => statObserver.observe(el));

  /* ──────────────────────────
     8. SMOOTH HORIZONTAL
        MARQUEE on hero title
        (subtle on hover)
  ────────────────────────── */
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    heroTitle.addEventListener('mousemove', (e) => {
      const rect = heroTitle.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      heroTitle.style.transform = `skewX(${x * 2}deg)`;
    });
    heroTitle.addEventListener('mouseleave', () => {
      heroTitle.style.transform = '';
    });
    heroTitle.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
  }

  /* ──────────────────────────
     9. KEYBOARD NAVIGATION
  ────────────────────────── */
  const pageOrder = ['home', 'about', 'gallery', 'lpj'];
  document.addEventListener('keydown', (e) => {
    const idx = pageOrder.indexOf(currentPage);
    if (e.key === 'ArrowRight' && idx < pageOrder.length - 1) {
      showPage(pageOrder[idx + 1]);
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      showPage(pageOrder[idx - 1]);
    }
  });

  /* ──────────────────────────
     10. VALUE CARD TILT
  ────────────────────────── */
  const valueCards = document.querySelectorAll('.value-card');
  valueCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `perspective(600px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
    card.style.transition = 'transform 0.4s cubic-bezier(0.16,1,0.3,1), background 0.4s';
  });

  /* ──────────────────────────
     11. PAGE INDICATOR
  ────────────────────────── */
  // Create page indicator dots
  const indicator = document.createElement('div');
  indicator.id = 'page-indicator';
  indicator.style.cssText = `
    position: fixed; right: 24px; top: 50%; transform: translateY(-50%);
    display: flex; flex-direction: column; gap: 10px; z-index: 200;
  `;
  pageOrder.forEach((pg) => {
    const dot = document.createElement('div');
    dot.dataset.navDot = pg;
    dot.style.cssText = `
      width: 5px; height: 5px; border-radius: 50%;
      background: var(--gray-3); cursor: none;
      transition: background 0.3s, transform 0.3s;
    `;
    dot.addEventListener('click', () => showPage(pg));
    indicator.appendChild(dot);
  });
  document.body.appendChild(indicator);

  function updateIndicator() {
    document.querySelectorAll('[data-nav-dot]').forEach(dot => {
      const isActive = dot.dataset.navDot === currentPage;
      dot.style.background = isActive ? 'var(--white)' : 'var(--gray-3)';
      dot.style.transform   = isActive ? 'scale(1.6)'  : 'scale(1)';
    });
  }

  // Patch showPage to also update indicator
  const _origShowPage = showPage;
  // Use MutationObserver to track page changes via active class
  const activeObserver = new MutationObserver(() => updateIndicator());
  Object.values(pages).forEach(pg =>
    activeObserver.observe(pg, { attributes: true, attributeFilter: ['class'] })
  );
  updateIndicator();

})();
