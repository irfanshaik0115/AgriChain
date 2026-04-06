// Scroll reveal
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.glass-card, .section-title, .section-sub, .section-label, .timeline-connector')
  .forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });

// Navbar stays liquid glass — no darkening on scroll

// ── DARK MODE TOGGLE (handled by theme.js) ──

// Staggered card animation
document.querySelectorAll('.about-grid .glass-card, .products-grid .glass-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 0.08}s`;
});
