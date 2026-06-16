/* ============================================================
   BLACK STREET AUTOMATION — script.js
   ============================================================ */

'use strict';

/* ── 1. DOM Ready ── */
document.addEventListener('DOMContentLoaded', () => {
  initSplashScreen();     // runs first — blocks scroll until done
  initNavbar();
  initMobileMenu();
  initScrollReveal();
  initActiveNavLink();
  initSmoothScroll();
  initCounters();
  initParticleBackground();
});


/* ── 2. Navbar: Scrolled Class & Shrink Effect ── */
function initNavbar() {
  const header = document.querySelector('header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
}


/* ── 3. Mobile Menu Toggle ── */
function initMobileMenu() {
  // Inject hamburger button into nav if not present
  const nav = document.getElementById('main-nav');
  const navLinks = document.querySelector('.nav-links');
  if (!nav || !navLinks) return;

  // Create toggle button
  const toggle = document.createElement('button');
  toggle.classList.add('nav-toggle');
  toggle.setAttribute('aria-label', 'Toggle navigation menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = `
    <span></span>
    <span></span>
    <span></span>
  `;
  nav.appendChild(toggle);

  toggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    animateHamburger(toggle, isOpen);
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      animateHamburger(toggle, false);
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      animateHamburger(toggle, false);
    }
  });
}

function animateHamburger(toggle, isOpen) {
  const spans = toggle.querySelectorAll('span');
  if (isOpen) {
    spans[0].style.transform = 'translateY(7px) rotate(45deg)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
  } else {
    spans[0].style.transform = '';
    spans[1].style.opacity   = '';
    spans[2].style.transform = '';
  }
}


/* ── 4. Scroll-Reveal Animation (IntersectionObserver) ── */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(el => observer.observe(el));
}


/* ── 5. Active Nav Link on Scroll ── */
function initActiveNavLink() {
  const sections  = document.querySelectorAll('section[id]');
  const navItems  = document.querySelectorAll('.nav-links li a');
  if (!sections.length || !navItems.length) return;

  const setActive = (id) => {
    navItems.forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${id}`);
    });
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setActive(entry.target.id);
      }
    });
  }, {
    rootMargin: '-30% 0px -60% 0px'
  });

  sections.forEach(section => observer.observe(section));
}


