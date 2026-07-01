// server.js
// A small Express server with two jobs:
//   1. Serve the static frontend (everything in /public — HTML, CSS, JS, quotes.json)
//   2. Provide one API route that saves email signups to a JSON file on disk
//
// There is no database here on purpose — for an MVP, a JSON file is simple,
// readable, and easy to inspect. See the README for how this could be
// upgraded later if you need permanent storage on a host with an ephemeral disk.

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Where signups get saved. Kept outside /public so it's never served to visitors.
const DATA_DIR = path.join(__dirname, "data");
const SUBSCRIBERS_FILE = path.join(DATA_DIR, "subscribers.json");

// Parse incoming JSON request bodies (needed to read { email: "..." } from the signup form)
app.use(express.json());

// Serve everything in /public directly (index.html, style.css, script.js, data/quotes.json)
app.use(express.static(path.join(__dirname, "public")));

// Make sure the data folder + subscribers file exist before we try to read/write them.
function ensureSubscribersFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(SUBSCRIBERS_FILE)) {
    fs.writeFileSync(SUBSCRIBERS_FILE, "[]", "utf-8");
  }
}

function readSubscribers() {
  ensureSubscribersFile();
  const raw = fs.readFileSync(SUBSCRIBERS_FILE, "utf-8");
  try {
    return JSON.parse(raw);
  } catch {
    // If the file ever gets corrupted, don't crash the server — start fresh.
    return [];
  }
}

function writeSubscribers(list) {
  ensureSubscribersFile();
  fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(list, null, 2), "utf-8");
}

// Simple, good-enough email format check (not trying to be a full RFC validator)
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/subscribe — save a new email signup
app.post("/api/subscribe", (req, res) => {
  const email = (req.body?.email || "").trim().toLowerCase();

  if (!email || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ ok: false, message: "Enter a valid email address." });
  }

  const subscribers = readSubscribers();

  const alreadySubscribed = subscribers.some((entry) => entry.email === email);
  if (alreadySubscribed) {
    // Not an error from the visitor's point of view — they're already on the list.
    return res.status(200).json({ ok: true, message: "You're already on the list!" });
  }

  subscribers.push({ email, subscribedAt: new Date().toISOString() });
  writeSubscribers(subscribers);

  return res.status(201).json({ ok: true, message: "You're in! Check your inbox soon." });
});

// GET /api/subscribers-count — a small public number for the signup section ("Join 240+ readers")
app.get("/api/subscribers-count", (req, res) => {
  const subscribers = readSubscribers();
  res.json({ count: subscribers.length });
});

app.listen(PORT, () => {
  console.log(`Kupchi is running at http://localhost:${PORT}`);
});
