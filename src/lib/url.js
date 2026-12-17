// Base-aware URL helpers. The site is served under a base path (see astro.config.mjs),
// so every internal link, image and asset must go through url().
const base = import.meta.env.BASE_URL.replace(/\/+$/, '');

// url('/gallery') -> '/himalayan/gallery'. External and mailto/tel links pass through untouched.
export function url(path = '/') {
  if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path)) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}` || '/';
}

// True when the current page matches a link (exact for Home, prefix for the rest).
export function isActive(pathname, href) {
  const strip = (p) => p.replace(/\/+$/, '') || '/';
  const here = strip(pathname);
  const target = strip(url(href));
  return target === strip(url('/')) ? here === target : here === target || here.startsWith(`${target}/`);
}
