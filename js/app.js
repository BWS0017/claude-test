/* =============================================================
   F1 PRECISION LEADERSHIP™ — Application Controller
   Circuit 3: Monte Carlo — Managing Personal Productivity

   ARCHITECTURE:
   - AppState: single source of truth for all state
   - Navigation: controls screen transitions
   - Lap controllers: manage each learning section
   - Gamification: points and badges
   - SCORM persistence: save/restore progress
   ============================================================= */

'use strict';

/* =============================================================
   APP STATE
   ============================================================= */
const APP_STATE = {
  currentScreen: 'welcome',
  timeStarted: null,
  timerInterval: null,

  lap1: {
    completed: false,
    scores: {},
    totalScore: 0,
    reflectionIndex: 0
  },

  lap2: {
    completed: false,
    visitedStops: [],
    currentStop: null
  },

  lap3: {
    completed: false,
    activitiesCompleted: [],
    matrixPlacements: {},
    schedPlacements: {},
    matrixScore: 0,
    schedScore: 0,
    mistakeScore: 0,
    decisionScore: 0
  },

  lap4: {
    completed: false,
    simulation: null,
    finalScore: 0,
    decisions: []
  },

  pitChallenge: {
    completed: false,
    started: false,
    score: 0,
    timeLeft: 90,
    timer: null,
    currentQ: 0,
    answers: []
  },

  coaching: {
    completed: false,
    engine: null,
    score: 0,
    stagesCompleted: 0
  },

  actionPlan: {
    stop: '',
    start: '',
    continue: '',
    commitment: ''
  },

  points: 0,
  badges: [],
  completionPercentage: 0,

  scormData: { initialized: false }
};

/* =============================================================
   SCREEN ORDER (for prev/next navigation)
   ============================================================= */
const SCREEN_ORDER = [
  'welcome',
  'lap1',
  'lap2',
  'lap3',
  'lap4',
  'pitchallenge',
  'coaching',
  'debrief',
  'actionplan',
  'complete'
];

/* =============================================================
   NAVIGATION
   ============================================================= */
function showScreen(screenId) {
  // Hide all screens
  document.querySelectorAll('.screen').forEach(function (s) {
    s.classList.remove('active');
  });

  // Show target screen
  const target = document.getElementById('screen-' + screenId) ||
    document.querySelector('[data-screen="' + screenId + '"]');
  if (target) {
    target.classList.add('active');
  }

  APP_STATE.currentScreen = screenId;

  // Show/hide main nav
  const mainNav = document.getElementById('main-nav');
  if (mainNav) {
    if (screenId === 'welcome' || screenId === 'complete') {
      mainNav.classList.add('hidden');
    } else {
      mainNav.classList.remove('hidden');
    }
  }

  // Show/hide bottom nav
  const bottomNav = document.getElementById('bottom-nav');
  if (bottomNav) {
    if (screenId === 'welcome' || screenId === 'complete') {
      bottomNav.classList.add('hidden');
    } else {
      bottomNav.classList.remove('hidden');
    }
  }

  // Update bottom nav prev/next buttons
  const currentIndex = SCREEN_ORDER.indexOf(screenId);

  const prevBtn = document.getElementById('nav-prev-btn');
  if (prevBtn) {
    prevBtn.disabled = currentIndex <= 1; // disable on first real screen (lap1)
  }

  const nextBtn = document.getElementById('nav-next-btn');
  if (nextBtn) {
    nextBtn.disabled = currentIndex >= SCREEN_ORDER.length - 2; // disable before complete
  }

  // Update bottom screen label
  const labelEl = document.getElementById('bottom-screen-label');
  if (labelEl) {
    const labels = {
      lap1: 'LAP 1 — Self Assessment',
      lap2: 'LAP 2 — Circuit Exploration',
      lap3: 'LAP 3 — Strategy Workshop',
      lap4: 'LAP 4 — Race Simulation',
      pitchallenge: 'Pit Stop Challenge',
      coaching: 'Coaching Session',
      debrief: 'Race Debrief',
      actionplan: 'Action Plan',
      complete: 'Module Complete'
    };
    labelEl.textContent = labels[screenId] || screenId;
  }

  // Update progress fill
  updateProgressFill();

  // Update nav
  updateNav();

  // Scroll to top
  window.scrollTo(0, 0);
  if (target) {
    target.scrollTop = 0;
  }

  // Initialize screen-specific content on first visit
  initScreenContent(screenId);
}

function initScreenContent(screenId) {
  switch (screenId) {
    case 'lap1':
      if (!APP_STATE.lap1._initialized) {
        APP_STATE.lap1._initialized = true;
        initLap1();
      }
      break;
    case 'lap2':
      if (!APP_STATE.lap2._initialized) {
        APP_STATE.lap2._initialized = true;
        initLap2();
      }
      break;
    case 'lap3':
      if (!APP_STATE.lap3._initialized) {
        APP_STATE.lap3._initialized = true;
        initLap3();
      }
      break;
    case 'lap4':
      if (!APP_STATE.lap4._initialized) {
        APP_STATE.lap4._initialized = true;
        initLap4();
      }
      break;
    case 'pitchallenge':
      if (!APP_STATE.pitChallenge._initialized) {
        APP_STATE.pitChallenge._initialized = true;
        initPitChallenge();
      }
      break;
    case 'coaching':
      if (!APP_STATE.coaching._initialized) {
        APP_STATE.coaching._initialized = true;
        initCoaching();
      }
      break;
    case 'debrief':
      if (!APP_STATE.debrief_initialized) {
        APP_STATE.debrief_initialized = true;
        initDebrief();
      }
      break;
    case 'actionplan':
      if (!APP_STATE.actionplan_initialized) {
        APP_STATE.actionplan_initialized = true;
        initActionPlan();
      }
      break;
    case 'complete':
      if (!APP_STATE.complete_initialized) {
        APP_STATE.complete_initialized = true;
        initComplete();
      }
      break;
  }
}

function updateNav() {
  // Update lap indicator dots
  const lapIds = ['lap1', 'lap2', 'lap3', 'lap4'];
  lapIds.forEach(function (lapId) {
    const dot = document.getElementById('nav-dot-' + lapId);
    if (dot) {
      dot.classList.remove('active', 'completed');
      if (APP_STATE[lapId] && APP_STATE[lapId].completed) {
        dot.classList.add('completed');
      } else if (APP_STATE.currentScreen === lapId) {
        dot.classList.add('active');
      }
    }
  });

  // Update points display
  const pointsEl = document.getElementById('nav-points');
  if (pointsEl) {
    pointsEl.textContent = APP_STATE.points + ' PTS';
  }

  // Update progress display
  const progressEl = document.getElementById('nav-progress');
  if (progressEl) {
    progressEl.textContent = Math.round(APP_STATE.completionPercentage) + '%';
  }

  // Update drawer status dots
  updateDrawerStatus();
}

function updateProgressFill() {
  const trackScreens = SCREEN_ORDER.filter(function (s) {
    return s !== 'welcome' && s !== 'complete';
  });

  const currentIdx = trackScreens.indexOf(APP_STATE.currentScreen);
  const pct = currentIdx >= 0 ? ((currentIdx + 1) / trackScreens.length) * 100 : 0;

  const fillEl = document.getElementById('bottom-progress-fill');
  if (fillEl) {
    fillEl.style.width = pct + '%';
  }

  // Also calculate completion based on laps/activities completed
  const completedCount = [
    APP_STATE.lap1.completed,
    APP_STATE.lap2.completed,
    APP_STATE.lap3.completed,
    APP_STATE.lap4.completed,
    APP_STATE.pitChallenge.completed,
    APP_STATE.coaching.completed
  ].filter(Boolean).length;

  APP_STATE.completionPercentage = (completedCount / 6) * 100;
}

