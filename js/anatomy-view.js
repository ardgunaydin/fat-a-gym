(function () {
  'use strict';

  const root = document.getElementById('anatomy-view');
  if (!root) return;

  const frontSvg = root.querySelector('svg');
  if (!frontSvg) {
    console.warn('[anatomy-view] Front map not found. js/anatomy.js must be loaded before js/anatomy-view.js.');
    return;
  }

  const BACK_SVG = `
        <svg class="anatomy-back" data-view="back" viewBox="480 0 480 837"
             xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Back view of the body">
            <title>Back view of the body</title>
            <image href="assets/anatomy/body.webp" x="0" y="0" width="960" height="837"/>

            <polygon class="muscle" data-muscle="back" points="768,100 755,103 751,101 748,103 743,101 739,103 735,101 731,103 716,101 710,106 707,150 702,154 669,166 655,175 674,184 692,188 700,195 697,208 669,237 670,264 668,281 670,310 682,336 693,346 698,356 713,363 720,370 726,382 730,398 743,414 756,397 765,371 774,362 786,357 795,343 802,338 813,318 816,307 815,238 817,237 790,210 786,203 786,195 796,187 805,186 831,176 819,167 778,150 776,106"/>
            <polygon class="muscle" data-muscle="glutes" points="683,340 683,350 679,359 680,368 672,381 669,396 672,441 735,441 738,434 743,430 751,441 813,441 813,419 817,406 816,392 812,377 806,368 802,341 796,343 786,358 774,363 766,371 757,397 743,415 729,398 725,382 719,370 713,364 699,358 687,340"/>
            <polygon class="muscle" data-muscle="legs" points="672,442 676,492 691,537 690,558 692,571 683,595 683,628 685,641 693,658 694,678 708,734 711,753 709,770 734,770 729,753 729,722 732,685 731,654 738,630 738,608 728,572 730,568 730,530 738,480 738,447 743,443 748,447 747,472 755,526 755,565 757,571 747,613 748,633 754,653 754,697 757,752 753,760 752,770 777,770 775,750 778,731 790,686 793,657 800,643 802,633 803,598 794,573 795,535 810,489 813,442"/>
            <polygon class="muscle" data-muscle="shoulders" stroke="transparent" stroke-linejoin="round" stroke-width="10" points="699,195 692,189 680,187 653,176 650,177 649,182 638,193 632,207 629,226 631,255 635,256 646,251 671,234 696,208"/>
            <polygon class="muscle" data-muscle="shoulders" stroke="transparent" stroke-linejoin="round" stroke-width="10" points="790,191 787,195 789,207 818,237 848,255 855,255 856,221 853,205 847,192 837,183 835,177 832,176"/>
            <polygon class="muscle" data-muscle="triceps" stroke="transparent" stroke-linejoin="round" stroke-width="14" points="669,238 646,252 631,258 626,282 626,299 629,312 638,324 632,332 633,337 652,337 652,332 661,318 667,291"/>
            <polygon class="muscle" data-muscle="triceps" stroke="transparent" stroke-linejoin="round" stroke-width="14" points="816,238 819,295 824,317 834,333 833,337 852,337 854,332 847,324 855,315 859,303 859,277 855,259"/>
        </svg>`;

  root.insertAdjacentHTML('beforeend', BACK_SVG);
  const backSvg = root.querySelector('svg[data-view="back"]');
  frontSvg.dataset.view = 'front';

  /* ---------- Front / Back buttons ---------- */

  const bar = document.createElement('div');
  bar.className = 'view-switch';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Body view');

  const buttons = ['front', 'back'].map((view) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'view-switch__btn';
    button.dataset.view = view;
    button.textContent = view === 'front' ? 'Front' : 'Back';
    button.addEventListener('click', () => showView(view));
    bar.appendChild(button);
    return button;
  });

  root.insertBefore(bar, frontSvg);

  /* ---------- heatmap colour legend (NFR-07) ---------- */

  // Four steps for data-intensity 0-3. The colours are not written here: they are the CSS variables
  // --heat-1 ... --heat-3 below, so the legend and the painted regions always use the same colours.
  const LEGEND_STEPS = ['Not trained', 'Trained a little', 'Trained regularly', 'Trained often'];

  const legend = document.createElement('div');
  legend.className = 'heat-legend';
  legend.setAttribute('role', 'group');
  legend.setAttribute('aria-label', 'Heatmap colour legend: from not trained to trained often');
  legend.innerHTML =
    '<span class="heat-legend__end" aria-hidden="true">' + LEGEND_STEPS[0] + '</span>' +
    '<ol class="heat-legend__scale">' +
    LEGEND_STEPS.map((label, step) =>
      '<li class="heat-legend__step" data-step="' + step + '">' +
      '<span class="heat-legend__swatch" aria-hidden="true"></span>' +
      '<span class="heat-legend__name">' + label + '</span></li>'
    ).join('') +
    '</ol>' +
    '<span class="heat-legend__end" aria-hidden="true">' + LEGEND_STEPS[3] + '</span>';

  root.insertBefore(legend, frontSvg);

  function showView(view) {
    hideTooltip();
    frontSvg.style.display = view === 'front' ? '' : 'none';
    backSvg.style.display = view === 'back' ? '' : 'none';
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    });
  }

  document.addEventListener('muscleSelected', (event) => {
    const selected = event.detail && event.detail.muscle;
    root.querySelectorAll('.muscle').forEach((region) => {
      region.classList.toggle('selected', region.dataset.muscle === selected);
    });
  });
  /* ---------- muscle name tooltip (Trello: Display Muscle Name on Hover) ---------- */

  // The text shown for each muscle id. These are the 8 official muscle ids.
  const MUSCLE_NAMES = {
    chest: 'Chest',
    back: 'Back',
    shoulders: 'Shoulders',
    biceps: 'Biceps',
    triceps: 'Triceps',
    abs: 'Abs',
    legs: 'Legs',
    glutes: 'Glutes'
  };

  // One small box that is moved around. It works on the front map and the back map, because
  // every region in both has class="muscle" and data-muscle.
  const tooltip = document.createElement('div');
  tooltip.className = 'muscle-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;
  document.body.appendChild(tooltip);

  // Pointer enters or moves over a region: show its name.
  root.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return;   // a phone has no hover, so no tooltip there
    const region = event.target.closest('.muscle');
    if (!region) { hideTooltip(); return; }
    const id = region.dataset.muscle;
    tooltip.textContent = MUSCLE_NAMES[id] || id;
    tooltip.hidden = false;
    moveTooltip(event);
  });

  // The box follows the pointer.
  root.addEventListener('pointermove', (event) => {
    if (!tooltip.hidden) moveTooltip(event);
  });

  // Pointer leaves the map (or the page is scrolled): hide it.
  root.addEventListener('pointerleave', hideTooltip);
  window.addEventListener('scroll', hideTooltip, { passive: true });

  // Place the box just below and to the right of the pointer, and keep it inside the window so the
  // text is always readable (near the right or bottom edge it flips to the other side).
  function moveTooltip(event) {
    const gap = 14;
    let x = event.clientX + gap;
    let y = event.clientY + gap;
    if (x + tooltip.offsetWidth > window.innerWidth - 8) x = event.clientX - tooltip.offsetWidth - gap;
    if (y + tooltip.offsetHeight > window.innerHeight - 8) y = event.clientY - tooltip.offsetHeight - gap;
    tooltip.style.left = Math.max(8, x) + 'px';
    tooltip.style.top = Math.max(8, y) + 'px';
  }

  function hideTooltip() {
    tooltip.hidden = true;
  }
  /* ---------- heatmap on the back view (Sprint 4) ---------- */

  // js/recommendations.js counts the workout history once (analyseHistory) and sends the result in
  // the event 'fatagym:history-stats': { chest: { count, last }, back: {...}, ... }.
  // js/anatomy.js paints the front from it. The back is painted here from the same event, so the
  // counting is not copied and both views always show the same numbers. The colours are
  // --heat-1 ... --heat-3, the same variables the legend uses.
  function updateBackHeatmap(stats) {
    stats = stats || {};
    backSvg.querySelectorAll('.muscle[data-muscle]').forEach((region) => {
      const muscle = region.dataset.muscle;
      const count = (stats[muscle] && stats[muscle].count) || 0;
      const intensity = Math.min(count, 3);
      region.dataset.intensity = String(intensity);
      region.dataset.count = String(count);
      region.style.setProperty('--heatmap-color', intensity ? 'var(--heat-' + intensity + ')' : 'transparent');

      let title = region.querySelector('title');
      if (!title) {
        title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
        region.prepend(title);
      }
      title.textContent = 'Muscle: ' + muscle + '\nExercises in history: ' + count + '\nIntensity: ' + intensity + '/3';
    });
  }

  updateBackHeatmap();
  document.addEventListener('fatagym:history-stats', (event) => updateBackHeatmap(event.detail));

  /* ---------- keyboard access to the map (NFR-07) ---------- */

  // Every muscle region of both maps becomes a button the keyboard can reach: Tab moves from region
  // to region, Enter or Space selects it. The front regions are made by js/anatomy.js, so the
  // attributes are added here and that file is not edited.
  [['front', frontSvg], ['back', backSvg]].forEach(([view, svg]) => {
    svg.querySelectorAll('.muscle').forEach((region) => {
      const name = MUSCLE_NAMES[region.dataset.muscle] || region.dataset.muscle;
      region.setAttribute('tabindex', '0');
      region.setAttribute('role', 'button');
      region.setAttribute('aria-label', name + ', ' + view + ' view');
      region.setAttribute('aria-pressed', 'false');
    });
  });

  // One listener on the container, like the click. Enter and Space send the same click event a
  // mouse would send, so js/anatomy.js selects the muscle and sends muscleSelected as usual.
  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') return;
    const region = event.target.closest && event.target.closest('.muscle');
    if (!region) return;
    event.preventDefault();               // Space must not scroll the page
    if (event.repeat) return;             // holding the key selects only once
    region.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });

  // Tab runs through the whole body in one line: the front regions, then the back regions. At the
  // end of the visible map the other view is shown and its first (or last) region gets the focus,
  // so the keyboard user does not have to find the Front/Back buttons. The first region of the
  // front and the last region of the back are not caught, so Tab still leaves the map there and
  // the map is never a keyboard trap.
  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || event.ctrlKey || event.altKey || event.metaKey) return;
    const region = event.target.closest && event.target.closest('.muscle');
    if (!region) return;

    const onFront = frontSvg.contains(region);
    const regions = Array.from((onFront ? frontSvg : backSvg).querySelectorAll('.muscle'));
    const other = Array.from((onFront ? backSvg : frontSvg).querySelectorAll('.muscle'));
    if (!other.length) return;

    if (!event.shiftKey && onFront && region === regions[regions.length - 1]) {
      event.preventDefault();
      showView('back');
      other[0].focus();
    } else if (event.shiftKey && !onFront && region === regions[0]) {
      event.preventDefault();
      showView('front');
      other[other.length - 1].focus();
    }
  });

  // The selected state is also told to screen readers.
  document.addEventListener('muscleSelected', (event) => {
    const selected = event.detail && event.detail.muscle;
    root.querySelectorAll('.muscle').forEach((region) => {
      region.setAttribute('aria-pressed', String(region.dataset.muscle === selected));
    });
  });

  const style = document.createElement('style');
  style.textContent = `
    /* #anatomy-view is a row flex container (css/anatomy.css). With the Front/Back bar inside it,
       the bar and the map shared one row and the map shrank to about 90px on a phone. Stacking
       them puts the bar above the map and gives the map its full width again. */
    #anatomy-view {
      flex-direction: column;
    }
    .view-switch {
      display: flex;
      justify-content: center;
      gap: var(--space-1, 0.5rem);
      margin-bottom: var(--space-2, 1rem);
    }
    .view-switch__btn {
      min-width: 96px;
      min-height: 44px;
      background: transparent;
      color: var(--text, #f2f4f5);
      border: 1px solid var(--accent, #39ff14);
    }
    .view-switch__btn[aria-pressed="true"] {
      background: var(--accent, #39ff14);
      color: var(--accent-ink, #0b0d0e);
    }
       #anatomy-view svg {
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }
    .muscle-tooltip {
      position: fixed;
      z-index: 1000;
      padding: 0.3rem 0.65rem;
      border: 1px solid var(--accent, #39ff14);
      border-radius: 6px;
      background: var(--surface-2, #212934);
      color: var(--text, #f2f4f5);
      font-size: var(--text-sm, 0.875rem);
      font-weight: 600;
      line-height: 1.2;
      white-space: nowrap;
      pointer-events: none;
    }
    .muscle-tooltip[hidden] {
      display: none;
    }

    /* Heatmap colours. Dark theme: the values js/anatomy.js paints. Light theme: step 1 and 2 are
       darker, because #facc15 and #f97316 are below 3:1 on the light page (docs/sprint-4/). */
    :root {
      --heat-1: #facc15;
      --heat-2: #f97316;
      --heat-3: #ef4444;
    }
    :root[data-theme="light"] {
      --heat-1: #a67c00;
      --heat-2: #c2570c;
    }
    /* Back view heatmap: the same look as the front rules in js/anatomy.js. The front colours come
       from --heat-1 ... --heat-3 above, so both views change with the theme. */
    #anatomy-view svg[data-view="back"] .muscle[data-intensity]:not([data-intensity="0"]) {
      fill: var(--heatmap-color);
      fill-opacity: 0.45;
    }
    #anatomy-view svg[data-view="back"] .muscle[data-intensity]:not([data-intensity="0"]):hover,
    #anatomy-view svg[data-view="back"] .muscle[data-intensity]:not([data-intensity="0"]).selected {
      fill-opacity: 0.65;
    }

    /* Keyboard focus. The ring is dark with a light glow, because the regions lie on the body
       picture, which is light grey in both themes. A stroke is used instead of outline, because
       outline is not drawn on SVG shapes in every browser. non-scaling-stroke keeps it 3 px wide
       on every screen size and replaces the wide transparent stroke some back regions have. */
    #anatomy-view .muscle:focus {
      outline: none;
    }
    #anatomy-view .muscle:focus-visible {
      stroke: #0b1f4d;
      stroke-width: 3px;
      stroke-linejoin: round;
      vector-effect: non-scaling-stroke;
      filter: drop-shadow(0 0 2px #ffffff) drop-shadow(0 0 2px #ffffff);
    }

    .heat-legend {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-1, 0.5rem);
      margin-bottom: var(--space-2, 1rem);
      color: var(--muted, #9aa6b5);
      font-size: var(--text-sm, 0.875rem);
    }
    .heat-legend__scale {
      display: flex;
      gap: 4px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .heat-legend__step {
      position: relative;
    }
    .heat-legend__swatch {
      display: block;
      width: 2rem;
      height: 1rem;
      border-radius: 3px;
    }
    .heat-legend__step[data-step="0"] .heat-legend__swatch {
      background: transparent;
      border: 2px solid var(--muted, #9aa6b5);
    }
    .heat-legend__step[data-step="1"] .heat-legend__swatch { background: var(--heat-1); }
    .heat-legend__step[data-step="2"] .heat-legend__swatch { background: var(--heat-2); }
    .heat-legend__step[data-step="3"] .heat-legend__swatch { background: var(--heat-3); }
    .heat-legend__name {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    @media (max-width: 420px) {
      .heat-legend__swatch { width: 1.5rem; }
      .heat-legend { font-size: 0.75rem; }
    }`;
  document.head.appendChild(style);

  showView('front');   // the back view is hidden at the start
})();
