const db = require('../config/db');

// Maps the flat `club_profile` row (id=1) into the nested shape the
// frontend's ClubConfig expects.
function toClubConfig(row) {
  return {
    clubName: row.club_name,
    logoUrl: row.logo_url,
    colors: {
      primary: row.color_primary,
      secondary: row.color_secondary,
    },
    hero: {
      welcomeText: row.hero_welcome_text,
      intro: row.hero_intro,
      ctaLabel: row.hero_cta_label,
      bgType: 'none',
      bgValue: null,
    },
    navigation: {
      mainLinks: [
        { label: 'Home', href: '/' },
        { label: 'Gallery', href: '/gallery' },
        { label: 'Login', href: '/login' },
      ],
      showSports: true,
    },
    footer: { html: row.footer_html },
    sports: { enabledCategories: [] },
    community: {
      introductionTitle: row.community_title,
      introductionText: row.community_text,
      introductionSubtext: row.community_subtext,
    },
    communityCTA: {
      title: row.cta_title,
      text: row.cta_text,
      buttonLabel: row.cta_button_label,
    },
  };
}

const ClubProfile = {
  get() {
    const row = db.prepare('SELECT * FROM club_profile WHERE id = 1').get();
    return row ? toClubConfig(row) : null;
  },

  update(fields) {
    const current = db.prepare('SELECT * FROM club_profile WHERE id = 1').get();
    if (!current) throw new Error('club_profile row is missing — run database seed first');

    // eslint-disable-next-line no-unused-vars
    const { id, ...currentWithoutId } = current;
    const next = { ...currentWithoutId, ...fields };
    db.prepare(
      `UPDATE club_profile SET
        club_name=@club_name, logo_url=@logo_url,
        color_primary=@color_primary, color_secondary=@color_secondary,
        hero_welcome_text=@hero_welcome_text, hero_intro=@hero_intro, hero_cta_label=@hero_cta_label,
        footer_html=@footer_html, community_title=@community_title, community_text=@community_text,
        community_subtext=@community_subtext, cta_title=@cta_title, cta_text=@cta_text, cta_button_label=@cta_button_label
      WHERE id = 1`
    ).run(next);

    return ClubProfile.get();
  },
};

module.exports = ClubProfile;
