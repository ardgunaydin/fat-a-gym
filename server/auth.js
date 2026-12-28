// Login check used by the server routes (Sprint 5).
// The token from /api/login is sent as "Authorization: Bearer <token>";
// the logged-in user is stored in req.user for the route.
const { findUserByToken } = require("./routes/users");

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

module.exports = { requireUser };
