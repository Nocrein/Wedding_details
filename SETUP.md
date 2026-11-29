# Wedding site setup (about 10 minutes)

## Part 1: Google Sheet + Apps Script
1. Go to sheets.google.com and create a blank sheet. Name it "Wedding RSVPs".
2. Click **Extensions > Apps Script**.
3. Delete the default code, paste in everything from `Code.gs`, then click **Save**.
4. Click **Deploy > New deployment**. Click the gear icon and choose **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**, then **Authorize access** and approve with your Google account
   (if you see "Google hasn't verified this app", click Advanced > Go to project).
6. Copy the **Web app URL** (it starts with `https://script.google.com/macros/s/...`).

## Part 2: Connect the site
1. Open `index.html` in a text editor.
2. Find this line and paste your URL between the quotes:
   `const SCRIPT_URL = 'PASTE_YOUR_WEB_APP_URL_HERE';`

## Part 3: Put it on GitHub Pages
1. Create a free account at github.com, then click **New repository** (set it to Public).
2. Click **uploading an existing file** and drag in `index.html` and all the photos. Commit.
3. Go to **Settings > Pages**. Under Branch choose `main` and `/ (root)`, then Save.
4. After a minute your site is live at `https://YOURUSERNAME.github.io/REPONAME/`.

## Test it
Open the live site, submit a test RSVP and a guestbook message, then check your Sheet.
You should see new rows in the "RSVP" and "Guestbook" tabs. Delete the test rows after.

## Notes
- If you change `Code.gs` later, use **Deploy > Manage deployments > Edit > New version**
  so the same URL keeps working.
- Guests can only read guestbook names and messages. RSVP details stay private in your sheet.
- Photos in the original archive that the page doesn't use (1-6, 11, 112, qpal) were left out.
