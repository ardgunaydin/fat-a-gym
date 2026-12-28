// FATaGYM server (Sprint 4): the backend foundation.
// Data is kept in JSON files in server/data/; there is no database.
const express = require("express");
const usersRouter = require("./routes/users");
const workoutsRouter = require("./routes/workouts");
const sharedRouter = require("./routes/shared");

const app = express();
const PORT = process.env.PORT || 3000;


// The page itself is served on port 8000 (python -m http.server), so the browser
// needs permission to call this API from there (CORS). Only these addresses are allowed.
const ALLOWED_ORIGINS = ["http://localhost:8000", "http://127.0.0.1:8000"];

app.use(function (req, res, next) {
  const origin = req.headers.origin;
  

  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  }

  // The browser asks first with OPTIONS before a POST with JSON.
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

// Lets the routes read JSON request bodies, for example POST /api/register.
app.use(express.json());

// Health check: shows that the server is running.
app.get("/api/health", function (req, res) {
  res.json({ status: "ok" });
});

// Workout history of the logged-in user: GET and POST /api/workouts.
app.use("/api", workoutsRouter);
// Community: POST /api/shared shares one of the user's workouts.
app.use("/api", sharedRouter);
// User accounts: POST /api/register and POST /api/login.
app.use("/api", usersRouter);

// Any unexpected error answers with JSON instead of an HTML page.
app.use(function (error, req, res, next) {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "The request body is not valid JSON." });
  }

  console.error(error);
  res.status(500).json({ error: "Something went wrong on the server." });
});

app.listen(PORT, function () {
  console.log("FATaGYM server is running on http://localhost:" + PORT);
});