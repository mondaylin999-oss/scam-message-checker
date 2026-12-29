# Scam Message Checker

Local defensive prototype for CodeStorm X: **Scam Message Checker**. A user pastes a suspicious SMS, email, or chat. The app explains warning signs and safer next steps. Demo data is stored in this repo. No paid API key is required.

This folder is the project root inside `09-codestorm-x-scam-message-checker.zip`.

This project is defensive only. It does not include attack steps, phishing kits, payload generation, credential harvesting, or instructions for crafting scams.

## What you can try

1. Open the checker and load the sample **Urgent account lock**.
2. Click **Check warning signs**.
3. Confirm the result shows high risk, warning signs, and safer next steps.
4. Load **Library hours note** and confirm a low-risk result.
5. Use **Reset demo data** to restore `data/seed.json`.

## Run locally

Requirements: Node.js 18 or newer, npm.

```bash
cd codestorm-x-scam-message-checker
npm install
npm start
```

Then open [http://localhost:3009](http://localhost:3009).

The server listens on port **3009**. To use another port:

```bash
PORT=3456 npm start
```

No build step is required. The first start copies `data/seed.json` to `data/store.json`.

## Idea brief

Round 1 asks for a PPT. A PDF idea brief is included, plus its source.

- PDF: `docs/idea.pdf`
- Source: `docs/idea.md`

## Seeded demo data

`data/seed.json` includes four sample messages (three suspicious, one ordinary library note) and one past check.

## Project layout

```text
codestorm-x-scam-message-checker/
  README.md
  package.json
  server.js
  data/seed.json
  public/index.html
  public/styles.css
  public/app.js
  docs/idea.md
  docs/idea.pdf
```

## GitHub Pages demo

The docs/ folder is a static copy of this app for GitHub Pages. It runs entirely in the browser. There is no Node or Python server on Pages.

The original server behavior is included in docs/static-api.js, with the seeded demo data. Requests the app would send to /api are handled in the page. Changes that the original app saved on the server are stored in this browser's localStorage, so they stay after a reload on the same browser and are not shared with anyone else. Asset paths are relative, so the demo works from https://mondaylin999-oss.github.io/scam-message-checker/docs/.

To publish it, set GitHub Pages to deploy from the main branch and the /docs folder. To try it locally, serve this repository folder with any static file server and open /docs/. Opening docs/index.html directly from disk may not load the scripts.

The source app at the repository root is unchanged and still runs with its own local server, as described above.
