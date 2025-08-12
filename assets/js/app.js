/* ===== Helpers ===== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ===== Theme (dark/light) ===== */
const THEME_KEY = "lucid_theme";
const storedTheme = localStorage.getItem(THEME_KEY);
const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
// Default is dark. Add .light to switch to light theme.
if (storedTheme === 'light' || (!storedTheme && !prefersDark)) {
  document.documentElement.classList.add('light');
}
function applyThemeIcon() {
  const icon = $('#themeIcon');
  if (!icon) return;
  // Show moon when light (suggests you can switch to dark), sun when dark
  icon.className = document.documentElement.classList.contains('light') ? 'ri-moon-line' : 'ri-sun-line';
}
applyThemeIcon();
$('#themeToggle')?.addEventListener('click', () => {
  document.documentElement.classList.toggle('light');
  const isLight = document.documentElement.classList.contains('light');
  localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark');
  applyThemeIcon();
});

/* ===== Mobile menu ===== */
const hamburger = $('#hamburger');
const mobileMenu = $('#mobileMenu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    const expanded = mobileMenu.style.display === 'flex';
    mobileMenu.style.display = expanded ? 'none' : 'flex';
    mobileMenu.setAttribute('aria-hidden', String(expanded));
  });
  $$('#mobileMenu a').forEach(a => a.addEventListener('click', () => {
    mobileMenu.style.display = 'none';
    mobileMenu.setAttribute('aria-hidden', 'true');
  }));
}

/* ===== Year in footer ===== */
$('#year') && ($('#year').textContent = String(new Date().getFullYear()));

/* ===== Sticky header shadow ===== */
const header = $('.site-header');
let lastY = window.scrollY;
function onScroll() {
  if (!header) return;
  const add = window.scrollY > 8;
  header.style.boxShadow = add ? '0 6px 24px rgba(0,0,0,.25)' : 'none';
}
window.addEventListener('scroll', onScroll, { passive: true });

/* ===== Back to top ===== */
const toTop = $('#toTop');
if (toTop) {
  const toggleTop = () => {
    toTop.style.opacity = window.scrollY > 600 ? '1' : '0.0';
    toTop.style.pointerEvents = window.scrollY > 600 ? 'auto' : 'none';
  };
  window.addEventListener('scroll', toggleTop, { passive: true });
  toggleTop();
}

/* ===== Counter on view ===== */
function animateCounter(el, target, duration = 1400) {
  const start = 0;
  const startTime = performance.now();
  const isInt = Number.isInteger(Number(target));
  const decimals = isInt ? 0 : 1;
  function step(now) {
    const p = Math.min((now - startTime) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    const value = start + ease * (target - start);
    el.textContent = value.toFixed(decimals);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
const counters = $$('[data-counter]');
if (counters.length) {
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const target = parseFloat(e.target.getAttribute('data-target') || '0');
        animateCounter(e.target, target);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => io.observe(el));
}

/* ===== Billing switch ===== */
$('#billingSwitch')?.addEventListener('change', (e) => {
  const yearly = e.target.checked;
  $$('.price .amount').forEach(el => {
    const m = el.getAttribute('data-monthly');
    const y = el.getAttribute('data-yearly');
    el.textContent = yearly ? y : m;
  });
});

/* ===== FAQ accordion ===== */
$$('.accordion .item .trigger').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.item');
    if (!item) return;
    item.classList.toggle('open');
  });
});

/* ===== Vendors init ===== */
try { AOS.init({ duration: 700, once: true, easing: 'ease-out-cubic' }); } catch (e) {}
try {
  new Swiper('.testimonials-swiper', {
    loop: true,
    autoplay: { delay: 3500, disableOnInteraction: false },
    slidesPerView: 1,
    spaceBetween: 18,
    breakpoints: { 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } },
    pagination: { el: '.swiper-pagination', clickable: true },
  });
} catch (e) {}
try { VanillaTilt.init($$('.tilt'), { max: 10, speed: 400, glare: true, 'max-glare': 0.15 }); } catch (e) {}

/* ===== Contact form (mock) ===== */
const form = $('#contactForm');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.name || !data.email || !data.budget || !data.message) {
      toast('Please complete all fields.', 'error');
      return;
    }
    // Simulate async submit
    toast('Thanks! We will reach out within 24 hours.');
    form.reset();
  });
}

function toast(message, type = 'success') {
  const t = document.createElement('div');
  t.textContent = message;
  t.style.position = 'fixed';
  t.style.bottom = '22px';
  t.style.right = '22px';
  t.style.background = type === 'success' ? 'linear-gradient(135deg, #2bd576, #12d8fa)' : 'linear-gradient(135deg, #ff6b6b, #ff9b7b)';
  t.style.color = '#0b0c17';
  t.style.fontWeight = '800';
  t.style.padding = '12px 14px';
  t.style.borderRadius = '12px';
  t.style.boxShadow = '0 12px 30px rgba(0,0,0,.3)';
  t.style.zIndex = '1000';
  document.body.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 2200);
}