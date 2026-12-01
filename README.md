# Club 1600 Secretary

A modern records hub for the First Bahamas Branch of Toastmasters Club 1600.

This first build indexes the 2026–2027 meeting minutes from July 2 through November 19, 2026 and turns the recurring details into a usable dashboard:

- meeting archive and searchable records
- attendance and guest trends
- education roles and prepared speeches
- motions, corrections and matters arising
- action items / follow-up register
- awards leaderboards
- meeting collections
- financial-member trend captured from the minutes
- member participation profiles

The source minute filenames are preserved in the data model. The original PDF/DOCX files remain the authoritative records.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Output: `dist/`

## Deploy

Designed for Cloudflare Pages.

- Build command: `npm run build`
- Output directory: `dist`

The SPA rewrite is included in `public/_redirects`.

## Current data scope

Program year: **2026 / 2027**

Indexed meetings: **21**

- July 2, 2026
- July 9, 2026
- July 16, 2026
- July 23, 2026
- July 30, 2026
- August 6, 2026
- August 13, 2026
- August 20, 2026
- August 27, 2026
- September 3, 2026
- September 10, 2026
- September 17, 2026
- September 24, 2026
- October 1, 2026
- October 8, 2026
- October 15, 2026
- October 22, 2026
- October 29, 2026
- November 5, 2026
- November 12, 2026
- November 19, 2026

The October 2026 records also include role assignments, Pathways projects, business discussions, motions, later corrections, and source attendance rosters where provided. The October 1 minutes record an **open bar**, not a numerical refreshment collection. That value is excluded from the recorded-dollar sum. The October 22 WhatsApp-group motion is indexed as **debated without a recorded final vote**, not adopted.

## November 2026 additions

The November 5, 12 and 19 minutes are indexed, including attendance rosters, committee reports, meeting motions, Pathways speech projects and collection amounts.

- **November 5:** David Strachan admitted and introduced; the first-quarter Financial Report accepted by carried motion; first-quarter Education Reports tabled for discussion. The printed member roster repeats number 25 (37 names despite ending at 36) and some excuse entries conflict with the roster. The source is retained without reconciling those differences.
- **November 12:** November 5 minutes accepted **as amended** after Kenny Mackey raised a point about recording new-member induction matters; the business session was suspended by motion.
- **November 19:** Club International Speech, Evaluation and Table Topics contest results are indexed separately from regular meeting-night awards. Paul Taylor Jr. placed first in International Speech and Evaluation; Amar Pearson placed first in Table Topics. The reading of minutes was suspended by carried motion, and there was **no recorded motion accepting previous minutes**. The printed attendance roster skips number 32 (38 actual names though the numbering ends at 39).

Unreported fine collections are represented as **not recorded**, not as $0. Contest entries and placements are preserved separately, so award leaderboards are not distorted. The source PDFs are **not** published or linked as downloads; the structured database keeps their original filenames.

## Next phase

Add the New Minutes workflow so the Secretary can enter a meeting once, generate the formatted minutes, and automatically update the archive and dashboards.
