# Summary of the finished sprint

## Arda Günaydın

1. Table of the finished sprint.

| Start date | End date | Aysel Feyza Sivrihisar | Arda Günaydın | Tamara Marusych | Ali Dikdere | Hassan Maaz |
|---|---|---|---|---|---|---|
| 27.11.2026 | 11.12.2026 | Muscle groups in the workout history; statistics panel; clearing the history; history and statistics documentation with screenshots. | Server skeleton; registration and login API with bcrypt and CORS; rest timer ring and running rest; Sprint 4 Trello cards. | Workout history layout styles; theme switching section of the technical documentation. | Homepage repair; front muscle heatmap; rule-based workout recommendations; Sprint 2 and 3 summaries. | Back-view heatmap; heatmap legend contrast check; back view and switching documentation. |

2. Summary of my finished sprint.

| Question | Answer |
|---|---|
| Finished tasks | In week 1 I built the server skeleton (PR #37): a Node.js and Express server in server/ with npm start, a GET /api/health route, a server/data folder and a “Running the server” section in the README. In week 2 I built the registration and login API in server/routes/users.js (PR #43): register checks the input, refuses a taken name and stores a bcrypt hash; login returns the user name and a new token and refuses a wrong password with 401. users.json is kept out of Git and CORS allows only the page on port 8000. I also made the rest timer ring shrink and kept a running rest across exercises (PRs #38, #39), and created the Sprint 4 Trello cards for the team. Ten commits on main. |
| Unfinished tasks | All my planned tasks (10 SP) are finished. At team level, the login and register forms and the server-side workout history are not on main yet, so the page does not use the API so far; the history routes on the server are not assigned in the plan. These items move to the next sprint. |
| What went well? | I tested every route from the browser console: register 201, taken name 409, short password 400; login 200 with a new token; wrong password or unknown user 401 with the same message. users.json holds a bcrypt hash, not the password, and requests from port 8000 work. I chose bcryptjs (same algorithm, no build tools on Windows) and limited CORS to port 8000 instead of serving the whole project, which would have exposed users.json. |
| What could be improved? | Everything I planned for this sprint was finished, and the API is ready for the next steps. In the next sprint I want to build on it by connecting the login forms and the workout history to the server together with Tamara and Feyza. |
