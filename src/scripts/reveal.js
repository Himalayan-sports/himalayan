// Scroll-reveal. Content is visible by default; this script only adds the hidden "pending"
// state to sections below the fold, then reveals them when they scroll into view.
const items = document.querySelectorAll('[data-reveal]');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (items.length && 'IntersectionObserver' in window && !reduce) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.05 }
  );
  items.forEach((el) => {
    // Anything already on screen stays as it is; only content further down fades in.
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add('reveal-pending');
    observer.observe(el);
  });
}