function initTimer() {
  if (APP_STATE.timerInterval) return;

  APP_STATE.timeStarted = Date.now();

  APP_STATE.timerInterval = setInterval(function () {
    const elapsed = Math.floor((Date.now() - APP_STATE.timeStarted) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    const formatted =
      String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');

    const timerEl = document.getElementById('nav-timer');
    if (timerEl) {
      timerEl.textContent = formatted;
    }
  }, 1000);
}

/* =============================================================
   LAP 1 CONTROLLER
   ============================================================= */
function initLap1() {
  const questions = (window.CONTENT && window.CONTENT.lap1 && window.CONTENT.lap1.assessmentQuestions) || [];

  if (window.ENGINE && typeof window.ENGINE.renderAssessment === 'function') {
    window.ENGINE.renderAssessment(questions, 'assessment-grid');
  } else {
    // Fallback: render basic assessment
    const grid = document.getElementById('assessment-grid');
    if (grid && questions.length) {
      grid.innerHTML = questions.map(function (q, i) {
        return '<div class="assessment-item" data-index="' + i + '">' +
          '<p class="question-text">' + (q.text || q.question || 'Question ' + (i + 1)) + '</p>' +
          '<div class="rating-scale">' +
          [1, 2, 3, 4, 5].map(function (v) {
            return '<label><input type="radio" name="q' + i + '" value="' + v + '"> ' + v + '</label>';
          }).join('') +
          '</div></div>';
      }).join('');
    }
  }

  const submitBtn = document.getElementById('submit-lap1-btn');
  if (submitBtn) {
    submitBtn.addEventListener('click', submitLap1Assessment);
  }
}

function submitLap1Assessment() {
  let scores = {};

  if (window.ENGINE && typeof window.ENGINE.getAssessmentScores === 'function') {
    scores = window.ENGINE.getAssessmentScores('assessment-grid');
  } else {
    // Fallback: collect radio values
    document.querySelectorAll('#assessment-grid .assessment-item').forEach(function (item, i) {
      const checked = item.querySelector('input[type="radio"]:checked');
      scores['q' + i] = checked ? parseInt(checked.value, 10) : 3;
    });
  }

  const scoreValues = Object.values(scores);
  const avg = scoreValues.length > 0
    ? scoreValues.reduce(function (a, b) { return a + b; }, 0) / scoreValues.length
    : 3;
  const totalScore = Math.round(avg * 20);

  APP_STATE.lap1.scores = scores;
  APP_STATE.lap1.totalScore = totalScore;

  // Switch from assessment to results
  const assessmentPanel = document.getElementById('lap1-assessment');
  const resultsPanel = document.getElementById('lap1-results');
  if (assessmentPanel) assessmentPanel.classList.remove('active');
  if (resultsPanel) resultsPanel.classList.add('active');

  // Render gauge
  const ratings = (window.CONTENT && window.CONTENT.lap1 && window.CONTENT.lap1.ratings) || [];
  if (window.ENGINE && typeof window.ENGINE.renderGauge === 'function') {
    window.ENGINE.renderGauge(totalScore, ratings);
  }

  // Radar chart
  const labels = Object.keys(scores);
  const radarScores = Object.values(scores).map(function (s) { return s * 20; });
  if (window.ENGINE && typeof window.ENGINE.renderRadarChart === 'function') {
    window.ENGINE.renderRadarChart(radarScores, labels, 'radar-chart');
  }

  // Render results breakdown
  const resultsList = document.getElementById('results-list');
  if (resultsList) {
    const questions = (window.CONTENT && window.CONTENT.lap1 && window.CONTENT.lap1.assessmentQuestions) || [];
    resultsList.innerHTML = questions.map(function (q, i) {
      const key = 'q' + i;
      const val = scores[key] || 0;
      const pct = (val / 5) * 100;
      return '<div class="result-item">' +
        '<div class="result-label">' + (q.text || q.question || 'Item ' + (i + 1)) + '</div>' +
        '<div class="result-bar-wrap">' +
        '<div class="result-bar" style="width:' + pct + '%"></div>' +
        '</div>' +
        '<div class="result-value">' + val + '/5</div>' +
        '</div>';
    }).join('');
  }

  // Render reflection questions
  const reflectionEl = document.getElementById('reflection-questions');
  const reflections = (window.CONTENT && window.CONTENT.lap1 && window.CONTENT.lap1.reflectionQuestions) || [];
  if (reflectionEl && reflections.length) {
    reflectionEl.innerHTML = reflections.map(function (rq, i) {
      return '<div class="reflection-item">' +
        '<p class="reflection-prompt">' + (rq.text || rq) + '</p>' +
        '<textarea class="reflection-input" rows="3" placeholder="Your thoughts..." data-reflection="' + i + '"></textarea>' +
        '</div>';
    }).join('');
  }

  awardPoints(50, 'Self Assessment Complete');
  awardBadge('data_analyst');

  showToast('Assessment complete! Your leadership profile has been recorded.');

  // Wire up complete button
  const completeBtn = document.getElementById('complete-lap1-btn');
  if (completeBtn) {
    completeBtn.addEventListener('click', completeLap1);
  }
}

function completeLap1() {
  APP_STATE.lap1.completed = true;
  updateProgressFill();
  saveState();
  showScreen('lap2');
}

/* =============================================================
   LAP 2 CONTROLLER
   ============================================================= */
function initLap2() {
  const pitStops = (window.CONTENT && window.CONTENT.lap2 && window.CONTENT.lap2.pitStops) || [];

  const stopsWithState = pitStops.map(function (stop) {
    return Object.assign({}, stop, {
      visited: APP_STATE.lap2.visitedStops.indexOf(stop.id) !== -1
    });
  });

  if (window.ENGINE && typeof window.ENGINE.renderMonacoCircuit === 'function') {
    window.ENGINE.renderMonacoCircuit('circuit-track', stopsWithState, openPitStop);
  } else {
    // Fallback circuit render
    const track = document.getElementById('circuit-track');
    if (track) {
      track.innerHTML = stopsWithState.map(function (stop) {
        return '<button class="pit-stop-marker' + (stop.visited ? ' visited' : '') + '" data-stop="' + stop.id + '">' +
          '<span>' + (stop.label || stop.id) + '</span>' +
          '</button>';
      }).join('');
      track.querySelectorAll('.pit-stop-marker').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openPitStop(btn.getAttribute('data-stop'));
        });
      });
    }
  }

  // Render progress stops
  const progressEl = document.getElementById('progress-stops');
  if (progressEl) {
    progressEl.innerHTML = pitStops.map(function (stop) {
      const visited = APP_STATE.lap2.visitedStops.indexOf(stop.id) !== -1;
      return '<div class="stop-indicator' + (visited ? ' completed' : '') + '" id="stop-indicator-' + stop.id + '">' +
        '<div class="stop-dot"></div>' +
        '<span class="stop-name">' + (stop.label || stop.id) + '</span>' +
        '</div>';
    }).join('');
  }
}

function openPitStop(stopId) {
  const pitStops = (window.CONTENT && window.CONTENT.lap2 && window.CONTENT.lap2.pitStops) || [];
  const stop = pitStops.find(function (s) { return s.id === stopId; });
  if (!stop) return;

  const badgeEl = document.getElementById('pitstop-badge');
  if (badgeEl) {
    badgeEl.textContent = stop.badge || stop.label || stopId;
  }

  const contentEl = document.getElementById('pitstop-content');
  if (contentEl) {
    if (window.ENGINE && typeof window.ENGINE.renderPitStopContent === 'function') {
      contentEl.innerHTML = window.ENGINE.renderPitStopContent(stop);
    } else {
      contentEl.innerHTML = '<h3>' + (stop.title || stop.label) + '</h3>' +
        '<div class="stop-body">' + (stop.content || stop.body || '') + '</div>';
    }
  }

  const overlay = document.getElementById('pitstop-overlay');
  if (overlay) {
    overlay.classList.remove('hidden');
  }

  APP_STATE.lap2.currentStop = stopId;

  // Close handler
  const closeBtn = document.getElementById('pitstop-close');
  if (closeBtn) {
    closeBtn.onclick = function () {
      if (overlay) overlay.classList.add('hidden');
    };
  }

  // Mark complete handler
  const markCompleteBtn = document.getElementById('pitstop-mark-complete');
  if (markCompleteBtn) {
    markCompleteBtn.onclick = function () {
      completePitStop(stopId);
    };
  }

  // Background click to close
  if (overlay) {
    overlay.onclick = function (e) {
      if (e.target === overlay) {
        overlay.classList.add('hidden');
      }
    };
  }
}

function completePitStop(stopId) {
  if (APP_STATE.lap2.visitedStops.indexOf(stopId) === -1) {
    APP_STATE.lap2.visitedStops.push(stopId);
    awardPoints(25, 'Pit Stop ' + stopId + ' Complete');
  }

  if (window.ENGINE && typeof window.ENGINE.updatePitStopMarker === 'function') {
    window.ENGINE.updatePitStopMarker(stopId, true);
  } else {
    const marker = document.querySelector('[data-stop="' + stopId + '"]');
    if (marker) marker.classList.add('visited');
  }

  // Update progress indicators
  const indicator = document.getElementById('stop-indicator-' + stopId);
  if (indicator) indicator.classList.add('completed');

  // Close overlay
  const overlay = document.getElementById('pitstop-overlay');
  if (overlay) overlay.classList.add('hidden');

  // Check all 4 stops done
  const pitStops = (window.CONTENT && window.CONTENT.lap2 && window.CONTENT.lap2.pitStops) || [];
  const allDone = pitStops.length > 0 &&
    pitStops.every(function (s) {
      return APP_STATE.lap2.visitedStops.indexOf(s.id) !== -1;
    });

  if (allDone && !APP_STATE.lap2.completed) {
    APP_STATE.lap2.completed = true;
    const nextBtn = document.getElementById('lap2-next');
    if (nextBtn) nextBtn.classList.remove('hidden');
    awardBadge('circuit_explorer');
    showToast('All pit stops complete! Great circuit knowledge!');
    updateProgressFill();
  }

  saveState();
}

