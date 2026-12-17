// Single place that reads the JSON files in src/data/. Pages and components import from here only.
import site from '../data/site.json';
import navigation from '../data/navigation.json';
import sports from '../data/sports.json';
import coaches from '../data/coaches.json';
import events from '../data/events.json';
import gallery from '../data/gallery.json';
import achievements from '../data/achievements.json';

export const getSite = () => site;
export const getNavigation = () => navigation;
export const getSports = () => [...sports].sort((a, b) => a.priority - b.priority);
export const getCoaches = () => coaches;
export const getEvents = () => events;
export const getGallery = () => gallery;
export const getAchievements = () => achievements;

export const getSport = (idOrSlug) => sports.find((s) => s.slug === idOrSlug || s.id === idOrSlug);
export const getCoachesForSport = (sport) =>
  (sport.coachIds || []).map((id) => coaches.find((c) => c.id === id)).filter(Boolean);

// A sport is for juniors when its maximum age is below 18. Juniors are never in the
// system: there is no join form for them, only contact with the club.
export const isJunior = (sport) => sport.maxAge !== null && sport.maxAge !== undefined && sport.maxAge < 18;
// Sports an adult can send a join request for.
export const getJoinableSports = () => getSports().filter((s) => !isJunior(s));

// Events from today on (evaluated at build time), soonest first.
export const getUpcomingEvents = () => {
  const today = new Date().toISOString().slice(0, 10);
  return events.filter((e) => (e.endDate || e.date || '') >= today).sort((a, b) => a.date.localeCompare(b.date));
};
export const getEventsForSport = (slug) => getUpcomingEvents().filter((e) => e.sport === slug);

export const getAchievementsForSport = (slug) => achievements.filter((a) => a.sport === slug);
export const getGalleryForSport = (slug) => gallery.filter((g) => g.sport === slug);

// Navigation: static links from navigation.json, with the sports (from sports.json) after Home.
export function getNavLinks() {
  const [first, ...rest] = navigation.links;
  const sportLinks = getSports().map((s) => ({ label: s.name, href: `/sports/${s.slug}`, sport: true }));
  return [first, ...sportLinks, ...rest];
}

// Age text for a sport, or '' when no age limit is set.
export function ageText(sport) {
  const { minAge, maxAge } = sport;
  if (minAge && maxAge) return `Ages ${minAge} to ${maxAge}`;
  if (minAge) return `Ages ${minAge} and over`;
  if (maxAge) return `Up to age ${maxAge}`;
  return '';
}

// YouTube id from a watch / short / embed URL, or '' when the URL is not YouTube.
export function youtubeId(src = '') {
  const m = src.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m ? m[1] : '';
}

// Gallery items whose src is empty or an .svg drawing are placeholders (real photos are jpg/png/webp).
export const isPlaceholder = (item) => !item.src || /\.svg(\?|$)/i.test(item.src);

export const telHref = (phone = '') => `tel:${phone.replace(/[^+\d]/g, '')}`;
