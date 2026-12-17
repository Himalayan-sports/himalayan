// Gallery: filtering, lightbox with keyboard support, click-to-load YouTube embeds.
const grid = document.querySelector('[data-gallery-grid]');

if (grid) {
  const items = [...grid.querySelectorAll('[data-gallery-item]')];
  const filtersForm = document.querySelector('[data-gallery-filters]');
  const status = document.querySelector('[data-filter-status]');
  const emptyMsg = document.querySelector('[data-gallery-empty]');
  const state = { sport: '', period: '', category: '' };

  const matches = (el) => {
    const d = el.dataset;
    if (state.sport && d.sport !== state.sport) return false;
    if (state.category && d.category !== state.category) return false;
    if (state.period) {
      const [kind, ...rest] = state.period.split(':');
      const value = rest.join(':');
      if (kind === 'year' && d.year !== value) return false;
      if (kind === 'event' && d.event !== value) return false;
    }
    return true;
  };

  const apply = () => {
    let shown = 0;
    items.forEach((el) => {
      const ok = matches(el);
      el.hidden = !ok;
      if (ok) shown += 1;
    });
    if (emptyMsg) emptyMsg.hidden = shown !== 0;
    if (status) status.textContent = `Showing ${shown} of ${items.length}`;
  };

  filtersForm?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter-value]');
    if (!btn) return;
    const group = btn.closest('[data-filter-group]');
    state[group.dataset.filterGroup] = btn.dataset.filterValue;
    group.querySelectorAll('[data-filter-value]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    apply();
  });

  // --- Click-to-load YouTube: nothing from YouTube loads until the button is pressed. ---
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-youtube-id]');
    if (!btn) return;
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(btn.dataset.youtubeId)}?autoplay=1`;
    frame.title = btn.dataset.title || 'Video';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.className = 'video-frame';
    btn.replaceWith(frame);
    frame.focus();
  });

  // --- Lightbox ---
  const dialog = document.querySelector('[data-lightbox-dialog]');
  if (dialog && typeof dialog.showModal === 'function') {
    const img = dialog.querySelector('[data-lightbox-img]');
    const caption = dialog.querySelector('[data-lightbox-caption]');
    let links = [];
    let index = 0;
    let opener = null;

    const visibleLinks = () => items.filter((el) => !el.hidden).map((el) => el.querySelector('[data-lightbox]')).filter(Boolean);
    const show = (i) => {
      index = (i + links.length) % links.length;
      const a = links[index];
      img.src = a.href;
      img.alt = a.dataset.title || '';
      caption.textContent = a.dataset.title || '';
      const single = links.length < 2;
      dialog.querySelectorAll('[data-lightbox-prev], [data-lightbox-next]').forEach((b) => (b.hidden = single));
    };

    grid.addEventListener('click', (e) => {
      const a = e.target.closest('[data-lightbox]');
      if (!a) return;
      e.preventDefault();
      opener = a;
      links = visibleLinks();
      show(links.indexOf(a));
      dialog.showModal();
      dialog.querySelector('[data-lightbox-close]').focus();
    });

    dialog.querySelector('[data-lightbox-close]').addEventListener('click', () => dialog.close());
    dialog.querySelector('[data-lightbox-prev]').addEventListener('click', () => show(index - 1));
    dialog.querySelector('[data-lightbox-next]').addEventListener('click', () => show(index + 1));
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    // Click on the dark background closes the viewer. Escape is handled by <dialog> itself.
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    // Return focus to the picture that was opened.
    dialog.addEventListener('close', () => {
      img.removeAttribute('src');
      opener?.focus();
    });
  }

  apply();
}