/* =============================================================
   LAP 3 CONTROLLER
   ============================================================= */
function initLap3() {
  // Tab click handlers
  document.querySelectorAll('#lap3 .activity-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      const activityId = tab.getAttribute('data-activity');
      document.querySelectorAll('#lap3 .activity-tab').forEach(function (t) {
        t.classList.remove('active');
      });
      document.querySelectorAll('#lap3 .activity-panel').forEach(function (p) {
        p.classList.remove('active');
      });
      tab.classList.add('active');
      const panel = document.getElementById('activity-panel-' + activityId);
      if (panel) panel.classList.add('active');
    });
  });

  initActivity0();
  initActivity1();
  initActivity2();
  initActivity3();
}

function initActivity0() {
  const tasks = (window.CONTENT && window.CONTENT.lap3 && window.CONTENT.lap3.priorityMatrixTasks) || [];

  if (window.ENGINE && typeof window.ENGINE.renderPriorityMatrix === 'function') {
    window.ENGINE.renderPriorityMatrix(tasks, 'priority-matrix', APP_STATE.lap3.matrixPlacements);
  } else {
    const matrixEl = document.getElementById('priority-matrix');
    if (matrixEl) {
      matrixEl.innerHTML = '<div class="matrix-tasks"><h4>Tasks to Classify</h4>' +
        tasks.map(function (t) {
          return '<div class="matrix-task draggable" draggable="true" data-task="' + (t.id || t.text) + '">' +
            (t.text || t.label) + '</div>';
        }).join('') +
        '</div><div class="matrix-quadrants">' +
        ['urgent-important', 'not-urgent-important', 'urgent-not-important', 'not-urgent-not-important'].map(function (q) {
          return '<div class="matrix-quadrant" data-quadrant="' + q + '">' +
            '<span class="quadrant-label">' + q.replace(/-/g, ' ').toUpperCase() + '</span>' +
            '</div>';
        }).join('') +
        '</div>';
    }
  }

  const checkBtn = document.getElementById('check-matrix-btn');
  if (checkBtn) {
    checkBtn.addEventListener('click', checkActivity0);
  }
}

function initActivity1() {
  const activities = (window.CONTENT && window.CONTENT.lap3 && window.CONTENT.lap3.scheduleActivities) || [];
  const slots = (window.CONTENT && window.CONTENT.lap3 && window.CONTENT.lap3.scheduleSlots) || [];

  if (window.ENGINE && typeof window.ENGINE.renderScheduleBuilder === 'function') {
    window.ENGINE.renderScheduleBuilder(activities, slots, 'schedule-builder', APP_STATE.lap3.schedPlacements);
  } else {
    const builderEl = document.getElementById('schedule-builder');
    if (builderEl) {
      builderEl.innerHTML = '<div class="schedule-activities">' +
        activities.map(function (a) {
          return '<div class="schedule-item draggable" draggable="true" data-activity="' + (a.id || a.text) + '">' +
            (a.text || a.label) + '</div>';
        }).join('') +
        '</div><div class="schedule-slots">' +
        slots.map(function (s) {
          return '<div class="schedule-slot" data-slot="' + (s.id || s.time) + '">' +
            '<span class="slot-time">' + (s.time || s.label) + '</span>' +
            '</div>';
        }).join('') +
        '</div>';
    }
  }

  const checkBtn = document.getElementById('check-schedule-btn');
  if (checkBtn) {
    checkBtn.addEventListener('click', checkActivity1);
  }
}

function initActivity2() {
  const scenarios = (window.CONTENT && window.CONTENT.lap3 && window.CONTENT.lap3.mistakeScenarios) || [];

  const containerEl = document.getElementById('mistake-scenarios');
  if (containerEl) {
    if (window.ENGINE && typeof window.ENGINE.renderMistakeScenarios === 'function') {
      window.ENGINE.renderMistakeScenarios(scenarios, 'mistake-scenarios');
    } else {
      containerEl.innerHTML = scenarios.map(function (s, i) {
        return '<div class="scenario-card" data-scenario="' + i + '">' +
          '<p class="scenario-text">' + (s.text || s.situation) + '</p>' +
          '<div class="scenario-options">' +
          (s.options || []).map(function (opt, j) {
            return '<button class="scenario-option" data-scenario="' + i + '" data-option="' + j + '">' +
              opt.text + '</button>';
          }).join('') +
          '</div>' +
          '<div class="scenario-feedback hidden" id="mistake-feedback-' + i + '"></div>' +
          '</div>';
      }).join('');

      containerEl.querySelectorAll('.scenario-option').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const sIdx = parseInt(btn.getAttribute('data-scenario'), 10);
          const oIdx = parseInt(btn.getAttribute('data-option'), 10);
          const scenario = scenarios[sIdx];
          const option = scenario && scenario.options && scenario.options[oIdx];
          const feedbackEl = document.getElementById('mistake-feedback-' + sIdx);
          if (feedbackEl && option) {
            feedbackEl.classList.remove('hidden');
            feedbackEl.innerHTML = '<span class="' + (option.correct ? 'correct' : 'incorrect') + '">' +
              (option.feedback || (option.correct ? 'Correct!' : 'Try again.')) + '</span>';
          }
          if (option && option.correct) {
            APP_STATE.lap3.mistakeScore = (APP_STATE.lap3.mistakeScore || 0) + 1;
          }
          checkAllLap3ActivitiesComplete();
        });
      });
    }
  }
}

function initActivity3() {
  const scenarios = (window.CONTENT && window.CONTENT.lap3 && window.CONTENT.lap3.decisionScenarios) || [];

  const containerEl = document.getElementById('decision-scenarios');
  if (containerEl) {
    if (window.ENGINE && typeof window.ENGINE.renderDecisionScenarios === 'function') {
      window.ENGINE.renderDecisionScenarios(scenarios, 'decision-scenarios');
    } else {
      containerEl.innerHTML = scenarios.map(function (s, i) {
        return '<div class="decision-card" data-scenario="' + i + '">' +
          '<p class="decision-context">' + (s.context || s.text || '') + '</p>' +
          '<div class="decision-options">' +
          (s.options || []).map(function (opt, j) {
            return '<button class="decision-option" data-scenario="' + i + '" data-option="' + j + '">' +
              opt.text + '</button>';
          }).join('') +
          '</div>' +
          '<div class="decision-feedback hidden" id="decision-feedback-' + i + '"></div>' +
          '</div>';
      }).join('');

      containerEl.querySelectorAll('.decision-option').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const sIdx = parseInt(btn.getAttribute('data-scenario'), 10);
          const oIdx = parseInt(btn.getAttribute('data-option'), 10);
          const scenario = scenarios[sIdx];
          const option = scenario && scenario.options && scenario.options[oIdx];
          const feedbackEl = document.getElementById('decision-feedback-' + sIdx);
          if (feedbackEl && option) {
            feedbackEl.classList.remove('hidden');
            feedbackEl.innerHTML = '<span class="' + (option.correct ? 'correct' : 'incorrect') + '">' +
              (option.feedback || (option.correct ? 'Correct!' : 'Consider again.')) + '</span>';
          }
          if (option && option.correct) {
            APP_STATE.lap3.decisionScore = (APP_STATE.lap3.decisionScore || 0) + 1;
          }
          checkAllLap3ActivitiesComplete();
        });
      });
    }
  }
}

