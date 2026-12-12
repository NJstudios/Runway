# Runway
Internship tracking and finding app, supports the career aspirations of college students. Don't forget hackathons too (yes im a software developer). 

## Run locally

With Node.js 24 or later, run `npm test` from the project root. This builds the app and exercises the tracker, event map, search, database and form helper. No npm dependencies are needed. For a build alone, use `npm run build`.

Open `dist/Runway.html` in a browser. The first launch starts with an empty application list. The standalone file and extension use separate browser storage. Export a backup from the menu before switching devices or moving the app. Restore replaces the current workspace.

- **Find internships** checks employer feeds and the summer internship directory. It also includes a December 2026 snapshot for Summer 2027. Confirm eligibility, dates and open status with each employer. Save a role to track it.
- **Applications** includes deadlines, upcoming and overdue follow-ups, assessments, interviews and closed roles. Open a record to log outreach. Star roles to compare up to four at a time. Add seasons for future searches.
- **Hackathons** shows a searchable US event map. Dates and application windows can change. Use organizer links to confirm availability.

## Optional personal build

### Upgrade an earlier personal copy

Export a backup from your existing tracker first. With Python, PyMuPDF and Node installed, run the following command from the repository root. Supply paths to the earlier standalone HTML file and your original, compatible résumé PDF.

```sh
python scripts/personalize.py "/path/to/Runway.html" "/path/to/resume.pdf"
```

This extracts only contact fields, validates the PDF and builds both personal versions locally. Open `private/build/Runway.html` or load `private/build/Runway-Chrome` in Chrome, then restore the backup in that copy. Never put your old HTML file in the public source tree.

### Start a new profile

Create an ignored `private/` directory with `resume.pdf` and `contact.json`. The contact file is a JSON object with a required `name` string and optional `email`, `phone`, `city`, `state`, `linkedin`, `school`, `major` and `grad` strings. Use a graduation date ending in a four-digit year.

Run `node scripts/build.mjs --personal`. Open `private/build/Runway.html` or load `private/build/Runway-Chrome` unpacked in Chrome. See [extension setup](extension/SETUP.txt). The helper fills compatible blank fields after a click. Review all answers, submit on the employer site and confirm submission in Runway.

The default personal build keeps the original PDF intact. To enable skills-only editing for the supported one-page Carlito layout, install PyMuPDF and run `python scripts/prepare-template.py` before the personal build. This validates the fixed text positions and checks the rendered page against the original. Other layouts require adapting the font and row anchors in the script. Omit `private/template.json` for the unchanged PDF.

On Save, Runway tries supported Greenhouse or Lever job descriptions or uses the available summary. Review the PDF from the saved job, paste a better description if needed and regenerate. The editor promotes matching skills and uses a small set of alternate terms if they fit the existing lines. Review all wording before applying.

**Keep personal builds, backups and inputs private.** Generated personal files embed contact information and PDF data. Never publish them or force-add ignored files. The normal build does not read the private directory.

## Optional server preview

Run `node scripts/preview.mjs` after the standard build for a loopback preview with temporary SQLite storage. The worker requires a D1-compatible binding named `DB` and the schema in `drizzle/0000_tracker.sql`. Only deploy behind an authenticated proxy that strips client-supplied identity headers and sets `oai-authenticated-user-id` itself.
