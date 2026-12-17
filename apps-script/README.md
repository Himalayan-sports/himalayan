# Apps Script backend

Google Apps Script web app for the club site. Copy the `.gs` files and `appsscript.json` into a script project bound to the private Google Sheet.

## Setup
1. Create the Sheet, open Extensions > Apps Script, paste the files (enable "Show appsscript.json" to paste the manifest).
2. Project Settings > Script Properties: add `GOOGLE_CLIENT_ID` (the Google sign-in client ID) and `SITE_URL` (the site address, no trailing slash). `SPREADSHEET_ID` is only needed if the script is not bound to the Sheet.
3. Run `setupSheet()` (safe to repeat), then add the first admin row in `Users` (role `admin`, status `invited`) and run `checkSetup()`.
4. Run `runTests()` to check the pure helpers.
5. Deploy > New deployment > Web app (execute as you, access anyone). Put the web app URL in `site.json` `appsScriptUrl`.

## Actions
`joinRequest` and `login` are public. All others need `sessionToken` in the JSON body: `me`, `logout`, `listRequests`, `reviewRequest`, `getPrivateData`, `updateTraining`, `updateMatch`. See `docs/apps-script-api.md`. Full setup: `docs/apps-script-setup.md`.