function checkActivity0() {
  let placements = {};

  if (window.ENGINE && typeof window.ENGINE.getMatrixPlacements === 'function') {
    placements = window.ENGINE.getMatrixPlacements('priority-matrix');
  } else {
    document.querySelectorAll('#priority-matrix .matrix-quadrant').forEach(function (quad) {
      const quadId = quad.getAttribute('data-quadrant');
      quad.querySelectorAll('.matrix-task').forEach(function (task) {
        placements[task.getAttribute('data-task')] = quadId;
      });
    });
  }

  APP_STATE.lap3.matrixPlacements = placements;

  let result = { score: 0, feedback: {} };
  if (window.ENGINE && typeof window.ENGINE.validateMatrixAnswers === 'function') {
    result = window.ENGINE.validateMatrixAnswers(placements);
  } else {
    const tasks = (window.CONTENT && window.CONTENT.lap3 && window.CONTENT.lap3.priorityMatrixTasks) || [];
    let correct = 0;
    tasks.forEach(function (task) {
      const placed = placements[task.id || task.text];
      const isCorrect = placed === task.correctQuadrant;
      result.feedback[task.id || task.text] = isCorrect ? 'correct' : 'incorrect';
      if (isCorrect) correct++;
    });
    result.score = tasks.length > 0 ? (correct / tasks.length) * 100 : 0;
  }

  APP_STATE.lap3.matrixScore = result.score;

  const feedbackEl = document.getElementById('matrix-feedback');
  if (feedbackEl) {
    feedbackEl.innerHTML = '<div class="feedback-score">Score: ' + Math.round(result.score) + '%</div>' +
      (result.score >= 50
        ? '<p class="feedback-pass">Great prioritization! You understand the Eisenhower Matrix.</p>'
        : '<p class="feedback-fail">Review the quadrants and try again.</p>');
    feedbackEl.classList.remove('hidden');
  }

  if (result.score >= 50) {
    if (APP_STATE.lap3.activitiesCompleted.indexOf('matrix') === -1) {
      APP_STATE.lap3.activitiesCompleted.push('matrix');
      awardPoints(75, 'Priority Matrix Complete');
      updateActivityTab('0', true);
    }
  }

  checkAllLap3ActivitiesComplete();
}

function checkActivity1() {
  let placements = {};

  if (window.ENGINE && typeof window.ENGINE.getSchedulePlacements === 'function') {
    placements = window.ENGINE.getSchedulePlacements('schedule-builder');
  } else {
    document.querySelectorAll('#schedule-builder .schedule-slot').forEach(function (slot) {
      const slotId = slot.getAttribute('data-slot');
      const item = slot.querySelector('.schedule-item');
      if (item) placements[slotId] = item.getAttribute('data-activity');
    });
  }

  APP_STATE.lap3.schedPlacements = placements;

  let result = { score: 0 };
  if (window.ENGINE && typeof window.ENGINE.validateScheduleAnswers === 'function') {
    result = window.ENGINE.validateScheduleAnswers(placements);
  } else {
    const slots = (window.CONTENT && window.CONTENT.lap3 && window.CONTENT.lap3.scheduleSlots) || [];
    let correct = 0;
    slots.forEach(function (slot) {
      if (placements[slot.id || slot.time] === (slot.correctActivity)) correct++;
    });
    result.score = slots.length > 0 ? (correct / slots.length) * 100 : 0;
  }

  APP_STATE.lap3.schedScore = result.score;

  const feedbackEl = document.getElementById('schedule-feedback');
  if (feedbackEl) {
    feedbackEl.innerHTML = '<div class="feedback-score">Score: ' + Math.round(result.score) + '%</div>' +
      (result.score >= 50
        ? '<p class="feedback-pass">Excellent time blocking strategy!</p>'
        : '<p class="feedback-fail">Consider peak energy times for deep work.</p>');
    feedbackEl.classList.remove('hidden');
  }

  if (result.score >= 50) {
    if (APP_STATE.lap3.activitiesCompleted.indexOf('schedule') === -1) {
      APP_STATE.lap3.activitiesCompleted.push('schedule');
      awardPoints(75, 'Schedule Builder Complete');
      updateActivityTab('1', true);
    }
  }

  checkAllLap3ActivitiesComplete();
}

function updateActivityTab(tabId, completed) {
  const tab = document.querySelector('#lap3 .activity-tab[data-activity="' + tabId + '"]');
  if (tab) {
    tab.classList.add('completed');
    const dot = tab.querySelector('.tab-status');
    if (dot) dot.classList.add('done');
  }
}

function checkAllLap3ActivitiesComplete() {
  const required = ['matrix', 'schedule'];
  const allDone = required.every(function (a) {
    return APP_STATE.lap3.activitiesCompleted.indexOf(a) !== -1;
  });

  if (allDone && !APP_STATE.lap3.completed) {
    APP_STATE.lap3.completed = true;
    const nextBtn = document.getElementById('lap3-next');
    if (nextBtn) nextBtn.classList.remove('hidden');
    awardBadge('strategist');
    showToast('All strategy activities complete!');
    updateProgressFill();
    saveState();
  }
}

/* =============================================================
   LAP 4 CONTROLLER
   ============================================================= */
function initLap4() {
  const simEvent = document.getElementById('sim-event');
  if (simEvent) {
    simEvent.innerHTML = '<div class="sim-intro">' +
      '<h3>Race Simulation Ready</h3>' +
      '<p>You\'ll face a series of race-day decisions. Each choice affects your energy, time, stress, and performance.</p>' +
      '<button id="start-sim-btn" class="btn btn-primary btn-engines-on">ENGINES ON</button>' +
      '</div>';

    const startBtn = document.getElementById('start-sim-btn');
    if (startBtn) {
      startBtn.addEventListener('click', startSimulation);
    }
  }
}

function startSimulation() {
  if (window.ENGINE && typeof window.ENGINE.createSimulationEngine === 'function') {
    APP_STATE.lap4.simulation = window.ENGINE.createSimulationEngine({
      onStatsUpdate: updateSimStats,
      onComplete: showSimResults,
      onDecision: function (decision) {
        APP_STATE.lap4.decisions.push(decision);
      }
    });
    APP_STATE.lap4.simulation.start('sim-event');
  } else {
    // Fallback simulation
    const simEvent = document.getElementById('sim-event');
    if (simEvent) {
      simEvent.innerHTML = '<div class="sim-running">' +
        '<p>Simulation running... Make your decisions wisely.</p>' +
        '<button id="complete-sim-btn" class="btn btn-primary">Complete Simulation</button>' +
        '</div>';
      const completeBtn = document.getElementById('complete-sim-btn');
      if (completeBtn) {
        completeBtn.addEventListener('click', function () {
          showSimResults([], { energy: 70, time: 80, stress: 40, performance: 75 }, 75, []);
        });
      }
    }
  }
}

function updateSimStats(stats) {
  const metrics = ['energy', 'time', 'stress', 'performance'];
  metrics.forEach(function (metric) {
    const val = stats[metric] !== undefined ? stats[metric] : 0;
    const bar = document.getElementById('bar-' + metric);
    if (bar) {
      bar.style.width = val + '%';
    }
    const valEl = document.getElementById('val-' + metric);
    if (valEl) {
      valEl.textContent = Math.round(val) + '%';
    }
  });

  // Update confidence stars
  const confidence = stats.confidence !== undefined ? stats.confidence : 5;
  const starsEl = document.getElementById('confidence-stars');
  if (starsEl) {
    const filled = Math.round(confidence);
    starsEl.innerHTML = Array.from({ length: 5 }, function (_, i) {
      return '<span class="star ' + (i < filled ? 'filled' : 'empty') + '">★</span>';
    }).join('');
  }

  const confDisplay = document.getElementById('confidence-display');
  if (confDisplay) {
    confDisplay.textContent = 'Confidence: ' + confidence + '/5';
  }
}

function showSimResults(decisions, stats, score, endings) {
  const resultsEl = document.getElementById('sim-results');
  if (resultsEl) {
    resultsEl.classList.remove('hidden');
  }

  APP_STATE.lap4.finalScore = score;
  APP_STATE.lap4.decisions = decisions || [];

  // Determine ending
  let endingLabel = 'Race Complete';
  let endingMessage = 'You completed the simulation.';

  if (Array.isArray(endings) && endings.length > 0) {
    const ending = endings.find(function (e) {
      return score >= (e.minScore || 0) && score <= (e.maxScore || 100);
    });
    if (ending) {
      endingLabel = ending.label;
      endingMessage = ending.message;
    }
  } else {
    if (score >= 80) {
      endingLabel = 'Podium Finish';
      endingMessage = 'Outstanding race management! Your decisions led to a podium result.';
    } else if (score >= 60) {
      endingLabel = 'Points Finish';
      endingMessage = 'Solid performance. A few key decisions made the difference.';
    } else {
      endingLabel = 'Valuable Lessons';
      endingMessage = 'Every race teaches us something. Review your decisions and apply the learnings.';
    }
  }

  const resultCard = document.getElementById('sim-result-card');
  if (resultCard) {
    const statsSummary = stats
      ? Object.entries(stats).map(function (entry) {
        return '<div class="stat-summary"><span>' + entry[0] + '</span><span>' + Math.round(entry[1]) + '%</span></div>';
      }).join('')
      : '';

    resultCard.innerHTML = '<div class="ending-label">' + endingLabel + '</div>' +
      '<p class="ending-message">' + endingMessage + '</p>' +
      '<div class="stats-summary">' + statsSummary + '</div>' +
      '<div class="final-score">Final Score: ' + Math.round(score) + '/100</div>';
  }

  // Render decisions review
  const decisionsEl = document.getElementById('decisions-review');
  if (decisionsEl && decisions.length > 0) {
    decisionsEl.innerHTML = '<h4>Your Decisions</h4>' +
      decisions.map(function (d, i) {
        const quality = d.quality || (d.correct ? 'excellent' : d.partial ? 'good' : 'poor');
        return '<div class="decision-review-item">' +
          '<span class="decision-badge badge-' + quality + '">' + quality.toUpperCase() + '</span>' +
          '<span class="decision-text">' + (d.text || 'Decision ' + (i + 1)) + '</span>' +
          '</div>';
      }).join('');
  }

  // Award points based on score (max 200)
  const pointsEarned = Math.round((score / 100) * 200);
  awardPoints(pointsEarned, 'Race Simulation Complete');
  awardBadge('race_manager');

  APP_STATE.lap4.completed = true;
  updateProgressFill();
  saveState();

  const nextBtn = document.getElementById('lap4-next');
  if (nextBtn) nextBtn.classList.remove('hidden');
}

