# Seminar Site Desk

Vanguard Seminar logistics tracker. Built with React + Vite + Tailwind.

## Local development (optional — not required to deploy)

```
npm install
npm run dev
```

## Two pages, two URLs

This project builds **two separate pages** from one codebase:

- **`/` (index.html → App.jsx)** — the full, editable tracker. This is the one you use yourself.
- **`/view.html` (Viewer.jsx)** — a read-only page with the same live data but no edit
  controls of any kind (no add/remove/edit buttons, nothing clickable that changes
  data). Share **only this link** with people who should be able to see but not edit.

Both pages pull from the same `API_URL` Google Sheet backend, so the view-only page
always reflects the latest data — no separate syncing needed.

After deploying to Vercel, your two links will be:

```
https://your-project.vercel.app/          <- keep private, this one edits
https://your-project.vercel.app/view.html <- share this one
```

## Deploying

See the step-by-step guide for uploading this to GitHub and connecting it to
Vercel for a live URL. In short:

1. Push/upload this whole folder to a new GitHub repository.
2. Import that repository into Vercel (vercel.com) — it auto-detects Vite,
   no configuration needed.
3. Deploy. You'll get a live URL like `seminar-site-desk.vercel.app`.
4. To update the tracker later: edit `src/App.jsx` in GitHub (or upload a
   replacement) and Vercel redeploys automatically within about a minute.

## Data

This currently syncs shared data (tasks, meals, dorms, etc.) through a Google
Apps Script Web App — see the `API_URL` constant near the top of
`src/App.jsx`. If that's ever removed, the tracker still works fine locally
per-device; it just won't share data across devices/browsers.
