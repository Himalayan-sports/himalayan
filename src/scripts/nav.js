// Bottom navigation: the "More" sheet (a <details> element) and active states.
const more = document.querySelector('.bottom-nav details');

if (more) {
  const close = () => more.removeAttribute('open');
  // Close when tapping outside, pressing Escape, or choosing a link.
  document.addEventListener('click', (e) => {
    if (more.open && !more.contains(e.target)) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && more.open) {
      close();
      more.querySelector('summary')?.focus();
    }
  });
  more.addEventListener('click', (e) => {
    if (e.target.closest('a')) close();
  });
}

// Safety net for active states: mark the link that matches the current page if the
// server-rendered state is missing (for example after a trailing-slash difference).
const here = location.pathname.replace(/\/+$/, '') || '/';
document.querySelectorAll('.bottom-nav a, .navbar__nav a').forEach((a) => {
  const path = new URL(a.href, location.href).pathname.replace(/\/+$/, '') || '/';
  if (path === here && !a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page');
});
