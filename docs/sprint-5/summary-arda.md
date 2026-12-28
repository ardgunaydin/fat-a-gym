# Summary of the finished sprint

## Arda Günaydın

1. Table of the finished sprint.

| Start date | End date | Aysel Feyza Sivrihisar | Arda Günaydın | Tamara Marusych | Ali Dikdere | Hassan Maaz |
|---|---|---|---|---|---|---|
| 11.12.2026 | 25.12.2026 | Clear History for a logged-in user with the delete route; workout history grouped by month; sharing a finished workout to the community feed; documentation and user manual sections for both features. | Delete route and paged workout history; community API with POST /api/shared and GET /api/feed; README with installation, running the server and all API routes. | Community page layout and shared-workout cards; rendering of the community feed and the profile area; My Workout saved to the account. | AI workout recommendations: a score for each exercise from the saved history, one reason line per recommendation and weights that react to feedback; favorites saved to the account. | Keyboard access and labels for login, community feed and profile; colour contrast check of the community cards (NFR-07); browser and real-device tests (NFR-02, NFR-04); repeatable test script. |

2. Summary of my finished sprint.

| Question | Answer |
|---|---|
| Finished tasks | In week 1 I gave every saved workout an id and added DELETE /api/workouts/:id, which deletes one workout of the logged-in user, and a paged history with GET /api/workouts?page=&limit= (PR #49). In week 2 I built the community API (PR #50): POST /api/shared shares one of the user’s own workouts with an optional note, and GET /api/feed lists what all users have shared, newest first, in pages. I moved the login check to server/auth.js so both route files use the same code. Finally I rewrote the README with installation, running the two servers and tables of all API routes (PR #51). |
| Unfinished tasks | All my planned tasks (12 SP) are finished. The delete, paging and community routes are on main and documented in the README, ready for the community page and the share button. |
| What went well? | I tested every route locally and in the browser console: delete 204, deleting again 404, another user’s workout 404; with 13 workouts page 1 had 10 and page 2 had 3, and page=0 or limit=99 gave 400. Sharing returned 201, sharing the same workout again 409, and the feed returned the shared post with page, total and totalPages. A shared workout is stored as a copy, so it stays in the feed after it is deleted from the history. |
| What could be improved? | Everything I planned for this sprint was finished, and the server now covers accounts, the workout history and the community feed. The README explains how to install and run the whole project, so every team member can start it the same way. In the next sprint I want to help the team connect the community page and the share button to these routes. |
