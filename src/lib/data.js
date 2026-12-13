// Single place that reads the JSON files in src/data/. Pages and components import from here only.
import site from '../data/site.json';
import navigation from '../data/navigation.json';
import sports from '../data/sports.json';
import coaches from '../data/coaches.json';
import events from '../data/events.json';
import gallery from '../data/gallery.json';

export const getSite = () => site;
export const getNavigation = () => navigation;
export const getSports = () => sports;
export const getCoaches = () => coaches;
export const getEvents = () => events;
export const getGallery = () => gallery;
