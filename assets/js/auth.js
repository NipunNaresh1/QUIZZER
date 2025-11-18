// auth.js - handle login logic
import { setSession, getSession, clearSession } from './storage.js';

// Predefined credentials
const USERS = [
  { username: 'creator', password: 'creator123', role: 'creator' },
  { username: 'quizzer', password: 'quizzer123', role: 'quizzer' }
];

function findUser(u, p) {
  return USERS.find(x => x.username === u && x.password === p) || null;
}

function handleRedirectByRole(role) {
  if (role === 'creator') {
    window.location.href = 'create-quiz.html';
  } else {
    window.location.href = 'quiz.html';
  }
}

function initLogin() {
  // If already logged in, route to correct page
  const existing = getSession();
  if (existing && existing.role) {
    // migrate legacy roles to fresh login if not in the current allowlist
    if (!['creator','quizzer'].includes(existing.role)) {
      clearSession();
      return; // stay on login
    }
    handleRedirectByRole(existing.role);
    return;
  }

  const form = document.querySelector('#loginForm');
  const userInput = document.querySelector('#username');
  const passInput = document.querySelector('#password');
  const roleInputs = document.querySelectorAll('input[name="roleChoice"]');
  const errorBox = document.querySelector('#loginError');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorBox.textContent = '';
    errorBox.style.display = 'none';

    const u = userInput.value.trim();
    const p = passInput.value.trim();
    const selectedRole = Array.from(roleInputs).find(r => r.checked)?.value || '';

    if (!u || !p || !selectedRole) {
      errorBox.textContent = 'Please enter username, password, and select a role.';
      errorBox.style.display = 'block';
      return;
    }

    const user = findUser(u, p);
    if (!user) {
      errorBox.textContent = 'Invalid credentials. Try creator/creator123 or quizzer/quizzer123.';
      errorBox.style.display = 'block';
      return;
    }

    if (user.role !== selectedRole) {
      errorBox.textContent = 'Selected role does not match credentials.';
      errorBox.style.display = 'block';
      return;
    }

    setSession({ username: user.username, role: user.role, loginAt: Date.now() });
    handleRedirectByRole(user.role);
  });
}

// bootstrap
document.addEventListener('DOMContentLoaded', initLogin);
