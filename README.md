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

User accounts, the workout history on the server and community sharing are handled by a small Node.js server in `server/`. Data is kept in JSON files in `server/data/`; there is no database.

## Technology Stack

HTML5, CSS3 and JavaScript for the application itself, SVG for the interactive anatomy, JSON for the exercise data, LocalStorage for saved workouts, Node.js with Express for the server, Git and GitHub for version control.

The front end has no build step.

## UI/UX Design

A modern and sporty interface: black or dark grey background with a neon green accent, clean and readable typography, consistent button, card and panel styles, and smooth transitions and hover feedback. The layout is responsive for desktop and mobile. The main screen shows the anatomical body model next to the exercise information panel.

## Installation

You need:

- [Git](https://git-scm.com)
- [Node.js](https://nodejs.org) (LTS version) for the server
- [Python 3](https://www.python.org) to serve the page (any static web server on port 8000 also works)

Clone the repository and install the server packages:

```
git clone https://github.com/ardgunaydin/fat-a-gym.git
cd fat-a-gym
cd server
npm install
```

`npm install` reads `server/package.json` and installs Express and bcryptjs into `server/node_modules/`, which is not committed. Run it again after pulling a change that adds a package.

## Running the application

The application has two parts, and each runs in its own terminal:

| Terminal | Folder | Command | Address |
|---|---|---|---|
| 1 – API server | `server/` | `npm start` | http://localhost:3000 |
| 2 – page | project root | `python -m http.server 8000` | http://localhost:8000 |

1. In the first terminal, run `npm start` in `server/`. It prints `FATaGYM server is running on http://localhost:3000`. Open http://localhost:3000/api/health to check it; the answer is `{"status":"ok"}`.
2. In the second terminal, run `python -m http.server 8000` in the project root and open http://localhost:8000.
3. Stop both with Ctrl+C.

Good to know:

- **Use port 8000 for the page.** The server only accepts requests from `http://localhost:8000` and `http://127.0.0.1:8000` (CORS). On another port, for example Live Server's 5500, the page opens, but login and the server history do not work.
- **Do not open `index.html` directly.** Over the `file://` protocol the browser blocks reading the JSON data files.
- **The page also works without the server.** The muscle map, exercises, filters, the workout builder and Workout Mode run in the browser, and the workout history is then kept only in LocalStorage. Login and saving the history on the server need the server.
- **Restart the server after changing it.** Node does not reload changed files: after editing a file in `server/`, press Ctrl+C and run `npm start` again. For changes to the page, reloading with Ctrl+Shift+R is enough.

## API routes

All routes start with `http://localhost:3000`. Request bodies and answers are JSON, and errors answer as `{ "error": "message" }`.

Routes marked **yes** in the Login column need the token from `/api/register` or `/api/login` in the `Authorization: Bearer <token>` header. Without a valid token they answer `401` with `{ "error": "Please log in first." }`.

### Server and accounts

| Route | Method | Login | Body | Answer |
|---|---|---|---|---|
| `/api/health` | GET | no | — | `200` with `{ "status": "ok" }` when the server is running |
| `/api/register` | POST | no | `{ "username", "password" }` | `201` with `{ "username", "token" }`; `400` for an invalid user name (3–30 letters, digits, `.`, `-`, `_`) or a password shorter than 6 characters; `409` when the user name is taken |
| `/api/login` | POST | no | `{ "username", "password" }` | `200` with `{ "username", "token" }`; `401` for a wrong user name or password |

Passwords are hashed with bcrypt (the `bcryptjs` package) and are never stored as plain text. A new token is created at every login.

### Workout history

| Route | Method | Login | Body | Answer |
|---|---|---|---|---|
| `/api/workouts` | GET | yes | — | `200` with the user's workouts as an array, newest first |
| `/api/workouts?page=2&limit=10` | GET | yes | — | `200` with `{ "workouts", "page", "limit", "total", "totalPages" }`; 10 workouts per page by default, `limit` at most 50; `400` for an invalid `page` or `limit` |
| `/api/workouts` | POST | yes | `{ "finishedAt", "exercises", "muscles" }` | `201` with the saved workout and its `id`; `400` when `exercises` is not a list of names |
| `/api/workouts/:id` | DELETE | yes | — | `204` when the workout is deleted; `404` when it does not exist or belongs to another user |

Each user sees only their own workouts. Every workout has an `id` that the delete route uses; workouts saved before Sprint 5 get an id the first time the file is read. Without `page`, `GET /api/workouts` returns the full list as an array, which is what `js/history.js` reads. Workouts are saved in the same shape that `js/history.js` uses (`finishedAt`, `exercises`, `muscles`).

### Community

| Route | Method | Login | Body | Answer |
|---|---|---|---|---|
| `/api/shared` | POST | yes | `{ "workoutId", "note" }` | `201` with the shared post; `400` without a `workoutId` or with a note that is not text or longer than 200 characters; `404` when the workout does not exist or belongs to another user; `409` when it is already shared |
| `/api/feed?page=1&limit=10` | GET | yes | — | `200` with `{ "posts", "page", "limit", "total", "totalPages" }`, the workouts that all users have shared, newest first; without `page` the first page is returned; `400` for an invalid `page` or `limit` |

`note` is optional. A user can share only their own workouts, each one once. A shared post holds `id`, `username`, `workoutId`, `finishedAt`, `exercises`, `muscles`, `note` and `sharedAt`. The workout is copied when it is shared, so it stays in the feed even if it is later deleted from the history.

### Data files

| File | Contents |
|---|---|
| `server/data/users.json` | user names, password hashes and tokens |
| `server/data/workouts.json` | the workout history of every user |
| `server/data/shared.json` | the shared workouts shown in the feed |

The server creates these files when they are first needed. They are listed in `.gitignore` and never committed, so a fresh clone starts with no users.

### Trying the API

From the browser console on http://localhost:8000:

```js
var login = await fetch("http://localhost:3000/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "testuser", password: "secret123" }) }).then(r => r.json());
var token = login.token;
await fetch("http://localhost:3000/api/feed", { headers: { Authorization: "Bearer " + token } }).then(r => r.json());
```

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
    │   ├── index.js          starts the server, CORS, connects the routes
    │   ├── auth.js           login check used by the routes
    │   ├── routes/
    │   │   ├── users.js      register and login
    │   │   ├── workouts.js   workout history
    │   │   └── shared.js     community: sharing and the feed
    │   ├── package.json
    │   └── data/             JSON data files, not committed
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
