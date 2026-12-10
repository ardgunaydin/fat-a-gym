// FATaGYM - exercise data
// This file reads the exercise data files and shows the exercises on the page.

// The exercises of the muscle group that is open right now.
// The filter code needs this full list, not the list shown on the screen.
let loadedExercises = [];

// The list that is on the screen right now (all exercises or a filtered list).
// It is needed to draw the list again after a favorite is added or removed.
let shownExercises = [];

// The list that the body map or the filters asked for, before the search box
// narrows it. The search box draws this list again on every key press.
let requestedExercises = [];

// The text that is in the search box right now, in small letters.
let searchTerm = "";

// Only one rest timer runs at a time, so its id and its remaining time are kept here.
let restTimerId = null;
let restRemainingSeconds = 0;

// The full rest time of the open exercise, used to draw the green ring.
let restTotalSeconds = 0;

// The display that shows the running rest. It changes when another exercise is
// opened, so a running rest keeps counting on the new detail panel.
let restDisplay = null;

// The favorite exercises are kept in the browser under our own key,
// so the saved workout of the workout builder is not touched.
const FAVORITES_KEY = "fatagym-favorites";

// Reads the ids of the favorite exercises from the browser.
function getFavorites() {
  const saved = localStorage.getItem(FAVORITES_KEY);

  if (!saved) {
    return [];
  }

  try {
    return JSON.parse(saved);
  } catch (error) {
    return [];
  }
}

// Tells whether one exercise is marked as favorite.
function isFavorite(exerciseId) {
  return getFavorites().includes(exerciseId);
}

// Adds the exercise to the favorites, or removes it if it is already there.
function toggleFavorite(exerciseId) {
  const favorites = getFavorites();
  const position = favorites.indexOf(exerciseId);

  if (position === -1) {
    favorites.push(exerciseId);
  } else {
    favorites.splice(position, 1);
  }

  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

// Loads the exercises of one muscle group, for example "chest".
// Returns an empty list if the data file cannot be read.
async function loadExercises(muscle) {
  const response = await fetch("data/" + muscle + ".json");

  if (!response.ok) {
    return [];
  }

  try {
    const exercises = await response.json();
    return exercises;
  } catch (error) {
    return [];
  }
}

// Tells whether one exercise name contains the searched text.
// An empty search box lets every exercise pass.
function matchesSearchTerm(exercise) {
  if (searchTerm === "") {
    return true;
  }

  const name = String(exercise.name || "").toLowerCase();
  return name.includes(searchTerm);
}

// Builds the search box above the exercise list.
// The box is created here, so the shared index.html file is not touched.
function initializeExerciseSearch() {
  const listElement = document.getElementById("exercise-list");

  if (!listElement) {
    return;
  }

  const wrapper = document.createElement("section");
  wrapper.className = "exercise-search";

  const label = document.createElement("label");
  label.htmlFor = "exercise-search-input";
  label.textContent = "Search";

  const input = document.createElement("input");
  input.type = "search";
  input.id = "exercise-search-input";
  input.placeholder = "Search exercise name";

  input.addEventListener("input", function () {
    searchTerm = input.value.trim().toLowerCase();

    // Draw the same list again; now the search text decides what is shown.
    renderExerciseList(requestedExercises);
  });

  wrapper.append(label, input);
  
  // The box lives inside the exercise list section, as its first child.
  // Put outside, it would land in the body map column of the page grid.
  listElement.prepend(wrapper);
}

// Empties the search box and the searched text.
function clearExerciseSearch() {
  const input = document.getElementById("exercise-search-input");

  if (input) {
    input.value = "";
  }

  searchTerm = "";
}

// Shows the exercise list.
function renderExerciseList(exercises) {
  const listElement = document.getElementById("exercise-list");
  const detailElement = document.getElementById("exercise-detail");
  
  // Remember the full list of the caller, then keep only the searched names.
  requestedExercises = Array.isArray(exercises) ? exercises : [];
  shownExercises = requestedExercises.filter(matchesSearchTerm);
  
  // Remove the old rows, but keep the search box where it is.
  for (const row of listElement.querySelectorAll(".exercise-item, .empty-message")) {
    row.remove();
  }

  detailElement.innerHTML = "";

  // Explain whether the muscle has no data or the filters found no matches.
  if (shownExercises.length === 0) {
    let message = "No exercises for this muscle yet.";

    if (loadedExercises.length > 0) {
      message = "No exercises match these filters.";
    }
    const messageElement = document.createElement("p");
    messageElement.className = "empty-message";
    messageElement.textContent = message;
    listElement.appendChild(messageElement);
    return;
  }

  for (const exercise of shownExercises) {
    const button = document.createElement("button");
    button.className = "exercise-item";
    const star = isFavorite(exercise.id) ? "★" : "";

    button.innerHTML =
      "<span class='exercise-name'>" + exercise.name + "</span>" +
      "<span class='exercise-meta'>" + exercise.difficulty + " · " +
      exercise.equipment + "</span>" +
      "<span class='exercise-favorite'>" + star + "</span>";

    button.addEventListener("click", function () {
      showExerciseDetails(exercise);
    });

    listElement.appendChild(button);
  }
}

// Writes a number of seconds as minutes and seconds, so 90 becomes 1:30.
function formatRestTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return minutes + ":" + String(seconds).padStart(2, "0");
}

