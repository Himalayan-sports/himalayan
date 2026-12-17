# Apps Script setup guide (for beginners)

This guide sets up the private backend of the club website: a Google Sheet (the database) and a small Google Apps Script program that the website talks to. Use the **club Google account** for every step, not a personal one. Allow about 45 minutes.

## 1. Create the Sheet
1. Sign in to the club Google account and open <https://sheets.google.com>.
2. Click **Blank spreadsheet**.
3. Click the title "Untitled spreadsheet" at the top left and rename it to **HSC Database**.

## 2. Add the code
1. In the Sheet, click **Extensions**, then **Apps Script**. A new tab opens with a file called `Code.gs`.
2. Turn on the manifest file: click the gear icon (**Project Settings**) on the left and tick **Show "appsscript.json" manifest file in editor**. Go back to the editor (the `<>` icon).
3. In the repository folder `apps-script/`, open each file and copy its contents:
   - `Code.gs` already exists. Rename it to `Config` (click the three dots next to it, then **Rename**) and paste the contents of `Config.gs` into it.
   - For every other `.gs` file (`Setup`, `Main`, `Utils`, `Auth`, `Users`, `Email`, `Requests`, `PrivateData`, `Training`, `Matches`, `Tests`): click the **+** next to **Files**, choose **Script**, type the name without `.gs`, press Enter, delete the empty function that appears and paste the file contents.
   - Open `appsscript.json` in the file list and replace everything in it with the contents of `apps-script/appsscript.json`.
4. Click the **Save** icon (disk). The order of the files in the list does not matter; the code works whichever file loads first.

## 3. Create the tabs (run `setupSheet`)
1. At the top, in the function drop-down choose **setupSheet** and click **Run**.
2. A window asks for permission. Click **Review permissions**, choose the club account, and approve.
3. You will see **"Google hasn't verified this app"**. This is normal: it is your own script and Google only verifies public apps. Click **Advanced**, then **Go to (project name) (unsafe)**, then **Allow**.
4. When it finishes, look at the Sheet: it now has the tabs Users, JoinRequests, Training, InternalMatches, Events, Achievements, Gallery, Settings and CoachSports. It is safe to run `setupSheet` again; it never deletes data.

## 4. Fill in the Sheet
Type the real emails only in the Sheet, never in the website code. Use lower-case emails.
1. **Users** tab, first free row: `id` = `usr_admin1` (any unique text), `fullName`, `email` (the first admin's Google account), `role` = `admin`, `status` = `active`.
2. For each coach: add a row in **Users** with `role` = `coach`, `status` = `invited`, and a row in **CoachSports** with `coachEmail` and `sport` (`football`, `volleyball-men`, `volleyball-women` or `kids-football`). A coach with two sports gets two CoachSports rows.
3. Run `checkSetup` (same way as `setupSheet`). Click **Execution log** at the bottom. It should say **Setup OK** once the Script Properties (step 6) are also done.

## 5. Create the Google sign-in client ID
1. Open <https://console.cloud.google.com> with the club account and create a **New project** (for example "HSC website").
2. Go to **APIs & Services**, then **OAuth consent screen**. Choose **External**, fill in the app name, support email and developer email, and save. (Google's newer screen is called "Google Auth Platform"; follow its prompts for the same information.)
3. Go to **Credentials**, **Create credentials**, **OAuth client ID**. Application type: **Web application**.
4. Under **Authorised JavaScript origins** add `https://himalayan-sports.github.io` (no path, no trailing slash).
5. Click **Create** and copy the **Client ID** (it ends in `.apps.googleusercontent.com`). You do not need the client secret.
6. If the consent screen is in "Testing" mode, add each person's Google email under **Test users**, or click **Publish app** so that any Google account can sign in. Only people listed in the Users tab can actually get in.

## 6. Script Properties
In Apps Script, **Project Settings**, scroll to **Script Properties**, click **Add script property** and add:

| Property | Value |
|---|---|
| `GOOGLE_CLIENT_ID` | the client ID from step 5 |
| `SITE_URL` | `https://himalayan-sports.github.io/himalayan/members/` |

Click **Save script properties**.

## 7. Deploy
1. Click **Deploy**, then **New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. **Execute as**: **Me**. **Who has access**: **Anyone**. Click **Deploy**.
4. Copy the **Web app URL** (it starts with `https://script.google.com/macros/s/`).
5. **Important:** the website always uses the deployed *version*, not the code you see in the editor. After **every** code change you must click **Deploy**, **Manage deployments**, the pencil (edit), set **Version** to **New version**, and click **Deploy**. The URL stays the same.

## 8. Connect the website
1. In the website repository open `src/data/site.json`.
2. Set `"appsScriptUrl"` to the web app URL and `"googleClientId"` to the client ID. These two values are public (the browser needs them); they are not secrets.
3. Commit and push. The site rebuilds and goes live in a few minutes.

## 9. Test checklist
- [ ] Open the live site, go to Join Us, and submit a test request with a real adult name and an email you can read (you can use your own).
- [ ] A new row appears in **JoinRequests** with status `pending_review`.
- [ ] The coach(es) of that sport and the admins receive one notification email.
- [ ] Approve it: in the members area (coach or admin), or by hand in the Sheet: set the request `status` to `approved` and add a row in **Users** with `role` = `player`, `sport`, `team`, `status` = `invited`.
- [ ] The player receives the approval email (when approved through the backend).
- [ ] Open the login page and sign in with that Google account. The Users `status` changes from `invited` to `active`.

## Troubleshooting
- **CORS or redirect errors in the browser:** make sure the deployment is a **Web app** with access **Anyone** (not "Anyone with Google account"), and that `appsScriptUrl` is the URL that ends in `/exec` (not `/dev`). The site sends plain text on purpose to avoid CORS pre-flight checks.
- **"This Google account has not been approved yet.":** the email is not in **Users**, has status `disabled`, or is spelled differently. Check the exact email of the Google account.
- **Quota exceeded:** free Gmail accounts can send about 100 emails a day. The backend sends one email per join request. Wait until the next day.
- **Nothing happens after a code change:** you probably forgot to make a **new version** of the deployment (step 7.5).
- **Sign-in button does not appear or Google says "origin not allowed":** the authorised JavaScript origin in step 5 must be exactly `https://himalayan-sports.github.io`.
- **"Setup problems" in checkSetup:** it lists exactly what is missing; fix each line and run it again.
- **Tests:** run `runTests` in the editor. Every line should say PASS.

## Security notes
- **Public:** the web app URL and the Google client ID (both are in `site.json`), the site content in `src/data/`.
- **Private:** the whole Sheet, the Script Properties, and everything the members area shows (training, matches, requests).
- **Never share the Sheet publicly** and never use File, Share, Publish to the web. Do not share it by link. Share it only with the club account owners.
- **Only the club account should own the Sheet and the script.** The script runs with the owner's permissions.
- **Remove a user:** in **Users** set `status` to `disabled` (the person is signed out within moments, because every request re-checks the Sheet). Remove them from **CoachSports** too if they were a coach. You can delete the row later.
- **Rotate things:** to rotate the client ID, create a new one in Google Cloud, update `GOOGLE_CLIENT_ID` and `googleClientId`, then make a new deployment version. Sessions end by themselves after 6 hours; to cut someone off at once, set their status to `disabled`. To change the web app URL, create a new deployment and update `appsScriptUrl`.
- Sessions last 6 hours. Passwords are never stored. Google sign-in tokens and session tokens are never written to the Sheet or logs.
