# Google Sheets plan

One private Google Sheet is the database for everything private. It is **not** published to the web. A Google Apps Script web app is the only way the site reads or writes it. No code is described here, only structure.

## Tabs and columns

**Users**: `id, fullName, email, role, sport, team, status, createdAt`
- role: player | coach | admin. status: invited | active.
- A row is created with status `invited` when a join request is approved; it becomes `active` at the first successful sign-in.

**JoinRequests**: `id, createdAt, name, age, email, phone, sport, team, yearsPlayed, level, status, reviewedBy, notes`
- Status flow: `pending_review` -> `approved` or `rejected`.

**Training**: `id, sport, team, day, startTime, endTime, locationName, notes` (private)

**InternalMatches**: `id, sport, team, date, time, opponent, location, notes` (private)

**Events**: same shape as `src/data/events.json` (public).

**Achievements**: `id, title, sport, team, year, result, description, image` (same as `achievements.json`).

**Gallery**: `id, title, type, src, sport, year, event, category` (same as `gallery.json`).

**Settings**: key / value rows for site settings that admins can change.

**CoachSports** (coaches-to-sports mapping): `coachEmail, sport`. Used to decide which coach is notified and who may review requests for a sport. A coach may have more than one sport.

## How the static site calls Apps Script
- One web app URL (stored in `site.json` as `appsScriptUrl`).
- Every call is an HTTP POST with a JSON body containing an `action` field.
- Content-Type is `text/plain` so the browser sends no CORS preflight request.
- Actions: `joinRequest`, `listRequests`, `reviewRequest`, `login` (Google ID token), `getPrivateData`, `updateTraining`, `updateMatch`.
- `login` verifies the Google ID token, checks the email in Users, and returns a **short-lived session token**. Later actions send that token.
- **Every action checks the caller's role server-side.** `joinRequest` is the only action open to visitors.

## Notifications
When a join request is submitted, Apps Script emails the coach of the requested sport and the admin(s). All emails are in English.

## Limits
Free Gmail Apps Script accounts have quotas, including about **100 emails per day**. This is enough for join-request notifications at club scale, but sending should be kept to those notifications only. Other quotas (execution time, requests) also apply; check the current Google documentation.