// Shrinks the green ring with the remaining time: the CSS reads --rest-progress
// in its conic-gradient, so 100% is a full ring and 0% an empty one.
function updateRestProgress(display) {
  let percent = 0;

  if (restTotalSeconds > 0) {
    percent = (restRemainingSeconds / restTotalSeconds) * 100;
  }

  display.style.setProperty("--rest-progress", Math.max(0, percent) + "%");
}

// Counts the remaining rest time down to zero, one second at a time.
function runRestCountdown(display) {
  // Only one countdown may run, so an older one is removed first.
  clearInterval(restTimerId);
  restDisplay = display;

  restTimerId = setInterval(function () {
    restRemainingSeconds = restRemainingSeconds - 1;
    restDisplay.textContent = formatRestTime(restRemainingSeconds);
    updateRestProgress(restDisplay);

    if (restRemainingSeconds <= 0) {
      stopRestCountdown();
      restDisplay.textContent = "Rest finished";
    }
  }, 1000);
}

// Tells whether a rest is counting down right now.
function isRestRunning() {
  return restTimerId !== null;
}

// Stops the countdown but keeps the remaining time on the display.
function stopRestCountdown() {
  clearInterval(restTimerId);
  restTimerId = null;
}

// Puts the rest time back to the full value of the exercise and shows it.
function resetRestCountdown(restSeconds, display) {
  stopRestCountdown();
  restTotalSeconds = restSeconds;
  restRemainingSeconds = restSeconds;
  display.textContent = formatRestTime(restSeconds);
  updateRestProgress(display);
}

// Builds the rest timer of one exercise: the start, pause and reset buttons and the remaining time.
function createRestTimer(exercise) {
  if (!exercise.rest) {
    return null;
  }

  const container = document.createElement("div");
  container.className = "rest-timer";

  const display = document.createElement("span");
  display.className = "rest-timer-time";

  // A running rest keeps counting when another exercise is opened; its remaining
  // time moves to the new panel. Without a running rest, the new rest time is shown.
  if (isRestRunning()) {
    restDisplay = display;
    display.textContent = formatRestTime(restRemainingSeconds);
    updateRestProgress(display);
  } else {
    resetRestCountdown(exercise.rest, display);
  }

  const startButton = document.createElement("button");
  startButton.className = "rest-timer-button";
  startButton.textContent = "Start rest";

  const pauseButton = document.createElement("button");
  pauseButton.className = "rest-timer-button";
  pauseButton.textContent = "Pause";

  const resetButton = document.createElement("button");
  resetButton.className = "rest-timer-button";
  resetButton.textContent = "Reset";

  startButton.addEventListener("click", function () {
    // After a finished rest the start button begins a new full rest.
    if (restRemainingSeconds <= 0) {
      restRemainingSeconds = exercise.rest;
      display.textContent = formatRestTime(restRemainingSeconds);
      updateRestProgress(display);
    }

    runRestCountdown(display);
  });

  pauseButton.addEventListener("click", function () {
    stopRestCountdown();
  });

  resetButton.addEventListener("click", function () {
    resetRestCountdown(exercise.rest, display);
  });

  container.appendChild(startButton);
  container.appendChild(pauseButton);
  container.appendChild(resetButton);
  container.appendChild(display);

  return container;
}

