(function () {
  'use strict';

  const KEYS = {
    auth: 'hm_auth',
    profile: 'hm_profile',
    pending: 'hm_pending_booking',
    bookings: 'hm_user_bookings',
    prefs: 'hm_prefs'
  };

  const DEMO_PROFILE = {
    name: 'Артём Кузнецов',
    email: 'artem.k@mail.ru',
    phone: '+7 914 770-21-36',
    birth: '1997-06-12'
  };

  function readJSON(key) {
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function writeJSON(key, value) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function getAuth() {
    return readJSON(KEYS.auth);
  }

  function getProfile() {
    const saved = readJSON(KEYS.profile);
    return Object.assign({}, DEMO_PROFILE, saved || {});
  }

  function getBookings() {
    const list = readJSON(KEYS.bookings);
    return Array.isArray(list) ? list : [];
  }

  function commitPendingBooking() {
    const pending = readJSON(KEYS.pending);
    if (!pending) {
      return false;
    }
    const list = getBookings();
    list.unshift(pending);
    writeJSON(KEYS.bookings, list);
    sessionStorage.removeItem(KEYS.pending);
    return true;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function logout() {
    sessionStorage.removeItem(KEYS.auth);
    sessionStorage.removeItem(KEYS.profile);
    sessionStorage.removeItem(KEYS.bookings);
    sessionStorage.removeItem(KEYS.pending);
    sessionStorage.removeItem(KEYS.prefs);
  }

  function updateAuthUI() {
    const authed = Boolean(getAuth());

    document.querySelectorAll('[data-auth-link]').forEach(function (link) {
      if (authed) {
        link.textContent = 'Выйти';
        link.setAttribute('href', '#logout');
        link.setAttribute('aria-label', 'Выйти из аккаунта');
        if (!link.dataset.logoutBound) {
          link.dataset.logoutBound = 'true';
          link.addEventListener('click', function (event) {
            event.preventDefault();
            logout();
            window.location.href = 'index.html';
          });
        }
      } else {
        link.textContent = 'Войти';
        link.setAttribute('href', 'auth.html?tab=login');
        link.removeAttribute('aria-label');
      }
    });

    document.querySelectorAll('[data-account-link]').forEach(function (link) {
      link.setAttribute('href', authed ? 'account.html' : 'auth.html?tab=login&next=account.html');
    });

    document.querySelectorAll('[data-login-account]').forEach(function (link) {
      if (authed) {
        link.textContent = 'Перейти в кабинет';
        link.setAttribute('href', 'account.html');
      } else {
        link.textContent = 'Войти в аккаунт';
        link.setAttribute('href', 'auth.html?tab=login&next=account.html');
      }
    });
  }

  window.HM = {
    KEYS: KEYS,
    DEMO_PROFILE: DEMO_PROFILE,
    readJSON: readJSON,
    writeJSON: writeJSON,
    getAuth: getAuth,
    getProfile: getProfile,
    getBookings: getBookings,
    commitPendingBooking: commitPendingBooking,
    escapeHtml: escapeHtml,
    logout: logout,
    updateAuthUI: updateAuthUI
  };

  updateAuthUI();
})();
