// src/config/clubConfig.js
// Composes the static, build-time defaults from the smaller config
// modules (clubTheme, clubNavigation, clubSettings) plus copy that's
// specific to this club. Shape documented in src/types/clubTypes.js.
//
// This is what ClubContext falls back to when the backend API isn't
// reachable, so the public site always renders even with no server running.
import { clubTheme } from './clubTheme';
import { clubNavigation } from './clubNavigation';
import { clubSettings } from './clubSettings';

export const clubDefaults = {
  clubName: 'Club',
  logoUrl: '/club-logo-placeholder.svg',
  colors: clubTheme.colors,
  hero: {
    welcomeText: 'Welcome to our Club',
    intro: 'We are a community of sports enthusiasts. Join us to play, learn, and grow.',
    ctaLabel: 'Join Us',
    bgType: 'none',
    bgValue: null,
  },
  navigation: clubNavigation,
  footer: {
    html: '<p>© Club. All rights reserved.</p>',
  },
  sports: clubSettings.sports,
  community: {
    introductionTitle: 'More than a club',
    introductionText:
      'We are a place where friendships grow, skills develop, and everyone – from 6 to 60 – finds their sporting home.',
    introductionSubtext:
      'Join over 500 members across 4 sports in our inclusive, family‑oriented community.',
  },
  communityCTA: {
    title: 'Become part of our sports family',
    text: 'Whether you want to compete, learn, or just have fun – there is a place for you at the Club. Sign up today and discover your new sporting home.',
    buttonLabel: 'Join Us Now',
  },
};