// Shows the details of one exercise.
function showExerciseDetails(exercise) {
  const detailElement = document.getElementById("exercise-detail");

  let stepsHtml = "";
  for (const step of exercise.steps) {
    stepsHtml += "<li>" + step + "</li>";
  }

  // Some exercises have two pictures: the start position and the main step.
  const pictures = [];

  if (exercise.image) {
    pictures.push({
      src: exercise.image,
      caption: exercise.imageCaption
    });
  }

  if (exercise.imageEnd) {
    pictures.push({
      src: exercise.imageEnd,
      caption: exercise.imageEndCaption
    });
  }

  let imageHtml = "";

  for (const picture of pictures) {
    imageHtml +=
      "<img class='exercise-image' src='" + picture.src +
      "' alt='" + exercise.name +
      "' width='850' height='567' loading='lazy' style='max-width: 100%; height: auto;'>";

    if (picture.caption) {
      imageHtml += "<p class='exercise-caption'>" + picture.caption + "</p>";
    }
  }

  let placeHtml = "";

  if (exercise.place) {
    placeHtml = "<p>Place: " + exercise.place + "</p>";
  }

  detailElement.innerHTML =
    "<h3>" + exercise.name + "</h3>" +
    imageHtml +
    "<p>Equipment: " + exercise.equipment + "</p>" +
    placeHtml +
    "<p>Difficulty: " + exercise.difficulty + "</p>" +
    "<p>Sets: " + exercise.sets +
    " | Reps: " + exercise.reps +
    " | Rest: " + exercise.rest + " seconds</p>" +
    "<h4>How to do it</h4>" +
    "<ol>" + stepsHtml + "</ol>";
  
  const restTimer = createRestTimer(exercise);

  if (restTimer) {
    detailElement.appendChild(restTimer);
  }

  // The star button adds the exercise to the favorites or removes it from them.
  const favoriteButton = document.createElement("button");
  favoriteButton.className = "favorite-button";
  favoriteButton.textContent = isFavorite(exercise.id)
    ? "★ Remove from favorites"
    : "☆ Add to favorites";

  favoriteButton.addEventListener("click", function () {
    toggleFavorite(exercise.id);

    // Draw the list again so that the star appears or disappears,
    // then open the same exercise again.
    renderExerciseList(requestedExercises);
    showExerciseDetails(exercise);
  });

  detailElement.appendChild(favoriteButton);

  const workoutContainer = document.getElementById("workout-list");
  const addButton = createAddToWorkoutButton(exercise, workoutContainer);

  if (addButton) {
    detailElement.appendChild(addButton);
  }
}

// Gives the full exercise list of the currently selected muscle group.
function getLoadedExercises() {
  return loadedExercises;
}

// Loads exercises when the body map selects a muscle.
document.addEventListener("muscleSelected", async function (event) {
  loadedExercises = await loadExercises(event.detail.muscle);
  
  // A new muscle group starts with an empty search box,
  // in the same way as the filters start again.
  clearExerciseSearch();
  
  renderExerciseList(loadedExercises);

  // Tells the filter panel that a new muscle group is open.
  document.dispatchEvent(new CustomEvent("exercisesLoaded"));
});
initializeExerciseSearch();
