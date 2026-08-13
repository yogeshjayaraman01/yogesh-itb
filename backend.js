/**
 * The Ballot Box — backend server
 * Simple Express API backed by a JSON file (no database setup required).
 *
 * Endpoints:
 *   GET  /api/candidates        -> list all candidates
 *   GET  /api/results           -> vote counts per candidate
 *   POST /api/vote              -> cast a vote { candidateId, voterId }
 *   GET  /api/status/:voterId   -> whether this voter has already voted
 *   POST /api/candidates        -> (admin) add a candidate { name, party }
 *   DELETE /api/reset           -> (admin) wipe all votes
 */

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data.json");

app.use(express.json());
app.use(express.static(path.join(__dirname))); // serves frontend.html and other static assets

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend.html"));
});

// ---------- storage helpers ----------

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    const seed = {
      candidates: [
        { id: "c1", name: "Aria Nakamura", party: "Bright Future Party", votes: 0 },
        { id: "c2", name: "Marcus Odell", party: "Civic Union", votes: 0 },
        { id: "c3", name: "Priya Ramesh", party: "Green Horizon", votes: 0 },
      ],
      voters: {}, // voterId -> candidateId
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ---------- routes ----------

app.get("/api/candidates", (req, res) => {
  const data = loadData();
  res.json(data.candidates.map(({ id, name, party }) => ({ id, name, party })));
});

app.get("/api/results", (req, res) => {
  const data = loadData();
  const totalVotes = data.candidates.reduce((sum, c) => sum + c.votes, 0);
  const results = data.candidates
    .map((c) => ({
      id: c.id,
      name: c.name,
      party: c.party,
      votes: c.votes,
      percent: totalVotes ? Math.round((c.votes / totalVotes) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.votes - a.votes);
  res.json({ totalVotes, results });
});

app.get("/api/status/:voterId", (req, res) => {
  const data = loadData();
  const votedFor = data.voters[req.params.voterId] || null;
  res.json({ hasVoted: !!votedFor, candidateId: votedFor });
});

app.post("/api/vote", (req, res) => {
  const { candidateId, voterId } = req.body || {};
  if (!candidateId || !voterId) {
    return res.status(400).json({ error: "candidateId and voterId are required." });
  }

  const data = loadData();

  if (data.voters[voterId]) {
    return res.status(409).json({ error: "This voter has already cast a vote." });
  }

  const candidate = data.candidates.find((c) => c.id === candidateId);
  if (!candidate) {
    return res.status(404).json({ error: "Candidate not found." });
  }

  candidate.votes += 1;
  data.voters[voterId] = candidateId;
  saveData(data);

  res.status(201).json({ message: "Vote recorded.", candidateId });
});

// Admin utility routes (no auth — intended for local/demo use only)
app.post("/api/candidates", (req, res) => {
  const { name, party } = req.body || {};
  if (!name) return res.status(400).json({ error: "name is required." });

  const data = loadData();
  const id = "c" + (data.candidates.length + 1) + "_" + Date.now();
  data.candidates.push({ id, name, party: party || "Independent", votes: 0 });
  saveData(data);
  res.status(201).json({ id, name, party: party || "Independent" });
});

app.delete("/api/reset", (req, res) => {
  const data = loadData();
  data.candidates.forEach((c) => (c.votes = 0));
  data.voters = {};
  saveData(data);
  res.json({ message: "All votes have been reset." });
});

app.listen(PORT, () => {
  console.log(`The Ballot Box server running at http://localhost:${PORT}`);
});
