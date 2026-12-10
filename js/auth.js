const userAvatar = document.getElementById('user-avatar');
const API_URL = 'http://localhost:3000/api';

// Header elements
const authButtons = document.getElementById('auth-buttons');
const userInfo = document.getElementById('user-info');
const usernameDisplay = document.getElementById('username-display');

const showLoginButton = document.getElementById('show-login');
const showRegisterButton = document.getElementById('show-register');
const logoutButton = document.getElementById('logout-button');

// Authentication window elements
const authSection = document.getElementById('auth-section');
const closeAuthButton = document.getElementById('close-auth');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

const loginMessage = document.getElementById('login-message');
const registerMessage = document.getElementById('register-message');

// Show Login or Register form
function showAuthForm(form) {
  authSection.hidden = false;

  loginForm.hidden = form !== 'login';
  registerForm.hidden = form !== 'register';

  loginMessage.textContent = '';
  registerMessage.textContent = '';
}

// Close authentication window
function hideAuthForms() {
  authSection.hidden = true;
  loginForm.hidden = true;
  registerForm.hidden = true;
}

// Update header
function updateHeader(username) {
  if (username) {
    authButtons.hidden = true;
    userInfo.hidden = false;
    usernameDisplay.textContent = username;
    userAvatar.textContent = username.charAt(0).toUpperCase();
  } else {
    authButtons.hidden = false;
    userInfo.hidden = true;
    usernameDisplay.textContent = '';
    userAvatar.textContent = '';
  }
}

// Save user data
function saveUser(data) {
  localStorage.setItem('fatagym-token', data.token);
  localStorage.setItem('fatagym-username', data.username);

  updateHeader(data.username);
  hideAuthForms();
}

// Open Login window
showLoginButton.addEventListener('click', () => {
  showAuthForm('login');
});

// Open Register window
showRegisterButton.addEventListener('click', () => {
  showAuthForm('register');
});

// Close window using X button
closeAuthButton.addEventListener('click', hideAuthForms);

// Close window by clicking outside the form
authSection.addEventListener('click', (event) => {
  if (event.target === authSection) {
    hideAuthForms();
  }
});

// Login
loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  loginMessage.textContent = '';

  const username = loginForm.elements.username.value.trim();
  const password = loginForm.elements.password.value;

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      loginMessage.textContent =
        data.error || 'Login failed. Please try again.';
      return;
    }

    saveUser(data);
    loginForm.reset();

  } catch (error) {
    loginMessage.textContent =
      'Could not connect to the server. Please try again later.';
  }
});

// Register
registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  registerMessage.textContent = '';

  const username = registerForm.elements.username.value.trim();
  const password = registerForm.elements.password.value;

  try {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      registerMessage.textContent =
        data.error || 'Registration failed. Please try again.';
      return;
    }

    saveUser(data);
    registerForm.reset();

  } catch (error) {
    registerMessage.textContent =
      'Could not connect to the server. Please try again later.';
  }
});

// Logout
logoutButton.addEventListener('click', () => {
  localStorage.removeItem('fatagym-token');
  localStorage.removeItem('fatagym-username');

  updateHeader(null);
  hideAuthForms();
});

// Restore user after page refresh
const savedUsername = localStorage.getItem('fatagym-username');
const savedToken = localStorage.getItem('fatagym-token');

if (savedUsername && savedToken) {
  updateHeader(savedUsername);
} else {
  updateHeader(null);
}
