/* ============================================================
   LUIS MONTERO JARAMILLO — JAVASCRIPT PRINCIPAL
   GSAP · Lenis · Cursor · Animaciones · Formulario · Cookies
   ============================================================ */

'use strict';

/* ----------------------------------------------------------------
   CONSTANTES & SELECTORS
   ---------------------------------------------------------------- */
const SELECTORS = {
  cursor:        '.cursor',
  header:        '.header',
  hamburger:     '.hamburger',
  mobileMenu:    '.mobile-menu',
  mobileLinks:   '.mobile-menu__link',
  maskTexts:     '.mask-text',
  counters:      '[data-counter]',
  tickerTrack:   '.ticker-track',
  contactForm:   '#form-contacto',
  cookieBanner:  '.cookie-banner',
  btnAccept:     '#cookie-accept',
  btnReject:     '#cookie-reject',
  btnConfig:     '#cookie-config',
  magneticBtns:  '[data-magnetic]',
};

/* ----------------------------------------------------------------
   UTILIDADES
   ---------------------------------------------------------------- */
const $ = (selector, ctx = document) => ctx.querySelector(selector);
const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];
const lerp = (a, b, n) => (1 - n) * a + n * b;
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

/* ----------------------------------------------------------------
   1. LENIS — SMOOTH SCROLL
   ---------------------------------------------------------------- */
function initLenis() {
  if (typeof Lenis === 'undefined') return;

  const lenis = new Lenis({
    duration: 1.3,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    smoothTouch: false,
    touchMultiplier: 1.5,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }

  requestAnimationFrame(raf);

  // Integrar Lenis con GSAP ScrollTrigger
  if (typeof gsap !== 'undefined' && gsap.registerPlugin) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // Smooth scroll en links internos
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = document.getElementById(link.getAttribute('href').slice(1));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -80, duration: 1.4 });
    });
  });

  return lenis;
}

/* ----------------------------------------------------------------
   2. CURSOR PERSONALIZADO
   ---------------------------------------------------------------- */
