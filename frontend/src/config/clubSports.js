import { clubSportsDefaults } from './defaults/clubSports';

export { clubSportsDefaults as clubSports };

export function getSportBySlug(slug) {
  return clubSportsDefaults.find((s) => s.slug === slug);
}
