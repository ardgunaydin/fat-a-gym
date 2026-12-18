// Workout history (FR-10): a logged-in user keeps the workouts on the server,
// everyone else keeps them in LocalStorage.
const HISTORY_STORAGE_KEY = "fat-a-gym-history";
const TOKEN_STORAGE_KEY = "fatagym-token";
const HISTORY_API_URL = "http://localhost:3000/api/workouts";

// The workouts of the logged-in user; null while nobody is logged in.
let serverHistory = null;

// The history grows with every workout, so only the newest ones are shown at first
// and the rest are opened with a button. Nothing is deleted.
const HISTORY_PAGE_SIZE = 5;
let visibleWorkoutCount = HISTORY_PAGE_SIZE;

function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || "";
}

function getLocalHistory() {
  const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);

  if (!savedHistory) {
    return [];
  }

  try {
    const history = JSON.parse(savedHistory);
    return Array.isArray(history) ? history : [];
  } catch (error) {
    console.error("Could not read the workout history:", error);
    return [];
  }
}

function saveLocalHistory(history) {
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
}

// The finished workouts, newest first: from the account when the user is logged in.
function getWorkoutHistory() {
  if (getAuthToken() && serverHistory) {
    return serverHistory;
  }

  return getLocalHistory();
}

// Sends one workout to the server; if that fails it is saved in the browser instead.
async function postWorkoutToServer(entry, token) {
  try {
    const response = await fetch(HISTORY_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      body: JSON.stringify(entry)
    });

    if (!response.ok) {
      throw new Error("The server answered " + response.status);
    }
  } catch (error) {
    console.error("Could not save the workout on the server:", error);

    const history = getLocalHistory();
    history.unshift(entry);
    saveLocalHistory(history);
  }
}

// Reads the workouts of the account, so another browser shows them after a login.
async function loadHistoryFromServer(container) {
  const token = getAuthToken();

  if (!token) {
    serverHistory = null;
    return;
  }

  try {
    const response = await fetch(HISTORY_API_URL, {
      headers: { "Authorization": "Bearer " + token }
    });

    if (!response.ok) {
      throw new Error("The server answered " + response.status);
    }

    const workouts = await response.json();
    serverHistory = Array.isArray(workouts) ? workouts : [];
  } catch (error) {
    // The browser copy stays on the screen.
    console.error("Could not read the workout history from the server:", error);
    return;
  }

  visibleWorkoutCount = HISTORY_PAGE_SIZE;
  renderWorkoutHistory(container);
  // The statistics panel reads the same list.
  document.dispatchEvent(new CustomEvent("historyLoaded"));
}

// Adds one finished workout to the top of the history, so the newest one comes first.
function addWorkoutToHistory(workout) {
  if (!Array.isArray(workout) || workout.length === 0) {
    return getWorkoutHistory();
  }

  const entry = {
    finishedAt: new Date().toISOString(),
    exercises: workout.map(function (exercise) {
      return exercise.name || "Unnamed exercise";
    }),
    // The muscle group is saved too, so the statistics panel can count by muscle.
    muscles: workout.map(function (exercise) {
      return exercise.muscle || "";
    })
  };

  const token = getAuthToken();

  if (token) {
    const history = serverHistory || [];
    history.unshift(entry);
    serverHistory = history;
    postWorkoutToServer(entry, token);

    return history;
  }

  const history = getLocalHistory();
  history.unshift(entry);
  saveLocalHistory(history);

  return history;
}

