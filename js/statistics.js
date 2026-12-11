// Workout statistics panel: three numbers read from the workout history.
function getTotalWorkouts(history) {
  return history.length;
}

// Entries saved before the muscle group was added have no muscles, so they are skipped.
function getMostTrainedMuscle(history) {
  const counts = new Map();

  history.forEach(function (entry) {
    if (!Array.isArray(entry.muscles)) {
      return;
    }

    entry.muscles.forEach(function (muscle) {
      if (!muscle) {
        return;
      }

      counts.set(muscle, (counts.get(muscle) || 0) + 1);
    });
  });

  let bestCount = 0;

  counts.forEach(function (count) {
    if (count > bestCount) {
      bestCount = count;
    }
  });

  if (bestCount === 0) {
    return "";
  }

  // A draw is written out with every muscle, because picking one of them would be arbitrary.
  const bestMuscles = [];

  counts.forEach(function (count, muscle) {
    if (count === bestCount) {
      bestMuscles.push(muscle.charAt(0).toUpperCase() + muscle.slice(1));
    }
  });

  return bestMuscles.join(", ");
}

function createStatisticRow(label, value) {
  const row = document.createElement("li");

  const name = document.createElement("span");
  name.textContent = label;

  const number = document.createElement("strong");
  number.textContent = value;

  row.append(name, number);

  return row;
}

// The arrow, the open and closed state and the keyboard support come from <details> itself,
// so this row needs no script of its own.
function createExpandableRow(label, value, detail) {
  const row = document.createElement("li");

  const box = document.createElement("details");

  const summary = document.createElement("summary");

  // The label and the value sit in their own line, so the arrow of <details> stays visible.
  const line = document.createElement("div");
  line.className = "stats-summary";

  const name = document.createElement("span");
  name.textContent = label;

  const number = document.createElement("strong");
  number.textContent = value;

  line.append(name, number);
  summary.appendChild(line);

  const days = document.createElement("p");
  days.className = "stats-detail";
  days.textContent = detail;

  box.append(summary, days);
  row.appendChild(box);

  return row;
}

// Counts the finished workouts day by day: today and the six days before it.
function getLastSevenDays(history, now) {
  const dayKey = function (date) {
    return date.getFullYear() + "-" + date.getMonth() + "-" + date.getDate();
  };

  const days = [];

  for (let back = 6; back >= 0; back--) {
    const date = new Date(now);
    date.setDate(date.getDate() - back);
    days.push({ date: date, count: 0 });
  }

  history.forEach(function (entry) {
    const finishedAt = new Date(entry.finishedAt);

    if (Number.isNaN(finishedAt.getTime())) {
      return;
    }

    const day = days.find(function (candidate) {
      return dayKey(candidate.date) === dayKey(finishedAt);
    });

    if (day) {
      day.count = day.count + 1;
    }
  });

  return days;
}

// How many of the last seven days have a workout.
function getDaysTrained(days) {
  return days.filter(function (day) {
    return day.count > 0;
  }).length;
}

// The days are written out instead of drawn, so the panel stays readable without a legend.
function listTrainedDays(days) {
  return days.filter(function (day) {
    return day.count > 0;
  }).map(function (day) {
    return day.date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" });
  }).join(" · ");
}

function renderWorkoutStatistics(container) {
  if (!container) {
    return;
  }

  container.replaceChildren();

  const heading = document.createElement("h2");
  heading.textContent = "Workout Statistics";
  container.appendChild(heading);

  const history = getWorkoutHistory();

  if (history.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "Finish a workout to see your statistics.";
    container.appendChild(emptyMessage);
    return;
  }

  const mostTrainedMuscle = getMostTrainedMuscle(history);
  const days = getLastSevenDays(history, new Date());

  const trainedDays = listTrainedDays(days);

  const list = document.createElement("ul");
  list.append(
    createStatisticRow("Workouts finished in total", getTotalWorkouts(history)),
    createExpandableRow("Days trained in the last 7 days", getDaysTrained(days) + " of 7",
      trainedDays || "No workout in the last 7 days"),
    createStatisticRow("Muscle you train the most", mostTrainedMuscle || "Not saved yet")
  );

  container.appendChild(list);
}

// The section and its layout rules are created here, so the shared files are not edited.
function createStatisticsSection() {
  const layout = document.querySelector(".layout");

  if (!layout) {
    return null;
  }

  const placement = document.createElement("style");
  placement.textContent =
    "@media (min-width: 768px) { #workout-statistics { grid-column: 2; } }" +
    "#workout-statistics { padding: var(--space-3); }" +
    "#workout-statistics ul { display: grid; gap: 0.6rem; margin: var(--space-2) 0 0;" +
    " padding: 0; list-style: none; }" +
    "#workout-statistics li { display: flex; justify-content: space-between; gap: 1rem;" +
    " padding: 0.75rem 1rem; background: var(--surface-2); border: 1px solid var(--line);" +
    " border-left: 3px solid var(--accent); border-radius: 9px; color: var(--text); }" +
    "#workout-statistics li details { width: 100%; }" +
    "#workout-statistics summary { cursor: pointer; }" +
    "#workout-statistics .stats-summary { display: inline-flex; justify-content: space-between;" +
    " gap: 1rem; width: calc(100% - 1.2rem); vertical-align: middle; }" +
    "#workout-statistics .stats-detail { margin: 0.5rem 0 0; font-size: var(--text-sm);" +
    " color: var(--muted); }";
  document.head.appendChild(placement);

  const section = document.createElement("section");
  section.id = "workout-statistics";
  section.setAttribute("aria-label", "Workout statistics");

  const historySection = document.getElementById("workout-history");

  if (historySection) {
    historySection.after(section);
  } else {
    layout.appendChild(section);
  }

  return section;
}

document.addEventListener("DOMContentLoaded", function () {
  const section = createStatisticsSection();

  renderWorkoutStatistics(section);

  // js/history.js announces these three, so the numbers update without a reload:
  // a finished workout, a cleared history and the list that arrives from the server.
  ["workoutFinished", "historyCleared", "historyLoaded"].forEach(function (eventName) {
    document.addEventListener(eventName, function () {
      renderWorkoutStatistics(section);
    });
  });
});
