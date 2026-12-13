// Shape of the club configuration object (see src/config/clubConfig.js).

/**
 * @typedef {Object} NavigationLink
 * @property {string} label
 * @property {string} href
 */

/**
 * @typedef {Object} HeroConfig
 * @property {string} welcomeText
 * @property {string} intro
 * @property {string} ctaLabel
 * @property {'none'|'image'|'video'} bgType
 * @property {string|null} bgValue
 */

/**
 * @typedef {Object} FooterConfig
 * @property {string} html
 */

/**
 * @typedef {Object} ClubConfig
 * @property {string} clubName
 * @property {string} logoUrl
 * @property {{ primary: string, secondary: string }} colors
 * @property {HeroConfig} hero
 * @property {{ mainLinks: NavigationLink[], showSports: boolean }} navigation
 * @property {FooterConfig} footer
 * @property {{ enabledCategories: string[] }} sports
 * @property {{ introductionTitle?: string, introductionText?: string, introductionSubtext?: string }} [community]
 * @property {{ title: string, text: string, buttonLabel: string }} [communityCTA]
 */

export {};