/* ── 6. Smooth Scroll for Anchor Links ── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height'));
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}


/* ── 7. Animated Number Counters ── */
function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseFloat(el.dataset.counter);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const duration = 2000;
      const startTime = performance.now();

      const update = (currentTime) => {
        const elapsed  = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased    = easeOutExpo(progress);
        const value    = target * eased;
        const display  = Number.isInteger(target) ? Math.floor(value) : value.toFixed(1);
        el.textContent = `${prefix}${display}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          el.textContent = `${prefix}${target}${suffix}`;
        }
      };

      requestAnimationFrame(update);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

function easeOutExpo(t) {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}


/* ── 8. Neural Network Particle Animation (Hero Section) ── */
function initParticleBackground() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height, particles = [];
  let mouse = { x: -9999, y: -9999 };

  const PARTICLE_COUNT   = 80;
  const CONNECT_DISTANCE = 150;  // px — draw line if closer than this
  const MOUSE_ATTRACT    = 100;  // px — attract toward cursor within this range
  const PARTICLE_COLOR   = '0, 168, 255';  // #00a8ff as RGB
  const LINE_COLOR       = `rgba(${PARTICLE_COLOR}, 0.15)`;

  /* ── Resize canvas to fill hero section ── */
  const resize = () => {
    width  = canvas.width  = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  };

  /* ── Track mouse position relative to canvas ── */
  const heroSection = document.getElementById('home');
  if (heroSection) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }, { passive: true });
    heroSection.addEventListener('mouseleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });
  }

  /* ── Particle class ── */
  class Particle {
    constructor() {
      this.x       = Math.random() * width;
      this.y       = Math.random() * height;
      this.radius  = Math.random() * 1.5 + 1.5;   // 1.5px – 3px
      this.opacity = Math.random() * 0.5 + 0.3;   // 0.3 – 0.8
      this.vx      = (Math.random() - 0.5) * 0.6; // gentle random drift
      this.vy      = (Math.random() - 0.5) * 0.6;
    }

    update() {
      /* ── Mouse attraction ── */
      const dx   = mouse.x - this.x;
      const dy   = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < MOUSE_ATTRACT && dist > 0) {
        const force = (MOUSE_ATTRACT - dist) / MOUSE_ATTRACT; // 0 → 1
        this.vx += dx / dist * force * 0.18;
        this.vy += dy / dist * force * 0.18;
      }

      /* ── Apply velocity with damping ── */
      this.vx *= 0.97;
      this.vy *= 0.97;

      /* ── Clamp speed so particles don't rocket off ── */
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      if (speed > 2) {
        this.vx = (this.vx / speed) * 2;
        this.vy = (this.vy / speed) * 2;
      }

      this.x += this.vx;
      this.y += this.vy;

      /* ── Bounce off edges ── */
      if (this.x < this.radius)           { this.x = this.radius;            this.vx *= -1; }
      if (this.x > width  - this.radius)  { this.x = width  - this.radius;   this.vx *= -1; }
      if (this.y < this.radius)           { this.y = this.radius;            this.vy *= -1; }
      if (this.y > height - this.radius)  { this.y = height - this.radius;   this.vy *= -1; }
    }

    draw() {
      /* ── Glow effect ── */
      ctx.save();
      ctx.shadowBlur  = 10;
      ctx.shadowColor = `rgba(${PARTICLE_COLOR}, ${this.opacity})`;

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${PARTICLE_COLOR}, ${this.opacity})`;
      ctx.fill();
      ctx.restore();
    }
  }

  /* ── Draw connection lines between nearby particles ── */
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a  = particles[i];
        const b  = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d  = Math.sqrt(dx * dx + dy * dy);

        if (d < CONNECT_DISTANCE) {
          /* ── Fade line out near the distance limit ── */
          const alpha = (1 - d / CONNECT_DISTANCE) * 0.35;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${PARTICLE_COLOR}, ${alpha})`;
          ctx.lineWidth   = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  /* ── Init ── */
  const init = () => {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  };

  /* ── Main animation loop ── */
  const animate = () => {
    ctx.clearRect(0, 0, width, height);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  };

  window.addEventListener('resize', () => {
    resize();
    /* Re-clamp particle positions after resize */
    particles.forEach(p => {
      p.x = Math.min(p.x, width  - p.radius);
      p.y = Math.min(p.y, height - p.radius);
    });
  }, { passive: true });

  init();
  animate();
}


/* ── 9. Utility: Throttle ── */
function throttle(fn, delay) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= delay) { last = now; fn(...args); }
  };
}


/* ── 10. Footer: Auto-update Year ── */
(function setFooterYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ── 11. Contact Form Handler — WhatsApp redirect ── */
function initContactForm() {
  const form   = document.getElementById('contact-form');
  const submit = document.getElementById('contact-submit');
  if (!form || !submit) return;

  /* ── Clear per-field error on input ── */
  form.querySelectorAll('input, textarea').forEach(field => {
    field.addEventListener('input', () => clearFieldError(field));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    /* ── Gather values ── */
    const nameField     = document.getElementById('contact-name');
    const emailField    = document.getElementById('contact-email-input');
    const businessField = document.getElementById('contact-business');
    const messageField  = document.getElementById('contact-message');

    const name     = nameField.value.trim();
    const email    = emailField.value.trim();
    const business = businessField.value.trim();
    const message  = messageField.value.trim();

    /* ── Per-field validation ── */
    let valid = true;

    if (!name) {
      showFieldError(nameField, 'This field is required');
      valid = false;
    }
    if (!email) {
      showFieldError(emailField, 'This field is required');
      valid = false;
    } else if (!isValidEmail(email)) {
      showFieldError(emailField, 'Please enter a valid email address');
      valid = false;
    }
    if (!business) {
      showFieldError(businessField, 'This field is required');
      valid = false;
    }
    if (!message) {
      showFieldError(messageField, 'This field is required');
      valid = false;
    }

    if (!valid) return;

    /* ── Build WhatsApp message ── */
    const whatsappText =
      `New Lead from Black Street Automation Website!\n` +
      `Name: ${name}\n` +
      `Email: ${email}\n` +
      `Business: ${business}\n` +
      `Message: ${message}`;

    const whatsappURL =
      `https://wa.me/923216710217?text=${encodeURIComponent(whatsappText)}`;

    /* ── Open WhatsApp in new tab ── */
    window.open(whatsappURL, '_blank', 'noopener,noreferrer');

    /* ── Show success banner ── */
    showFormSuccess(form, '✅ Message sent! We will contact you shortly.');

    /* ── Reset form ── */
    form.reset();
  });
}

/* Show red error below a specific field */
function showFieldError(field, msg) {
  clearFieldError(field); // avoid duplicates

  field.style.borderColor = '#ef4444';
  field.style.boxShadow   = '0 0 0 3px rgba(239,68,68,0.15)';

  const err = document.createElement('span');
  err.className      = 'field-error';
  err.textContent    = msg;
  err.style.cssText  =
    'display:block; margin-top:0.35rem; font-size:0.8125rem;' +
    'color:#f87171; font-family:var(--font-body);';

  field.parentElement.appendChild(err);
}

