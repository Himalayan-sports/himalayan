import { apiFetch } from './apiClient';

export const galleryService = {
  getGalleryItems() {
    return apiFetch('/gallery');
  },

  getGalleryBySport(sportId) {
    return apiFetch(`/gallery/sport/${sportId}`);
  },
};
