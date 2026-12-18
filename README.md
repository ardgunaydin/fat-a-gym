# FATaGYM

### Interactive Human Anatomy & Personalized Workout Platform

**FATaGYM** is an interactive fitness web application designed to make workout planning more visual, accessible, and personalized.

Users explore an interactive human anatomy model, select a muscle group, discover targeted exercises, and build their own workout routines.

Developed for the **Team Project** course at the **University of Lodz**.

---

## Project Objectives

- Make workout discovery intuitive through an interactive human body model.
- Help users understand which muscles are targeted by different exercises.
- Provide structured workout information for beginners and experienced users.
- Allow users to create personalized training routines.
- Deliver a responsive and user-friendly fitness experience.

## Key Features

**Interactive muscle map.** Front and back views of the human body with clickable muscle groups: chest, back, shoulders, biceps, triceps, abs, legs and glutes. The selected muscle is highlighted and its exercises are shown.

**Exercise library.** Exercises organized by muscle group, with step-by-step instructions, recommended sets, repetitions and rest periods, required equipment and difficulty level.

**Exercise filters.** Filter by experience level, by available equipment and by home or gym training.

**Custom workout builder.** Pick exercises from different muscle groups, build a routine and save it locally.

**Planned.** A muscle heatmap that colours the muscles targeted by the exercises in a routine, a workout mode with step-by-step progress, set tracking and rest timers, plus workout history, favorite exercises and basic progress statistics.

User accounts are being added in Sprint 4 through a small Node.js server in `server/`. Data is kept in JSON files in `server/data/`; there is no database.

## Technology Stack

HTML5, CSS3 and JavaScript for the application itself, SVG for the interactive anatomy, JSON for the exercise data, LocalStorage for saved workouts, Node.js with Express for the server, Git and GitHub for version control.

The front end has no build step.

## UI/UX Design

A modern and sporty interface: black or dark grey background with a neon green accent, clean and readable typography, consistent button, card and panel styles, and smooth transitions and hover feedback. The layout is responsive for desktop and mobile. The main screen shows the anatomical body model next to the exercise information panel.

## Getting Started

1. Clone the repository.
2. Start a local web server, for example the Live Server extension in VS Code.
3. Open `index.html` through that server.

Opening `index.html` directly from the file system does not work: the browser blocks reading the JSON data files over the `file://` protocol.

## Running the server

