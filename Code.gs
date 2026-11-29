/**
 * Wedding RSVP + Guestbook backend (Google Apps Script)
 * Paste into Extensions > Apps Script in your Google Sheet, then Deploy > Web app.
 * Tabs "RSVP" and "Guestbook" are created automatically on first use.
 */
const SHEETS = {
  rsvp: { name: 'RSVP', headers: ['Timestamp', 'Name', 'Attending', 'Attendees', 'Companions', 'Food Preference'] },
  guestbook: { name: 'Guestbook', headers: ['Timestamp', 'Name', 'Message'] }
};

function getSheet_(key) {
  const cfg = SHEETS[key];
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(cfg.name);
  if (!sh) sh = ss.insertSheet(cfg.name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(cfg.headers);
    sh.getRange(1, 1, 1, cfg.headers.length).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

// Stops text like "=1+1" from running as a spreadsheet formula
function clean_(v, max) {
  let s = String(v === undefined || v === null ? '' : v).trim().slice(0, max || 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Guests' browsers call this to show the guestbook (names + messages only, never RSVPs)
function doGet() {
  const sh = getSheet_('guestbook');
  const last = sh.getLastRow();
  const wishes = [];
  if (last > 1) {
    sh.getRange(2, 2, last - 1, 2).getValues().forEach(r => wishes.push({ name: r[0], message: r[1] }));
  }
  return json_({ ok: true, wishes: wishes.reverse() });
}

// Receives RSVP and guestbook submissions
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const d = JSON.parse(e.postData.contents);

    if (d.website) return json_({ ok: true }); // honeypot: bots fill this in, silently ignore

    const name = clean_(d.name, 100);
    if (!name) return json_({ ok: false, error: 'Name required' });
    const now = new Date();

    if (d.type === 'rsvp') {
      const attending = d.attending === 'No' ? 'No' : 'Yes';
      const attendees = Math.max(1, Math.min(50, parseInt(d.attendees, 10) || 1));
      const companions = Math.max(0, Math.min(50, parseInt(d.companions, 10) || 0));
      getSheet_('rsvp').appendRow([now, name, attending, attendees, companions, clean_(d.food, 200)]);
      return json_({ ok: true });
    }

    if (d.type === 'guestbook') {
      const message = clean_(d.message, 1000);
      if (!message) return json_({ ok: false, error: 'Message required' });
      getSheet_('guestbook').appendRow([now, name, message]);
      return json_({ ok: true });
    }

    return json_({ ok: false, error: 'Unknown type' });
  } catch (err) {
    return json_({ ok: false, error: 'Server error' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
