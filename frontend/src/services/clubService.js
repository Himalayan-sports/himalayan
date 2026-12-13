import { apiFetch } from './apiClient';

export const clubService = {
  getClubConfig() {
    return apiFetch('/club/config');
  },

  updateClubConfig(partialConfig) {
    return apiFetch('/club/config', {
      method: 'PUT',
      body: JSON.stringify(partialConfig),
    });
  },

  getSports() {
    return apiFetch('/sports');
  },

  getSportBySlug(slug) {
    // -> { sport, coaches, events }
    return apiFetch(`/sports/${slug}`);
  },

  getEvents() {
    return apiFetch('/sports/events');
  },
};
