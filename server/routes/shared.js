// Community (Sprint 5): POST /api/shared shares one of your workouts and
// GET /api/feed lists what all users have shared.
// Shared workouts are kept in server/data/shared.json as a copy, so a shared
// workout stays visible even when it is later deleted from the history.
const express = require("express");
const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const { requireUser } = require("../auth");
const { readWorkouts } = require("./workouts");

const router = express.Router();
const SHARED_FILE = path.join(__dirname, "..", "data", "shared.json");
const MAX_NOTE_LENGTH = 200;

// Reads all shared workouts; a missing file means nothing is shared yet.
async function readShared() {
  try {
    const text = await fs.readFile(SHARED_FILE, "utf8");
    const posts = JSON.parse(text);
    return Array.isArray(posts) ? posts : [];
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function writeShared(posts) {
  await fs.writeFile(SHARED_FILE, JSON.stringify(posts, null, 2));
}

// POST /api/shared: shares one of the logged-in user's workouts.
// Body: { "workoutId": "...", "note": "optional text, at most 200 characters" }
router.post("/shared", requireUser, async function (req, res, next) {
  try {
    const body = req.body || {};

    if (typeof body.workoutId !== "string" || body.workoutId.trim() === "") {
      return res.status(400).json({ error: "A workoutId is needed." });
    }
    if (body.note !== undefined && typeof body.note !== "string") {
      return res.status(400).json({ error: "The note must be text." });
    }

    const note = typeof body.note === "string" ? body.note.trim() : "";
    if (note.length > MAX_NOTE_LENGTH) {
      return res.status(400).json({ error: "The note can be at most " + MAX_NOTE_LENGTH + " characters." });
    }

    // Only the user's own workouts can be shared; another user's workout is
    // answered like a missing one, as in DELETE /api/workouts/:id.
    const workouts = await readWorkouts();
    const workout = workouts.find(function (item) {
      return item.id === body.workoutId && item.username === req.user.username;
    });

    if (!workout) {
      return res.status(404).json({ error: "Workout not found." });
    }

    const posts = await readShared();
    const alreadyShared = posts.some(function (post) {
      return post.workoutId === workout.id;
    });

    if (alreadyShared) {
      return res.status(409).json({ error: "This workout is already shared." });
    }

    const post = {
      id: crypto.randomUUID(),
      username: req.user.username,
      workoutId: workout.id,
      finishedAt: workout.finishedAt,
      exercises: workout.exercises,
      muscles: workout.muscles,
      note: note,
      sharedAt: new Date().toISOString()
    };

    posts.push(post);
    await writeShared(posts);

    res.status(201).json(post);
  } catch (error) {
    next(error);
  }
});

// The feed is answered in pages: GET /api/feed?page=2 gives 10 posts per page
// (or ?limit=, at most 50). Without ?page the first page is returned.
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

function readPositiveInteger(value) {
  return /^[1-9][0-9]*$/.test(String(value)) ? Number(value) : null;
}

// GET /api/feed: the workouts that all users have shared, newest first.
router.get("/feed", requireUser, async function (req, res, next) {
  try {
    const page = req.query.page === undefined ? 1 : readPositiveInteger(req.query.page);
    const limit = req.query.limit === undefined ? DEFAULT_PAGE_SIZE : readPositiveInteger(req.query.limit);

    if (page === null || limit === null || limit > MAX_PAGE_SIZE) {
      return res.status(400).json({ error: "page must be 1 or more, and limit between 1 and " + MAX_PAGE_SIZE + "." });
    }

    const posts = await readShared();
    posts.sort(function (a, b) {
      return b.sharedAt.localeCompare(a.sharedAt);
    });

    const start = (page - 1) * limit;
    res.json({
      posts: posts.slice(start, start + limit),
      page: page,
      limit: limit,
      total: posts.length,
      totalPages: Math.ceil(posts.length / limit)
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;