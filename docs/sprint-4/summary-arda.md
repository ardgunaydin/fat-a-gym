# Summary of the finished sprint

## Arda Günaydın

1. Table of the finished sprint.

| Start date | End date | Aysel Feyza Sivrihisar | Arda Günaydın | Tamara Marusych | Ali Dikdere | Hassan Maaz |
|---|---|---|---|---|---|---|
| 27.11.2026 | 11.12.2026 | Muscle groups in the workout history; statistics panel; clearing the history; history and statistics documentation with screenshots. | Server skeleton; registration and login API with bcrypt and CORS; workout history API; rest timer ring and running rest; Sprint 4 Trello cards. | Workout history layout styles; theme switching section of the technical documentation. | Homepage repair; front muscle heatmap; rule-based workout recommendations; Sprint 2 and 3 summaries. | Back-view heatmap; heatmap legend contrast check; back view and switching documentation. |

2. Summary of my finished sprint.

| Question | Answer |
|---|---|
| Finished tasks | In week 1 I built the server skeleton (PR #37): a Node.js and Express server in server/ with npm start, a GET /api/health route, a server/data folder and a “Running the server” section in the README. In week 2 I built the registration and login API in server/routes/users.js (PR #43): register stores a bcrypt hash and refuses a taken name; login returns the user name and a new token and refuses a wrong password with 401; CORS allows only the page on port 8000. I then built the workout history API in server/routes/workouts.js: GET and POST /api/workouts for the logged-in user, stored in workouts.json in the shape of js/history.js. I also improved the rest timer (PRs #38, #39) and created the Sprint 4 Trello cards. |
| Unfinished tasks | All my planned tasks (13 SP) are finished. At team level, the login and register forms and the connection of the workout history page to the new API are not on main yet, so the page does not use the server so far. These items move to the next sprint. |
| What went well? | I tested every route from the browser console: register 201, taken name 409, short password 400; login 200 with a new token; wrong password 401. A workout posted to /api/workouts was still returned after a server restart, and requests without a token get 401. users.json holds a bcrypt hash, not the password. I chose bcryptjs (no build tools on Windows) and limited CORS to port 8000. |
| What could be improved? | Everything I planned for this sprint was finished, and the API is ready for the next steps. In the next sprint I want to build on it by connecting the login forms and the workout history to the server together with Tamara and Feyza. |
