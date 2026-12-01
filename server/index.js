// FATaGYM server (Sprint 4): the backend foundation.
// Data will be kept in JSON files in server/data/; there is no database.
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

// Lets later routes read JSON request bodies, for example POST /api/register.
app.use(express.json());

// Health check: shows that the server is running.
app.get("/api/health", function (req, res) {
  res.json({ status: "ok" });
});

app.listen(PORT, function () {
  console.log("FATaGYM server is running on http://localhost:" + PORT);
});