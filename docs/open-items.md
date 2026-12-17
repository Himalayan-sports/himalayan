# Open items

Information that is missing or needs a decision. Data files hold empty values for these until supplied.

## Content still needed
- **Hero wording:** "Together we train, together we win, together we shine" was not found anywhere in `_legacy/`. It is used as `site.json` `tagline` from the brief. `hero.welcomeText`, `hero.intro` and `hero.ctaLabel` were copied from `_legacy` (`clubConfig.js`) and are generic ("Welcome to our Club"). Confirm the final hero wording.
- **Hero background:** `hero.mode` is "color"; `hero.image` and `hero.video` are empty.
- **Logo:** `/club-logo-placeholder.svg` is a placeholder. Real logo needed.
- **Backend:** `appsScriptUrl` and `googleClientId` are empty until the Apps Script backend exists (Phase 4).
- **Kids Football:** `description`, coaches and teams are empty (admin will add).
- **Football:** no description of teams beyond "red and blue"; no tournament names or years given.
- **Volleyball Men / Women:** no coaches provided; Women's team notes are empty; Men's has no minimum age.
- **Coaches:** only Sudarshan Bhandari (football) is listed. His photo and description are empty. Other coaches not provided.
- **Events:** `events.json` is empty; site shows achievements when there are no upcoming events.
- **Achievements:** `achievements.json` is empty. Real results (title, sport, team, year, result) needed. Shape is in README.
- **Gallery:** items are placeholders copied from `_legacy` (SVGs now in `public/images/`). `year` and `event` are empty, except "Family day 2025" (year taken from its title). Real photos and videos needed.
- **Footer:** copyright text has no year; confirm wording. Footer links only the privacy page.
- **Sport images/icons:** placeholder SVGs from `_legacy`, with no image for the coach.

## Decisions made (please confirm)
- Legacy gallery categories (match, training, community, team) were mapped to the new set: sport items -> "sport"; "Clubhouse renovation" and "Family day 2025" -> "event".
- `site.json` `theme` also keeps the legacy `accent` colour (#F59E0B) next to primary and secondary.
- Neutral, tint, success and error colours in `theme.css` are new (the legacy had only red, blue, amber); they use standard Tailwind-style values.
- Legacy site said "ages 6–12" for Kids Football and "500 members" claims; these were NOT carried over (the brief says 6 to 16).

## Added in Steps 4 to 8
- **Coach roles:** coaches for Kids Football, Volleyball Men and Volleyball Women are not provided.
- **Coach-to-sport mapping:** which coach maps to which sport (needed for the CoachSports tab and notifications).
- **Kids Football:** description (admin will add).
- **Achievements:** list with names, years and results.
- **Logo and photos:** real club logo and real photos.
- **Privacy text:** final review of the draft in `privacy-notes.md` by the club, including retention period.
- **Google Cloud OAuth client ID:** create one with authorised JavaScript origin `https://himalayan-sports.github.io`, then fill `googleClientId`.
- **Apps Script URL:** deploy the web app, then fill `appsScriptUrl`.
- **Junior contact:** optional WhatsApp contact for juniors (not to be shown on the site unless the club decides otherwise).
- **Hero wording:** confirm that "Welcome to our Club" and the short intro line ("We are a community of sports enthusiasts. Join us to play, learn, and grow.") are the wording the club wants.
- **Admin emails:** which admin address(es) receive join-request emails.
