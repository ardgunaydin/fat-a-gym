// User accounts (Sprint 4): POST /api/register and POST /api/login.
// Users are kept in server/data/users.json. Passwords are hashed with bcrypt
// and are never stored as plain text.
const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");

const router = express.Router();
const USERS_FILE = path.join(__dirname, "..", "data", "users.json");
const SALT_ROUNDS = 10;

// Reads all users; a missing or empty file means there are no users yet.
async function readUsers() {
  try {
    const text = await fs.readFile(USERS_FILE, "utf8");
    const users = JSON.parse(text);
    return Array.isArray(users) ? users : [];
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function writeUsers(users) {
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
}

function findUser(users, username) {
  const wanted = username.toLowerCase();
  return users.find(function (user) {
    return user.username.toLowerCase() === wanted;
  });
}

// A simple random token, so the front end knows who is logged in.
function createToken() {
  return crypto.randomBytes(32).toString("hex");
}

// Checks the request body and returns an error message, or null when it is valid.
function validateCredentials(body) {
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!/^[A-Za-z0-9_.-]{3,30}$/.test(username)) {
    return "The user name must be 3 to 30 letters, digits, dots, dashes or underscores.";
  }
  if (password.length < 6) {
    return "The password must be at least 6 characters long.";
  }
  return null;
}

router.post("/register", async function (req, res, next) {
  try {
    const body = req.body || {};
    const problem = validateCredentials(body);
    if (problem) {
      return res.status(400).json({ error: problem });
    }

    const username = body.username.trim();
    const users = await readUsers();
    if (findUser(users, username)) {
      return res.status(409).json({ error: "This user name is already taken." });
    }

    const token = createToken();
    users.push({
      username: username,
      passwordHash: await bcrypt.hash(body.password, SALT_ROUNDS),
      token: token,
      createdAt: new Date().toISOString()
    });
    await writeUsers(users);

    res.status(201).json({ username: username, token: token });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async function (req, res, next) {
  try {
    const body = req.body || {};
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password) {
      return res.status(400).json({ error: "Enter your user name and password." });
    }

    const users = await readUsers();
    const user = findUser(users, username);

    // The same message for an unknown user and a wrong password, so the answer
    // does not tell which user names exist.
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: "Wrong user name or password." });
    }

    user.token = createToken();
    await writeUsers(users);

    res.json({ username: user.username, token: user.token });
  } catch (error) {
    next(error);
  }
});

// Finds the user who owns a token. Other routes, for example /api/workouts,
// use it to know who is logged in. Returns null when the token is unknown.
async function findUserByToken(token) {
  if (typeof token !== "string" || token === "") {
    return null;
  }

  const users = await readUsers();
  return users.find(function (user) {
    return user.token === token;
  }) || null;
}

module.exports = router;
module.exports.findUserByToken = findUserByToken;