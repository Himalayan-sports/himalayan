# Roles and access

## Roles
There are four roles only: **Visitor**, **Player**, **Coach**, **Admin**.

- There are **no minors in the system** and **no guardian role**. Junior players are guided by coaches outside the website.
- **Visitor**: anyone, not signed in. Sees the public pages and can submit a join request (adults 18+ only).
- **Player**: signs in with Google. Sees the private training schedule, locations, upcoming tournaments and friendly matches for their own sport and team.
- **Coach**: sees everything a player sees. Also edits training times and internal matches for their own sport, views join requests for their sport, and approves or rejects them.
- **Admin**: full access, including users, roles, sports, events, achievements, gallery and join requests.

## Permission matrix

| Action | Visitor | Player | Coach | Admin |
|---|---|---|---|---|
| View public pages (home, sports, gallery, privacy) | yes | yes | yes | yes |
| Submit a join request (18+) | yes | yes | yes | yes |
| Sign in with Google | no (needs a Users row) | yes | yes | yes |
| View private training schedule, locations, tournaments, friendly matches | no | own sport and team | own sport | all |
| Edit training times | no | no | own sport | all |
| Edit internal matches | no | no | own sport | all |
| View join requests | no | no | own sport | all |
| Approve or reject join requests | no | no | own sport | all |
| Manage users and roles | no | no | no | yes |
| Manage sports, events, achievements, gallery | no | no | no | yes |

Every action is checked **on the server** (Apps Script) against the caller's role. Hiding a button on the site is never enough.

## Authentication
- Google sign-in (Google Identity Services). **No passwords are stored.**
- The site sends Google's ID token to Apps Script (action `login`). The session lasts 6 hours; every later request re-checks the Users sheet, so a disabled user or changed role takes effect at once.
- Apps Script verifies the token and checks the email in the Users sheet.
- The display name is the full name stored in the Users sheet.
- When a join request is approved (by the coach of that sport or an admin, in the members area), a Users row is created with role `player` and status `invited`. If the person already has a row it is reused; coach and admin rows keep their role.
- Users, roles, coaches (CoachSports), sports, events, achievements and gallery are managed **directly in the Sheet** by the admin; there are no backend actions for them.
- Set `status` to `disabled` to remove access.
- A player sees training and matches for their own sport and team (rows with an empty team are for every team of the sport). A player whose team is `no-preference` therefore sees only the all-teams rows until an admin sets a team in Users.
- The Users row becomes `active` at the first successful sign-in.

## Private vs public data (rule)
The following is **PRIVATE**:
- training days and times
- training locations
- internal matches
- friendly matches
- unannounced tournaments

Private data **must never** be in any committed file (JSON, markdown, code, comments) or in a public or published Google Sheet. It lives only in the private Google Sheet and is returned by Apps Script only to a signed-in user whose role allows it.

Public data (sports descriptions, coaches' names, announced events, achievements, gallery) lives in `src/data/*.json`.