/* =============================================================
   PIT STOP CHALLENGE CONTROLLER
   ============================================================= */
function initPitChallenge() {
  const startBtn = document.getElementById('start-challenge-btn');
  if (startBtn) {
    startBtn.addEventListener('click', startChallenge);
  }
}

function startChallenge() {
  APP_STATE.pitChallenge.started = true;
  APP_STATE.pitChallenge.score = 0;
  APP_STATE.pitChallenge.currentQ = 0;
  APP_STATE.pitChallenge.timeLeft = 90;
  APP_STATE.pitChallenge.answers = [];

  // Hide start button, show question area
  const startBtn = document.getElementById('start-challenge-btn');
  if (startBtn) startBtn.classList.add('hidden');

  const questionPanel = document.getElementById('challenge-question-panel');
  if (questionPanel) questionPanel.classList.remove('hidden');

  // Set up score dots
  const questions = (window.CONTENT && window.CONTENT.pitChallenge && window.CONTENT.pitChallenge.questions) || [];
  const dotsEl = document.getElementById('challenge-score-dots');
  if (dotsEl) {
    dotsEl.innerHTML = questions.map(function (_, i) {
      return '<div class="score-dot" id="score-dot-' + i + '"></div>';
    }).join('');
  }

  // Start timer
  if (window.ENGINE && typeof window.ENGINE.createTimer === 'function') {
    APP_STATE.pitChallenge.timer = window.ENGINE.createTimer(90, onChallengeTimerTick, function () {
      finishChallenge(true);
    });
  } else {
    APP_STATE.pitChallenge.timer = setInterval(function () {
      APP_STATE.pitChallenge.timeLeft--;
      const timerEl = document.getElementById('challenge-timer');
      if (timerEl) {
        timerEl.textContent = APP_STATE.pitChallenge.timeLeft + 's';
      }
      if (APP_STATE.pitChallenge.timeLeft <= 0) {
        clearInterval(APP_STATE.pitChallenge.timer);
        finishChallenge(true);
      }
    }, 1000);
  }

  renderChallengeQuestion(0);
}

function onChallengeTimerTick(timeLeft) {
  APP_STATE.pitChallenge.timeLeft = timeLeft;
  const timerEl = document.getElementById('challenge-timer');
  if (timerEl) {
    timerEl.textContent = timeLeft + 's';
  }
}

function renderChallengeQuestion(index) {
  const questions = (window.CONTENT && window.CONTENT.pitChallenge && window.CONTENT.pitChallenge.questions) || [];
  if (index >= questions.length) {
    finishChallenge(false);
    return;
  }

  const q = questions[index];
  const questionPanel = document.getElementById('challenge-question-panel');
  if (!questionPanel) return;

  const counterEl = document.getElementById('challenge-counter');
  if (counterEl) {
    counterEl.textContent = (index + 1) + ' / ' + questions.length;
  }

  const questionEl = document.getElementById('challenge-question-text');
  if (questionEl) {
    questionEl.textContent = q.text || q.question || '';
  }

  const optionsEl = document.getElementById('challenge-options');
  if (optionsEl) {
    optionsEl.innerHTML = (q.options || []).map(function (opt, i) {
      return '<button class="challenge-option" data-correct="' + (opt.correct ? 'true' : 'false') + '" data-index="' + i + '">' +
        opt.text + '</button>';
    }).join('');

    optionsEl.querySelectorAll('.challenge-option').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const isCorrect = btn.getAttribute('data-correct') === 'true';
        onChallengeAnswer(isCorrect);
      });
    });
  }
}

function onChallengeAnswer(isCorrect) {
  const currentQ = APP_STATE.pitChallenge.currentQ;
  APP_STATE.pitChallenge.answers.push(isCorrect);

  if (isCorrect) {
    APP_STATE.pitChallenge.score++;
  }

  // Update score dot
  const dot = document.getElementById('score-dot-' + currentQ);
  if (dot) {
    dot.classList.add(isCorrect ? 'correct' : 'incorrect');
  }

  APP_STATE.pitChallenge.currentQ++;

  const questions = (window.CONTENT && window.CONTENT.pitChallenge && window.CONTENT.pitChallenge.questions) || [];
  if (APP_STATE.pitChallenge.currentQ >= questions.length) {
    finishChallenge(false);
  } else {
    renderChallengeQuestion(APP_STATE.pitChallenge.currentQ);
  }
}

function finishChallenge(timedOut) {
  // Stop timer
  if (APP_STATE.pitChallenge.timer) {
    if (typeof APP_STATE.pitChallenge.timer.stop === 'function') {
      APP_STATE.pitChallenge.timer.stop();
    } else {
      clearInterval(APP_STATE.pitChallenge.timer);
    }
    APP_STATE.pitChallenge.timer = null;
  }

  const score = APP_STATE.pitChallenge.score;
  const total = APP_STATE.pitChallenge.answers.length;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  const questionPanel = document.getElementById('challenge-question-panel');
  if (questionPanel) {
    questionPanel.innerHTML = '<div class="challenge-complete">' +
      '<h3>Challenge Complete!</h3>' +
      (timedOut ? '<p class="timed-out">Time\'s up!</p>' : '') +
      '<div class="challenge-score">' + score + '/' + total + ' (' + pct + '%)</div>' +
      '<p>' + (pct >= 70 ? 'Excellent pit crew performance!' : 'Keep practicing your knowledge!') + '</p>' +
      '</div>';
  }

  const pointsEarned = score * 15;
  awardPoints(pointsEarned, 'Pit Stop Challenge — ' + score + ' correct');
  awardBadge('pit_pro');

  if (!timedOut && APP_STATE.pitChallenge.timeLeft > 0) {
    awardBadge('fast_learner');
  }

  APP_STATE.pitChallenge.completed = true;
  APP_STATE.pitChallenge.score = score;
  updateProgressFill();
  saveState();

  const nextBtn = document.getElementById('pitchallenge-next');
  if (nextBtn) nextBtn.classList.remove('hidden');
}

/* =============================================================
   COACHING CONTROLLER
   ============================================================= */
function initCoaching() {
  const stages = (window.CONTENT && window.CONTENT.coaching && window.CONTENT.coaching.stages) || [];

  if (window.ENGINE && typeof window.ENGINE.createCoachingEngine === 'function') {
    APP_STATE.coaching.engine = window.ENGINE.createCoachingEngine({
      stages: stages,
      messagesContainer: 'chat-messages',
      optionsContainer: 'chat-options',
      onStageComplete: function (stageIndex) {
        APP_STATE.coaching.stagesCompleted = stageIndex + 1;
      },
      onComplete: function (result) {
        APP_STATE.coaching.completed = true;
        APP_STATE.coaching.score = result && result.score ? result.score : 100;

        awardPoints(100, 'Coaching Session Complete');
        awardBadge('coach');
        updateProgressFill();
        saveState();

        const nextBtn = document.getElementById('coaching-next');
        if (nextBtn) {
          nextBtn.classList.remove('hidden');
          nextBtn.disabled = false;
        }

        showToast('Coaching session complete! Your insights are valuable.');
      }
    });

    APP_STATE.coaching.engine.start();
  } else {
    // Fallback coaching display
    const messagesEl = document.getElementById('chat-messages');
    if (messagesEl) {
      messagesEl.innerHTML = '<div class="coach-message">' +
        '<p>Welcome to your coaching session. Let\'s explore how you can improve your personal productivity.</p>' +
        '</div>';
    }
    const optionsEl = document.getElementById('chat-options');
    if (optionsEl) {
      optionsEl.innerHTML = '<button id="complete-coaching-btn" class="btn btn-primary">Complete Session</button>';
      document.getElementById('complete-coaching-btn').addEventListener('click', function () {
        APP_STATE.coaching.completed = true;
        awardPoints(100, 'Coaching Session Complete');
        awardBadge('coach');
        updateProgressFill();
        saveState();
        const nextBtn = document.getElementById('coaching-next');
        if (nextBtn) {
          nextBtn.classList.remove('hidden');
          nextBtn.disabled = false;
        }
      });
    }
  }
}

