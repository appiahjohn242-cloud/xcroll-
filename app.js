(function initXcrollStep1Complete() {
  const SESSION_KEY = 'xcroll_session_v1';

  const splash = document.getElementById('screen-splash');
  const auth = document.getElementById('screen-auth');
  const main = document.getElementById('app-main');
  const form = document.getElementById('auth-form');
  const emailEl = document.getElementById('auth-email');
  const passEl = document.getElementById('auth-password');
  const nameEl = document.getElementById('auth-name');
  const countryEl = document.getElementById('auth-country');
  const nameGroup = document.getElementById('auth-name-group');
  const countryGroup = document.getElementById('auth-country-group');
  const submitBtn = document.getElementById('auth-submit-btn');
  const errEl = document.getElementById('auth-error');

  if (emailEl) emailEl.value = '';
  if (passEl) passEl.value = '';

  function deriveName(email) {
    const part = String(email || '').split('@')[0] || 'Member';
    const clean = part.replace(/[._-]+/g, ' ').trim();
    return clean ? clean.replace(/\b\w/g, (m) => m.toUpperCase()) : 'Member';
  }

  function showError(msg) {
    if (!errEl) return;
    errEl.textContent = msg;
    errEl.classList.remove('hidden');
  }

  function clearError() {
    if (!errEl) return;
    errEl.textContent = '';
    errEl.classList.add('hidden');
  }

  function setAuthMode(mode) {
    const isSignup = mode === 'signup';
    document.querySelectorAll('#screen-auth .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.authMode === mode);
    });
    if (nameGroup) nameGroup.classList.toggle('hidden', !isSignup);
    if (countryGroup) countryGroup.classList.toggle('hidden', !isSignup);
    if (submitBtn) submitBtn.textContent = isSignup ? 'Create Account' : 'Sign In';
    clearError();
  }

  function applyProfile(user) {
    const pName = document.getElementById('profile-name');
    const pEmail = document.getElementById('profile-email');
    const pCountry = document.getElementById('profile-country');
    const pAvatar = document.getElementById('profile-avatar-display');
    const cAvatar = document.getElementById('composer-avatar');

    if (pName) pName.textContent = user.name;
    if (pEmail) pEmail.textContent = user.email;
    if (pCountry) pCountry.textContent = user.country || 'Not added';
    if (pAvatar && !pAvatar.querySelector('img')) {
      pAvatar.textContent = user.name.charAt(0).toUpperCase();
    }
    if (cAvatar && !cAvatar.querySelector('img')) {
      cAvatar.textContent = user.name.charAt(0).toUpperCase();
    }
  }

  function enterApp(user) {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } catch (_) {}

    if (splash) splash.classList.remove('active');
    if (auth) auth.classList.remove('active');
    if (main) main.classList.remove('hidden');

    const tabs = Array.from(document.querySelectorAll('.tab-view'));
    if (tabs.length && !tabs.some((t) => t.classList.contains('active'))) {
      tabs[0].classList.add('active');
    }

    const navItems = Array.from(document.querySelectorAll('.floating-nav .nav-item[data-tab]'));
    if (navItems.length && !navItems.some((n) => n.classList.contains('active'))) {
      navItems[0].classList.add('active');
    }

    applyProfile(user);
  }

  function showAuth() {
    if (splash) splash.classList.remove('active');
    if (main) main.classList.add('hidden');
    if (auth) auth.classList.add('active');
  }

  // Show splash cleanly on initial load before advancing
  let savedUser = null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) savedUser = JSON.parse(raw);
  } catch (_) {}

  if (splash) {
    splash.classList.add('active');
    if (auth) auth.classList.remove('active');
    if (main) main.classList.add('hidden');
    setTimeout(() => {
      if (!splash.classList.contains('active')) return;
      if (savedUser && savedUser.email) {
        enterApp(savedUser);
      } else {
        showAuth();
      }
    }, 1800);
  } else if (savedUser && savedUser.email) {
    enterApp(savedUser);
  } else {
    showAuth();
  }

  // Password eye toggle + mode switcher + logout
  document.addEventListener('click', (e) => {
    const eyeBtn = e.target.closest('[data-password-toggle="true"], #toggle-password, .toggle-password-btn, button[aria-label*="password" i], button[aria-label*="Password" i]');
    if (eyeBtn && passEl) {
      e.preventDefault();
      e.stopPropagation();
      const nextType = passEl.type === 'password' ? 'text' : 'password';
      passEl.type = nextType;
      eyeBtn.classList.toggle('active', nextType === 'text');
      return;
    }

    const seg = e.target.closest('#screen-auth .seg-btn[data-auth-mode]');
    if (seg) {
      e.preventDefault();
      setAuthMode(seg.dataset.authMode);
      return;
    }

    const logoutBtn = e.target.closest('#logout-btn, [data-action="logout"]');
    if (logoutBtn) {
      e.preventDefault();
      try { localStorage.removeItem(SESSION_KEY); } catch (_) {}
      if (emailEl) emailEl.value = '';
      if (passEl) {
        passEl.value = '';
        passEl.type = 'password';
      }
      showAuth();
    }
  }, true);

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const email = emailEl ? emailEl.value.trim().toLowerCase() : '';
      const pass = passEl ? passEl.value : '';
      const activeSeg = document.querySelector('#screen-auth .seg-btn.active');
      const isSignup = activeSeg && activeSeg.dataset.authMode === 'signup';
      const customName = nameEl ? nameEl.value.trim() : '';
      const country = countryEl ? countryEl.value.trim() : '';

      if (!email || !email.includes('@')) {
        showError('Please enter a valid email address.');
        return;
      }
      if (!pass || pass.length < 4) {
        showError('Please enter a password (at least 4 characters).');
        return;
      }
      if (isSignup && !customName) {
        showError('Please enter your full name to sign up.');
        return;
      }

      clearError();
      const user = {
        email,
        name: isSignup ? customName : (customName || deriveName(email)),
        country: country || 'Ghana',
        mode: isSignup ? 'signup' : 'signin'
      };

      enterApp(user);
    });
  }
})();
