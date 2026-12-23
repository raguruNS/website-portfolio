# R. Nitheesh — Portfolio Website

An end-to-end portfolio site: static frontend (HTML/CSS/JS with a 3D animated
background) + a small Node/Express backend that serves the site, exposes the
portfolio content as a JSON API, and stores contact-form messages.

## Folder structure

```
portfolio-project/
├── frontend/
│   ├── index.html      → main page (links css/js, uses external font + three.js CDN)
│   ├── css/style.css    → all styling
│   ├── js/script.js     → 3D background, nav, form logic, data loading
│   └── assets/photo.jpg → your portrait
├── backend/
│   ├── server.js        → Express server (serves frontend + API)
│   └── package.json     → backend dependencies
├── data/
│   ├── data.json         → profile, skills, projects, education (edit this to update your site)
│   └── messages.json     → created automatically when someone submits the contact form
└── README.md
```

## Running it locally

1. Install [Node.js](https://nodejs.org) (v18+ recommended).
2. Open a terminal in the `backend` folder and install dependencies:
   ```
   cd backend
   npm install
   ```
3. Start the server:
   ```
   npm start
   ```
4. Open **http://localhost:3000** in your browser — your full site (frontend
   + backend) is now running end to end. Submitting the contact form saves
   the message to `data/messages.json`.

If you just open `frontend/index.html` directly in a browser (no server
running), the site still works — the contact form falls back to opening
your email app, and the Skills/Projects sections fall back to their static
HTML content instead of loading from `data.json`.

## Editing your content

Everything on the page — skills, projects, education, your email — lives in
`data/data.json`. Edit that file and refresh the page (with the backend
running) to update the site without touching any HTML.

Also update:
- `youremail@example.com` in `frontend/js/script.js` and `data/data.json` → your real email
- The LinkedIn link in `frontend/index.html` (`#linkedin-link`)
- Your program/specialization under Education

## Getting a permanent live link (free hosting)

This project is two parts, so pick based on whether you want the backend live too:

**Frontend only (simplest, fully free, works today):**
- Drag the `frontend` folder into [Netlify Drop](https://app.netlify.com/drop),
  or connect the repo to **Vercel** or **GitHub Pages**.
- You'll get a permanent `https://yourname.netlify.app` style link instantly.
- Note: the contact form will use the mailto fallback (no live backend), and
  Skills/Projects use the static fallback content already in the HTML.

**Frontend + backend (contact form + data API live):**
- Deploy to **Render** or **Railway** (both have free tiers):
  1. Push this whole folder to a GitHub repo.
  2. On Render/Railway, create a new "Web Service", point it at the repo,
     set the root directory to `backend`, build command `npm install`,
     start command `npm start`.
  3. You'll get a permanent URL serving the whole site with a working backend.

## A live version right now

Alongside these files, a fully self-contained version of this site (same
design, no separate backend needed) is already published and live at the
link shared in chat — good for sharing immediately while you decide on
permanent hosting.
