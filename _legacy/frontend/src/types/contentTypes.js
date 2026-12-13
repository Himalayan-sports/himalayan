// Shapes for dynamic content that will later be managed by admin.
// Kept as JSDoc typedefs so editors still autocomplete after the JS migration.

/**
 * @typedef {Object} SportData
 * @property {string} id
 * @property {string} name
 * @property {string} slug
 * @property {string} description       full description
 * @property {string} shortDescription  for cards
 * @property {string} image             hero/card image URL
 * @property {string} icon              smaller icon for regular cards
 * @property {boolean} featured
 * @property {number} priority          lower number = higher priority
 */

/**
 * @typedef {Object} EventData
 * @property {string} id
 * @property {string} [sportId]  optional – link to a sport
 * @property {string} title
 * @property {string} date       ISO date string
 * @property {string} location
 * @property {string} description
 */

/**
 * @typedef {Object} GalleryItemData
 * @property {string} id
 * @property {string} [sportId]
 * @property {string} title
 * @property {string} image
 * @property {string} category   e.g. "match", "training", "community"
 */

/**
 * @typedef {Object} CoachData
 * @property {string} id
 * @property {string} [sportId]
 * @property {string} name
 * @property {string} role
 * @property {string} image
 * @property {string} description
 */

export {};
