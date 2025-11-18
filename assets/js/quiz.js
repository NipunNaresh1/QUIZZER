// quiz.js - user quiz logic
import { getQuestions, setScore, requireRole, logoutAndGoHome, getQuizzes, setCurrentQuizId, getCurrentQuizId } from './storage.js';

let idx = 0;
let correct = 0;
let questions = [];
let selected = null;

function renderQuestion() {
  const qHeader = document.getElementById('qHeader');
  const qText = document.getElementById('qText');
  const options = document.getElementById('options');
  const progress = document.getElementById('progress');
  const q = questions[idx];
  selected = null;

  qHeader.textContent = `Question ${idx+1} of ${questions.length}`;
  qText.textContent = q.text;
  options.innerHTML = '';

  q.options.forEach((opt, i) => {
    const div = document.createElement('label');
    div.className = 'option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'answer';
    input.value = String(i);
    input.addEventListener('change', () => {
      selected = i;
    });
    div.appendChild(input);
    div.appendChild(document.createTextNode(opt));
    options.appendChild(div);
  });

  progress.textContent = `${correct} correct so far`;
}

function next() {
  if (selected === null) {
    alert('Please select an option.');
    return;
  }
  if (selected === questions[idx].answerIndex) correct++;

  idx++;
  if (idx >= questions.length) {
    setScore({ correct, total: questions.length });
    window.location.href = 'result.html';
  } else {
    renderQuestion();
  }
}

function initQuiz() {
  // Quizzer-only access to play the quiz
  requireRole('quizzer');

  document.getElementById('logoutBtn')?.addEventListener('click', () => logoutAndGoHome());

  const empty = document.getElementById('empty');
  const box = document.getElementById('quizBox');
  const chooser = document.getElementById('chooser');
  const quizList = document.getElementById('quizList');

  // populate available quizzes
  const quizzes = getQuizzes();
  if (!quizzes.length) {
    chooser.style.display = 'none';
    empty.style.display = 'block';
    empty.textContent = 'No quizzes available. Ask the creator to add a quiz first.';
    return;
  }
  quizList.innerHTML = quizzes.map(q => `<button class="option" data-id="${q.id}" type="button">${q.name}</button>`).join('');

  // Preselect current quiz if any
  const currentId = getCurrentQuizId();
  // highlight current selection if present
  if (currentId) {
    const btn = quizList.querySelector(`[data-id="${currentId}"]`);
    if (btn) btn.classList.add('success');
  }

  function startSelectedQuiz(id) {
    if (!id) return;
    setCurrentQuizId(id);
    questions = getQuestions();
    if (!questions.length) {
      empty.style.display = 'block';
      empty.textContent = 'This quiz has no questions yet.';
      box.style.display = 'none';
      return;
    }
    chooser.style.display = 'none';
    empty.style.display = 'none';
    box.style.display = 'block';
    document.getElementById('nextBtn').addEventListener('click', next);
    renderQuestion();
  }

  // click to start
  quizList.querySelectorAll('[data-id]').forEach(btn => {
    btn.addEventListener('click', () => startSelectedQuiz(btn.getAttribute('data-id')));
  });

  // Do not auto-start; require an explicit click on a quiz from the list
}

document.addEventListener('DOMContentLoaded', initQuiz);
