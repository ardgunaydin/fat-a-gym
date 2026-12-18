// Workout history on the server (Sprint 4): GET and POST /api/workouts.
// Each logged-in user sees only their own workouts. They are kept in
// server/data/workouts.json in the same shape that js/history.js saves.
const express = require("express");
const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const { findUserByToken } = require("./users");

const router = express.Router();
const WORKOUTS_FILE = path.join(__dirname, "..", "data", "workouts.json");

// Reads all saved workouts; a missing file means there are none yet.
// Workouts saved before Sprint 5 have no id, so they get one here and the file
// is written again; every workout can then be deleted by its id.
async function readWorkouts() {
  try {
    const text = await fs.readFile(WORKOUTS_FILE, "utf8");
    const parsed = JSON.parse(text);
    const workouts = Array.isArray(parsed) ? parsed : [];
    let addedIds = false;

    workouts.forEach(function (workout) {
      if (!workout.id) {
        workout.id = crypto.randomUUID();
        addedIds = true;
      }
    });

    if (addedIds) {
      await writeWorkouts(workouts);
    }

    return workouts;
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

// Paged history: GET /api/workouts?page=2 answers one page with 10 workouts
// (or ?limit=, at most 50). Without ?page the full list is returned, as before.
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

function readPositiveInteger(value) {
  return /^[1-9][0-9]*$/.test(String(value)) ? Number(value) : null;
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
          id: workout.id,
          finishedAt: workout.finishedAt,
          exercises: workout.exercises,
          muscles: workout.muscles
        };
      })
      .sort(function (a, b) {
        return b.finishedAt.localeCompare(a.finishedAt);
      });

    if (req.query.page === undefined) {
      return res.json(own);
    }

    const page = readPositiveInteger(req.query.page);
    const limit = req.query.limit === undefined ? DEFAULT_PAGE_SIZE : readPositiveInteger(req.query.limit);

    if (page === null || limit === null || limit > MAX_PAGE_SIZE) {
      return res.status(400).json({ error: "page must be 1 or more, and limit between 1 and " + MAX_PAGE_SIZE + "." });
    }

    const start = (page - 1) * limit;
    res.json({
      workouts: own.slice(start, start + limit),
      page: page,
      limit: limit,
      total: own.length,
      totalPages: Math.ceil(own.length / limit)
    });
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
      id: crypto.randomUUID(),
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

// DELETE /api/workouts/:id: removes one of the logged-in user's workouts.
// A workout of another user is answered like a missing one, so ids cannot be probed.
router.delete("/workouts/:id", requireUser, async function (req, res, next) {
  try {
    const workouts = await readWorkouts();
    const index = workouts.findIndex(function (workout) {
      return workout.id === req.params.id && workout.username === req.user.username;
    });

    if (index === -1) {
      return res.status(404).json({ error: "Workout not found." });
    }

    workouts.splice(index, 1);
    await writeWorkouts(workouts);

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;