// Workout history on the server (Sprint 4): GET and POST /api/workouts.
// Each logged-in user sees only their own workouts. They are kept in
// server/data/workouts.json in the same shape that js/history.js saves.
const express = require("express");
const fs = require("fs/promises");
const path = require("path");
const { findUserByToken } = require("./users");

const router = express.Router();
const WORKOUTS_FILE = path.join(__dirname, "..", "data", "workouts.json");

// Reads all saved workouts; a missing file means there are none yet.
async function readWorkouts() {
  try {
    const text = await fs.readFile(WORKOUTS_FILE, "utf8");
    const workouts = JSON.parse(text);
    return Array.isArray(workouts) ? workouts : [];
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function writeWorkouts(workouts) {
  await fs.writeFile(WORKOUTS_FILE, JSON.stringify(workouts, null, 2));
}

// Only logged-in users may use these routes. The token from /api/login is sent as
// "Authorization: Bearer <token>"; the user is stored in req.user for the route.
async function requireUser(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    const user = await findUserByToken(token);

    if (!user) {
      return res.status(401).json({ error: "Please log in first." });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

function isListOfStrings(value) {
  return Array.isArray(value) && value.every(function (item) {
    return typeof item === "string";
  });
}

// GET /api/workouts: the logged-in user's workouts, newest first.
router.get("/workouts", requireUser, async function (req, res, next) {
  try {
    const workouts = await readWorkouts();
    const own = workouts
      .filter(function (workout) {
        return workout.username === req.user.username;
      })
      .map(function (workout) {
        return {
          finishedAt: workout.finishedAt,
          exercises: workout.exercises,
          muscles: workout.muscles
        };
      })
      .sort(function (a, b) {
        return b.finishedAt.localeCompare(a.finishedAt);
      });

    res.json(own);
  } catch (error) {
    next(error);
  }
});

// POST /api/workouts: saves one finished workout for the logged-in user.
// Body: { "finishedAt": "...", "exercises": ["..."], "muscles": ["..."] }
router.post("/workouts", requireUser, async function (req, res, next) {
  try {
    const body = req.body || {};

    if (!isListOfStrings(body.exercises) || body.exercises.length === 0) {
      return res.status(400).json({ error: "A workout needs a list of exercise names." });
    }

    const date = new Date(body.finishedAt);
    const entry = {
      finishedAt: Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString(),
      exercises: body.exercises,
      muscles: isListOfStrings(body.muscles) ? body.muscles : []
    };

    const workouts = await readWorkouts();
    workouts.push({ username: req.user.username, ...entry });
    await writeWorkouts(workouts);

    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
});

module.exports = router;