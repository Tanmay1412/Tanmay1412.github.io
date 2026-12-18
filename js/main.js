// theme toggle — remembers the choice in localStorage
const root = document.documentElement;
document.querySelector('.theme-toggle').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  localStorage.setItem('theme', next);
});

document.getElementById('year').textContent = new Date().getFullYear();

// underline the nav link for whichever section is on screen
const links = document.querySelectorAll('.site-nav a');
const sections = [...links].map(a => document.querySelector(a.getAttribute('href')));

const spy = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });

sections.forEach(s => s && spy.observe(s));

// ------------------------------------------------------------
// Scroll animations
// Content fades up slightly as it enters the viewport. Elements
// are only hidden once this script runs (the "js" class), so the
// page still shows everything if JavaScript fails.
// ------------------------------------------------------------
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add('js');

const revealTargets = document.querySelectorAll([
  '.section-heading',
  '.split > div',
  '.project',
  '.timeline .row',
  '.ruled-grid',
  '.plain-list li',
  '.sub',
  '.tag-list.loose',
  '.contact > *'
].join(','));

revealTargets.forEach(el => {
  el.classList.add('reveal');
  // stagger siblings a little so a list doesn't appear as one block
  const index = [...el.parentElement.children].indexOf(el);
  el.style.setProperty('--delay', Math.min(index, 5) * 70 + 'ms');
});

const onReveal = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in');
    onReveal.unobserve(entry.target);
  });
}, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 });

revealTargets.forEach(el => (reduceMotion ? el.classList.add('in') : onReveal.observe(el)));

// hero is visible straight away; let its lines draw in after load
requestAnimationFrame(() => document.querySelector('.hero').classList.add('in'));

// ------------------------------------------------------------
// Count-up for the profile numbers (2, 3, 8.3, 5)
// ------------------------------------------------------------
const stats = document.querySelector('.stats');

function countUp(el) {
  const target = parseFloat(el.textContent);
  const decimals = (el.textContent.split('.')[1] || '').length;
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
    el.textContent = (target * eased).toFixed(decimals);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

if (stats && !reduceMotion) {
  new IntersectionObserver((entries, obs) => {
    if (!entries[0].isIntersecting) return;
    stats.querySelectorAll('dt').forEach(countUp);
    obs.disconnect();
  }, { threshold: 0.6 }).observe(stats);
}

// ------------------------------------------------------------
// Header: reading-progress line + subtle shadow once scrolled
// ------------------------------------------------------------
const header = document.querySelector('.site-header');

function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  header.style.setProperty('--progress', max > 0 ? window.scrollY / max : 0);
  header.classList.toggle('scrolled', window.scrollY > 8);

  // near the bottom (or the page is shorter than the screen): show anything still hidden
  if (window.scrollY >= max - 40) {
    document.querySelectorAll('.reveal:not(.in)').forEach(el => el.classList.add('in'));
  }
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
