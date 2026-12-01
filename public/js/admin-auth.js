
'use strict';

(() => {
  const form = document.getElementById('adminLoginForm');
  const msg = document.getElementById('msg');
  const button = document.getElementById('loginButton');

  if (!form) return;

  function showMessage(message) {
    if (msg) msg.textContent = message;
  }

  // Check existing administrator session
  fetch('/api/auth/me', {
    credentials: 'same-origin',
    headers: {
      'X-Requested-With': 'fetch'
    }
  })
    .then(response => response.json())
    .then(data => {
      const user = data.user;

      if (user && user.role === 'admin') {
        window.location.replace('/admin');
      }
    })
    .catch(() => {});

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;

    showMessage('');
    button.disabled = true;
    button.textContent = 'Logging in...';

    try {
      const response = await fetch('/api/auth/admin-login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'fetch'
        },
        body: JSON.stringify({
          email,
          password,
          remember
        })
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error ||
          result.message ||
          'Invalid administrator email or password.'
        );
      }

      if (!result.user || result.user.role !== 'admin') {
        throw new Error('Administrator access only.');
      }

      window.location.replace(result.redirect || '/admin');

    } catch (error) {
      showMessage(error.message || 'Login failed. Please try again.');
      button.disabled = false;
      button.textContent = 'Login as Administrator';
    }
  });
})();
