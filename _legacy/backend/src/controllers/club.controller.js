const { ApiError } = require('../middleware/error.middleware');
const ClubProfile = require('../models/ClubProfile');

function getConfig(req, res, next) {
  try {
    const config = ClubProfile.get();
    if (!config) throw new ApiError(404, 'Club profile not seeded yet');
    res.json(config);
  } catch (err) {
    next(err);
  }
}

// Accepts the same nested shape getConfig returns and flattens it back
// onto the club_profile row. Admin-only (see routes).
function updateConfig(req, res, next) {
  try {
    const b = req.body || {};
    const fields = {};
    if (b.clubName !== undefined) fields.club_name = b.clubName;
    if (b.logoUrl !== undefined) fields.logo_url = b.logoUrl;
    if (b.colors?.primary !== undefined) fields.color_primary = b.colors.primary;
    if (b.colors?.secondary !== undefined) fields.color_secondary = b.colors.secondary;
    if (b.hero?.welcomeText !== undefined) fields.hero_welcome_text = b.hero.welcomeText;
    if (b.hero?.intro !== undefined) fields.hero_intro = b.hero.intro;
    if (b.hero?.ctaLabel !== undefined) fields.hero_cta_label = b.hero.ctaLabel;
    if (b.footer?.html !== undefined) fields.footer_html = b.footer.html;
    if (b.community?.introductionTitle !== undefined) fields.community_title = b.community.introductionTitle;
    if (b.community?.introductionText !== undefined) fields.community_text = b.community.introductionText;
    if (b.community?.introductionSubtext !== undefined) fields.community_subtext = b.community.introductionSubtext;
    if (b.communityCTA?.title !== undefined) fields.cta_title = b.communityCTA.title;
    if (b.communityCTA?.text !== undefined) fields.cta_text = b.communityCTA.text;
    if (b.communityCTA?.buttonLabel !== undefined) fields.cta_button_label = b.communityCTA.buttonLabel;

    res.json(ClubProfile.update(fields));
  } catch (err) {
    next(err);
  }
}

module.exports = { getConfig, updateConfig };