/* =============================================================
   DEBRIEF CONTROLLER
   ============================================================= */
function initDebrief() {
  if (window.ENGINE && typeof window.ENGINE.generateDebrief === 'function') {
    window.ENGINE.generateDebrief(APP_STATE, window.CONTENT, document.getElementById('debrief-container'));
  } else {
    const container = document.getElementById('debrief-container');
    if (container) {
      const lapSummaries = [
        { label: 'LAP 1 — Self Assessment', score: APP_STATE.lap1.totalScore, completed: APP_STATE.lap1.completed },
        { label: 'LAP 2 — Circuit Exploration', score: APP_STATE.lap2.visitedStops.length * 25, completed: APP_STATE.lap2.completed },
        { label: 'LAP 3 — Strategy Workshop', score: APP_STATE.lap3.matrixScore, completed: APP_STATE.lap3.completed },
        { label: 'LAP 4 — Race Simulation', score: APP_STATE.lap4.finalScore, completed: APP_STATE.lap4.completed }
      ];

      container.innerHTML = '<div class="debrief-summary">' +
        '<h3>Race Debrief — Your Journey</h3>' +
        '<p>Total Points: <strong>' + APP_STATE.points + '</strong></p>' +
        '<p>Badges Earned: <strong>' + APP_STATE.badges.length + '</strong></p>' +
        '</div>' +
        '<div class="debrief-laps">' +
        lapSummaries.map(function (lap) {
          return '<div class="debrief-lap-item ' + (lap.completed ? 'completed' : 'incomplete') + '">' +
            '<span class="lap-label">' + lap.label + '</span>' +
            '<span class="lap-status">' + (lap.completed ? '✓ Complete' : 'Incomplete') + '</span>' +
            '<div class="lap-score-bar"><div class="lap-score-fill" style="width:' + Math.min(lap.score, 100) + '%"></div></div>' +
            '</div>';
        }).join('') +
        '</div>';
    }
  }

  const goActionPlanBtn = document.getElementById('go-action-plan-btn');
  if (goActionPlanBtn) {
    goActionPlanBtn.addEventListener('click', function () {
      showScreen('actionplan');
    });
  }
}

/* =============================================================
   ACTION PLAN CONTROLLER
   ============================================================= */
function initActionPlan() {
  const textareas = {
    stop: document.getElementById('action-stop'),
    start: document.getElementById('action-start'),
    continue: document.getElementById('action-continue'),
    commitment: document.getElementById('action-commitment')
  };

  Object.keys(textareas).forEach(function (key) {
    const el = textareas[key];
    if (el) {
      // Restore saved values
      if (APP_STATE.actionPlan[key]) {
        el.value = APP_STATE.actionPlan[key];
      }
      el.addEventListener('input', function () {
        APP_STATE.actionPlan[key] = el.value;
        updateActionPlanPreview();
      });
    }
  });

  updateActionPlanPreview();

  const exportBtn = document.getElementById('export-pdf-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', exportPDF);
  }

  const completeBtn = document.getElementById('complete-module-btn');
  if (completeBtn) {
    completeBtn.addEventListener('click', completeModule);
  }
}

function updateActionPlanPreview() {
  const previewEl = document.getElementById('action-plan-preview');
  if (!previewEl) return;

  const fields = {
    stop: document.getElementById('action-stop'),
    start: document.getElementById('action-start'),
    continue: document.getElementById('action-continue'),
    commitment: document.getElementById('action-commitment')
  };

  const values = {
    stop: fields.stop ? fields.stop.value.trim() : '',
    start: fields.start ? fields.start.value.trim() : '',
    continue: fields.continue ? fields.continue.value.trim() : '',
    commitment: fields.commitment ? fields.commitment.value.trim() : ''
  };

  const hasContent = Object.values(values).some(function (v) { return v.length > 0; });

  const emptyEl = previewEl.querySelector('.preview-empty');
  if (emptyEl) {
    emptyEl.style.display = hasContent ? 'none' : 'block';
  }

  const fieldLabels = {
    stop: 'I Will STOP',
    start: 'I Will START',
    continue: 'I Will CONTINUE',
    commitment: 'My Commitment'
  };

  let sectionsHtml = '';
  Object.keys(values).forEach(function (key) {
    if (values[key]) {
      sectionsHtml += '<div class="preview-section">' +
        '<h4 class="preview-section-label">' + fieldLabels[key] + '</h4>' +
        '<p class="preview-section-content">' + values[key].replace(/\n/g, '<br>') + '</p>' +
        '</div>';
    }
  });

  const sectionsEl = previewEl.querySelector('.preview-sections');
  if (sectionsEl) {
    sectionsEl.innerHTML = sectionsHtml;
  } else if (hasContent) {
    previewEl.innerHTML = (emptyEl ? emptyEl.outerHTML : '') +
      '<div class="preview-sections">' + sectionsHtml + '</div>';
  }
}

function exportPDF() {
  const plan = {
    stop: (document.getElementById('action-stop') || {}).value || '',
    start: (document.getElementById('action-start') || {}).value || '',
    continue: (document.getElementById('action-continue') || {}).value || '',
    commitment: (document.getElementById('action-commitment') || {}).value || ''
  };

  const learnerName = APP_STATE.learnerName || 'Learner';

  if (window.ENGINE && typeof window.ENGINE.exportActionPlanPDF === 'function') {
    window.ENGINE.exportActionPlanPDF(plan, learnerName);
  } else {
    showToast('PDF export requires a supported browser environment.');
  }
}

function completeModule() {
  const plan = {
    stop: (document.getElementById('action-stop') || {}).value || '',
    start: (document.getElementById('action-start') || {}).value || '',
    continue: (document.getElementById('action-continue') || {}).value || '',
    commitment: (document.getElementById('action-commitment') || {}).value || ''
  };

  const emptyFields = Object.values(plan).filter(function (v) { return !v.trim(); });
  if (emptyFields.length > 0) {
    showToast('Please complete all 4 fields before finishing the module.');
    return;
  }

  APP_STATE.actionPlan = plan;
  awardPoints(100, 'Action Plan Complete');

  const totalScore = Math.round(APP_STATE.points / 10);
  const passed = APP_STATE.completionPercentage >= 80 || totalScore >= 70;

  if (window.SCORM && typeof window.SCORM.finish === 'function') {
    window.SCORM.finish(totalScore, passed);
  }

  saveState();
  showScreen('complete');
}

/* =============================================================
   COMPLETION CONTROLLER
   ============================================================= */
function initComplete() {
  const container = document.getElementById('completion-container');

  if (window.ENGINE && typeof window.ENGINE.renderCompletionScreen === 'function') {
    window.ENGINE.renderCompletionScreen(APP_STATE, container);
  } else {
    if (container) {
      const badgesEarned = APP_STATE.badges.length;
      container.innerHTML = '<div class="completion-hero">' +
        '<h2>Race Complete!</h2>' +
        '<p class="completion-subtitle">F1 Precision Leadership™ — Circuit 3: Monte Carlo</p>' +
        '</div>' +
        '<div class="completion-stats">' +
        '<div class="stat-item"><span class="stat-value">' + APP_STATE.points + '</span><span class="stat-label">Points</span></div>' +
        '<div class="stat-item"><span class="stat-value">' + badgesEarned + '</span><span class="stat-label">Badges</span></div>' +
        '<div class="stat-item"><span class="stat-value">' + Math.round(APP_STATE.completionPercentage) + '%</span><span class="stat-label">Complete</span></div>' +
        '</div>' +
        '<div class="completion-badges">' +
        APP_STATE.badges.map(function (badgeId) {
          const badgeDef = findBadge(badgeId);
          return '<div class="earned-badge" title="' + (badgeDef ? badgeDef.description : badgeId) + '">' +
            (badgeDef ? badgeDef.icon || '🏆' : '🏅') +
            '<span>' + (badgeDef ? badgeDef.label || badgeId : badgeId) + '</span>' +
            '</div>';
        }).join('') +
        '</div>';
    }
  }

  setTimeout(function () {
    if (window.ENGINE && typeof window.ENGINE.createConfetti === 'function') {
      window.ENGINE.createConfetti();
    }
  }, 500);

  awardBadge('champion');

  const totalScore = APP_STATE.points / 10;
  if (totalScore >= 90) {
    awardBadge('pole_position');
  }

  const allLapsDone = APP_STATE.lap1.completed &&
    APP_STATE.lap2.completed &&
    APP_STATE.lap3.completed &&
    APP_STATE.lap4.completed;

  if (allLapsDone) {
    awardBadge('consistent');
  }
}

