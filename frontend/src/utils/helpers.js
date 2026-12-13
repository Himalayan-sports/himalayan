/**
 * Formats an ISO date string as "10 October 2026".
 * @param {string} isoDate
 */
export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Formats an ISO date string as "10/10/2026".
 * @param {string} isoDate
 */
export function formatShortDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('en-GB');
}

/**
 * Joins truthy class name fragments, dropping falsy ones.
 * @param  {...(string|false|null|undefined)} classes
 */
export function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}
