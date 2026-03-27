# 🥚 Egg Tracker

Track egg consumption across **Chetan, Avinash, Kalpesh & Gaurav** with full history, persistent state via Netlify Blobs, and a secret-protected reset flow.

---

## Features

- **Per-person egg counters** — increment or decrement with +/− buttons
- **Tray date tracking** — records the date when a new tray was bought
- **History** — every reset is archived so you can review past trays
- **Secret-protected reset** — only someone with the `RESET_SECRET` env var value can start a new tray
- **Fully persistent** — state survives page refreshes via Netlify Blobs

---

## Deploy to Netlify

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
gh repo create egg-tracker --public --push
```

### 2. Connect to Netlify

Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project** → select your GitHub repo.

Build settings:
- **Build command**: `npm install`  (or leave blank)
- **Publish directory**: `.`

### 3. Enable Netlify Blobs

Netlify Blobs is automatically available on any Netlify site — no extra setup needed. It's provisioned per-site.

### 4. Set environment variable

In your Netlify site dashboard → **Site configuration** → **Environment variables** → **Add variable**:

| Key | Value |
|-----|-------|
| `RESET_SECRET` | `your-secret-string-here` |

This secret is what you'll type into the modal when starting a new tray.

### 5. Deploy

Trigger a deploy (or push a commit). Your site is live!

---

## Project Structure

```
egg-tracker/
├── index.html                      ← Frontend (single page)
├── netlify.toml                    ← Netlify configuration
├── package.json
└── netlify/
    └── functions/
        ├── get-state.mjs           ← GET  /api/get-state
        ├── update-egg.mjs          ← POST /api/update-egg
        ├── reset.mjs               ← POST /api/reset
        └── get-history.mjs         ← GET  /api/get-history
```

---

## API Reference

### `GET /api/get-state`
Returns current tray state.
```json
{ "trayDate": "2025-01-15", "counts": { "Chetan": 3, "Avinash": 1, "Kalpesh": 5, "Gaurav": 2 }, "createdAt": "..." }
```

### `POST /api/update-egg`
Increment or decrement a person's count.
```json
{ "person": "Chetan", "delta": 1 }
```

### `POST /api/reset`
Reset counts, archive history, start new tray. Requires the secret.
```json
{ "secret": "your-secret", "trayDate": "2025-01-22" }
```

### `GET /api/get-history`
Returns array of archived tray states (newest first).

---

## Local Development

```bash
npm install -g netlify-cli
npm install
netlify dev
```

Set `RESET_SECRET` in a `.env` file:
```
RESET_SECRET=mysecret
```

Open `http://localhost:8888`.
