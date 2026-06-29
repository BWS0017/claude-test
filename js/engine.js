/* =============================================================
   F1 PRECISION LEADERSHIP™ — Interaction Engine
   Circuit 3: Monte Carlo — Managing Personal Productivity

   REUSABLE FRAMEWORK: This engine handles all interactions.
   Replace content.js to create new modules — this file stays.
   ============================================================= */

window.ENGINE = (() => {

  // ==========================================================
  // SECTION 1: UTILITY FUNCTIONS
  // ==========================================================

  /** Clamp a number between min and max */
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  /**
   * Animate a number changing (for metric bars and counters)
   * @param {HTMLElement} el - target element
   * @param {number} from - start value
   * @param {number} to - end value
   * @param {number} duration - animation duration in ms
   * @param {string} suffix - optional string appended to value
   */
  const animateNumber = (el, from, to, duration = 800, suffix = '') => {
    if (!el) return;
    const startTime = performance.now();
    const range = to - from;

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + range * eased);
      el.textContent = current + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  // ==========================================================
  // SECTION 2: ASSESSMENT RENDERER (Lap 1)
  // ==========================================================

  /**
   * Render slider-based assessment items
   * @param {Array} questions - array of { id, label, statement, description, lowLabel, highLabel }
   * @param {string} containerId - DOM container ID
   * @param {Function} onAllAnswered - callback when all sliders have been touched
   */
  const renderAssessment = (questions, containerId, onAllAnswered) => {
    const container = document.getElementById(containerId);
    if (!container) return;

    const touched = new Set();

    container.innerHTML = questions.map((q, index) => `
      <div class="assessment-item glass-card" data-question-id="${q.id}">
        <div class="assessment-header">
          <span class="assessment-number">${index + 1}</span>
          <div class="assessment-label-group">
            <h4>${q.label || q.statement}</h4>
            ${q.description ? `<p>${q.description}</p>` : ''}
          </div>
        </div>
        <div class="slider-container">
          <div class="slider-value-display" id="slider-val-${q.id}">3</div>
          <input
            type="range"
            min="1"
            max="5"
            value="3"
            class="assessment-slider"
            data-question-id="${q.id}"
            aria-label="${q.label || q.statement}"
            aria-valuemin="1"
            aria-valuemax="5"
            aria-valuenow="3"
          />
          <div class="slider-labels">
            <span class="slider-label-low">${q.lowLabel || 'Never'}</span>
            <div class="rating-dots">
              ${[1,2,3,4,5].map(n => `<span class="rating-dot" data-dot="${q.id}-${n}">${n}</span>`).join('')}
            </div>
            <span class="slider-label-high">${q.highLabel || 'Always'}</span>
          </div>
        </div>
      </div>
    `).join('');

    // Attach slider event listeners
    container.querySelectorAll('.assessment-slider').forEach(slider => {
      const qId = slider.dataset.questionId;

      const updateDisplay = () => {
        const val = parseInt(slider.value, 10);
        const display = document.getElementById(`slider-val-${qId}`);
        if (display) display.textContent = val;
        slider.setAttribute('aria-valuenow', val);

        // Update dot highlights
        container.querySelectorAll(`[data-dot^="${qId}-"]`).forEach(dot => {
          const dotVal = parseInt(dot.dataset.dot.split('-')[1], 10);
          dot.classList.toggle('active', dotVal <= val);
        });

        touched.add(qId);
        if (touched.size === questions.length && typeof onAllAnswered === 'function') {
          onAllAnswered();
        }
      };

      slider.addEventListener('input', updateDisplay);
      slider.addEventListener('change', updateDisplay);
    });
  };

  /**
   * Get current assessment scores from all sliders
   * @param {string} containerId - DOM container ID
   * @returns {Object} { questionId: score }
   */
  const getAssessmentScores = (containerId) => {
    const container = document.getElementById(containerId);
    if (!container) return {};

    const scores = {};
    container.querySelectorAll('.assessment-slider').forEach(slider => {
      scores[slider.dataset.questionId] = parseInt(slider.value, 10);
    });
    return scores;
  };

  // ==========================================================
  // SECTION 3: GAUGE CHART (SVG Donut Gauge)
  // ==========================================================

  /**
   * Animate the SVG donut gauge to reflect a score
   * @param {number} score - 0 to 100
   * @param {Array} ratings - array of { min, max, label } rating thresholds
   */
  const renderGauge = (score, ratings = []) => {
    const gaugeFill = document.getElementById('gauge-fill');
    const gaugeScore = document.getElementById('gauge-score');
    const gaugeRating = document.getElementById('gauge-rating');

    const radius = 80;
    const circumference = 2 * Math.PI * radius; // ~502.65

    if (gaugeFill) {
      gaugeFill.style.strokeDasharray = circumference;
      // Start fully offset (invisible)
      gaugeFill.style.strokeDashoffset = circumference;

      // Animate to the target offset
      const targetOffset = circumference - (clamp(score, 0, 100) / 100) * circumference;
      const startTime = performance.now();
      const duration = 1200;

      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentOffset = circumference - eased * (circumference - targetOffset);
        gaugeFill.style.strokeDashoffset = currentOffset;
        if (progress < 1) requestAnimationFrame(animate);
      };

      requestAnimationFrame(animate);
    }

    // Animate score counter
    if (gaugeScore) animateNumber(gaugeScore, 0, Math.round(score), 1200);

    // Determine rating label
    if (gaugeRating && ratings.length) {
      const matched = ratings.find(r => score >= r.min && score <= r.max);
      if (matched) gaugeRating.textContent = matched.label;
    } else if (gaugeRating) {
      if (score >= 80) gaugeRating.textContent = 'Excellent';
      else if (score >= 60) gaugeRating.textContent = 'Good';
      else if (score >= 40) gaugeRating.textContent = 'Developing';
      else gaugeRating.textContent = 'Needs Work';
    }
  };

  // ==========================================================
  // SECTION 4: RADAR CHART (SVG Spider Chart)
  // ==========================================================

  /**
   * Render an SVG radar/spider chart
   * @param {Array} scores - array of 0-5 values
   * @param {Array} labels - array of label strings
   * @param {string} containerId - DOM container ID
   */
  const renderRadarChart = (scores, labels, containerId) => {
    const container = document.getElementById(containerId);
    if (!container || !scores.length) return;

    const cx = 150, cy = 150, maxRadius = 100;
    const n = scores.length;
    const rings = [0.2, 0.4, 0.6, 0.8, 1.0];
    const ringLabels = [1, 2, 3, 4, 5];

    // Calculate (x, y) for a given angle and radius
    const getPoint = (index, radiusFraction) => {
      // Start from the top (-π/2) and go clockwise
      const angle = (2 * Math.PI / n) * index - Math.PI / 2;
      const r = radiusFraction * maxRadius;
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle)
      };
    };

    // Build concentric ring polygons
    const ringPolygons = rings.map(fraction => {
      const pts = Array.from({ length: n }, (_, i) => {
        const p = getPoint(i, fraction);
        return `${p.x},${p.y}`;
      }).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>`;
    }).join('\n');

    // Build axis lines from center to each tip
    const axisLines = Array.from({ length: n }, (_, i) => {
      const tip = getPoint(i, 1.0);
      return `<line x1="${cx}" y1="${cy}" x2="${tip.x}" y2="${tip.y}" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>`;
    }).join('\n');

    // Build data polygon
    const dataPoints = Array.from({ length: n }, (_, i) => {
      const fraction = clamp(scores[i], 0, 5) / 5;
      return getPoint(i, fraction);
    });
    const dataPolygonPoints = dataPoints.map(p => `${p.x},${p.y}`).join(' ');

    // Build axis labels
    const axisLabels = Array.from({ length: n }, (_, i) => {
      const tip = getPoint(i, 1.18);
      const label = labels[i] || '';
      // Break long labels into two lines
      const words = label.split(' ');
      const mid = Math.ceil(words.length / 2);
      const line1 = words.slice(0, mid).join(' ');
      const line2 = words.slice(mid).join(' ');
      return `
        <text x="${tip.x}" y="${tip.y}" text-anchor="middle" dominant-baseline="middle"
              font-size="9" fill="rgba(255,255,255,0.85)" font-family="sans-serif">
          <tspan x="${tip.x}" dy="-0.5em">${line1}</tspan>
          ${line2 ? `<tspan x="${tip.x}" dy="1.1em">${line2}</tspan>` : ''}
        </text>`;
    }).join('\n');

    // Build data point circles
    const dataDots = dataPoints.map(p =>
      `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#00c851" stroke="white" stroke-width="1.5"/>`
    ).join('\n');

    const svg = `
      <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Radar chart">
        <g class="rings">${ringPolygons}</g>
        <g class="axes">${axisLines}</g>
        <polygon points="${dataPolygonPoints}"
                 fill="rgba(0,200,81,0.2)"
                 stroke="#00c851"
                 stroke-width="2"
                 stroke-linejoin="round"/>
        <g class="dots">${dataDots}</g>
        <g class="labels">${axisLabels}</g>
      </svg>`;

    container.innerHTML = svg;
  };

  // ==========================================================
  // SECTION 5: MONACO CIRCUIT VISUALISATION
  // ==========================================================

  /**
   * Render an interactive Monaco circuit SVG with pit stop markers
   * @param {string} containerId - DOM container ID
   * @param {Array} pitStops - array of { id, label, icon, trackX, trackY, visited }
   * @param {Function} onPitStopClick - callback(stopId)
   */
  const renderMonacoCircuit = (containerId, pitStops, onPitStopClick) => {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Monaco-inspired circuit path (viewBox 0 0 800 500)
    // Approximate key corners: Sainte-Devote, Massenet, Casino, Mirabeau,
    // Portier, Tunnel, Chicane, Tabac, Swimming Pool, Rascasse, Anthony Noghes
    const trackPath = `
      M 120,380
      L 120,320
      C 120,290 130,270 150,255
      C 170,240 195,235 220,230
      L 300,220
      C 330,215 355,205 370,185
      C 385,165 385,140 375,120
      C 365,100 345,88 320,85
      C 295,82 275,90 262,108
      C 250,125 248,148 255,165
      C 262,182 278,193 300,198
      L 350,200
      C 378,200 400,195 415,178
      C 430,162 432,140 425,120
      C 418,100 400,88 380,85
      C 360,82 342,90 330,105
      C 320,118 318,136 325,150
      C 332,164 348,172 368,172
      L 420,170
      C 448,168 470,158 485,138
      C 500,118 502,90 492,68
      C 482,46 460,34 435,32
      C 410,30 388,42 375,62
      L 360,88
      C 350,108 348,132 355,152
      C 362,172 378,185 400,192
      L 540,205
      C 570,207 595,215 612,232
      C 629,250 633,275 625,298
      C 618,320 600,335 578,340
      L 520,345
      C 498,347 480,355 468,370
      C 456,385 452,405 458,422
      C 464,440 480,452 500,455
      L 560,456
      C 585,456 605,446 618,428
      C 630,412 632,390 624,372
      C 616,354 598,342 576,340
      L 460,332
      C 438,330 420,320 410,303
      C 400,286 400,264 410,248
      C 420,232 438,222 460,220
      L 560,218
      C 585,217 606,207 618,190
      C 630,173 630,150 618,134
      C 607,118 588,110 566,112
      L 490,118
      C 468,120 450,130 440,148
      C 430,166 430,188 440,204
      C 450,220 468,228 490,228
      L 550,228
      C 572,228 590,220 600,204
      L 660,380
      C 665,398 658,418 643,428
      C 628,438 610,436 598,424
      L 400,424
      C 375,424 355,415 342,398
      C 329,381 327,358 336,342
      C 344,326 360,316 380,314
      L 200,310
      C 178,309 160,300 150,283
      C 140,266 140,244 150,228
      L 120,380
      Z
    `;

    // Simpler, cleaner Monaco-like track outline
    const outerPath = `M 100,400 C 100,370 108,345 125,325 C 142,305 165,295 190,292
      L 280,285 C 310,282 338,272 355,250 C 372,228 372,200 358,178
      C 344,156 320,144 293,144 C 266,144 244,158 233,180
      C 222,202 224,228 238,248 C 252,268 274,278 298,278 L 340,278
      C 368,278 392,266 406,244 C 420,222 418,194 404,174 C 390,154 368,144 343,146
      C 320,148 300,162 292,184 C 284,206 290,230 306,244 C 322,258 344,262 366,256
      L 420,240 C 448,232 472,215 484,190 C 496,165 492,134 474,112
      C 456,90 428,78 398,80 C 368,82 342,98 328,122 C 314,146 316,176 332,198
      C 348,220 372,232 398,232 L 560,225
      C 592,224 620,236 636,258 C 652,280 650,308 634,328
      C 618,348 596,356 572,354 L 510,352
      C 484,350 462,362 450,382 C 438,402 440,426 454,444
      C 468,462 490,470 514,468 L 580,466
      C 608,464 632,450 644,428 C 656,406 652,380 636,362
      C 620,344 596,338 572,342 L 460,345
      C 430,348 404,336 390,312 C 376,288 378,260 394,238
      C 410,216 434,206 460,208 L 570,210
      C 598,210 622,198 634,176 C 646,154 640,128 622,110
      C 604,92 578,86 553,92 L 478,108
      C 452,114 432,132 424,156 C 416,180 422,206 438,222
      C 454,238 478,244 503,240 L 558,234
      C 584,230 606,216 616,194 C 626,172 618,148 602,132
      L 680,400 C 686,424 676,448 658,460 C 640,472 618,468 602,454
      L 390,454 C 362,454 340,440 328,418 C 316,396 318,370 332,350
      C 346,330 368,320 392,320 L 195,315
      C 168,314 146,302 134,282 C 122,262 122,238 134,218 L 100,400 Z`;

    const innerPath = `M 140,390 C 140,368 148,350 162,336 C 176,322 196,316 218,316
      L 300,310 C 326,307 348,296 362,276 C 376,256 376,228 362,208
      C 348,188 326,178 300,180 C 274,182 254,196 244,218 C 234,240 238,266 254,282
      C 270,298 292,304 316,300 L 350,298 C 372,296 390,284 398,264
      C 406,244 400,220 386,204 C 372,188 352,182 330,186 C 308,190 291,206 285,228
      C 279,250 287,274 303,286 C 319,298 341,298 362,290 L 408,275
      C 432,267 452,250 460,228 C 468,206 460,182 444,166 C 428,150 406,145 382,151
      C 360,157 342,172 336,194 C 330,216 338,240 354,254 C 370,268 392,272 415,264
      L 450,252 C 470,244 486,228 488,208 C 490,188 478,170 462,160
      L 540,230 C 566,232 588,246 598,268 C 608,290 602,316 584,330
      C 566,344 544,346 522,338 L 488,328 C 464,320 444,334 436,356
      C 428,378 438,402 458,412 C 478,422 502,418 518,402 L 552,370
      C 568,354 572,330 562,312 C 552,294 532,286 510,290 L 468,298
      C 444,302 424,316 416,338 C 408,360 416,384 434,396 C 452,408 476,408 496,396
      L 590,404 C 614,404 634,390 642,370 C 650,350 642,328 626,318
      C 610,308 590,310 574,322 L 544,344
      C 524,358 516,380 524,400 C 532,420 552,432 575,430
      L 610,428 C 636,426 656,410 660,386 L 634,392
      L 400,392 C 376,392 358,378 350,358 C 342,338 348,316 364,302
      C 380,288 400,284 422,288 L 202,292
      C 178,292 160,280 152,262 C 144,244 148,224 160,210 L 140,390 Z`;

    // Build pit stop markers
    const markers = pitStops.map(stop => {
      const visitedClass = stop.visited ? 'visited' : '';
      return `
        <g class="pit-stop-marker ${visitedClass}"
           id="marker-${stop.id}"
           transform="translate(${stop.trackX},${stop.trackY})"
           tabindex="0"
           role="button"
           aria-label="${stop.label}"
           data-stop-id="${stop.id}"
           style="cursor:pointer;">
          <circle r="18" fill="${stop.visited ? '#00c851' : 'rgba(30,30,50,0.85)'}"
                  stroke="${stop.visited ? '#00ff65' : '#888'}" stroke-width="2"/>
          <text y="1" text-anchor="middle" dominant-baseline="middle"
                font-size="14" fill="white">${stop.icon || '⬤'}</text>
          <text y="28" text-anchor="middle" font-size="8" fill="rgba(255,255,255,0.9)"
                font-family="sans-serif">${stop.label}</text>
        </g>`;
    }).join('\n');

    // Sector division lines (simplified)
    const sectorLines = `
      <line x1="300" y1="100" x2="300" y2="450" stroke="rgba(255,200,0,0.15)" stroke-width="1" stroke-dasharray="4 4"/>
      <line x1="550" y1="100" x2="550" y2="450" stroke="rgba(255,200,0,0.15)" stroke-width="1" stroke-dasharray="4 4"/>
    `;

    // Track labels
    const trackLabels = `
      <text x="60" y="40" font-size="10" fill="rgba(255,255,255,0.4)" font-family="sans-serif">Sector 1</text>
      <text x="310" y="40" font-size="10" fill="rgba(255,255,255,0.4)" font-family="sans-serif">Sector 2</text>
      <text x="560" y="40" font-size="10" fill="rgba(255,255,255,0.4)" font-family="sans-serif">Sector 3</text>
    `;

    const svg = `
      <svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg"
           role="img" aria-label="Monaco circuit map with learning pit stops"
           style="width:100%;height:auto;">
        <!-- Track fill -->
        <path d="${outerPath}" fill="rgba(20,30,20,0.6)" stroke="none"/>
        <!-- Track border outer -->
        <path d="${outerPath}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="2"/>
        <!-- Track surface -->
        <path d="${outerPath}" fill="rgba(40,50,60,0.85)" stroke="none"
              clip-path="url(#innerClip)"/>
        <!-- Sector indicators -->
        ${sectorLines}
        <!-- Pit lane line -->
        <line x1="100" y1="395" x2="680" y2="395" stroke="rgba(255,200,0,0.2)"
              stroke-width="1.5" stroke-dasharray="6 3"/>
        <!-- Track labels -->
        ${trackLabels}
        <!-- Pit stop markers -->
        ${markers}
      </svg>`;

    container.innerHTML = svg;

    // Attach event listeners
    container.querySelectorAll('.pit-stop-marker').forEach(marker => {
      const stopId = marker.dataset.stopId;

      const handleActivate = () => {
        if (typeof onPitStopClick === 'function') onPitStopClick(stopId);
      };

      marker.addEventListener('click', handleActivate);
      marker.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleActivate();
        }
      });
    });
  };

  /**
   * Update a single pit stop marker's visual state
   * @param {string} stopId - marker id
   * @param {boolean} visited - whether stop has been visited
   */
  const updatePitStopMarker = (stopId, visited) => {
    const marker = document.getElementById(`marker-${stopId}`);
    if (!marker) return;

    marker.classList.toggle('visited', visited);
    const circle = marker.querySelector('circle');
    if (circle) {
      circle.setAttribute('fill', visited ? '#00c851' : 'rgba(30,30,50,0.85)');
      circle.setAttribute('stroke', visited ? '#00ff65' : '#888');
    }
  };

  // ==========================================================
  // SECTION 6: PIT STOP CONTENT RENDERER (Lap 2)
  // ==========================================================

  /**
   * Render pit stop modal content from structured section data
   * @param {Object} stop - pit stop object with content.sections array
   * @returns {string} HTML string
   */
  const renderPitStopContent = (stop) => {
    if (!stop || !stop.content) return '<p>No content available.</p>';

    const { title, intro, sections } = stop.content;

    const renderSection = (section) => {
      switch (section.type) {

        case 'quadrant-info':
          return `
            <div class="quadrant-info-section">
              ${section.title ? `<h4 class="section-title">${section.title}</h4>` : ''}
              <div class="mini-quadrant-grid">
                ${(section.quadrants || []).map(q => `
                  <div class="mini-quadrant-card" style="border-top: 3px solid ${q.color || '#00c851'}">
                    <div class="quadrant-label">${q.label}</div>
                    <div class="quadrant-name">${q.name}</div>
                    <p class="quadrant-desc">${q.description || ''}</p>
                  </div>`).join('')}
              </div>
            </div>`;

        case 'list-cards':
          return `
            <div class="list-cards-section">
              ${section.title ? `<h4 class="section-title">${section.title}</h4>` : ''}
              <div class="list-cards-grid">
                ${(section.items || []).map(item => `
                  <div class="list-card">
                    ${item.icon ? `<div class="list-card-icon">${item.icon}</div>` : ''}
                    <div class="list-card-body">
                      <strong>${item.title}</strong>
                      <p>${item.body || ''}</p>
                      ${item.fix ? `<div class="list-card-fix">✓ ${item.fix}</div>` : ''}
                    </div>
                  </div>`).join('')}
              </div>
            </div>`;

        case 'insight-card':
          return `
            <div class="insight-card">
              ${section.icon ? `<div class="insight-icon">${section.icon}</div>` : ''}
              <div class="insight-body">
                ${section.title ? `<h4>${section.title}</h4>` : ''}
                <p>${section.body || ''}</p>
                ${section.callout ? `<blockquote class="insight-callout">${section.callout}</blockquote>` : ''}
              </div>
            </div>`;

        case 'steps':
          return `
            <div class="steps-section">
              ${section.title ? `<h4 class="section-title">${section.title}</h4>` : ''}
              <ol class="steps-list">
                ${(section.steps || []).map((step, i) => `
                  <li class="step-item">
                    <span class="step-number">${i + 1}</span>
                    <div class="step-content">
                      ${step.title ? `<strong>${step.title}</strong>` : ''}
                      <p>${step.body || step}</p>
                    </div>
                  </li>`).join('')}
              </ol>
            </div>`;

        case 'schedule-example':
          return `
            <div class="schedule-section">
              ${section.title ? `<h4 class="section-title">${section.title}</h4>` : ''}
              <div class="schedule-list">
                ${(section.slots || []).map(slot => `
                  <div class="schedule-row ${slot.type || ''}">
                    <span class="schedule-time">${slot.time}</span>
                    <span class="schedule-activity">${slot.activity}</span>
                    ${slot.note ? `<span class="schedule-note">${slot.note}</span>` : ''}
                  </div>`).join('')}
              </div>
            </div>`;

        case 'stat-highlight':
          return `
            <div class="stat-highlight-card">
              <div class="stat-big">${section.stat || ''}</div>
              <div class="stat-body">
                <p>${section.body || ''}</p>
                ${section.callout ? `<div class="stat-callout">${section.callout}</div>` : ''}
              </div>
            </div>`;

        default:
          return section.html ? `<div class="custom-section">${section.html}</div>` : '';
      }
    };

    return `
      ${title ? `<h3 class="pitstop-content-title">${title}</h3>` : ''}
      ${intro ? `<p class="pitstop-intro">${intro}</p>` : ''}
      <div class="pitstop-sections">
        ${(sections || []).map(renderSection).join('')}
      </div>`;
  };

  // ==========================================================
  // SECTION 7: DRAG AND DROP ENGINE
  // ==========================================================

  /**
   * Initialize matrix drag-and-drop interaction
   * @param {Array} tasks - array of { id, text }
   * @param {Function} onDrop - callback(taskId, quadrantId)
   * @returns {Object} { getPlacement, resetAll }
   */
  const initMatrixDragDrop = (tasks, onDrop) => {
    const cardBank = document.getElementById('task-cards');
    if (!cardBank) return { getPlacement: () => ({}), resetAll: () => {} };

    const placements = {};         // taskId -> quadrantId
    let selectedCardId = null;     // for click-to-place fallback

    // Render task cards
    cardBank.innerHTML = tasks.map(task => `
      <div class="task-card"
           draggable="true"
           data-task-id="${task.id}"
           tabindex="0"
           role="button"
           aria-label="Task: ${task.text}">
        ${task.text}
      </div>`).join('');

    // Helper: highlight a quadrant zone
    const highlightZone = (zone, active) => {
      zone.classList.toggle('drag-over', active);
    };

    // Helper: place a card into a quadrant
    const placeCard = (taskId, quadrantId) => {
      const zone = document.getElementById(`drop-q${quadrantId}`);
      if (!zone) return;

      // Remove existing card from bank or another quadrant
      const existingCard = document.querySelector(`[data-task-id="${taskId}"]`);

      // If task was already placed somewhere, remove from old zone
      if (placements[taskId]) {
        const oldZone = document.getElementById(`drop-q${placements[taskId]}`);
        if (oldZone) {
          const oldCard = oldZone.querySelector(`[data-task-id="${taskId}"]`);
          if (oldCard) oldCard.remove();
        }
      } else if (existingCard) {
        existingCard.remove();
      }

      placements[taskId] = quadrantId;

      const card = document.createElement('div');
      card.className = 'task-card placed';
      card.draggable = true;
      card.dataset.taskId = taskId;
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Task placed in quadrant ${quadrantId}`);

      const task = tasks.find(t => t.id === taskId);
      card.textContent = task ? task.text : taskId;

      // Allow dragging back out of quadrant
      attachCardListeners(card);
      zone.appendChild(card);

      if (typeof onDrop === 'function') onDrop(taskId, quadrantId);
    };

    // Attach drag + click listeners to a card element
    const attachCardListeners = (card) => {
      // Drag start
      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', card.dataset.taskId);
        e.dataTransfer.effectAllowed = 'move';
        card.classList.add('dragging');
      });

      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
      });

      // Click-based selection
      card.addEventListener('click', () => {
        document.querySelectorAll('.task-card.selected').forEach(c => c.classList.remove('selected'));
        if (selectedCardId === card.dataset.taskId) {
          selectedCardId = null;
        } else {
          selectedCardId = card.dataset.taskId;
          card.classList.add('selected');
        }
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });
    };

    // Attach listeners to initial cards
    cardBank.querySelectorAll('.task-card').forEach(attachCardListeners);

    // Set up drop zones (q1-q4)
    [1, 2, 3, 4].forEach(q => {
      const zone = document.getElementById(`drop-q${q}`);
      if (!zone) return;

      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        highlightZone(zone, true);
      });

      zone.addEventListener('dragenter', (e) => {
        e.preventDefault();
        highlightZone(zone, true);
      });

      zone.addEventListener('dragleave', (e) => {
        if (!zone.contains(e.relatedTarget)) {
          highlightZone(zone, false);
        }
      });

      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        highlightZone(zone, false);
        const taskId = e.dataTransfer.getData('text/plain');
        if (taskId) placeCard(taskId, q);
      });

      // Click-to-place fallback
      zone.addEventListener('click', () => {
        if (selectedCardId) {
          placeCard(selectedCardId, q);
          selectedCardId = null;
          document.querySelectorAll('.task-card.selected').forEach(c => c.classList.remove('selected'));
        }
      });
    });

    return {
      getPlacement: () => ({ ...placements }),
      resetAll: () => {
        // Move all placed cards back to bank
        Object.keys(placements).forEach(taskId => {
          const q = placements[taskId];
          const zone = document.getElementById(`drop-q${q}`);
          if (zone) {
            const card = zone.querySelector(`[data-task-id="${taskId}"]`);
            if (card) card.remove();
          }
          delete placements[taskId];
        });
        // Re-render cards in bank
        cardBank.innerHTML = tasks.map(task => `
          <div class="task-card"
               draggable="true"
               data-task-id="${task.id}"
               tabindex="0"
               role="button"
               aria-label="Task: ${task.text}">
            ${task.text}
          </div>`).join('');
        cardBank.querySelectorAll('.task-card').forEach(attachCardListeners);
        selectedCardId = null;
      }
    };
  };

  /**
   * Validate matrix placements against correct answers
   * @param {Array} tasks - array of { id, correctQuadrant }
   * @param {Object} placements - { taskId: quadrantId }
   * @returns {Object} { correct, incorrect, missing, score, feedback }
   */
  const validateMatrixAnswers = (tasks, placements) => {
    const correct = [];
    const incorrect = [];
    const missing = [];

    tasks.forEach(task => {
      if (placements[task.id] === undefined) {
        missing.push(task.id);
      } else if (String(placements[task.id]) === String(task.correctQuadrant)) {
        correct.push(task.id);
      } else {
        incorrect.push({ id: task.id, placed: placements[task.id], expected: task.correctQuadrant });
      }
    });

    const total = tasks.length;
    const score = total > 0 ? Math.round((correct.length / total) * 100) : 0;

    const feedback = correct.length === total
      ? 'Perfect! All tasks placed correctly.'
      : `${correct.length} of ${total} tasks placed correctly. ${incorrect.length} incorrect, ${missing.length} not placed.`;

    return { correct, incorrect, missing, score, feedback };
  };

  // ==========================================================
  // SECTION 8: SCHEDULE BUILDER (Drag & Drop)
  // ==========================================================

  /**
   * Initialize a schedule builder with draggable activities and time slots
   * @param {Array} activities - array of { id, label, duration }
   * @param {Array} slots - array of { id, time, correctActivity }
   * @param {string} containerId - DOM container ID
   * @returns {Object} { validate, reset }
   */
  const initScheduleBuilder = (activities, slots, containerId) => {
    const container = document.getElementById(containerId);
    if (!container) return { validate: () => ({}), reset: () => {} };

    const placements = {};
    let selectedActivityId = null;

    container.innerHTML = `
      <div class="schedule-builder-layout">
        <div class="activity-bank" id="schedule-activity-bank">
          ${activities.map(a => `
            <div class="activity-chip"
                 draggable="true"
                 data-activity-id="${a.id}"
                 tabindex="0"
                 role="button"
                 aria-label="${a.label}${a.duration ? ' - ' + a.duration : ''}">
              <span class="chip-label">${a.label}</span>
              ${a.duration ? `<span class="chip-duration">${a.duration}</span>` : ''}
            </div>`).join('')}
        </div>
        <div class="time-slots-column">
          ${slots.map(slot => `
            <div class="time-slot-row">
              <span class="slot-time">${slot.time}</span>
              <div class="slot-drop-zone"
                   id="slot-${slot.id}"
                   data-slot-id="${slot.id}"
                   role="region"
                   aria-label="Drop zone for ${slot.time}">
                <span class="slot-placeholder">Drop activity here</span>
              </div>
            </div>`).join('')}
        </div>
      </div>`;

    const placeActivity = (activityId, slotId) => {
      const zone = document.getElementById(`slot-${slotId}`);
      if (!zone) return;

      // Remove from other slot if already placed
      if (placements[activityId]) {
        const oldZone = document.getElementById(`slot-${placements[activityId]}`);
        if (oldZone) {
          const oldChip = oldZone.querySelector(`[data-activity-id="${activityId}"]`);
          if (oldChip) oldChip.remove();
          oldZone.innerHTML = '<span class="slot-placeholder">Drop activity here</span>';
        }
      }

      // Remove any existing chip from target slot
      const existingChip = zone.querySelector('.activity-chip');
      if (existingChip) {
        const displacedId = existingChip.dataset.activityId;
        delete placements[displacedId];
        // Return displaced chip to bank
        const bank = document.getElementById('schedule-activity-bank');
        if (bank) bank.appendChild(existingChip);
      }

      placements[activityId] = slotId;

      const activity = activities.find(a => a.id === activityId);
      zone.innerHTML = '';
      const chip = document.createElement('div');
      chip.className = 'activity-chip placed';
      chip.draggable = true;
      chip.dataset.activityId = activityId;
      chip.tabIndex = 0;
      chip.setAttribute('role', 'button');
      chip.innerHTML = `<span class="chip-label">${activity ? activity.label : activityId}</span>`;
      attachChipListeners(chip);
      zone.appendChild(chip);
    };

    const attachChipListeners = (chip) => {
      chip.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', chip.dataset.activityId);
        e.dataTransfer.effectAllowed = 'move';
      });

      chip.addEventListener('click', () => {
        document.querySelectorAll('.activity-chip.selected').forEach(c => c.classList.remove('selected'));
        if (selectedActivityId === chip.dataset.activityId) {
          selectedActivityId = null;
        } else {
          selectedActivityId = chip.dataset.activityId;
          chip.classList.add('selected');
        }
      });
    };

    // Attach listeners to initial bank chips
    container.querySelectorAll('.activity-chip').forEach(attachChipListeners);

    // Set up slot drop zones
    container.querySelectorAll('.slot-drop-zone').forEach(zone => {
      const slotId = zone.dataset.slotId;

      zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
      zone.addEventListener('dragleave', (e) => { if (!zone.contains(e.relatedTarget)) zone.classList.remove('drag-over'); });
      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');
        const actId = e.dataTransfer.getData('text/plain');
        if (actId) placeActivity(actId, slotId);
      });

      zone.addEventListener('click', () => {
        if (selectedActivityId) {
          placeActivity(selectedActivityId, slotId);
          selectedActivityId = null;
          document.querySelectorAll('.activity-chip.selected').forEach(c => c.classList.remove('selected'));
        }
      });
    });

    return {
      validate: () => {
        const results = slots.map(slot => ({
          slotId: slot.id,
          time: slot.time,
          correctActivity: slot.correctActivity,
          placedActivity: Object.keys(placements).find(aId => placements[aId] === slot.id) || null,
          isCorrect: Object.keys(placements).find(aId => placements[aId] === slot.id) === slot.correctActivity
        }));
        const correct = results.filter(r => r.isCorrect).length;
        return { results, score: Math.round((correct / slots.length) * 100), correct, total: slots.length };
      },
      reset: () => {
        Object.keys(placements).forEach(k => delete placements[k]);
        selectedActivityId = null;
        // Re-render
        initScheduleBuilder(activities, slots, containerId);
      }
    };
  };

  // ==========================================================
  // SECTION 9: MISTAKE SPOTTER
  // ==========================================================

  /**
   * Render scenario cards with clickable mistake items
   * @param {Array} scenarios - array of { id, title, items: [{ id, text, isMistake }] }
   * @param {string} containerId - DOM container ID
   * @returns {Object} { validate }
   */
  const renderMistakeScenarios = (scenarios, containerId) => {
    const container = document.getElementById(containerId);
    if (!container) return { validate: () => ({}) };

    const selected = new Set();
    let submitted = false;

    container.innerHTML = scenarios.map(scenario => `
      <div class="mistake-scenario glass-card" data-scenario-id="${scenario.id}">
        <h4 class="scenario-title">${scenario.title}</h4>
        ${scenario.context ? `<p class="scenario-context">${scenario.context}</p>` : ''}
        <div class="mistake-items">
          ${scenario.items.map(item => `
            <div class="mistake-item"
                 data-item-id="${item.id}"
                 data-is-mistake="${item.isMistake}"
                 tabindex="0"
                 role="checkbox"
                 aria-checked="false"
                 aria-label="${item.text}">
              <span class="item-checkbox">☐</span>
              <span class="item-text">${item.text}</span>
            </div>`).join('')}
        </div>
      </div>`).join('');

    // Attach click listeners
    container.querySelectorAll('.mistake-item').forEach(item => {
      const itemId = item.dataset.itemId;

      const toggle = () => {
        if (submitted) return;
        if (selected.has(itemId)) {
          selected.delete(itemId);
          item.classList.remove('selected');
          item.setAttribute('aria-checked', 'false');
          item.querySelector('.item-checkbox').textContent = '☐';
        } else {
          selected.add(itemId);
          item.classList.add('selected');
          item.setAttribute('aria-checked', 'true');
          item.querySelector('.item-checkbox').textContent = '☑';
        }
      };

      item.addEventListener('click', toggle);
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });

    return {
      validate: () => {
        submitted = true;
        let truePositives = 0, falsePositives = 0, falseNegatives = 0;

        const allItems = [];
        scenarios.forEach(scenario => {
          scenario.items.forEach(item => allItems.push(item));
        });

        allItems.forEach(item => {
          const el = container.querySelector(`[data-item-id="${item.id}"]`);
          const wasSelected = selected.has(item.id);

          if (wasSelected && item.isMistake) {
            truePositives++;
            el && el.classList.add('correct');
          } else if (wasSelected && !item.isMistake) {
            falsePositives++;
            el && el.classList.add('incorrect');
          } else if (!wasSelected && item.isMistake) {
            falseNegatives++;
            el && el.classList.add('missed');
          }
        });

        const totalMistakes = allItems.filter(i => i.isMistake).length;
        const score = totalMistakes > 0
          ? Math.round((truePositives / totalMistakes) * 100) - Math.round((falsePositives / allItems.length) * 50)
          : 0;

        return {
          selected: [...selected],
          truePositives,
          falsePositives,
          falseNegatives,
          score: clamp(score, 0, 100)
        };
      }
    };
  };

  // ==========================================================
  // SECTION 10: DECISION SCENARIOS (Lap 3)
  // ==========================================================

  /**
   * Render sequential decision scenarios with feedback
   * @param {Array} scenarios - array of { id, context, options: [{ text, feedback, points, isCorrect }] }
   * @param {string} containerId - DOM container ID
   * @param {Function} onComplete - callback(totalScore)
   */
  const renderDecisionScenarios = (scenarios, containerId, onComplete) => {
    const container = document.getElementById(containerId);
    if (!container) return;

    let currentIndex = 0;
    let totalScore = 0;
    let answered = false;

    const renderCurrent = () => {
      if (currentIndex >= scenarios.length) {
        if (typeof onComplete === 'function') onComplete(totalScore);
        return;
      }

      answered = false;
      const scenario = scenarios[currentIndex];

      container.innerHTML = `
        <div class="decision-scenario" role="region" aria-live="polite">
          <div class="scenario-progress">
            Scenario ${currentIndex + 1} of ${scenarios.length}
          </div>
          <div class="scenario-context glass-card">
            ${scenario.icon ? `<div class="scenario-icon">${scenario.icon}</div>` : ''}
            <h4>${scenario.title || 'Situation'}</h4>
            <p>${scenario.context}</p>
          </div>
          <div class="scenario-options">
            ${(scenario.options || []).map((opt, i) => `
              <button class="decision-option"
                      data-option-index="${i}"
                      data-points="${opt.points || 0}"
                      data-is-correct="${opt.isCorrect || false}">
                <span class="option-letter">${String.fromCharCode(65 + i)}</span>
                <span class="option-text">${opt.text}</span>
              </button>`).join('')}
          </div>
          <div class="decision-feedback" id="decision-feedback" aria-live="assertive" style="display:none;"></div>
          <button class="next-scenario-btn btn-primary" id="next-scenario-btn" style="display:none;">
            ${currentIndex + 1 < scenarios.length ? 'Next Scenario →' : 'See Results →'}
          </button>
        </div>`;

      // Attach option click listeners
      container.querySelectorAll('.decision-option').forEach(btn => {
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;

          const optIndex = parseInt(btn.dataset.optionIndex, 10);
          const points = parseInt(btn.dataset.points, 10) || 0;
          const isCorrect = btn.dataset.isCorrect === 'true';
          const option = scenario.options[optIndex];

          totalScore += points;

          // Highlight selected and correct options
          container.querySelectorAll('.decision-option').forEach((b, i) => {
            b.disabled = true;
            if (i === optIndex) b.classList.add(isCorrect ? 'selected-correct' : 'selected-incorrect');
            if (scenario.options[i].isCorrect) b.classList.add('show-correct');
          });

          // Show feedback
          const feedbackEl = document.getElementById('decision-feedback');
          if (feedbackEl) {
            feedbackEl.style.display = 'block';
            feedbackEl.className = `decision-feedback ${isCorrect ? 'feedback-correct' : 'feedback-incorrect'}`;
            feedbackEl.innerHTML = `
              <div class="feedback-badge">${isCorrect ? '✓' : '✗'}</div>
              <div class="feedback-content">
                <p>${option.feedback || (isCorrect ? 'Correct!' : 'Not quite right.')}</p>
                <div class="points-badge ${points > 0 ? 'positive' : 'neutral'}">
                  ${points > 0 ? '+' : ''}${points} pts
                </div>
              </div>`;
          }

          // Show next button
          const nextBtn = document.getElementById('next-scenario-btn');
          if (nextBtn) nextBtn.style.display = 'block';
        });
      });

      // Next button
      const nextBtn = document.getElementById('next-scenario-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          currentIndex++;
          renderCurrent();
        });
      }
    };

    renderCurrent();
  };

  // ==========================================================
  // SECTION 11: SIMULATION ENGINE (Lap 4)
  // ==========================================================

  /**
   * Create a simulation engine for branching event scenarios
   * @param {Array} events - scenario events with options containing effects
   * @param {Object} initialStats - { energy: 100, focus: 100, relationships: 100, output: 100 }
   * @param {Function} onStatsChange - callback(stats)
   * @param {Function} onComplete - callback(decisions, finalStats)
   * @returns {Object} simulation engine
   */
  const createSimulationEngine = (events, initialStats, onStatsChange, onComplete) => {
    let currentEventIndex = 0;
    let stats = { ...initialStats };
    const decisions = [];

    const applyEffects = (effects) => {
      if (!effects) return;
      Object.keys(effects).forEach(key => {
        if (stats.hasOwnProperty(key)) {
          stats[key] = clamp(stats[key] + effects[key], 0, 100);
        }
      });
      if (typeof onStatsChange === 'function') onStatsChange({ ...stats });
    };

    const renderEvent = (event, container) => {
      if (!container) return;

      container.innerHTML = `
        <div class="sim-event" role="region" aria-live="polite">
          <div class="sim-event-header">
            <span class="sim-event-number">Event ${currentEventIndex + 1} / ${events.length}</span>
            ${event.tag ? `<span class="sim-event-tag">${event.tag}</span>` : ''}
          </div>
          <div class="sim-event-scenario glass-card">
            ${event.icon ? `<div class="sim-icon">${event.icon}</div>` : ''}
            <h4>${event.title}</h4>
            <p>${event.context}</p>
          </div>
          <div class="sim-options">
            ${(event.options || []).map((opt, i) => `
              <button class="sim-option"
                      data-option-index="${i}"
                      data-quality="${opt.quality || 'neutral'}">
                <div class="sim-option-main">${opt.text}</div>
                ${opt.hint ? `<div class="sim-option-hint">${opt.hint}</div>` : ''}
              </button>`).join('')}
          </div>
          <div class="sim-feedback" id="sim-feedback" style="display:none;" aria-live="assertive"></div>
          <button class="sim-next-btn btn-primary" id="sim-next-btn" style="display:none;">
            ${currentEventIndex + 1 < events.length ? 'Next Situation →' : 'Complete Simulation →'}
          </button>
        </div>`;

      container.querySelectorAll('.sim-option').forEach(btn => {
        btn.addEventListener('click', () => {
          engine.makeDecision(parseInt(btn.dataset.optionIndex, 10), container);
        });
      });
    };

    const makeDecision = (optionIndex, container) => {
      const event = events[currentEventIndex];
      if (!event) return;

      const option = event.options[optionIndex];
      decisions.push({ eventId: event.id, optionIndex, quality: option.quality || 'neutral' });

      // Apply stat effects
      applyEffects(option.effects);

      // Disable options and show selection
      if (container) {
        container.querySelectorAll('.sim-option').forEach((btn, i) => {
          btn.disabled = true;
          if (i === optionIndex) btn.classList.add(`quality-${option.quality || 'neutral'}`);
        });

        const feedbackEl = document.getElementById('sim-feedback');
        if (feedbackEl) {
          feedbackEl.style.display = 'block';
          feedbackEl.innerHTML = `
            <div class="sim-feedback-inner quality-${option.quality || 'neutral'}">
              <p>${option.feedback || option.text}</p>
              ${option.effects ? `
                <div class="effects-summary">
                  ${Object.entries(option.effects).map(([k, v]) =>
                    `<span class="effect-pill ${v >= 0 ? 'positive' : 'negative'}">${k}: ${v >= 0 ? '+' : ''}${v}</span>`
                  ).join('')}
                </div>` : ''}
            </div>`;
        }

        const nextBtn = document.getElementById('sim-next-btn');
        if (nextBtn) {
          nextBtn.style.display = 'block';
          nextBtn.addEventListener('click', () => {
            currentEventIndex++;
            if (currentEventIndex >= events.length) {
              if (typeof onComplete === 'function') onComplete(decisions, { ...stats });
            } else {
              renderEvent(events[currentEventIndex], container);
            }
          }, { once: true });
        }
      }
    };

    const calculateScore = () => {
      if (!decisions.length) return 0;
      const qualityMap = { excellent: 100, good: 75, neutral: 50, poor: 25, bad: 0 };
      const total = decisions.reduce((sum, d) => sum + (qualityMap[d.quality] || 50), 0);
      return Math.round(total / decisions.length);
    };

    const getEnding = (endings, score) => {
      return endings.find(e => score >= e.minScore && score <= e.maxScore) || endings[endings.length - 1];
    };

    const engine = {
      renderEvent: (event, container) => renderEvent(event, container),
      makeDecision: (optionIndex, container) => makeDecision(optionIndex, container),
      getCurrentEvent: () => events[currentEventIndex],
      getStats: () => ({ ...stats }),
      getDecisions: () => [...decisions],
      calculateScore,
      getEnding,
      reset: () => {
        currentEventIndex = 0;
        stats = { ...initialStats };
        decisions.length = 0;
      }
    };

    return engine;
  };

  // ==========================================================
  // SECTION 12: QUIZ ENGINE (Pit Stop Challenge)
  // ==========================================================

  /**
   * Render a single quiz question and handle answer selection
   * @param {Object} question - { id, type: 'mc'|'tf', stem, options, correctIndex, explanation }
   * @param {HTMLElement} container - DOM container element
   * @param {Function} onAnswer - callback(isCorrect)
   */
  const renderQuestion = (question, container, onAnswer) => {
    if (!container || !question) return;

    const isTF = question.type === 'tf';
    const options = isTF ? [
      { text: 'True', index: 0 },
      { text: 'False', index: 1 }
    ] : (question.options || []).map((text, index) => ({ text, index }));

    container.innerHTML = `
      <div class="quiz-question" role="region">
        <p class="question-stem">${question.stem}</p>
        <div class="question-options ${isTF ? 'tf-options' : 'mc-options'}">
          ${options.map(opt => `
            <button class="option-btn"
                    data-option-index="${opt.index}"
                    aria-label="${opt.text}">
              ${!isTF ? `<span class="option-letter">${String.fromCharCode(65 + opt.index)}</span>` : ''}
              <span class="option-text">${opt.text}</span>
            </button>`).join('')}
        </div>
        <div class="question-explanation" id="q-explanation" style="display:none;" aria-live="assertive"></div>
      </div>`;

    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Prevent re-answering
        container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);

        const selectedIndex = parseInt(btn.dataset.optionIndex, 10);
        const isCorrect = selectedIndex === question.correctIndex;

        // Mark selected
        btn.classList.add(isCorrect ? 'answer-correct' : 'answer-incorrect');

        // Show correct if wrong
        if (!isCorrect) {
          const correctBtn = container.querySelector(`[data-option-index="${question.correctIndex}"]`);
          if (correctBtn) correctBtn.classList.add('answer-correct');
        }

        // Show explanation
        const explanation = document.getElementById('q-explanation');
        if (explanation && question.explanation) {
          explanation.style.display = 'block';
          explanation.className = `question-explanation ${isCorrect ? 'explanation-correct' : 'explanation-incorrect'}`;
          explanation.innerHTML = `
            <strong>${isCorrect ? '✓ Correct!' : '✗ Incorrect.'}</strong>
            <p>${question.explanation}</p>`;
        }

        if (typeof onAnswer === 'function') onAnswer(isCorrect, selectedIndex);
      });
    });
  };

  // ==========================================================
  // SECTION 13: COUNTDOWN TIMER
  // ==========================================================

  /**
   * Create a countdown timer
   * @param {number} totalSeconds - total countdown time
   * @param {Function} onTick - callback(remaining, percentage) each second
   * @param {Function} onComplete - callback when timer reaches 0
   * @returns {Object} { start, pause, stop, getRemaining }
   */
  const createTimer = (totalSeconds, onTick, onComplete) => {
    let remaining = totalSeconds;
    let intervalId = null;
    let running = false;

    const updateDisplay = () => {
      const percentage = (remaining / totalSeconds) * 100;
      const timerEl = document.getElementById('challenge-timer');
      const fillEl = document.getElementById('timer-fill');

      if (timerEl) {
        const mins = Math.floor(remaining / 60);
        const secs = remaining % 60;
        timerEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

        // Color changes as time runs out
        if (percentage <= 25) timerEl.style.color = '#ff4444';
        else if (percentage <= 50) timerEl.style.color = '#ffaa00';
        else timerEl.style.color = '';
      }

      if (fillEl) {
        fillEl.style.width = `${percentage}%`;
        if (percentage <= 25) fillEl.style.backgroundColor = '#ff4444';
        else if (percentage <= 50) fillEl.style.backgroundColor = '#ffaa00';
        else fillEl.style.backgroundColor = '';
      }

      if (typeof onTick === 'function') onTick(remaining, percentage);
    };

    const tick = () => {
      if (remaining <= 0) {
        clearInterval(intervalId);
        running = false;
        if (typeof onComplete === 'function') onComplete();
        return;
      }
      remaining--;
      updateDisplay();
    };

    return {
      start: () => {
        if (running) return;
        running = true;
        updateDisplay();
        intervalId = setInterval(tick, 1000);
      },
      pause: () => {
        if (!running) return;
        running = false;
        clearInterval(intervalId);
      },
      stop: () => {
        running = false;
        clearInterval(intervalId);
        remaining = 0;
      },
      getRemaining: () => remaining,
      reset: () => {
        clearInterval(intervalId);
        running = false;
        remaining = totalSeconds;
        updateDisplay();
      }
    };
  };

  // ==========================================================
  // SECTION 14: COACHING CONVERSATION ENGINE
  // ==========================================================

  /**
   * Create a branching coaching conversation engine
   * @param {Array} stages - array of { id, messages: [], options: [{ text, nextStageId, score }] }
   * @param {HTMLElement} messagesContainer - container for conversation messages
   * @param {HTMLElement} optionsContainer - container for response options
   * @param {Function} onComplete - callback(totalScore)
   */
  const createCoachingEngine = (stages, messagesContainer, optionsContainer, onComplete) => {
    const stageMap = new Map(stages.map(s => [s.id, s]));
    let totalScore = 0;
    let isTyping = false;

    // Typewriter effect
    const typeMessage = (text, el, speed = 20) => {
      return new Promise(resolve => {
        el.textContent = '';
        let i = 0;
        const type = () => {
          if (i < text.length) {
            el.textContent += text[i];
            i++;
            setTimeout(type, speed);
          } else {
            resolve();
          }
        };
        type();
      });
    };

    const addCoachMessage = async (text) => {
      const bubble = document.createElement('div');
      bubble.className = 'coach-message';
      bubble.innerHTML = `
        <div class="coach-avatar">🏎️</div>
        <div class="coach-bubble"></div>`;
      messagesContainer.appendChild(bubble);

      const bubbleText = bubble.querySelector('.coach-bubble');
      await typeMessage(text, bubbleText, 20);

      // Scroll to bottom
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    };

    const addUserMessage = (text) => {
      const bubble = document.createElement('div');
      bubble.className = 'user-message';
      bubble.innerHTML = `<div class="user-bubble">${text}</div>`;
      messagesContainer.appendChild(bubble);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    };

    const renderOptions = (stage) => {
      optionsContainer.innerHTML = '';

      if (!stage || !stage.options || stage.options.length === 0) {
        // Terminal stage — conversation complete
        if (typeof onComplete === 'function') onComplete(totalScore);
        return;
      }

      stage.options.forEach(option => {
        const btn = document.createElement('button');
        btn.className = 'coaching-option';
        btn.textContent = option.text;
        btn.setAttribute('aria-label', option.text);

        btn.addEventListener('click', async () => {
          if (isTyping) return;
          isTyping = true;

          // Hide options during processing
          optionsContainer.innerHTML = '';

          // Show user response
          addUserMessage(option.text);

          // Add score
          totalScore += option.score || 0;

          // Navigate to next stage
          const nextStage = stageMap.get(option.nextStageId);
          if (!nextStage) {
            if (typeof onComplete === 'function') onComplete(totalScore);
            isTyping = false;
            return;
          }

          // Show coach messages for next stage sequentially
          const messages = nextStage.messages || [];
          for (const msg of messages) {
            await addCoachMessage(msg);
            await new Promise(r => setTimeout(r, 300));
          }

          isTyping = false;
          renderOptions(nextStage);
        });

        optionsContainer.appendChild(btn);
      });
    };

    // Start the engine with first stage
    const start = async () => {
      const firstStage = stages[0];
      if (!firstStage) return;

      isTyping = true;
      const messages = firstStage.messages || [];
      for (const msg of messages) {
        await addCoachMessage(msg);
        await new Promise(r => setTimeout(r, 400));
      }
      isTyping = false;
      renderOptions(firstStage);
    };

    return { start, getScore: () => totalScore };
  };

  // ==========================================================
  // SECTION 15: DEBRIEF GENERATOR
  // ==========================================================

  /**
   * Generate a comprehensive debrief screen
   * @param {Object} appState - scores and badges from all laps
   * @param {Object} contentConfig - competency labels and habit suggestions
   * @param {HTMLElement} container - DOM container
   */
  const generateDebrief = (appState, contentConfig, container) => {
    if (!container) return;

    const {
      lap1Scores = {},
      lap3Score = 0,
      lap4Score = 0,
      pitChallengeScore = 0,
      coachingScore = 0,
      totalPoints = 0,
      badges = []
    } = appState;

    // Build 6 competency scores from available data
    const lap1Values = Object.values(lap1Scores);
    const avgLap1 = lap1Values.length
      ? lap1Values.reduce((a, b) => a + b, 0) / lap1Values.length
      : 3;

    const competencies = [
      { label: 'Self-Awareness', score: Math.round(avgLap1 * 20) },
      { label: 'Prioritisation', score: Math.round(lap3Score * 0.8 + 20) },
      { label: 'Decision Making', score: Math.round(lap4Score * 0.75 + 25) },
      { label: 'Time Mastery', score: Math.round(pitChallengeScore * 0.9 + 10) },
      { label: 'Resilience', score: Math.round(coachingScore * 0.7 + 30) },
      { label: 'Leadership Focus', score: Math.round((totalPoints / 10) > 100 ? 100 : totalPoints / 10) }
    ].map(c => ({ ...c, score: clamp(c.score, 0, 100) }));

    const overallScore = Math.round(competencies.reduce((s, c) => s + c.score, 0) / competencies.length);

    const getRating = (score) => {
      if (score >= 85) return { label: 'Race Champion', color: '#FFD700' };
      if (score >= 70) return { label: 'Podium Finisher', color: '#00c851' };
      if (score >= 55) return { label: 'Points Scorer', color: '#4da6ff' };
      return { label: 'Rookie', color: '#aaa' };
    };

    const rating = getRating(overallScore);

    // Sort for strengths/weaknesses
    const sorted = [...competencies].sort((a, b) => b.score - a.score);
    const strengths = sorted.slice(0, 3);
    const improvements = sorted.slice(-2);

    // Habit suggestions based on lowest scores
    const habitPool = contentConfig && contentConfig.habits
      ? contentConfig.habits
      : [
          { forCompetency: 'Prioritisation', habit: 'Spend the first 10 minutes of your day identifying your top 3 priorities.' },
          { forCompetency: 'Time Mastery', habit: 'Block "deep work" time on your calendar before others can fill it.' },
          { forCompetency: 'Decision Making', habit: 'Create a personal decision framework for high-stakes choices.' },
          { forCompetency: 'Resilience', habit: 'End each day with a 5-minute reflection on what you controlled vs. what you could not.' },
          { forCompetency: 'Self-Awareness', habit: 'Request monthly feedback from one peer on your energy management.' },
          { forCompetency: 'Leadership Focus', habit: 'Weekly: identify one task you can delegate to develop your team.' }
        ];

    const suggestedHabits = improvements
      .map(imp => habitPool.find(h => h.forCompetency === imp.label))
      .filter(Boolean)
      .concat(habitPool.filter(h => !improvements.find(i => i.label === h.forCompetency)))
      .slice(0, 3);

    container.innerHTML = `
      <div class="debrief-panel">
        <div class="debrief-score-header">
          <div class="debrief-overall">
            <span class="debrief-score-number">${overallScore}</span>
            <span class="debrief-score-label">Overall Score</span>
          </div>
          <div class="debrief-rating" style="color: ${rating.color}">
            <span class="rating-trophy">🏆</span>
            <span class="rating-name">${rating.label}</span>
          </div>
        </div>

        <div class="debrief-radar" id="debrief-radar-chart"></div>

        <div class="debrief-grid">
          <div class="debrief-strengths glass-card">
            <h4>Your Strengths</h4>
            <ul>
              ${strengths.map(s => `
                <li>
                  <span class="comp-name">${s.label}</span>
                  <span class="comp-score">${s.score}%</span>
                </li>`).join('')}
            </ul>
          </div>

          <div class="debrief-improvements glass-card">
            <h4>Areas to Develop</h4>
            <ul>
              ${improvements.map(i => `
                <li>
                  <span class="comp-name">${i.label}</span>
                  <span class="comp-score">${i.score}%</span>
                </li>`).join('')}
            </ul>
          </div>
        </div>

        <div class="debrief-habits glass-card">
          <h4>Recommended Habits</h4>
          <ol>
            ${suggestedHabits.map(h => `<li>${h.habit}</li>`).join('')}
          </ol>
        </div>

        <div class="debrief-points glass-card">
          <div class="points-total">
            <span class="pts-label">Championship Points</span>
            <span class="pts-value" id="debrief-pts">0</span>
          </div>
          ${badges.length > 0 ? `
            <div class="badges-earned">
              ${badges.map(b => `
                <div class="badge-pill">
                  <span>${b.icon || '🏅'}</span>
                  <span>${b.name}</span>
                </div>`).join('')}
            </div>` : ''}
        </div>
      </div>`;

    // Render radar chart
    renderRadarChart(
      competencies.map(c => c.score / 20), // convert 0-100 to 0-5
      competencies.map(c => c.label),
      'debrief-radar-chart'
    );

    // Animate championship points
    const ptsEl = document.getElementById('debrief-pts');
    if (ptsEl) animateNumber(ptsEl, 0, totalPoints, 1500);
  };

  // ==========================================================
  // SECTION 16: CONFETTI ENGINE
  // ==========================================================

  /**
   * Spawn 100 confetti pieces in racing colors
   */
  const createConfetti = () => {
    const colors = ['#e10600', '#FFD700', '#00c851', '#ffffff', '#4da6ff', '#ff6b6b', '#ffd93d'];
    const container = document.body;

    // Inject keyframe animation if not already present
    if (!document.getElementById('confetti-style')) {
      const style = document.createElement('style');
      style.id = 'confetti-style';
      style.textContent = `
        @keyframes confetti-fall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }`;
      document.head.appendChild(style);
    }

    for (let i = 0; i < 100; i++) {
      const piece = document.createElement('div');
      const size = Math.random() * 10 + 6;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const left = Math.random() * 100;
      const delay = Math.random() * 2;
      const duration = Math.random() * 2 + 2.5;
      const isCircle = Math.random() > 0.5;

      piece.style.cssText = `
        position: fixed;
        top: -20px;
        left: ${left}vw;
        width: ${size}px;
        height: ${isCircle ? size : size * 0.4}px;
        background: ${color};
        border-radius: ${isCircle ? '50%' : '2px'};
        animation: confetti-fall ${duration}s ease-in ${delay}s forwards;
        pointer-events: none;
        z-index: 9999;`;

      container.appendChild(piece);

      // Remove after animation completes
      setTimeout(() => {
        if (piece.parentNode) piece.parentNode.removeChild(piece);
      }, (duration + delay + 0.5) * 1000);
    }
  };

  // ==========================================================
  // SECTION 17: TOAST NOTIFICATIONS
  // ==========================================================

  /**
   * Show a toast notification
   * @param {string} message - notification text
   * @param {string} type - 'success' | 'error' | 'warning' | 'info'
   * @param {number} duration - display duration in ms
   */
  const showToast = (message, type = 'success', duration = 3000) => {
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'toast-container';
      toastContainer.setAttribute('aria-live', 'polite');
      toastContainer.setAttribute('aria-atomic', 'false');
      toastContainer.style.cssText = `
        position: fixed;
        bottom: 24px;
        right: 24px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        z-index: 10000;`;
      document.body.appendChild(toastContainer);
    }

    const iconMap = { success: '✓', error: '✗', warning: '⚠', info: 'ℹ' };
    const colorMap = {
      success: '#00c851',
      error: '#e10600',
      warning: '#FFD700',
      info: '#4da6ff'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'alert');
    toast.style.cssText = `
      background: rgba(20,20,35,0.95);
      border-left: 4px solid ${colorMap[type] || colorMap.info};
      color: white;
      padding: 12px 20px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      min-width: 240px;
      max-width: 380px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.5);
      animation: toast-in 0.3s ease-out;
      pointer-events: auto;`;

    toast.innerHTML = `
      <span style="color:${colorMap[type]};font-weight:bold;font-size:16px;">${iconMap[type] || 'ℹ'}</span>
      <span>${message}</span>`;

    // Inject toast animation if needed
    if (!document.getElementById('toast-style')) {
      const style = document.createElement('style');
      style.id = 'toast-style';
      style.textContent = `
        @keyframes toast-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes toast-out {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(120%); opacity: 0; }
        }`;
      document.head.appendChild(style);
    }

    toastContainer.appendChild(toast);

    // Auto remove
    setTimeout(() => {
      toast.style.animation = 'toast-out 0.3s ease-in forwards';
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 320);
    }, duration);
  };

  // ==========================================================
  // SECTION 18: ACHIEVEMENT POPUP
  // ==========================================================

  /**
   * Show a centered achievement popup
   * @param {Object} badge - { icon, name, description }
   */
  const showAchievement = (badge) => {
    // Remove any existing achievement popup
    const existing = document.getElementById('achievement-popup');
    if (existing) existing.remove();

    // Inject animation style if needed
    if (!document.getElementById('achievement-style')) {
      const style = document.createElement('style');
      style.id = 'achievement-style';
      style.textContent = `
        @keyframes achievement-in {
          0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
          70% { transform: translate(-50%, -50%) scale(1.05); }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
        @keyframes achievement-out {
          from { transform: translate(-50%, -50%) scale(1); opacity: 1; }
          to { transform: translate(-50%, -50%) scale(0.8); opacity: 0; }
        }`;
      document.head.appendChild(style);
    }

    const popup = document.createElement('div');
    popup.id = 'achievement-popup';
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-label', `Achievement unlocked: ${badge.name}`);
    popup.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: linear-gradient(135deg, rgba(20,20,40,0.98), rgba(30,30,60,0.98));
      border: 2px solid #FFD700;
      border-radius: 16px;
      padding: 32px 40px;
      text-align: center;
      z-index: 10001;
      box-shadow: 0 0 60px rgba(255,215,0,0.3);
      animation: achievement-in 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards;
      min-width: 280px;`;

    popup.innerHTML = `
      <div style="font-size:52px;margin-bottom:12px;">${badge.icon || '🏅'}</div>
      <div style="font-size:11px;letter-spacing:2px;color:#FFD700;margin-bottom:6px;text-transform:uppercase;">Achievement Unlocked</div>
      <div style="font-size:20px;font-weight:bold;color:white;margin-bottom:8px;">${badge.name}</div>
      ${badge.description ? `<div style="font-size:13px;color:rgba(255,255,255,0.7);">${badge.description}</div>` : ''}`;

    document.body.appendChild(popup);

    // Auto dismiss after 3 seconds
    setTimeout(() => {
      popup.style.animation = 'achievement-out 0.4s ease-in forwards';
      setTimeout(() => { if (popup.parentNode) popup.parentNode.removeChild(popup); }, 420);
    }, 3000);
  };

  // ==========================================================
  // SECTION 19: PDF EXPORT
  // ==========================================================

  /**
   * Export an action plan to a printable page
   * @param {Object} plan - { stop, start, continue: string, commitment }
   * @param {string} learnerName - name of the learner
   */
  const exportActionPlanPDF = (plan, learnerName) => {
    const date = new Date().toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric'
    });

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Please allow pop-ups to export your action plan.', 'warning');
      return;
    }

    printWindow.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>F1 Precision Leadership™ — Action Plan</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      background: #fff;
      color: #111;
      padding: 40px;
      max-width: 800px;
      margin: 0 auto;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
      padding-bottom: 20px;
      border-bottom: 3px solid #e10600;
    }
    .brand { font-size: 22px; font-weight: bold; color: #111; }
    .brand span { color: #e10600; }
    .brand-sub { font-size: 12px; color: #666; margin-top: 4px; }
    .meta { text-align: right; font-size: 13px; color: #444; }
    h1 {
      font-size: 28px;
      margin-bottom: 6px;
      color: #111;
    }
    .module-name {
      font-size: 14px;
      color: #e10600;
      font-weight: 600;
      letter-spacing: 1px;
      text-transform: uppercase;
      margin-bottom: 28px;
    }
    .section {
      margin-bottom: 24px;
      page-break-inside: avoid;
    }
    .section-header {
      background: #111;
      color: white;
      padding: 10px 16px;
      font-size: 13px;
      font-weight: bold;
      letter-spacing: 1px;
      text-transform: uppercase;
      border-radius: 4px 4px 0 0;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .section-body {
      border: 1px solid #ddd;
      border-top: none;
      padding: 16px;
      border-radius: 0 0 4px 4px;
      min-height: 80px;
      font-size: 15px;
      line-height: 1.7;
      color: #222;
      white-space: pre-wrap;
    }
    .section-body:empty::after {
      content: '(Not completed)';
      color: #aaa;
    }
    .commitment-box {
      background: #fff8e1;
      border: 2px solid #FFD700;
      border-radius: 8px;
      padding: 20px;
      margin-top: 28px;
    }
    .commitment-box h3 { font-size: 16px; margin-bottom: 10px; color: #444; }
    .commitment-text { font-size: 16px; font-weight: 600; color: #111; }
    footer {
      margin-top: 40px;
      padding-top: 16px;
      border-top: 1px solid #eee;
      font-size: 11px;
      color: #999;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { padding: 20px; }
      header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .section-header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="brand">F1 <span>PRECISION</span> LEADERSHIP™</div>
      <div class="brand-sub">Performance Learning Series</div>
    </div>
    <div class="meta">
      <div>${learnerName || 'Learner'}</div>
      <div>${date}</div>
    </div>
  </header>

  <h1>Personal Action Plan</h1>
  <div class="module-name">Circuit 3: Monte Carlo — Managing Personal Productivity</div>

  <div class="section">
    <div class="section-header">🛑 Stop Doing</div>
    <div class="section-body">${plan.stop || ''}</div>
  </div>

  <div class="section">
    <div class="section-header">🚀 Start Doing</div>
    <div class="section-body">${plan.start || ''}</div>
  </div>

  <div class="section">
    <div class="section-header">✅ Continue Doing</div>
    <div class="section-body">${(plan.continue || plan.keepDoing || '')}</div>
  </div>

  <div class="commitment-box">
    <h3>My 30-Day Commitment</h3>
    <div class="commitment-text">${plan.commitment || '(No commitment recorded)'}</div>
  </div>

  <footer>
    <span>F1 Precision Leadership™ — Confidential Learning Document</span>
    <span>Printed ${date}</span>
  </footer>

  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 400);
    };
  </script>
</body>
</html>`);

    printWindow.document.close();
  };

  // ==========================================================
  // SECTION 20: COMPLETION SCREEN RENDERER
  // ==========================================================

  /**
   * Render the final race completion screen
   * @param {Object} appState - { totalPoints, badges, lap3Score, lap4Score, pitChallengeScore }
   * @param {HTMLElement} container - DOM container
   */
  const renderCompletionScreen = (appState, container) => {
    if (!container) return;

    const { totalPoints = 0, badges = [] } = appState;

    const getChampionshipTitle = (points) => {
      if (points >= 900) return { title: 'World Champion', color: '#FFD700', icon: '🏆' };
      if (points >= 700) return { title: 'Grand Prix Winner', color: '#C0C0C0', icon: '🥈' };
      if (points >= 500) return { title: 'Podium Finisher', color: '#CD7F32', icon: '🥉' };
      return { title: 'Points Scorer', color: '#4da6ff', icon: '🏁' };
    };

    const championship = getChampionshipTitle(totalPoints);

    const keyLearnings = [
      'Prioritise ruthlessly using the Eisenhower Matrix to protect your highest-value time.',
      'Schedule deep work blocks before reactive tasks consume your day.',
      'Energy management is as critical as time management — protect your recovery rituals.'
    ];

    container.innerHTML = `
      <div class="completion-screen" aria-live="polite">
        <div class="completion-header">
          <div class="race-complete-badge">
            <span class="race-complete-text">RACE COMPLETE</span>
            <div class="checkered-line"></div>
          </div>
          <p class="completion-subtitle">Circuit 3: Monte Carlo — Managing Personal Productivity</p>
        </div>

        <div class="championship-card glass-card">
          <div class="championship-icon">${championship.icon}</div>
          <div class="championship-info">
            <div class="championship-title" style="color:${championship.color}">
              ${championship.title}
            </div>
            <div class="championship-points-label">Championship Points</div>
            <div class="championship-points" id="completion-pts">0</div>
          </div>
        </div>

        ${badges.length > 0 ? `
          <div class="completion-badges glass-card">
            <h4>Badges Earned This Circuit</h4>
            <div class="badges-grid">
              ${badges.map(b => `
                <div class="completion-badge">
                  <span class="badge-icon">${b.icon || '🏅'}</span>
                  <span class="badge-name">${b.name}</span>
                </div>`).join('')}
            </div>
          </div>` : ''}

        <div class="key-learnings glass-card">
          <h4>Key Learnings from This Circuit</h4>
          <ul class="learnings-list">
            ${keyLearnings.map(l => `<li>${l}</li>`).join('')}
          </ul>
        </div>

        <div class="race-director-message glass-card">
          <div class="director-avatar">👨‍✈️</div>
          <div class="director-message">
            <strong>From the Race Director</strong>
            <p>You've completed Circuit 3 of the F1 Precision Leadership™ programme. The tools and frameworks you've explored today — from the Eisenhower Matrix to energy management — are your new pit crew. Deploy them deliberately, and watch your performance on the track and in the boardroom transform. See you on the grid for Circuit 4.</p>
          </div>
        </div>

        <div class="completion-actions">
          <button class="btn-primary" id="completion-debrief-btn">View Full Debrief</button>
          <button class="btn-secondary" id="completion-export-btn">Export Action Plan</button>
        </div>
      </div>`;

    // Animate points counter
    const ptsEl = document.getElementById('completion-pts');
    if (ptsEl) animateNumber(ptsEl, 0, totalPoints, 2000);

    // Trigger confetti
    setTimeout(() => createConfetti(), 400);
  };

  // ==========================================================
  // COMPATIBILITY WRAPPERS (app.js API bridge)
  // ==========================================================

  let _matrixEngineInst = null;
  let _scheduleEngineInst = null;

  const renderPriorityMatrix = (tasks, containerId, initialPlacements) => {
    _matrixEngineInst = initMatrixDragDrop(tasks, () => {});
    return _matrixEngineInst;
  };

  const getMatrixPlacements = (containerId) => {
    return _matrixEngineInst ? _matrixEngineInst.getPlacement() : {};
  };

  const renderScheduleBuilder = (activities, slots, containerId) => {
    // Transform string slots into { id, time, correctActivity } objects
    const formattedSlots = slots.map((slot, idx) => {
      if (typeof slot === 'string') {
        const correctAct = activities.find(a => a.optimalSlot === slot);
        return { id: `slot${idx}`, time: slot, correctActivity: correctAct ? correctAct.id : null };
      }
      return slot;
    });
    _scheduleEngineInst = initScheduleBuilder(activities, formattedSlots, containerId);
    return _scheduleEngineInst;
  };

  const getSchedulePlacements = (containerId) => {
    return _scheduleEngineInst ? _scheduleEngineInst.getPlacement ? _scheduleEngineInst.getPlacement() : {} : {};
  };

  const validateScheduleAnswers = (placements) => {
    return _scheduleEngineInst ? _scheduleEngineInst.validate() : { score: 0, correct: 0, total: 0, results: [] };
  };

  // Wrapper: accepts just placements (fetches tasks from CONTENT)
  const validateMatrixAnswersFromPlacements = (placements) => {
    const tasks = (window.CONTENT && window.CONTENT.lap3 && window.CONTENT.lap3.priorityMatrixTasks) || [];
    return validateMatrixAnswers(tasks, placements);
  };

  // ==========================================================
  // PUBLIC API
  // ==========================================================

  return {
    // Section 1: Utilities
    clamp,
    animateNumber,

    // Section 2: Assessment
    renderAssessment,
    getAssessmentScores,

    // Section 3: Gauge
    renderGauge,

    // Section 4: Radar Chart
    renderRadarChart,

    // Section 5: Monaco Circuit
    renderMonacoCircuit,
    updatePitStopMarker,

    // Section 6: Pit Stop Content
    renderPitStopContent,

    // Section 7: Matrix Drag & Drop
    initMatrixDragDrop,
    validateMatrixAnswers,
    // app.js compatibility aliases
    renderPriorityMatrix,
    getMatrixPlacements,
    validateMatrixAnswers: validateMatrixAnswersFromPlacements,

    // Section 8: Schedule Builder
    initScheduleBuilder,
    // app.js compatibility aliases
    renderScheduleBuilder,
    getSchedulePlacements,
    validateScheduleAnswers,

    // Section 9: Mistake Spotter
    renderMistakeScenarios,

    // Section 10: Decision Scenarios
    renderDecisionScenarios,

    // Section 11: Simulation Engine
    createSimulationEngine,

    // Section 12: Quiz Engine
    renderQuestion,

    // Section 13: Timer
    createTimer,

    // Section 14: Coaching Engine
    createCoachingEngine,

    // Section 15: Debrief
    generateDebrief,

    // Section 16: Confetti
    createConfetti,

    // Section 17: Toast
    showToast,

    // Section 18: Achievement
    showAchievement,

    // Section 19: PDF Export
    exportActionPlanPDF,

    // Section 20: Completion Screen
    renderCompletionScreen
  };

})();
