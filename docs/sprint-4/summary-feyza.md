# Summary of the finished sprint

## Aysel Feyza Sivrihisar

1. Table of the finished sprint.

| Start date | End date | Aysel Feyza Sivrihisar | Arda Günaydın | Tamara Marusych | Ali Dikdere | Hassan Maaz |
|---|---|---|---|---|---|---|
| 27.11.2026 | 11.12.2026 | Muscle groups in the workout history; statistics panel; clearing the history; history and statistics documentation with screenshots; workout history of a logged-in user saved on the server; older workouts opened with a button. | Server skeleton; registration and login API with bcrypt and CORS; workout history API; rest timer ring and running rest; Sprint 4 Trello cards. | Workout history layout styles; theme switching section of the technical documentation. | Homepage repair; front muscle heatmap; rule-based workout recommendations; Sprint 2 and 3 summaries. | Back-view heatmap; heatmap legend contrast check; back view and switching documentation. |

2. Summary of my finished sprint.

| Question | Answer |
|---|---|
| Finished tasks | In week 1 I finished the progress statistics and my documentation sections (7 SP). The workout history box was moved next to the workout list, a finished workout now also saves the muscle group of its exercises, and the statistics panel shows three numbers from the finished workouts: the total, the days trained in the last seven days and the most trained muscle group. I also added Clear History, where the question is asked inside the page, and wrote my sections of the technical documentation and the user manual with screenshots. In week 2 I moved the workout history to the server (3 SP). Until this sprint the history could only be kept in the browser, because the project had no server; that was a temporary solution. Now a logged-in user reads and writes the workouts through Arda's GET and POST /api/workouts with the token from the login, so the history belongs to the account and not to one computer. A user who is not logged in keeps the history in the browser as before, so the page still works without the server. The history also grows with every workout, so the list shows the five newest ones and opens five more with Show older workouts. |
| Unfinished tasks | None of my own tasks; all ten story points are finished. One item moves to Sprint 5: the API has no route for deleting a workout, so Clear History is only shown when nobody is logged in. |
| What went well? | I tested every case in the browser before writing this summary. A workout finished while logged in was sent to the API and appeared in the history and in the statistics without a reload, and after logging in on a second browser with an empty storage the same workout was there, which was the goal of my task. Logged out, the page kept using the browser storage, and with the server stopped the finished workout stayed in the browser instead of being lost. Everything stayed inside my own files, so I had no merge conflicts. |
| What could be improved? | The workout history keeps growing, and a long list fills the page. For now it shows five workouts at a time, which is enough, but the server still sends the whole history. In Sprint 5 the API could send one page at a time, and the workouts could be grouped by month, so a user with a long history finds a workout faster. |
