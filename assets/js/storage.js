// storage.js - helper utilities for localStorage interactions
// Keys used in localStorage
const STORAGE_KEYS = {
  QUESTIONS: 'quiz_questions',
  SESSION: 'quiz_session',
  SCORE: 'quiz_score',
  QUIZZES: 'quizzes',
  CURRENT_QUIZ: 'current_quiz_id'
};

// Quizzes structure: [{ id, name, questions: [] }]
function uid() { return 'qz_' + Math.random().toString(36).slice(2,10) + Date.now().toString(36); }

export function getQuizzes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUIZZES);
    let quizzes = raw ? JSON.parse(raw) : [];

    // Migration: legacy QUESTIONS -> single default quiz
    if (!quizzes || !Array.isArray(quizzes) || quizzes.length === 0) {
      const legacyRaw = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
      if (legacyRaw) {
        const legacyQs = JSON.parse(legacyRaw);
        const id = uid();
        quizzes = [{ id, name: 'Default Quiz', questions: Array.isArray(legacyQs) ? legacyQs : [] }];
        localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes));
        // set current quiz to migrated one
        localStorage.setItem(STORAGE_KEYS.CURRENT_QUIZ, id);
      }
    }

    return quizzes || [];
  } catch (e) {
    console.error('Failed to parse quizzes from storage', e);
    return [];
  }
}

export function setQuizzes(quizzes) {
  localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes || []));
}

export function addQuiz(name) {
  const quizzes = getQuizzes();
  const id = uid();
  const quiz = { id, name: name?.trim() || 'Untitled Quiz', questions: [] };
  quizzes.push(quiz);
  setQuizzes(quizzes);
  setCurrentQuizId(id);
  return quiz;
}

export function getCurrentQuizId() {
  return localStorage.getItem(STORAGE_KEYS.CURRENT_QUIZ) || null;
}

export function setCurrentQuizId(id) {
  if (id) localStorage.setItem(STORAGE_KEYS.CURRENT_QUIZ, id);
}

export function getQuizById(id) {
  return getQuizzes().find(q => q.id === id) || null;
}

export function getCurrentQuiz() {
  const id = getCurrentQuizId();
  return id ? getQuizById(id) : null;
}

export function getQuizNameById(id) {
  const q = getQuizById(id);
  return q ? q.name : null;
}

// Backward-compatible Questions helpers operate on current quiz if selected
export function getQuestions() {
  const current = getCurrentQuiz();
  if (current) return current.questions || [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function setQuestions(questions) {
  const currentId = getCurrentQuizId();
  if (currentId) {
    const quizzes = getQuizzes();
    const idx = quizzes.findIndex(q => q.id === currentId);
    if (idx !== -1) {
      quizzes[idx].questions = questions || [];
      setQuizzes(quizzes);
      return;
    }
  }
  localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(questions || []));
}

export function addQuestion(question) {
  const list = getQuestions();
  list.push(question);
  setQuestions(list);
}

export function clearQuestions() {
  const currentId = getCurrentQuizId();
  if (currentId) {
    const quizzes = getQuizzes();
    const idx = quizzes.findIndex(q => q.id === currentId);
    if (idx !== -1) {
      quizzes[idx].questions = [];
      setQuizzes(quizzes);
      return;
    }
  }
  localStorage.removeItem(STORAGE_KEYS.QUESTIONS);
}

// Session helpers
export function setSession(session) {
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
}

export function getSession() {
  const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

// Score helpers
export function setScore(score) {
  // enrich with quiz meta if available
  const qid = getCurrentQuizId();
  const quizName = qid ? getQuizNameById(qid) : null;
  const payload = { ...score, quizId: qid, quizName };
  localStorage.setItem(STORAGE_KEYS.SCORE, JSON.stringify(payload));
}

export function getScore() {
  const raw = localStorage.getItem(STORAGE_KEYS.SCORE);
  try { return raw ? JSON.parse(raw) : { correct: 0, total: 0 }; } catch { return { correct: 0, total: 0 }; }
}

export function clearScore() {
  localStorage.removeItem(STORAGE_KEYS.SCORE);
}

// Simple guard utilities
export function requireRole(role) {
  const session = getSession();
  if (!session || (role && session.role !== role)) {
    window.location.href = 'index.html';
  }
}

export function logoutAndGoHome() {
  clearSession();
  window.location.href = 'index.html';
}