/* =============================================================
   GAMIFICATION
   ============================================================= */
function awardPoints(amount, reason) {
  const oldPoints = APP_STATE.points;
  APP_STATE.points += amount;

  // Animate points counter
  animateCounter('nav-points', oldPoints, APP_STATE.points, ' PTS');

  // Update drawer points
  const drawerPoints = document.getElementById('drawer-points');
  if (drawerPoints) {
    drawerPoints.textContent = APP_STATE.points + ' PTS';
  }

  showToast('+' + amount + ' PTS — ' + reason);

  // Update SCORM progress
  if (window.SCORM && typeof window.SCORM.setScore === 'function') {
    window.SCORM.setScore(Math.min(Math.round(APP_STATE.points / 10), 100));
  }

  updateNav();
}

function animateCounter(elementId, from, to, suffix) {
  const el = document.getElementById(elementId);
  if (!el) return;

  const duration = 600;
  const startTime = performance.now();

  function step(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const current = Math.round(from + (to - from) * progress);
    el.textContent = current + (suffix || '');
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

function findBadge(badgeId) {
  const badges = (window.CONTENT && window.CONTENT.gamification && window.CONTENT.gamification.badges) || [];
  return badges.find(function (b) { return b.id === badgeId; }) || null;
}

function awardBadge(badgeId) {
  if (APP_STATE.badges.indexOf(badgeId) !== -1) return;

  APP_STATE.badges.push(badgeId);

  const badge = findBadge(badgeId);

  if (window.ENGINE && typeof window.ENGINE.showAchievement === 'function') {
    window.ENGINE.showAchievement(badge || { id: badgeId, label: badgeId });
  }

  if (badge) {
    showToast('Badge Unlocked: ' + (badge.label || badgeId));
  }

  updateDrawerStatus();
}

function showToast(message, duration) {
  duration = duration || 3000;

  let toastEl = document.getElementById('toast-notification');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'toast-notification';
    toastEl.className = 'toast';
    document.body.appendChild(toastEl);
  }

  toastEl.textContent = message;
  toastEl.classList.add('visible');

  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(function () {
    toastEl.classList.remove('visible');
  }, duration);
}

/* =============================================================
   STATE PERSISTENCE
   ============================================================= */
function saveState() {
  try {
    const stateToSave = {
      currentScreen: APP_STATE.currentScreen,
      timeStarted: APP_STATE.timeStarted,
      lap1: {
        completed: APP_STATE.lap1.completed,
        scores: APP_STATE.lap1.scores,
        totalScore: APP_STATE.lap1.totalScore,
        reflectionIndex: APP_STATE.lap1.reflectionIndex
      },
      lap2: {
        completed: APP_STATE.lap2.completed,
        visitedStops: APP_STATE.lap2.visitedStops,
        currentStop: APP_STATE.lap2.currentStop
      },
      lap3: {
        completed: APP_STATE.lap3.completed,
        activitiesCompleted: APP_STATE.lap3.activitiesCompleted,
        matrixPlacements: APP_STATE.lap3.matrixPlacements,
        schedPlacements: APP_STATE.lap3.schedPlacements,
        matrixScore: APP_STATE.lap3.matrixScore,
        schedScore: APP_STATE.lap3.schedScore,
        mistakeScore: APP_STATE.lap3.mistakeScore,
        decisionScore: APP_STATE.lap3.decisionScore
      },
      lap4: {
        completed: APP_STATE.lap4.completed,
        finalScore: APP_STATE.lap4.finalScore,
        decisions: APP_STATE.lap4.decisions
      },
      pitChallenge: {
        completed: APP_STATE.pitChallenge.completed,
        score: APP_STATE.pitChallenge.score,
        answers: APP_STATE.pitChallenge.answers
      },
      coaching: {
        completed: APP_STATE.coaching.completed,
        score: APP_STATE.coaching.score,
        stagesCompleted: APP_STATE.coaching.stagesCompleted
      },
      actionPlan: APP_STATE.actionPlan,
      points: APP_STATE.points,
      badges: APP_STATE.badges,
      completionPercentage: APP_STATE.completionPercentage
    };

    const serialized = JSON.stringify(stateToSave);

    if (window.SCORM && typeof window.SCORM.setSuspendData === 'function') {
      window.SCORM.setSuspendData(serialized);
    }
  } catch (e) {
    console.warn('F1 App: Could not save state', e);
  }
}

function loadState() {
  try {
    let serialized = null;

    if (window.SCORM && typeof window.SCORM.getSuspendData === 'function') {
      serialized = window.SCORM.getSuspendData();
    }

    if (!serialized) return false;

    const saved = JSON.parse(serialized);
    if (!saved) return false;

    // Restore fields
    if (saved.currentScreen) APP_STATE.currentScreen = saved.currentScreen;
    if (saved.timeStarted) APP_STATE.timeStarted = saved.timeStarted;
    if (saved.points !== undefined) APP_STATE.points = saved.points;
    if (saved.badges) APP_STATE.badges = saved.badges;
    if (saved.completionPercentage !== undefined) APP_STATE.completionPercentage = saved.completionPercentage;

    if (saved.lap1) Object.assign(APP_STATE.lap1, saved.lap1);
    if (saved.lap2) Object.assign(APP_STATE.lap2, saved.lap2);
    if (saved.lap3) Object.assign(APP_STATE.lap3, saved.lap3);
    if (saved.lap4) Object.assign(APP_STATE.lap4, saved.lap4);
    if (saved.pitChallenge) Object.assign(APP_STATE.pitChallenge, saved.pitChallenge);
    if (saved.coaching) Object.assign(APP_STATE.coaching, saved.coaching);
    if (saved.actionPlan) Object.assign(APP_STATE.actionPlan, saved.actionPlan);

    return true;
  } catch (e) {
    console.warn('F1 App: Could not load state', e);
    return false;
  }
}

/* =============================================================
   OBJECTIVES PANEL
   ============================================================= */
function initObjectivesPanel() {
  const objectivesBtn = document.getElementById('objectives-btn');
  const objectivesPanel = document.getElementById('objectives-panel');
  const objectivesClose = document.getElementById('objectives-close');

  if (objectivesBtn && objectivesPanel) {
    objectivesBtn.addEventListener('click', function () {
      objectivesPanel.classList.toggle('open');
    });
  }

  if (objectivesClose && objectivesPanel) {
    objectivesClose.addEventListener('click', function () {
      objectivesPanel.classList.remove('open');
    });
  }

  // Populate objectives list
  const objectives = (window.CONTENT && window.CONTENT.welcome && window.CONTENT.welcome.objectives) || [];
  const objectivesList = document.getElementById('objectives-list');
  if (objectivesList && objectives.length) {
    objectivesList.innerHTML = objectives.map(function (obj) {
      return '<li class="objective-item">' +
        '<span class="objective-icon">◉</span>' +
        '<span>' + (obj.text || obj) + '</span>' +
        '</li>';
    }).join('');
  }

  // Populate race director message
  const welcomeMsg = document.getElementById('welcome-message');
  const raceDirectorMsg = (window.CONTENT && window.CONTENT.welcome && window.CONTENT.welcome.raceDirectorMessage) || '';
  if (welcomeMsg && raceDirectorMsg) {
    welcomeMsg.innerHTML = raceDirectorMsg;
  }
}

/* =============================================================
   PIT LANE DRAWER
   ============================================================= */
function initPitLaneDrawer() {
  const pitLaneBtn = document.getElementById('pit-lane-btn');
  const drawer = document.getElementById('pit-lane-drawer');
  const drawerOverlay = document.getElementById('drawer-overlay');
  const drawerClose = document.getElementById('pit-lane-close');

  function openDrawer() {
    if (drawer) drawer.classList.add('open');
    if (drawerOverlay) drawerOverlay.classList.remove('hidden');
    document.body.classList.add('drawer-open');
  }

  function closeDrawer() {
    if (drawer) drawer.classList.remove('open');
    if (drawerOverlay) drawerOverlay.classList.add('hidden');
    document.body.classList.remove('drawer-open');
  }

  if (pitLaneBtn) {
    pitLaneBtn.addEventListener('click', openDrawer);
  }

  if (drawerClose) {
    drawerClose.addEventListener('click', closeDrawer);
  }

  if (drawerOverlay) {
    drawerOverlay.addEventListener('click', closeDrawer);
  }

  // Wire up drawer navigation items
  document.querySelectorAll('[data-nav-screen]').forEach(function (item) {
    item.addEventListener('click', function () {
      const targetScreen = item.getAttribute('data-nav-screen');
      closeDrawer();
      showScreen(targetScreen);
    });
  });

  updateDrawerStatus();
}

function updateDrawerStatus() {
  const statusMap = {
    lap1: APP_STATE.lap1.completed,
    lap2: APP_STATE.lap2.completed,
    lap3: APP_STATE.lap3.completed,
    lap4: APP_STATE.lap4.completed,
    pitchallenge: APP_STATE.pitChallenge.completed,
    coaching: APP_STATE.coaching.completed
  };

  Object.keys(statusMap).forEach(function (key) {
    const dot = document.getElementById('drawer-status-' + key);
    if (dot) {
      dot.classList.remove('completed', 'active', 'locked');
      if (statusMap[key]) {
        dot.classList.add('completed');
      } else if (APP_STATE.currentScreen === key) {
        dot.classList.add('active');
      } else {
        dot.classList.add('locked');
      }
    }
  });

  // Update drawer points
  const drawerPoints = document.getElementById('drawer-points');
  if (drawerPoints) {
    drawerPoints.textContent = APP_STATE.points + ' PTS';
  }

  // Update drawer badge count
  const drawerBadges = document.getElementById('drawer-badges');
  if (drawerBadges) {
    drawerBadges.textContent = APP_STATE.badges.length + ' Badges';
  }
}

/* =============================================================
   KEYBOARD AND OVERLAY HANDLING
   ============================================================= */
function initKeyboardHandlers() {
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      // Close pit stop overlay
      const pitOverlay = document.getElementById('pitstop-overlay');
      if (pitOverlay && !pitOverlay.classList.contains('hidden')) {
        pitOverlay.classList.add('hidden');
        return;
      }

      // Close objectives panel
      const objectivesPanel = document.getElementById('objectives-panel');
      if (objectivesPanel && objectivesPanel.classList.contains('open')) {
        objectivesPanel.classList.remove('open');
        return;
      }

      // Close pit lane drawer
      const drawer = document.getElementById('pit-lane-drawer');
      if (drawer && drawer.classList.contains('open')) {
        drawer.classList.remove('open');
        const drawerOverlay = document.getElementById('drawer-overlay');
        if (drawerOverlay) drawerOverlay.classList.add('hidden');
        document.body.classList.remove('drawer-open');
      }
    }
  });
}

