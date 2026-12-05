# Forsured Mailer (Google Apps Script)

`forsured-mailer.gs` runs inside zach@forsured.ai's Google account. It isn't deployed from this repo.
The copy here is the source of truth, and it's pasted into script.google.com.

## Why

The Gmail connector Claude uses rewrites every link into a `google.com/url` redirect. It does this for
HTML, plain text and bare URLs alike (tested Oct 28, 2026), and no setting or format avoids it.
Gmail's own APIs (GmailApp here, or the Gmail module in Make) keep links exactly as written.

## How Claude drafts an email

Claude writes one JSON file into the Drive folder **Forsured Mail Outbox**
(id `18DQRIlsK0VsgALUEO-LwYQroVHSHvnjd`) with the Google Drive connector (`create_file`,
`contentMimeType: application/json`, `disableConversionToGoogleType: true`, title ending `.json`).
Within about a minute the script turns it into a Gmail draft with Zach's live signature and moves the
file to `Done/` (or `Failed/`, with the error in the file's description).

```json
{
  "to": "name@company.com",
  "cc": "marc@forsured.ai",
  "subject": "Following up from IRMI",
  "html": "<p>Hi Jane,</p><p>...</p>",
  "replyToMessageId": "optional Gmail message id, makes it a reply in that thread",
  "replyAll": false,
  "signature": true
}
```

The script never sends these drafts. Zach reviews and sends.

**Following up on Zach's own sent email** (added 2026-12-01): a plain `replyToMessageId` answers the
message's sender, which is Zach himself. Add `"replyInThread": true` plus `"to"` (and optional `"cc"`).
The draft goes to `to`, sits in the same thread with the earlier message quoted (`"quote": false` to
skip), and keeps links clean. Needs the Gmail API advanced service (already added).

**Attachments** (added 2026-12-04): add `"attachments": [{"driveFileId": "<id>", "name": "Deck.pdf", "asPdf": true}]`.
`asPdf` exports a Slides or Docs file as a fresh PDF when the draft is made, so the deck is always
current (Strategic Seed Deck Version D: `1LGTddnZXfd2IgOwRHhv_BM3tZKDD5ThoYn4pKwcUDKE`). Works with
plain drafts, `replyToMessageId` and `replyInThread`. This removes the last reason to draft through the
Gmail connector: never use it for outbound drafts, even with an attachment.

## One-time setup (about 5 minutes)

1. Go to https://script.new while signed in as zach@forsured.ai. Name the project "Forsured Mailer".
2. Replace everything in `Code.gs` with this file and save.
3. Left sidebar, **Services +** → **Gmail API** → Add. (It reads your live Gmail signature, and blog post
   emails go out through it so emoji arrive intact. GmailApp turns them into question marks.)
4. Pick `setup` in the function menu and press **Run**. Approve the Google prompt (Advanced →
   Go to Forsured Mailer if it warns that the app is unverified; it's your own script).
5. Check Gmail Drafts for "[TEST] Forsured Mailer: clean links check" and click its link.

## Weekly digest (the subscriber email since 2026-11-17)

Subscribers get one email every Monday at about 7 AM ET with short summaries of the posts published
the week before (Monday to Sunday). `node tools/blog/build.js` writes one file per week that has posts,
`blog/email/weekly/<that Monday>.json`; preview one with `node tools/blog/email.js --weekly 2026-11-16`.
A week with no posts has no file, so nothing goes out.

To switch over from one email per post (one time, about 2 minutes):

1. Paste the current `forsured-mailer.gs` into the Apps Script project and save.
2. Project Settings → Time zone → **(GMT-05:00) Eastern Time - New York**.
3. Pick `setupWeeklyDigest` in the function menu and press **Run**. It turns off the per-post job and
   installs the Monday trigger.
4. Optional: run `previewWeeklyDigest` to send last week's digest to yourself only.

## One-click unsubscribe (since 2026-11-18)

Every digest has a personal **Unsubscribe** link in the footer, and List-Unsubscribe headers so Gmail
and Apple Mail show their own Unsubscribe button. Both go to this script deployed as a web app.

- A clicked link shows a confirm page first (company email scanners open links in incoming mail and
  would otherwise unsubscribe people by accident). The mail app's own button unsubscribes at once.
- Unsubscribes are kept in Script Properties as `unsub:<email>`; every send skips them. To re-add
  someone who asks, delete their `unsub:` property.
- The script also removes the person from Attio's Blog subscribers list if `ATTIO_API_KEY` has the
  `list_entry:read-write` scope. With a read-only key the Attio entry stays, but they still get nothing.
- Until the web app is deployed, the link falls back to an email to Zach with the subject "unsubscribe".

One-time setup: Deploy → New deployment → type **Web app**, Execute as **Me**, Who has access
**Anyone** → Deploy, and approve the prompt. After later code changes, Deploy → Manage deployments →
edit → Version: **New version**, so the web app runs the new code (the URL stays the same). If you ever create a
new deployment instead, its URL changes: update `UNSUB_WEB_APP` at the top of the script.

## Blog post emails (RETIRED 2026-11-17, replaced by the weekly digest)

1. In Attio, Settings → Developers → create an access token with read access to records and lists.
2. In Apps Script, Project Settings → Script Properties → add `ATTIO_API_KEY`.
3. Turn off Make scenario 6806850 first, then run `setupPostEmails` once. It marks every post already
   in the feed as sent, so nothing old goes out, and checks the feed every 30 minutes after that.

Welcome emails stay on Make scenario 6806829, which works and uses few credits.

**Refreshing a live Google Sheet** (added 2026-12-05): drop a JSON job with `sheetUpdate` instead of
email fields. The script replaces the sheet's first tab with the CSV and moves the job to `Done/`
(description `Sheet updated ... rows N`). No draft is made. Used for the live do-not-contact list
Upwind reads (spreadsheet `1UudlvQk33-hYYLwJWqwe_6RF8eHZM4bTTLTgbO19Fu4`).

```json
{ "sheetUpdate": { "spreadsheetId": "1Uud...", "csv": "rule,category,organization,list_updated\n..." } }
```

First run after pasting asks Google for Sheets permission once (Run `processOutbox` and approve).
