# Apps Script API

One web app URL. Every call is `POST` with a JSON body and `Content-Type: text/plain`. Every response is JSON `{ "ok": true, "data": ... }` or `{ "ok": false, "error": "message" }`. Errors are short and generic. All emails and names below are fake.

Actions other than `joinRequest` and `login` need `"sessionToken"` in the body. The role is checked on the server for every action. Sessions last 6 hours; a missing or expired session returns `{ "ok": false, "error": "Please sign in again." }`.

`GET` on the URL returns `{ "ok": true, "service": "hsc" }`.

## joinRequest (public)
```json
{ "action": "joinRequest", "name": "Test Player", "age": 25, "email": "test.player@example.invalid",
  "phone": "+358 40 000 0000", "sport": "football", "team": "red", "yearsPlayed": 3,
  "level": "beginner", "consent": true, "website": "" }
```
Response: `{ "ok": true }`. Under 18: `{ "ok": false, "error": "This form is for players aged 18 and over. For junior players, please contact the club officials." }`. `sport` is `football`, `volleyball-men` or `volleyball-women`; `team` is `red`, `blue` or `no-preference`; `level` is `beginner`, `intermediate` or `advanced`. A filled `website` (honeypot), or a second pending request for the same email and sport, also returns `{ "ok": true }` and saves nothing. Maximum 5 requests per email per day.

## login (public)
```json
{ "action": "login", "idToken": "<Google ID token>" }
```
```json
{ "ok": true, "sessionToken": "<long random token>",
  "data": { "sessionToken": "<same token>", "name": "Test Player", "role": "player",
            "sports": ["football"], "memberships": [{ "sport": "football", "team": "red" }] } }
```
`sessionToken` is at the top level because `src/scripts/auth.js` reads it there. Unknown or disabled accounts get `{ "ok": false, "error": "This Google account has not been approved yet." }`. The first successful sign-in changes `invited` to `active`.

## me
```json
{ "action": "me", "sessionToken": "<token>" }
```
`{ "ok": true, "data": { "name": "Test Player", "role": "player", "sports": ["football"], "memberships": [{ "sport": "football", "team": "red" }] } }`

## logout
```json
{ "action": "logout", "sessionToken": "<token>" }
```
`{ "ok": true }`

## listRequests (coach: own sports, admin: all)
```json
{ "action": "listRequests", "sessionToken": "<token>" }
```
```json
{ "ok": true, "data": { "requests": [
  { "id": "req_0123456789ab", "createdAt": "2026-01-05T18:30:00", "name": "Test Player", "age": 25,
    "email": "test.player@example.invalid", "phone": "+358 40 000 0000", "sport": "football",
    "team": "red", "yearsPlayed": 3, "level": "beginner", "status": "pending_review",
    "reviewedBy": "", "reviewedAt": "" } ] } }
```
Pending requests are always listed; reviewed ones only for 60 days. Pending first, newest first.

## reviewRequest (coach: own sports, admin: all)
```json
{ "action": "reviewRequest", "sessionToken": "<token>", "requestId": "req_0123456789ab",
  "decision": "approve", "note": "Welcome" }
```
`decision` is `approve` or `reject`; `note` is optional (max 300 characters). Response `{ "ok": true }`. Approve creates (or updates) the Users row with role `player`, status `invited` and emails the player; reject emails nobody. A request can be reviewed once (`"This request has already been reviewed."`). Existing coach and admin rows keep their role, sport and team. Only an admin can re-enable a disabled user by approving.

## getPrivateData (any signed-in role)
```json
{ "action": "getPrivateData", "sessionToken": "<token>" }
```
```json
{ "ok": true, "data": {
  "training": [ { "id": "trn_0123456789ab", "sport": "football", "team": "red", "day": "Monday",
                  "startTime": "18:00", "endTime": "19:30", "locationName": "Test Hall", "notes": "" } ],
  "matches": [ { "id": "mat_0123456789ab", "sport": "football", "team": "red", "date": "2026-07-01",
                 "time": "19:00", "opponent": "Test Opponent", "location": "Test Hall", "notes": "" } ] } }
```
Player: own sport, and own team (rows with an empty team are for every team). Coach: all rows of own sports. Admin: everything. Training is sorted by weekday and start time. Matches: upcoming first, then past ones; matches older than 14 days are hidden.

## updateTraining (coach: own sports, admin: all)
```json
{ "action": "updateTraining", "sessionToken": "<token>", "op": "add", "sport": "football", "team": "red",
  "day": "monday", "startTime": "18:00", "endTime": "19:30", "locationName": "Test Hall", "notes": "" }
```
`op` is `add`, `edit` (also send `"id"`) or `delete` (only `"id"` needed). `team` is `red`, `blue` or empty (all teams). `day` is monday to sunday. Times are `HH:mm`, end after start. `locationName` is required (max 100), `notes` max 300. Values may not start with `=`, `+`, `-` or `@`. The sport of an existing row cannot be changed. Response `{ "ok": true, "data": { "id": "trn_0123456789ab" } }` (`delete` returns `{ "ok": true }`). Touching another sport's row returns `{ "ok": false, "error": "You do not have access to this." }`.

## updateMatch (coach: own sports, admin: all)
```json
{ "action": "updateMatch", "sessionToken": "<token>", "op": "edit", "id": "mat_0123456789ab", "sport": "football",
  "team": "red", "date": "2026-07-01", "time": "19:00", "opponent": "Test Opponent", "location": "Test Hall", "notes": "" }
```
Same rules as `updateTraining`. `date` is `YYYY-MM-DD`, `time` is `HH:mm`, `opponent` is optional (max 100), `location` is required (max 100).

## Errors
`Unknown action.`, `Please check the form and try again.`, `Please sign in again.`, `You do not have access to this.`, `Too many requests. Please try again tomorrow or contact the club.`, `The service is busy. Please try again in a moment.`, `Something went wrong. Please try again later.`

User management (users, roles, coaches, sports, events, achievements, gallery) is done directly in the Sheet; there are no actions for it.
