// result.js - display score
import { getScore } from './storage.js';

function initResult() {
  const { correct, total, quizName } = getScore();
  const scoreBox = document.getElementById('scoreBox');
  if (!total) {
    scoreBox.className = 'error';
    scoreBox.textContent = 'No score to show. Please take a quiz first.';
    return;
  }

  const pct = Math.round((correct / total) * 100);
  scoreBox.className = pct >= 60 ? 'success' : 'notice';
  const nameHtml = quizName ? `<div class="small" style="margin-top:6px">Quiz: <strong>${quizName}</strong></div>` : '';
  scoreBox.innerHTML = `You scored <strong>${correct}</strong> out of <strong>${total}</strong> (${pct}%).${nameHtml}`;
}

document.addEventListener('DOMContentLoaded', initResult);
