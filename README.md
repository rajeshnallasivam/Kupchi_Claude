# Kupchi

A growth-mindset Tamil content site with an interactive "Daily Kupchi Wisdom" quote card and a working email signup, built with Node.js + Express.

## Running it locally

You need [Node.js](https://nodejs.org) version 18 or later installed.

```bash
npm install
npm start
```

Then open **http://localhost:3000** in your browser.

Every time someone submits the email form, a new entry is saved to `data/subscribers.json` (created automatically on first run). That file is intentionally excluded from git (see `.gitignore`) so real visitor emails never get pushed to a public GitHub repo.

## Project structure

```
kupchi/
├── package.json
├── server.js              # Express server: static files + /api/subscribe
├── data/
│   └── subscribers.json   # created automatically — not committed to git
└── public/
    ├── index.html
    ├── style.css
    ├── script.js
    └── data/
        └── quotes.json    # the 420 quotes shown on the wisdom card
```

## Deploying (GitHub + Render)

1. **Push this project to a GitHub repository.**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/kupchi.git
   git push -u origin main
   ```

2. **Create a Render account** at [render.com](https://render.com) (a free tier is available) and sign in with GitHub.

3. **New → Web Service**, then select your `kupchi` repository.

4. Use these settings:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Instance Type:** Free

5. Click **Create Web Service**. Render will build and deploy automatically, and will redeploy every time you push to `main`.

### A note on the subscribers file

Render's free tier uses an *ephemeral* disk — `data/subscribers.json` can be reset if the service restarts or redeploys. That's fine for testing the MVP, but if you need permanent storage later, swap the file-based storage in `server.js` for something durable (a small hosted database, or writing rows to a Google Sheet via its API). The rest of the app won't need to change.

## Editing the quotes

Open `public/data/quotes.json`. Each entry looks like:

```json
{ "text": "உன் கடமை வெற்றி கிடைக்கும் வரை போராடுவது", "author": "ஜிம் ரோன்" }
```

Set `"author": null` for quotes with no attribution. Save the file, commit, and push — no code changes needed.
