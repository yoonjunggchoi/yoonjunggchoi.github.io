/**
 * Guestbook for yoonjunggchoi.github.io
 * Lives inside a Google Sheet (Extensions > Apps Script). Setup steps are in the README.
 * New notes land in the sheet unticked. Tick "Show" to put a note on the site, untick to take it down.
 *
 * @OnlyCurrentDoc
 */
var TAB = "Guestbook";
var HEAD = ["Show", "Received", "Type", "Name", "Cafe", "Note"];
var MAX = { name: 40, cafe: 80, note: 240 };
var MAX_WAITING = 200; // stop accepting notes if this many are unread, in case of spam

// Run this once by hand: it prepares the sheet and asks for permission
function setup() {
  sheet_();
  MailApp.getRemainingDailyQuota();
}

function sheet_() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var s = book.getSheetByName(TAB);
  if (!s) {
    s = book.insertSheet(TAB, 0);
    s.appendRow(HEAD);
    s.setFrozenRows(1);
    s.getRange("A1:F1").setFontWeight("bold");
    s.setColumnWidth(6, 480);
  }
  return s;
}

function rows_(s) {
  var n = s.getLastRow() - 1;
  return n > 0 ? s.getRange(2, 1, n, HEAD.length).getValues() : [];
}

// The site asks for notes: only ticked ones ever leave the sheet
function doGet() {
  var notes = rows_(sheet_()).filter(function (r) { return r[0] === true; }).map(function (r) {
    return {
      date: r[1] instanceof Date ? r[1].toISOString() : "",
      type: r[2] === "cafe" ? "cafe" : "note",
      name: String(r[3]), cafe: String(r[4]), note: String(r[5])
    };
  }).reverse();
  return json_({ ok: true, notes: notes });
}

// A friend sends a note
function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.website) return json_({ ok: true }); // hidden field that only bots fill in
  var type = p.type === "cafe" ? "cafe" : "note";
  var name = clean_(p.name, MAX.name);
  var cafe = type === "cafe" ? clean_(p.cafe, MAX.cafe) : "";
  var note = clean_(p.note, MAX.note);
  if (!name || !note || (type === "cafe" && !cafe)) return json_({ ok: false, error: "missing" });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json_({ ok: false, error: "busy" });
  try {
    var s = sheet_();
    var waiting = rows_(s).filter(function (r) { return r[0] !== true; }).length;
    if (waiting >= MAX_WAITING) return json_({ ok: false, error: "full" });
    var row = s.getLastRow() + 1;
    if (row > s.getMaxRows()) s.insertRowAfter(s.getMaxRows());
    // The leading ' keeps the text as plain text, so it can never run as a formula
    s.getRange(row, 1, 1, HEAD.length).setValues([[false, new Date(), type, "'" + name, cafe ? "'" + cafe : "", "'" + note]]);
    s.getRange(row, 1).insertCheckboxes();
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  try {
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "New guestbook note from " + name,
      (cafe ? "Cafe tip: " + cafe + "\n\n" : "") + note + "\n\n" + name +
      "\n\nTick Show to put it on your site:\n" + SpreadsheetApp.getActiveSpreadsheet().getUrl());
  } catch (err) {
    console.warn(err); // the note is saved even if the email can't go out
  }
  return json_({ ok: true });
}

function clean_(v, max) {
  return String(v || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
