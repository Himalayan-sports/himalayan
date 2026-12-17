# Google Sheets plan

One private Google Sheet is the database for everything private. It is **not** published to the web. A Google Apps Script web app is the only way the site reads or writes it. No code is described here, only structure.

## Tabs and columns

**Users**: `id, fullName, email, role, sport, team, status, createdAt`
- role: player | coach | admin. status: invited | active | disabled (`disabled` blocks sign-in and removes access at once).
- sport is a sport slug (`football`, `volleyball-men`, `volleyball-women`, `kids-football`); team is `red`, `blue` or `no-preference`.
- A row is created with status `invited` when a join request is approved; it becomes `active` at the first successful sign-in.

**JoinRequests**: `id, createdAt, name, age, email, phone, sport, team, yearsPlayed, level, status, reviewedBy, notes, reviewedAt`
- Status flow: `pending_review` -> `approved` or `rejected`; a request is reviewed once. `reviewedBy` is the reviewer's email, `reviewedAt` the time (`yyyy-MM-ddTHH:mm:ss`, Helsinki time).
- sport: `football`, `volleyball-men` or `volleyball-women`. team: `red`, `blue` or `no-preference`. level: `beginner`, `intermediate` or `advanced`.

**Training**: `id, sport, team, day, startTime, endTime, locationName, notes` (private). team `red`, `blue` or empty (all teams of the sport); day is Monday to Sunday; times `HH:mm`.

**InternalMatches**: `id, sport, team, date, time, opponent, location, notes` (private). date `YYYY-MM-DD`, time `HH:mm`. Matches older than 14 days are not returned.

**Events**: same shape as `src/data/events.json` (public).

**Achievements**: `id, title, sport, team, year, result, description, image` (same as `achievements.json`).

**Gallery**: `id, title, type, src, sport, year, event, category` (same as `gallery.json`).

**Settings**: key / value rows for site settings that admins can change.

**CoachSports** (coaches-to-sports mapping): `coachEmail, sport`. Used to decide which coach is notified and who may review requests for a sport. A coach may have more than one sport.

## How the static site calls Apps Script
- One web app URL (stored in `site.json` as `appsScriptUrl`).
- Every call is an HTTP POST with a JSON body containing an `action` field.
- Content-Type is `text/plain` so the browser sends no CORS preflight request.
- Actions: `joinRequest`, `login` (Google ID token), `me`, `logout`, `listRequests`, `reviewRequest`, `getPrivateData`, `updateTraining`, `updateMatch`. Examples are in [apps-script-api.md](apps-script-api.md).
- `login` verifies the Google ID token, checks the email in Users, and returns a **session token that lasts 6 hours** (kept in the script cache; it is never written to the Sheet). Later actions send that token.
- **Every action checks the caller's role server-side.** `joinRequest` is the only action open to visitors.

## Notifications
When a join request is submitted, Apps Script sends one email to the coach(es) of the requested sport and the admin(s) (in BCC). When a request is approved, the player gets one email telling them to sign in with the Google account of that email. Rejected requests are not emailed. All emails are in English.

## Limits
Free Gmail Apps Script accounts have quotas, including about **100 emails per day**. This is enough for join-request notifications at club scale, but sending should be kept to those notifications only. Other quotas (execution time, requests) also apply; check the current Google documentation.
