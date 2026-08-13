# The Ballot Box — Online Voting System

A minimal full-stack voting app: pick a candidate, "stamp" your ballot, and watch
live results update. Built with a plain HTML/CSS/JS frontend and a small
Node.js/Express backend that stores votes in a local JSON file — no database
setup required.

## Files

| File            | Role                                                                 |
|-----------------|-----------------------------------------------------------------------|
| `frontend.html` | Frontend — ballot UI, results view, all CSS/JS inline in one file    |
| `backend.js`    | Backend — Express REST API + JSON file storage (`data.json`, auto-created) |
| `readme.md`     | This file                                                             |

## How it works

- Each visitor gets a random `voterId` saved in `localStorage`, so refreshing
  the page won't let them vote twice.
- The backend rejects a second vote from the same `voterId` (HTTP 409).
- Votes and candidates persist in `data.json`, created automatically on first run.
- This is a demo/learning project — there's no login system or admin
  authentication, so a determined user could clear their `localStorage` and
  vote again. For a real election you'd add real voter authentication.

## Setup & run

1. **Install Node.js** (v16+) if you don't have it: https://nodejs.org

2. **Install dependencies**
   ```bash
   npm init -y
   npm install express
   ```

3. **Start the server**
   ```bash
   node backend.js
   ```

4. **Open the app**
   Visit **http://localhost:3000** in your browser. The backend also serves
   `frontend.html` directly, so you only need to run `backend.js` — no separate
   frontend server needed.

## API reference

| Method | Route                  | Description                              |
|--------|-------------------------|-------------------------------------------|
| GET    | `/api/candidates`       | List all candidates                       |
| GET    | `/api/results`          | Vote counts + percentages per candidate   |
| GET    | `/api/status/:voterId`  | Whether a voter has already voted         |
| POST   | `/api/vote`             | Cast a vote — body: `{ candidateId, voterId }` |
| POST   | `/api/candidates`       | Add a candidate — body: `{ name, party }` |
| DELETE | `/api/reset`            | Clear all votes (demo/testing only)       |

## Customizing candidates

Edit the `seed` object inside `loadData()` in `backend.js` before the first run,
or delete `data.json` and restart the server to regenerate the default seed.
You can also add candidates live via `POST /api/candidates`.

## Ideas to extend this

- Swap the JSON file for a real database (SQLite, PostgreSQL, MongoDB).
- Add real voter authentication (login, email verification, or a unique code
  per voter) instead of a `localStorage` token.
- Add an admin dashboard to create/edit/delete candidates through the UI.
- Add a countdown timer that closes voting after a deadline.
"# Online-Voting-System" 
"# Online-Voting-System" 
