# Summary of the finished sprint – Sprint 4

Ali Erdem Dikdere

## 1. Table of the finished sprint.

| Start date | End date | Aysel Feyza Sivrihisar | Arda Günaydın | Tamara Marusych | Ali Erdem Dikdere | Hassan Maaz |
| --- | --- | --- | --- | --- | --- | --- |
| 27.11.2026 | 11.12.2026 | Not reported | Not reported | Not reported | Homepage repair (1 SP); front muscle heatmap (4 SP); rule-based workout recommendations (5 SP); technical documentation. | Not reported |

## 2. Summary of the finished sprint.

### Finished tasks

The invalid closing header tag in index.html was removed to restore the homepage structure. The front muscle heatmap in anatomy.js was updated to count exercises from completed workout history and assign data-intensity values from 0 to 3. The recommendations.js file was added to prioritise muscles not trained for at least seven days and suggest up to three exercises. The rules were described in technical-documentation.md as a rule-based approach, not a machine learning model. The implementation covers the three assigned tasks (10 SP).

### Unfinished tasks

Removal of the extra fat-a-gym entry in the repository root has not been confirmed. The final browser tests for the heatmap and recommendations, and the integration of the changes into the main branch, still need confirmation.

### What went well?

The existing workout history and exercise JSON files were reused without changing the storage files. Both the front heatmap and the recommendation system use the same history analysis, and the intensity values are limited to 0–3. The recommendation rules are simple and easy to explain.

### What (and how) could be improved?

The features should be tested after several completed workouts, after clearing the history and after refreshing the page. The recommendations should be checked with records older than seven days. The repository should be cleaned up and the final changes reviewed on main before the sprint is marked as fully complete.
