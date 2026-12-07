// FATaGYM server (Sprint 4): the backend foundation.
// Data is kept in JSON files in server/data/; there is no database.
const express = require("express");
const usersRouter = require("./routes/users");

const app = express();
const PORT = process.env.PORT || 3000;

// Lets the routes read JSON request bodies, for example POST /api/register.
app.use(express.json());

// Health check: shows that the server is running.
app.get("/api/health", function (req, res) {
  res.json({ status: "ok" });
});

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