The server lives in `server/` and needs [Node.js](https://nodejs.org) (LTS version).

```
cd server
npm install
npm start
```

`npm install` is needed only the first time, or after a new package is added. The server runs on port 3000; open http://localhost:3000/api/health to check it. The answer is `{"status":"ok"}`. Stop the server with Ctrl+C.

| Route | Method | Body | Answer |
|---|---|---|---|
| `/api/health` | GET | — | `{ "status": "ok" }` when the server is running |
| `/api/register` | POST | `{ "username", "password" }` | `201` with `{ "username", "token" }`; `400` for an invalid user name or a password shorter than 6 characters; `409` when the user name is taken |
| `/api/login` | POST | `{ "username", "password" }` | `200` with `{ "username", "token" }`; `401` for a wrong user name or password |
| `/api/workouts` | GET | — | `200` with the logged-in user's workouts, newest first; `401` without a valid token |
| `/api/workouts?page=2&limit=10` | GET | — | `200` with `{ "workouts", "page", "limit", "total", "totalPages" }`; 10 workouts per page by default, `limit` at most 50; `400` for an invalid `page` or `limit` |
| `/api/workouts` | POST | `{ "finishedAt", "exercises", "muscles" }` | `201` with the saved workout and its `id`; `400` when `exercises` is not a list of names; `401` without a valid token |
| `/api/workouts/:id` | DELETE | — | `204` when the workout is deleted; `404` when it does not exist or belongs to another user; `401` without a valid token |

Passwords are hashed with bcrypt (the `bcryptjs` package) and are never stored as plain text. Users are kept in `server/data/users.json`; this file holds password hashes and tokens, so it is not committed. A new token is created at every login.

The workout routes need the token from `/api/login` in the `Authorization: Bearer <token>` header. Each user sees only their own workouts, and every workout has an `id` that the delete route uses; workouts saved before Sprint 5 get an id the first time the file is read. Without `page`, `GET /api/workouts` still returns the full list as an array. They are kept in `server/data/workouts.json` in the same shape that `js/history.js` saves (`finishedAt`, `exercises`, `muscles`); this file is not committed either.

The page itself is served on port 8000 (`python -m http.server 8000`), so the server allows requests from `http://localhost:8000` and `http://127.0.0.1:8000` (CORS). For example, from the browser console on that page:

```js
fetch("http://localhost:3000/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "testuser", password: "secret123" }) }).then(r => r.json())
```

Data files are kept in `server/data/`. The `node_modules/` folder is created by `npm install` and is not committed.

## Project Structure

    FATaGYM/
    ├── index.html
    ├── css/
    │   ├── style.css
    │   └── responsive.css
    ├── js/
    │   ├── main.js
    │   ├── anatomy.js
    │   ├── exercises.js
    │   ├── filters.js
    │   ├── workout-builder.js
    │   └── storage.js
    ├── data/
    │   └── one JSON file per muscle group
    ├── assets/
    │   └── anatomy/
    ├── server/
    │   ├── index.js
    │   ├── routes/
    │   ├── package.json
    │   └── data/
    └── docs/

Exercise data is split into one file per muscle group instead of a single `exercises.json`, so that two people never edit the same file.

## Team

- **Arda Günaydın** - Scrum Master - filters, workout builder, local storage
- **Tamara Marusych** - Product Owner - interface, design and page setup
- **Aysel Feyza Sivrihisar** - Developer - exercise data model and exercise display
- **Ali Dikdere** - Developer - front muscle map and click events
- **Hassan Maaz** - Developer - back muscle view, view switching and map styling


All five members are developers; Product Owner and Scrum Master are additional responsibilities. The team communicates through a group chat and meets in person once a week.
                                                  
## Project Management

The project follows the Scrum framework in two-week sprints and is managed on Trello:

https://trello.com/b/6ad105e8fa5abf148c173bd8/fatagym-team-project

The board has three lists, Backlog, In Progress and Done. Every card carries two labels: a MoSCoW priority (Must, Should, Could, Won't) and a story point estimate. During a sprint, cards are moved to In Progress and assigned to a member, and every member has at least one task per sprint.

Documentation is kept in this repository under `docs/`: requirements documentation, technical documentation, user manual, one sprint backlog per sprint for the whole team, and one sprint summary per member per sprint.

## Team Contracts

Fixed names that connect the parts written by different members:

- **Muscle identifiers**, used in the SVG, the data file names and the code: `chest`, `back`, `shoulders`, `biceps`, `triceps`, `abs`, `legs`, `glutes`
- **Page section ids**: `#anatomy-view`, `#filter-panel`, `#exercise-list`, `#exercise-detail`, `#workout-list`
- **Muscle selection event**: the map dispatches `muscleSelected` with the muscle id in `detail.muscle`, and the exercise list listens for it
- **Exercise data**: `data/chest.json` is the reference file, every other file copies its structure, field names never change

## Git Workflow

Branch, commit, push, open a pull request, merge into `main` after review. Branch naming follows the pattern `name/area`, for example `name/exercises` or `name/anatomy`. A pull request needs approval from at least one other member. The `main` branch contains stable, reviewed code.

## Development Roadmap

1. **MVP** - homepage, responsive layout, front and back anatomy views, 8 clickable muscle groups, exercise data and dynamic exercise display with detail panels.
2. **Enhanced functionality** - exercise filters, custom workout builder, favorites, muscle heatmap, LocalStorage.
3. **Advanced features** - workout mode, rest timers, workout history, progress statistics.

The full prioritized backlog is maintained on the Trello board.

## Project Status

Sprint 4 (27 November – 11 December 2026) is in progress. All eight muscle groups have exercise data with photos, and the front and back maps, search, favorites, filters, the workout builder, Workout Mode, the rest timer and the light and dark themes are on `main`. This sprint adds the server: the server skeleton in week 1, registration and login in week 2.

## Academic Information

Developed for educational purposes as part of the Computer Science Team Project course at the University of Lodz, Poland.

---

**FATaGYM - Explore Muscles. Discover Exercises. Build Your Workout.**