/* =============================================================
   BOTTOM NAVIGATION
   ============================================================= */
function initBottomNav() {
  const prevBtn = document.getElementById('nav-prev-btn');
  const nextBtn = document.getElementById('nav-next-btn');

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      const currentIndex = SCREEN_ORDER.indexOf(APP_STATE.currentScreen);
      if (currentIndex > 1) {
        showScreen(SCREEN_ORDER[currentIndex - 1]);
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      const currentIndex = SCREEN_ORDER.indexOf(APP_STATE.currentScreen);
      if (currentIndex < SCREEN_ORDER.length - 2) {
        showScreen(SCREEN_ORDER[currentIndex + 1]);
      }
    });
  }
}

/* =============================================================
   LAP COMPLETE BUTTONS
   ============================================================= */
function initLapCompleteButtons() {
  const lapNextMap = {
    'lap1-complete-btn': function () { completeLap1(); },
    'lap2-next': function () { showScreen('lap3'); },
    'lap3-next': function () { showScreen('lap4'); },
    'lap4-next': function () { showScreen('pitchallenge'); },
    'pitchallenge-next': function () { showScreen('coaching'); },
    'coaching-next': function () { showScreen('debrief'); },
    'debrief-next': function () { showScreen('actionplan'); }
  };

  Object.keys(lapNextMap).forEach(function (btnId) {
    const btn = document.getElementById(btnId);
    if (btn) {
      btn.addEventListener('click', lapNextMap[btnId]);
    }
  });
}

/* =============================================================
   SCORM AUTO-COMMIT
   ============================================================= */
function startAutoCommit() {
  setInterval(function () {
    saveState();
    if (window.SCORM && typeof window.SCORM.commit === 'function') {
      window.SCORM.commit();
    }
  }, 30000); // Every 30 seconds
}

/* =============================================================
   INITIALIZATION
   ============================================================= */
document.addEventListener('DOMContentLoaded', function () {

  // 1. Initialize SCORM
  if (window.SCORM && typeof window.SCORM.init === 'function') {
    window.SCORM.init();
    APP_STATE.scormData.initialized = true;
  }

  // 2. Load learner name
  let learnerName = 'Learner';
  if (window.SCORM && typeof window.SCORM.getLearnerName === 'function') {
    learnerName = window.SCORM.getLearnerName() || 'Learner';
  }
  APP_STATE.learnerName = learnerName;

  const learnerNameEls = document.querySelectorAll('.learner-name');
  learnerNameEls.forEach(function (el) {
    el.textContent = learnerName;
  });

  // 3. Try to restore saved state
  const stateRestored = loadState();

  // 4. Populate welcome screen content
  initObjectivesPanel();

  const titleEl = document.getElementById('welcome-title');
  if (titleEl && window.CONTENT && window.CONTENT.welcome) {
    titleEl.textContent = window.CONTENT.welcome.title || 'F1 Precision Leadership™';
  }

  const subtitleEl = document.getElementById('welcome-subtitle');
  if (subtitleEl && window.CONTENT && window.CONTENT.welcome) {
    subtitleEl.textContent = window.CONTENT.welcome.subtitle || 'Circuit 3: Monte Carlo';
  }

  // 5. Wire up all event listeners
  initKeyboardHandlers();
  initPitLaneDrawer();

  // 6. Wire up start engine button
  const startEngineBtn = document.getElementById('start-engine-btn');
  if (startEngineBtn) {
    startEngineBtn.addEventListener('click', function () {
      initTimer();

      // Show main nav
      const mainNav = document.getElementById('main-nav');
      if (mainNav) mainNav.classList.remove('hidden');

      showScreen('lap1');
    });
  }

  // 7. Wire up lap complete buttons
  initLapCompleteButtons();

  // 8. Wire up bottom nav prev/next
  initBottomNav();

  // 9. Start SCORM auto-commit
  startAutoCommit();

  // 10. If restored state: navigate to last screen; otherwise show welcome
  if (stateRestored && APP_STATE.currentScreen && APP_STATE.currentScreen !== 'welcome') {
    // Resume timer from saved start time
    if (APP_STATE.timeStarted) {
      initTimer();
    }

    // Show main nav since we're past welcome
    const mainNav = document.getElementById('main-nav');
    if (mainNav) mainNav.classList.remove('hidden');

    // Restore points display
    const pointsEl = document.getElementById('nav-points');
    if (pointsEl) pointsEl.textContent = APP_STATE.points + ' PTS';

    showScreen(APP_STATE.currentScreen);
  } else {
    showScreen('welcome');
  }

  // Event delegation for pit stop overlay background click
  document.addEventListener('click', function (e) {
    const overlay = document.getElementById('pitstop-overlay');
    if (overlay && e.target === overlay) {
      overlay.classList.add('hidden');
    }
  });

  // Handle window unload - final SCORM save
  window.addEventListener('beforeunload', function () {
    saveState();
    if (window.SCORM && typeof window.SCORM.terminate === 'function') {
      window.SCORM.terminate();
    }
  });

  // ============================================================
  // DOWNLOAD & SHARE
  // ============================================================

  /**
   * Share the module using the Web Share API (mobile/modern browsers)
   * Falls back to copying the URL to clipboard on desktop.
   */
  const shareModule = async () => {
    const shareData = {
      title: 'F1 Precision Leadership™ — Circuit 3: Monte Carlo',
      text: 'Managing Personal Productivity — an interactive SCORM learning module for emerging leaders.',
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (e) {
        // User cancelled — no action needed
        if (e.name !== 'AbortError') showShareFeedback('Share failed. Try copying the link manually.', true);
      }
    } else {
      // Clipboard fallback
      try {
        await navigator.clipboard.writeText(window.location.href);
        showShareFeedback('Link copied to clipboard!');
      } catch (e) {
        // Final fallback — prompt with the URL
        window.prompt('Copy this link:', window.location.href);
      }
    }
  };

  /** Show the share feedback strip below the buttons */
  const showShareFeedback = (message, isError = false) => {
    const fb = document.getElementById('share-feedback');
    const txt = document.getElementById('share-feedback-text');
    if (!fb || !txt) return;
    txt.textContent = message;
    fb.classList.remove('hidden');
    fb.classList.toggle('share-feedback--error', isError);
    setTimeout(() => fb.classList.add('hidden'), 3500);
  };

  // Wire up share buttons (completion screen + drawer)
  const wireShareButtons = () => {
    const completionShareBtn = document.getElementById('share-module-btn');
    if (completionShareBtn) completionShareBtn.addEventListener('click', shareModule);

    const drawerShareBtn = document.getElementById('drawer-share-btn');
    if (drawerShareBtn) drawerShareBtn.addEventListener('click', shareModule);
  };

  wireShareButtons();

});