/* Remove red error from a specific field */
function clearFieldError(field) {
  field.style.borderColor = '';
  field.style.boxShadow   = '';
  const existing = field.parentElement.querySelector('.field-error');
  if (existing) existing.remove();
}

/* Show green success banner inside the form */
function showFormSuccess(form, msg) {
  const existing = form.querySelector('.form-success');
  if (existing) existing.remove();

  const el = document.createElement('div');
  el.className    = 'form-success';
  el.setAttribute('role', 'status');
  el.textContent  = msg;
  el.style.cssText =
    'padding:0.875rem 1rem; border-radius:0.75rem;' +
    'background:rgba(0,212,170,0.1); border:1px solid rgba(0,212,170,0.3);' +
    'color:#00d4aa; font-size:0.9375rem; font-family:var(--font-body);' +
    'animation:fadeInUp 0.35s ease both;';

  /* Insert before the submit button */
  const btn = document.getElementById('contact-submit');
  form.insertBefore(el, btn);

  /* Auto-dismiss after 6 s */
  setTimeout(() => el.remove(), 6000);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


/* ── 12. Cursor Glow Effect (desktop only) ── */
function initCursorGlow() {
  if (window.matchMedia('(pointer: coarse)').matches) return; // skip touch

  const glow = document.createElement('div');
  glow.id = 'cursor-glow';
  glow.setAttribute('aria-hidden', 'true');
  glow.style.cssText = `
    position: fixed;
    width: 400px;
    height: 400px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 9999;
    background: radial-gradient(circle, rgba(108,99,255,0.06) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    transition: opacity 0.3s ease;
    will-change: left, top;
  `;
  document.body.appendChild(glow);

  const move = throttle((e) => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top  = `${e.clientY}px`;
  }, 16);

  window.addEventListener('mousemove', move, { passive: true });

  document.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { glow.style.opacity = '1'; });
}


/* ── 13. Spin CSS for loading state ── */
(function injectSpinStyle() {
  const style = document.createElement('style');
  style.textContent = `
    .spin-svg { animation: spin-slow 0.8s linear infinite; }
    @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  `;
  document.head.appendChild(style);
})();


/* ── Re-register all init functions inside DOMContentLoaded ── */
document.addEventListener('DOMContentLoaded', () => {
  initContactForm();
  initCursorGlow();
});


/* ── 14. Splash Screen ── */
function initSplashScreen() {
  const splash = document.getElementById('splash-screen');
  if (!splash) return;

  /* Lock body scroll while splash is visible */
  document.body.style.overflow = 'hidden';

  /* ── Canvas neural-network animation ── */
  const canvas = document.getElementById('splash-canvas');
  const ctx    = canvas ? canvas.getContext('2d') : null;
  let   splashParticles = [];
  let   raf;

  const SPLASH_COUNT    = 120;
  const SPLASH_CONNECT  = 130;
  const SPLASH_COLOR    = '0, 168, 255';

  const resizeSplash = () => {
    if (!canvas) return;
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  class SplashParticle {
    constructor() {
      this.x       = Math.random() * canvas.width;
      this.y       = Math.random() * canvas.height;
      this.radius  = Math.random() * 1.5 + 0.8;
      this.opacity = Math.random() * 0.5 + 0.2;
      this.vx      = (Math.random() - 0.5) * 0.4;
      this.vy      = (Math.random() - 0.5) * 0.4;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > canvas.width)  this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
    draw() {
      ctx.save();
      ctx.shadowBlur  = 8;
      ctx.shadowColor = `rgba(${SPLASH_COLOR}, ${this.opacity})`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${SPLASH_COLOR}, ${this.opacity})`;
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSplashConnections() {
    for (let i = 0; i < splashParticles.length; i++) {
      for (let j = i + 1; j < splashParticles.length; j++) {
        const a  = splashParticles[i];
        const b  = splashParticles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < SPLASH_CONNECT) {
          const alpha = (1 - d / SPLASH_CONNECT) * 0.3;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${SPLASH_COLOR}, ${alpha})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function animateSplash() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawSplashConnections();
    splashParticles.forEach(p => { p.update(); p.draw(); });
    raf = requestAnimationFrame(animateSplash);
  }

  if (canvas && ctx) {
    resizeSplash();
    splashParticles = Array.from({ length: SPLASH_COUNT }, () => new SplashParticle());
    animateSplash();
    window.addEventListener('resize', resizeSplash, { passive: true });
  }

  /* ── Exit sequence ── */
  setTimeout(() => {
    splash.classList.add('hidden');   /* opacity → 0, fade over 1 s */
  }, 3500);

  setTimeout(() => {
    splash.style.display = 'none';   /* remove from layout fully */
    document.body.style.overflow = 'auto'; /* restore scrolling */
    if (raf) cancelAnimationFrame(raf);    /* stop canvas loop */
  }, 4500);
}