// Written as "December 2026": the heading above a group of workouts.
function formatMonthLabel(isoDate) {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

// Written as "18 Dec, 14:20", because the year is already in the month heading.
function formatHistoryDate(isoDate) {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) +
    ", " + date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

// The history is already sorted, newest first, so a new group starts when the month changes.
function groupWorkoutsByMonth(workouts) {
  const groups = [];

  workouts.forEach(function (entry) {
    const label = formatMonthLabel(entry.finishedAt);
    const lastGroup = groups[groups.length - 1];

    if (lastGroup && lastGroup.label === label) {
      lastGroup.workouts.push(entry);
      return;
    }

    groups.push({ label: label, workouts: [entry] });
  });

  return groups;
}

// The heading shows the total of the month, not the rows drawn on the screen.
function countWorkoutsByMonth(workouts) {
  const totals = {};

  workouts.forEach(function (entry) {
    const label = formatMonthLabel(entry.finishedAt);
    totals[label] = (totals[label] || 0) + 1;
  });

  return totals;
}

// The completed marks are cleared too, so the next workout does not start with old ticks.
function finishCurrentWorkout() {
  const workout = getCurrentWorkout();

  if (workout.length === 0) {
    return false;
  }

  addWorkoutToHistory(workout);
  clearCurrentWorkout();
  clearCompletedExercises();

  return true;
}

// The button lives in this file, so js/workout-builder.js is not edited.
function createFinishWorkoutButton(container) {
  const finishButton = document.createElement("button");
  finishButton.type = "button";
  finishButton.textContent = "Finish Workout";

  finishButton.addEventListener("click", function () {
    if (!finishCurrentWorkout()) {
      return;
    }

    // The new workout is the first one, so the list starts from the top again.
    visibleWorkoutCount = HISTORY_PAGE_SIZE;
    renderWorkoutList(document.getElementById("workout-list"));
    renderWorkoutHistory(container);
    document.dispatchEvent(new CustomEvent("workoutFinished"));
  });

  return finishButton;
}

// The question is asked inside the page, because the buttons of window.confirm() are written
// in the language of the browser and the whole app is in English.
function createClearConfirmation(container) {
  const confirmation = document.createElement("div");
  confirmation.className = "history-confirm";

  const question = document.createElement("span");
  question.textContent = "Delete all finished workouts? This cannot be undone.";

  const yesButton = document.createElement("button");
  yesButton.type = "button";
  yesButton.textContent = "Yes, clear";

  yesButton.addEventListener("click", function () {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
    visibleWorkoutCount = HISTORY_PAGE_SIZE;
    renderWorkoutHistory(container);
    document.dispatchEvent(new CustomEvent("historyCleared"));
  });

  const noButton = document.createElement("button");
  noButton.type = "button";
  noButton.textContent = "Cancel";

  // Drawing the section again brings the normal buttons back and keeps every workout.
  noButton.addEventListener("click", function () {
    renderWorkoutHistory(container);
  });

  const actions = document.createElement("div");
  actions.className = "history-confirm-actions";
  actions.append(yesButton, noButton);

  confirmation.append(question, actions);

  return confirmation;
}

// Promised in the sprint 3 summary: the history grows without a limit, so it needs a way out.
function createClearHistoryButton(container) {
  const clearButton = document.createElement("button");
  clearButton.type = "button";
  clearButton.textContent = "Clear History";

  clearButton.addEventListener("click", function () {
    clearButton.replaceWith(createClearConfirmation(container));
  });

  return clearButton;
}

function renderWorkoutHistory(container) {
  if (!container) {
    return;
  }

  container.replaceChildren();

  const heading = document.createElement("h2");
  heading.textContent = "Workout History";
  const buttons = document.createElement("div");
  buttons.className = "history-buttons";
  buttons.append(createFinishWorkoutButton(container));

  container.append(heading, buttons);

  const history = getWorkoutHistory();

  if (history.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "No finished workouts yet.";
    container.appendChild(emptyMessage);
    return;
  }

  // Only the browser copy can be cleared, so the button is hidden for a logged-in user.
  if (!getAuthToken()) {
    buttons.appendChild(createClearHistoryButton(container));
  }

  const shownWorkouts = history.slice(0, visibleWorkoutCount);
  const monthTotals = countWorkoutsByMonth(history);

  groupWorkoutsByMonth(shownWorkouts).forEach(function (group) {
    const monthHeading = document.createElement("h3");
    monthHeading.className = "history-month";
    monthHeading.textContent = group.label + " (" + monthTotals[group.label] + ")";

    const list = document.createElement("ul");

    group.workouts.forEach(function (entry) {
      const item = document.createElement("li");

      const date = document.createElement("strong");
      date.textContent = formatHistoryDate(entry.finishedAt);

      const exercises = document.createElement("span");
      exercises.textContent = " - " + entry.exercises.join(", ");

      item.append(date, exercises);
      list.appendChild(item);
    });

    container.append(monthHeading, list);
  });

  // Older workouts are still saved; they are only one click away.
  if (history.length > shownWorkouts.length) {
    const remaining = history.length - shownWorkouts.length;
    const moreButton = document.createElement("button");
    moreButton.type = "button";
    moreButton.className = "history-more";
    moreButton.textContent = "Show older workouts (" + remaining + " left)";

    moreButton.addEventListener("click", function () {
      visibleWorkoutCount = visibleWorkoutCount + HISTORY_PAGE_SIZE;
      renderWorkoutHistory(container);
    });

    container.appendChild(moreButton);
  }
}

// The section is created here, so the shared index.html only gets the script line.
function createHistorySection() {
  const layout = document.querySelector(".layout");

  if (!layout) {
    return null;
  }

  // Without a grid area the section lands in the first column, under the body map.
  const placement = document.createElement("style");
  placement.textContent =
    "@media (min-width: 768px) { #workout-history { grid-column: 2; } }" +
    "#workout-history .history-buttons { display: flex; flex-wrap: wrap; gap: 0.5rem;" +
    " align-items: center; }" +
    "#workout-history .history-confirm { flex-basis: 100%; display: grid; gap: 0.5rem;" +
    " justify-items: start; }" +
    "#workout-history .history-confirm span { font-size: var(--text-sm); color: var(--muted); }" +
    "#workout-history .history-confirm-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }" +
    "#workout-history .history-more { margin-top: 0.5rem; }" +
    "#workout-history .history-month { margin: 1rem 0 0.25rem; font-size: var(--text-sm);" +
    " text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted);" +
    " border-bottom: 1px solid var(--border); padding-bottom: 0.25rem; }";
  document.head.appendChild(placement);

  const section = document.createElement("section");
  section.id = "workout-history";
  section.setAttribute("aria-label", "Workout history");

  const workoutList = document.getElementById("workout-list");

  if (workoutList) {
    workoutList.after(section);
  } else {
    layout.appendChild(section);
  }

  return section;
}

// js/auth.js saves the token when the server answers, so the history waits a second
// after the login form is sent and then reads the workouts of the account.
function watchLogInAndOut(container) {
  document.addEventListener("submit", function (event) {
    if (event.target.id === "login-form" || event.target.id === "register-form") {
      setTimeout(function () {
        loadHistoryFromServer(container);
      }, 1000);
    }
  });

  const logoutButton = document.getElementById("logout-button");

  if (logoutButton) {
    // After a logout the account list is dropped and the browser copy is shown again.
    logoutButton.addEventListener("click", function () {
      serverHistory = null;
      visibleWorkoutCount = HISTORY_PAGE_SIZE;
      renderWorkoutHistory(container);
      document.dispatchEvent(new CustomEvent("historyLoaded"));
    });
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const section = createHistorySection();

  renderWorkoutHistory(section);
  loadHistoryFromServer(section);
  watchLogInAndOut(section);
});
