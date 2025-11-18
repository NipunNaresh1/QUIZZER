// admin.js - create quiz page logic
import { requireRole, addQuestion, getQuestions, setQuestions, logoutAndGoHome, getQuizzes, addQuiz, setCurrentQuizId, getCurrentQuiz, getCurrentQuizId } from './storage.js';

function renderQuestions() {
  const list = document.getElementById('questionsList');
  const items = getQuestions();
  if (!items.length) {
    list.innerHTML = '<div class="notice">No questions yet. Add your first one above.</div>';
    return;
  }

  list.innerHTML = items.map((q, idx) => `
    <div class="option">
      <div style="font-weight:700; margin-bottom:6px;">Q${idx+1}. ${q.text}</div>
      <ol style="margin:0 0 8px 18px; padding:0;">
        ${q.options.map((o,i)=>`<li>${o} ${i===q.answerIndex?'<span style=\"color:#34d399\">(correct)</span>':''}</li>`).join('')}
      </ol>
      <div class="nav">
        <button class="button secondary" data-edit="${idx}">Edit</button>
        <button class="button danger" data-delete="${idx}">Delete</button>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('[data-delete]').forEach(btn => {
    btn.addEventListener('click', () => {
      const index = Number(btn.getAttribute('data-delete'));
      const all = getQuestions();
      all.splice(index,1);
      setQuestions(all);
      renderQuestions();
    });
  });

  list.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const index = Number(btn.getAttribute('data-edit'));
      const all = getQuestions();
      const q = all[index];
      if (!q) return;
      // preload into form for quick editing
      document.getElementById('questionText').value = q.text;
      document.getElementById('opt1').value = q.options[0] || '';
      document.getElementById('opt2').value = q.options[1] || '';
      document.getElementById('opt3').value = q.options[2] || '';
      document.getElementById('opt4').value = q.options[3] || '';
      document.getElementById('correct').value = String(q.answerIndex);
      // remove original so next submit replaces it
      all.splice(index,1);
      setQuestions(all);
      renderQuestions();
    });
  });
}

function initAdmin() {
  requireRole('creator');

  const form = document.getElementById('questionForm');
  const msg = document.getElementById('formMsg');
  const err = document.getElementById('formErr');
  const clearAll = document.getElementById('clearAll');
  const logoutBtn = document.getElementById('logoutBtn');
  const currentBar = document.getElementById('currentQuizBar');
  const quizMetaForm = document.getElementById('quizMetaForm');
  const quizNameInput = document.getElementById('quizName');
  const quizSelect = document.getElementById('quizSelect');
  const chooseQuizBtn = document.getElementById('chooseQuizBtn');
  const seedSamplesBtn = document.getElementById('seedSamplesBtn');

  logoutBtn?.addEventListener('click', () => logoutAndGoHome());

  function refreshQuizMeta() {
    // populate select
    const quizzes = getQuizzes();
    quizSelect.innerHTML = quizzes.length ? quizzes.map(q => `<option value="${q.id}">${q.name}</option>`).join('') : '<option value="">No quizzes yet</option>';
    // show current bar
    const current = getCurrentQuiz();
    if (current) {
      currentBar.style.display = 'block';
      currentBar.textContent = `Current quiz: ${current.name}`;
    } else {
      currentBar.style.display = 'none';
    }
  }

  quizMetaForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = quizNameInput.value.trim();
    if (!name) return alert('Please enter a quiz name.');
    const q = addQuiz(name);
    quizNameInput.value = '';
    refreshQuizMeta();
    renderQuestions();
  });

  chooseQuizBtn.addEventListener('click', () => {
    const id = quizSelect.value;
    if (!id) return alert('Please select a quiz.');
    setCurrentQuizId(id);
    refreshQuizMeta();
    renderQuestions();
  });

  seedSamplesBtn?.addEventListener('click', () => {
    if (!confirm('Add sample quizzes?')) return;
    const existing = getQuizzes();
    const byName = (name) => existing.find(q => q.name.toLowerCase() === name.toLowerCase());

    const samples = [
      {
        name: 'General Knowledge',
        questions: [
          { text: 'Capital of France?', options: ['Berlin','Madrid','Paris','Rome'], answerIndex: 2 },
          { text: '5 + 7 = ?', options: ['10','11','12','13'], answerIndex: 2 },
          { text: 'Color of the sky on a clear day?', options: ['Blue','Green','Red','Yellow'], answerIndex: 0 },
        ]
      },
      {
        name: 'JavaScript Basics',
        questions: [
          { text: 'Which keyword declares a block-scoped variable?', options: ['var','let','function','const'], answerIndex: 1 },
          { text: 'typeof null equals?', options: ['null','object','undefined','number'], answerIndex: 1 },
          { text: 'Array method to add at end?', options: ['push','pop','shift','unshift'], answerIndex: 0 },
        ]
      }
    ];

    samples.forEach(sample => {
      let target = byName(sample.name);
      if (!target) {
        target = addQuiz(sample.name);
      } else {
        setCurrentQuizId(target.id);
      }
      setCurrentQuizId(target.id);
      // only set questions if empty to avoid overwriting user's edits
      const currentQs = getQuestions();
      if (!currentQs || currentQs.length === 0) {
        setQuestions(sample.questions);
      }
    });

    refreshQuizMeta();
    renderQuestions();
    alert('Sample quizzes added.');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    msg.style.display = 'none';
    err.style.display = 'none';

    const text = document.getElementById('questionText').value.trim();
    const o1 = document.getElementById('opt1').value.trim();
    const o2 = document.getElementById('opt2').value.trim();
    const o3 = document.getElementById('opt3').value.trim();
    const o4 = document.getElementById('opt4').value.trim();
    const answerIndex = Number(document.getElementById('correct').value);

    const options = [o1,o2,o3,o4];

    if (!text || options.some(o => !o)) {
      err.textContent = 'Please fill question and all four options.';
      err.style.display = 'block';
      return;
    }

    addQuestion({ text, options, answerIndex });

    form.reset();
    msg.textContent = 'Question added!';
    msg.style.display = 'block';
    renderQuestions();
  });

  clearAll.addEventListener('click', () => {
    if (confirm('Clear all questions?')) {
      setQuestions([]);
      renderQuestions();
    }
  });

  refreshQuizMeta();
  renderQuestions();
}

document.addEventListener('DOMContentLoaded', initAdmin);
