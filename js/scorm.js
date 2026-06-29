/* =============================================================
   F1 PRECISION LEADERSHIP™ — SCORM Integration Layer
   Supports: SCORM 1.2 (primary) + SCORM 2004 3rd Edition
   Compatible with: LearnWorlds, Moodle, SABA, Cornerstone,
                    Docebo, TalentLMS, SAP SuccessFactors
   ============================================================= */

window.SCORM = (() => {
  // Private state
  let api = null;
  let apiVersion = null; // '1.2' or '2004'
  let initialized = false;
  let sessionStart = null;
  let lastError = 0;

  // -------------------------------------------------------
  // API Discovery
  // Search the window hierarchy for the SCORM API object
  // SCORM 1.2 uses "API", SCORM 2004 uses "API_1484_11"
  // -------------------------------------------------------
  const findAPI = (win) => {
    let attempts = 0;
    while (!win.API && !win.API_1484_11 && win.parent && win.parent !== win && attempts < 7) {
      attempts++;
      win = win.parent;
    }
    if (win.API_1484_11) { apiVersion = '2004'; return win.API_1484_11; }
    if (win.API) { apiVersion = '1.2'; return win.API; }
    return null;
  };

  const getAPI = () => {
    let foundAPI = findAPI(window);
    if (!foundAPI && window.opener) foundAPI = findAPI(window.opener);
    return foundAPI;
  };

  // -------------------------------------------------------
  // Core SCORM calls — abstracted for 1.2 / 2004
  // -------------------------------------------------------
  const lmsCall = (fn12, fn2004, ...args) => {
    if (!api) return null;
    try {
      return apiVersion === '2004' ? api[fn2004](...args) : api[fn12](...args);
    } catch (e) { console.warn('SCORM call failed:', e); return null; }
  };

  const initialize = () => { return lmsCall('LMSInitialize', 'Initialize', ''); };
  const terminate  = () => { return lmsCall('LMSFinish', 'Terminate', ''); };
  const getValue   = (key12, key2004) => lmsCall('LMSGetValue', 'GetValue', apiVersion === '2004' ? key2004 : key12);
  const setValue   = (key12, val12, key2004, val2004) => {
    const key = apiVersion === '2004' ? key2004 : key12;
    const val = apiVersion === '2004' ? (val2004 !== undefined ? val2004 : val12) : val12;
    return lmsCall('LMSSetValue', 'SetValue', key, String(val));
  };
  const commit     = () => { return lmsCall('LMSCommit', 'Commit', ''); };
  const getError   = () => { return lmsCall('LMSGetLastError', 'GetLastError'); };

  // -------------------------------------------------------
  // Public API
  // -------------------------------------------------------
  const init = () => {
    api = getAPI();
    if (!api) {
      console.info('SCORM: No LMS API found. Running in standalone mode.');
      initialized = false;
      return false;
    }
    const result = initialize();
    initialized = (result === 'true' || result === true);
    if (initialized) {
      sessionStart = new Date();
      console.info(`SCORM ${apiVersion} initialized successfully.`);
      // Set initial status to incomplete if not already started
      const currentStatus = getValue('cmi.core.lesson_status', 'cmi.completion_status');
      if (currentStatus === 'not attempted' || currentStatus === '' || currentStatus === null) {
        setValue('cmi.core.lesson_status', 'incomplete', 'cmi.completion_status', 'incomplete');
      }
    }
    return initialized;
  };

  const setCompletion = (passed = false, score = null) => {
    if (!initialized) return;
    if (apiVersion === '1.2') {
      setValue('cmi.core.lesson_status', passed ? 'passed' : 'completed', null, null);
    } else {
      setValue(null, null, 'cmi.completion_status', 'completed');
      setValue(null, null, 'cmi.success_status', passed ? 'passed' : 'unknown');
    }
    if (score !== null) setScore(score);
    commit();
  };

  const setScore = (raw, min = 0, max = 100) => {
    if (!initialized) return;
    const scaled = Math.round((raw / max) * 100) / 100;
    if (apiVersion === '1.2') {
      setValue('cmi.core.score.raw', String(Math.round(raw)));
      setValue('cmi.core.score.min', String(min));
      setValue('cmi.core.score.max', String(max));
    } else {
      setValue(null, null, 'cmi.score.raw', String(Math.round(raw)));
      setValue(null, null, 'cmi.score.min', String(min));
      setValue(null, null, 'cmi.score.max', String(max));
      setValue(null, null, 'cmi.score.scaled', String(scaled));
    }
  };

  const setSuspendData = (data) => {
    if (!initialized) return;
    try {
      const json = JSON.stringify(data);
      setValue('cmi.suspend_data', json, 'cmi.suspend_data', json);
      setValue('cmi.core.exit', 'suspend', 'cmi.exit', 'suspend');
      commit();
    } catch (e) { console.warn('SCORM: Failed to save suspend data', e); }
  };

  const getSuspendData = () => {
    if (!initialized) return null;
    try {
      const raw = getValue('cmi.suspend_data', 'cmi.suspend_data');
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  };

  const setProgress = (percentage) => {
    if (!initialized || apiVersion !== '2004') return;
    setValue(null, null, 'cmi.progress_measure', String(Math.round(percentage) / 100));
  };

  const setTime = () => {
    if (!initialized || !sessionStart) return;
    const elapsed = Math.round((new Date() - sessionStart) / 1000);
    const h = Math.floor(elapsed / 3600);
    const m = Math.floor((elapsed % 3600) / 60);
    const s = elapsed % 60;
    const timeStr = apiVersion === '1.2'
      ? `${String(h).padStart(4,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
      : `PT${h}H${m}M${s}S`;
    setValue('cmi.core.session_time', timeStr, 'cmi.session_time', timeStr);
  };

  const getLearnerName = () => getValue('cmi.core.student_name', 'cmi.learner_name') || 'Learner';

  const finish = (score, passed) => {
    if (!initialized) return;
    setTime();
    setScore(score);
    setCompletion(passed, score);
    setValue('cmi.core.exit', 'normal', 'cmi.exit', 'normal');
    commit();
    terminate();
  };

  const isInitialized = () => initialized;

  // Auto-commit every 60 seconds while initialized
  const startAutoCommit = () => {
    if (!initialized) return;
    setInterval(() => { if (initialized) { setTime(); commit(); } }, 60000);
  };

  return { init, finish, setCompletion, setScore, setSuspendData, getSuspendData, setProgress, setTime, getLearnerName, isInitialized, startAutoCommit, commit };
})();