function initCursor() {
  const cursor = $(SELECTORS.cursor);
  if (!cursor || window.matchMedia('(pointer: coarse)').matches) {
    if (cursor) cursor.style.display = 'none';
    document.body.style.cursor = 'auto';
    $$('a, button, [data-magnetic]').forEach(el => el.style.cursor = 'auto');
    return;
  }

  let mouseX = 0, mouseY = 0;
  let curX = 0, curY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  const hoverEls = $$('a, button, [data-magnetic], .area-card, .counter, .testimonial-card, input, textarea, select, label');

  hoverEls.forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-hovering'));
  });

  document.addEventListener('mousedown', () => cursor.classList.add('is-clicking'));
  document.addEventListener('mouseup', () => cursor.classList.remove('is-clicking'));

  function animateCursor() {
    curX = lerp(curX, mouseX, 0.15);
    curY = lerp(curY, mouseY, 0.15);
    cursor.style.transform = `translate(${curX - cursor.offsetWidth / 2}px, ${curY - cursor.offsetHeight / 2}px)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
}

/* ----------------------------------------------------------------
   3. HEADER — SCROLL STATE
   ---------------------------------------------------------------- */
function initHeader() {
  const header = $(SELECTORS.header);
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 60) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ----------------------------------------------------------------
   4. MOBILE MENU
   ---------------------------------------------------------------- */
function initMobileMenu() {
  const hamburger = $(SELECTORS.hamburger);
  const menu = $(SELECTORS.mobileMenu);
  if (!hamburger || !menu) return;

  let isOpen = false;

  const links = $$(SELECTORS.mobileLinks);

  function open() {
    isOpen = true;
    hamburger.classList.add('is-active');
    hamburger.setAttribute('aria-expanded', 'true');
    menu.classList.add('is-open');
    document.body.classList.add('menu-open');

    // Stagger animation de los links
    links.forEach((link, i) => {
      link.style.transitionDelay = `${0.04 * (i + 1)}s`;
    });
  }

  function close() {
    isOpen = false;
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-open');
    document.body.classList.remove('menu-open');

    links.forEach((link) => {
      link.style.transitionDelay = '0s';
    });
  }

  hamburger.addEventListener('click', () => {
    isOpen ? close() : open();
  });

  // Cerrar al hacer click en un link
  $$('.mobile-menu__link').forEach((link) => {
    link.addEventListener('click', close);
  });

  // ESC para cerrar
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) close();
  });
}

/* ----------------------------------------------------------------
   5. GSAP ANIMACIONES (SCROLL REVEAL)
   ---------------------------------------------------------------- */
function initAnimations() {
  if (typeof gsap === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // Text Mask-Up Reveal
  $$('.mask-wrapper').forEach((wrapper) => {
    const text = wrapper.querySelector('.mask-text');
    if (!text) return;

    gsap.fromTo(text,
      { y: '105%' },
      {
        y: '0%',
        duration: 1.1,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: wrapper,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });

  // Fade-up genérico
  $$('[data-reveal]').forEach((el) => {
    const delay = parseFloat(el.dataset.reveal) || 0;
    gsap.fromTo(el,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });

  // Línea dorada (ancho)
  $$('.gold-line[data-animate]').forEach((line) => {
    gsap.fromTo(line,
      { scaleX: 0, transformOrigin: 'left center' },
      {
        scaleX: 1,
        duration: 0.9,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: line,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });

  // Area cards stagger
  const areaCards = $$('.area-card');
  if (areaCards.length) {
    gsap.fromTo(areaCards,
      { opacity: 0, y: 32 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.areas__grid',
          start: 'top 80%',
          once: true,
        },
      }
    );
  }

  // Counter items stagger
  const counterEls = $$('.counter');
  if (counterEls.length) {
    gsap.fromTo(counterEls,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.counters',
          start: 'top 85%',
          once: true,
        },
      }
    );
  }

  // Timeline items
  const timelineItems = $$('.timeline__item');
  if (timelineItems.length) {
    gsap.fromTo(timelineItems,
      { opacity: 0, x: -20 },
      {
        opacity: 1,
        x: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.timeline',
          start: 'top 85%',
          once: true,
        },
      }
    );
  }

  // Hero entrance
  const heroElements = $$('.hero__eyebrow, .hero__title, .hero__subtitle, .hero__actions');
  gsap.fromTo(heroElements,
    { opacity: 0, y: 30 },
    {
      opacity: 1,
      y: 0,
      duration: 1.0,
      stagger: 0.12,
      ease: 'power4.out',
      delay: 0.3,
    }
  );
}

/* ----------------------------------------------------------------
   6. CONTADORES NUMÉRICOS ANIMADOS
   ---------------------------------------------------------------- */
function initCounters() {
  const counters = $$('[data-counter]');
  if (!counters.length) return;

  const formatNumber = (num, isFloat) => {
    if (isFloat) return num.toFixed(1);
    return Math.floor(num).toString();
  };

  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.counter);
    const duration = 2200;
    const isFloat = el.dataset.counterFloat === 'true';
    const suffix = el.dataset.counterSuffix || '';
    let startTime = null;

    const update = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = eased * target;

      el.textContent = formatNumber(current, isFloat) + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* ----------------------------------------------------------------
   7. BOTONES MAGNÉTICOS
   ---------------------------------------------------------------- */
function initMagneticButtons() {
  const btns = $$(SELECTORS.magneticBtns);
  if (!btns.length || window.matchMedia('(pointer: coarse)').matches) return;

  btns.forEach((wrapper) => {
    const btn = wrapper.querySelector('.btn') || wrapper;

    wrapper.addEventListener('mousemove', (e) => {
      const rect = wrapper.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * 0.35;
      const dy = (e.clientY - cy) * 0.35;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });

    wrapper.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0px, 0px)';
      btn.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      setTimeout(() => (btn.style.transition = ''), 500);
    });

    wrapper.addEventListener('mouseenter', () => {
      btn.style.transition = 'transform 0.1s linear';
    });
  });
}

/* ----------------------------------------------------------------
   8. TICKER INFINITO (CLONAR ITEMS)
   ---------------------------------------------------------------- */
function initTicker() {
  const track = $(SELECTORS.tickerTrack);
  if (!track) return;

  // Clonar los items para bucle perfecto
  const clone = track.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  track.parentElement.appendChild(clone);

  // Pausar en hover
  const wrapper = track.closest('.ticker-wrapper');
  if (wrapper) {
    wrapper.addEventListener('mouseenter', () => {
      track.style.animationPlayState = 'paused';
      clone.style.animationPlayState = 'paused';
    });
    wrapper.addEventListener('mouseleave', () => {
      track.style.animationPlayState = 'running';
      clone.style.animationPlayState = 'running';
    });
  }
}

/* ----------------------------------------------------------------
   9. FORMULARIO DE CONTACTO
   ---------------------------------------------------------------- */
function initContactForm() {
  const form = $(SELECTORS.contactForm);
  if (!form) return;

  const successMsg = form.querySelector('.form__success');
  const formFields = form.querySelector('.form__fields');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('[type="submit"]');
    const originalText = submitBtn.querySelector('span')?.textContent || 'Enviar';

    // Validación básica
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach((field) => {
      field.classList.remove('is-invalid');
      if (!field.value.trim()) {
        field.classList.add('is-invalid');
        isValid = false;
      }
    });

    const emailField = form.querySelector('#email');
    if (emailField && emailField.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value)) {
      emailField.classList.add('is-invalid');
      isValid = false;
    }

    const gdprCheck = form.querySelector('#gdpr-consent');
    if (gdprCheck && !gdprCheck.checked) {
      isValid = false;
      gdprCheck.closest('.form__gdpr').classList.add('is-invalid');
    }

    if (!isValid) return;

    // Simulación de envío (aquí se conectaría a un backend real)
    submitBtn.disabled = true;
    if (submitBtn.querySelector('span')) {
      submitBtn.querySelector('span').textContent = 'Enviando...';
    }

    await new Promise((r) => setTimeout(r, 1500));

    if (formFields && successMsg) {
      formFields.style.display = 'none';
      successMsg.classList.add('is-visible');
    }
  });

  // Limpiar estado inválido on input
  form.querySelectorAll('input, textarea, select').forEach((field) => {
    field.addEventListener('input', () => field.classList.remove('is-invalid'));
  });
}

/* ----------------------------------------------------------------
   10. COOKIE BANNER
   ---------------------------------------------------------------- */
function initCookieBanner() {
  const banner = $(SELECTORS.cookieBanner);
  if (!banner) return;

  const COOKIE_KEY = 'lmj_cookie_consent';
  const consent = localStorage.getItem(COOKIE_KEY);

  if (!consent) {
    // Mostrar con delay
    setTimeout(() => banner.classList.add('is-visible'), 1800);
  }

  const acceptBtn = $(SELECTORS.btnAccept);
  const rejectBtn = $(SELECTORS.btnReject);
  const configBtn = $(SELECTORS.btnConfig);

  const closeBanner = (value) => {
    localStorage.setItem(COOKIE_KEY, value);
    banner.classList.remove('is-visible');
    setTimeout(() => banner.remove(), 700);
  };

  if (acceptBtn) {
    acceptBtn.addEventListener('click', () => {
      closeBanner('all');
      // Aquí se inicializarían scripts de analítica
      // initAnalytics();
    });
  }

  if (rejectBtn) {
    rejectBtn.addEventListener('click', () => closeBanner('essential'));
  }

  if (configBtn) {
    configBtn.addEventListener('click', () => {
      window.location.href = 'cookies.html';
    });
  }
}

/* ----------------------------------------------------------------
   11. STAMP SVG CIRCULAR (TEXTO EN ARCO)
   ---------------------------------------------------------------- */
function initStamp() {
  const stampText = document.getElementById('stamp-text-path');
  if (!stampText) return;
  // El path SVG ya está en el HTML, solo animamos la rotación via CSS
}

/* ----------------------------------------------------------------
   12. SCROLL INDICATOR EN HERO
   ---------------------------------------------------------------- */
function initHeroScroll() {
  const hint = document.querySelector('.hero__scroll-hint');
  if (!hint) return;

  hint.addEventListener('click', () => {
    const trayectoria = document.getElementById('trayectoria');
    if (trayectoria) {
      trayectoria.scrollIntoView({ behavior: 'smooth' });
    }
  });

  hint.style.cursor = 'none';
}

/* ----------------------------------------------------------------
   13. CSS INVALID STATES (inline feedback)
   ---------------------------------------------------------------- */
function initFormFeedbackCSS() {
  const style = document.createElement('style');
  style.textContent = `
    .form__input.is-invalid,
    .form__textarea.is-invalid,
    .form__select.is-invalid {
      border-bottom-color: #c0392b !important;
    }
    .form__gdpr.is-invalid .form__gdpr-text {
      color: #c0392b !important;
    }
  `;
  document.head.appendChild(style);
}

/* ----------------------------------------------------------------
   INIT — DOMContentLoaded
   ---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initCursor();
  initCounters();
  initTicker();
  initContactForm();
  initCookieBanner();
  initHeroScroll();
  initFormFeedbackCSS();
  initStamp();

  // GSAP & Lenis (esperamos a que carguen desde CDN)
  window.addEventListener('load', () => {
    initLenis();
    initAnimations();
    initMagneticButtons();
  });
});

/* ----------------------------------------------------------------
   YEAR AUTOMÁTICO EN FOOTER
   ---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  const yearEls = $$('[data-year]');
  yearEls.forEach((el) => (el.textContent = new Date().getFullYear()));
});
