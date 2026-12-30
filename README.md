# Yoonjung Choi: personal website

- index.html: all text and sections
- css/styles.css: colors, fonts, layout 
- js/script.js: Professional/Personal switch, year tabs, clickable drawings
- images/: all photo files

- js/guestbook.js: guestbook form and notes (hidden until it has its link)
- guestbook/apps-script.gs: the script that goes inside the guestbook's Google Sheet

After changing a CSS or JS file, change its `?v=` in index.html too, so returning visitors get the new version. The value is the first 8 characters of `sha1sum <file>`.

## Guestbook setup (once)

1. Create a blank Google Sheet named "Guestbook". Keep it private: do not share or publish it.
2. In the sheet, open Extensions > Apps Script. Replace what is there with `guestbook/apps-script.gs` and save.
3. Choose `setup` next to Run and press Run. Google asks for permission. Because it is your own script, it says it hasn't been verified: choose Advanced, then continue to the project.
4. Press Deploy > New deployment > Web app. Set "Execute as" to Me and "Who has access" to Anyone. Deploy.
5. Copy the web app link (it ends in `/exec`) into `ENDPOINT` in js/guestbook.js, and update that file's `?v=` in index.html.

Each new note sends you an email. Tick "Show" in the sheet to put it on the site, untick it to take it down.
