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
- The site sends Google's ID token to Apps Script. Apps Script verifies it and checks the email in the Users sheet.
- The display name is the full name stored in the Users sheet.
- When a join request is approved, a user row is created with status `invited`. It becomes `active` at the first successful sign-in.

## Private vs public data (rule)
The following is **PRIVATE**:
- training days and times
- training locations
- internal matches
- friendly matches
- unannounced tournaments

Private data **must never** be in any committed file (JSON, markdown, code, comments) or in a public or published Google Sheet. It lives only in the private Google Sheet and is returned by Apps Script only to a signed-in user whose role allows it.

Public data (sports descriptions, coaches' names, announced events, achievements, gallery) lives in `src/data/*.json`.
