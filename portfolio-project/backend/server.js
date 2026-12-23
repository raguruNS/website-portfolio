// Simple backend for the portfolio site.
// Serves the frontend, exposes the portfolio data as an API,
// and stores contact-form submissions to data/messages.json.

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_PATH = path.join(__dirname, '..', 'data', 'data.json');
const MESSAGES_PATH = path.join(__dirname, '..', 'data', 'messages.json');
const FRONTEND_PATH = path.join(__dirname, '..', 'frontend');

app.use(express.json());
app.use(express.static(FRONTEND_PATH));

// GET /api/data -> portfolio content (profile, skills, projects, education)
app.get('/api/data', (req, res) => {
  fs.readFile(DATA_PATH, 'utf8', (err, raw) => {
    if (err) return res.status(500).json({ error: 'Could not read data.json' });
    res.type('application/json').send(raw);
  });
});

// POST /api/contact -> save a contact-form message
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'name, email and message are required' });
  }

  let messages = [];
  if (fs.existsSync(MESSAGES_PATH)) {
    try {
      messages = JSON.parse(fs.readFileSync(MESSAGES_PATH, 'utf8'));
    } catch (e) {
      messages = [];
    }
  }

  messages.push({
    name,
    email,
    message,
    receivedAt: new Date().toISOString()
  });

  fs.writeFile(MESSAGES_PATH, JSON.stringify(messages, null, 2), (err) => {
    if (err) return res.status(500).json({ error: 'Could not save message' });
    res.status(201).json({ ok: true });
  });
});

app.listen(PORT, () => {
  console.log(`Portfolio server running at http://localhost:${PORT}`);
});
