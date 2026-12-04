(function () {
  'use strict';

  const muscles = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'abs', 'legs', 'glutes'];
  const day = 24 * 60 * 60 * 1000;
  const nameKey = name => String(name || '').trim().toLowerCase();

  function analyseHistory(history, exercises, now = Date.now()) {
    const byName = new Map(exercises.map(exercise => [nameKey(exercise.name), exercise.muscle]));
    const stats = Object.fromEntries(muscles.map(muscle => [muscle, { count: 0, last: null }]));
    for (const workout of history) {
      if (!workout) continue;
      const date = Date.parse(workout.finishedAt);
      if (!Number.isFinite(date) || date > now) continue;
      const names = Array.isArray(workout.exercises) ? workout.exercises : [];
      const saved = Array.isArray(workout.muscles) ? workout.muscles : [];
      for (let i = 0; i < Math.max(names.length, saved.length); i++) {
        const muscle = muscles.includes(saved[i]) ? saved[i] : byName.get(nameKey(names[i]));
        if (!muscles.includes(muscle)) continue;
        const stat = stats[muscle];
        stat.count++;
        if (stat.last === null || date > stat.last) stat.last = date;
      }
    }
    return stats;
  }

  function chooseRecommendations(stats, exercises, now = Date.now()) {
    const age = muscle => stats[muscle].last === null ? Infinity : now - stats[muscle].last;
    const ranked = muscles.filter(muscle => age(muscle) >= 7 * day)
      .sort((a, b) => age(a) === age(b) ? 0 : age(a) > age(b) ? -1 : 1);
    const groups = ranked.map(muscle => exercises.filter(exercise => exercise.muscle === muscle));
    const result = [];
    for (let round = 0; result.length < 3 && groups.some(group => group.length > round); round++) {
      for (const group of groups) {
        const exercise = group[round];
        if (exercise && result.length < 3 && !result.some(e => e.id === exercise.id)) {
          result.push(exercise);
        }
      }
    }
    return result;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { analyseHistory, chooseRecommendations };
  }
  if (typeof document === 'undefined') return;

  async function loadCatalog() {
    const files = await Promise.all(muscles.map(async muscle => {
      try {
        const response = await fetch(`data/${muscle}.json`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error('Invalid exercise data');
        return data.filter(exercise => exercise && exercise.id && exercise.name && exercise.muscle === muscle);
      } catch (error) {
        console.warn('Recommendation data unavailable:', muscle, error);
        return [];
      }
    }));
    return files.flat();
  }

  function renderRecommendations(panel, stats, exercises, now) {
    const heading = document.createElement('h2');
    heading.textContent = 'Recommended Exercises';
    panel.replaceChildren(heading);
    const selected = chooseRecommendations(stats, exercises, now);
    if (!selected.length) {
      const message = document.createElement('p');
      message.textContent = exercises.length ? 'No overdue muscle groups with available exercises.' : 'Exercise data is unavailable.';
      panel.append(message);
      return;
    }
    const description = document.createElement('p');
    description.textContent = 'Muscles not trained for at least 7 days are prioritised.';
    panel.append(description);
    const list = document.createElement('ul');
    for (const exercise of selected) {
      const item = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = exercise.name;
      const meta = document.createElement('span');
      meta.className = 'recommendation-reason';
      const last = stats[exercise.muscle].last;
      const reason = last === null ? 'Never trained in saved history' : `Last trained ${Math.floor((now - last) / day)} days ago`;
      meta.textContent = `${exercise.muscle.charAt(0).toUpperCase() + exercise.muscle.slice(1)} · ${reason}`;
      item.append(name, meta);
      list.append(item);
    }
    panel.append(list);
  }

  document.addEventListener('DOMContentLoaded', function () {
    const historyPanel = document.getElementById('workout-history');
    if (!historyPanel || typeof getWorkoutHistory !== 'function') return;

    const style = document.createElement('style');
    style.textContent = '#workout-recommendations { margin-top: 1.25rem; }' +
      '#workout-recommendations .recommendation-reason { display: block; color: var(--muted); font-size: var(--text-sm); }';
    document.head.append(style);
    const panel = document.createElement('div');
    panel.id = 'workout-recommendations';
    panel.setAttribute('aria-label', 'Recommended exercises');
    let exercises = [];
    let ready = false;

    function refresh() {
      if (!historyPanel.contains(panel)) historyPanel.append(panel);
      const now = Date.now();
      const stats = analyseHistory(getWorkoutHistory(), exercises, now);
      document.dispatchEvent(new CustomEvent('fatagym:history-stats', { detail: stats }));
      if (ready) renderRecommendations(panel, stats, exercises, now);
      else panel.textContent = 'Loading recommendations…';
    }

    // The history section rebuilds its children even when Clear History is cancelled.
    const observer = new MutationObserver(() => {
      if (!historyPanel.contains(panel)) refresh();
    });
    observer.observe(historyPanel, { childList: true });
    ['workoutFinished', 'historyCleared'].forEach(event => document.addEventListener(event, refresh));
    window.addEventListener('storage', event => {
      if (event.key === 'fat-a-gym-history' || event.key === null) refresh();
    });
    refresh();
    loadCatalog().then(catalog => {
      exercises = catalog;
      ready = true;
      refresh();
    });
  });
})();
