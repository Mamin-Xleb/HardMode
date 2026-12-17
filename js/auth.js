(function () {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const nextParam = params.get('next');
  const reason = params.get('reason');

  function safeNext() {
    if (!nextParam) {
      return 'account.html';
    }
    if (/^(https?:)?\/\//i.test(nextParam) || /^[a-z]+:/i.test(nextParam) || nextParam.indexOf('..') !== -1) {
      return 'account.html';
    }
    return nextParam;
  }

  const els = {
    tabs: Array.from(document.querySelectorAll('.auth-tab')),
    panels: {
      login: document.getElementById('panelLogin'),
      register: document.getElementById('panelRegister')
    },
    loginForm: document.getElementById('loginForm'),
    loginAlert: document.getElementById('loginAlert'),
    loginIdentifierField: document.getElementById('loginIdentifierField'),
    loginIdentifier: document.getElementById('loginIdentifier'),
    loginPasswordField: document.getElementById('loginPasswordField'),
    loginPassword: document.getElementById('loginPassword'),
    forgotLink: document.getElementById('forgotLink'),
    registerForm: document.getElementById('registerForm'),
    registerAlert: document.getElementById('registerAlert'),
    regNameField: document.getElementById('regNameField'),
    regName: document.getElementById('regName'),
    regContactField: document.getElementById('regContactField'),
    regContact: document.getElementById('regContact'),
    regPasswordField: document.getElementById('regPasswordField'),
    regPassword: document.getElementById('regPassword'),
    consentWrap: document.getElementById('consentWrap'),
    regConsent: document.getElementById('regConsent')
  };

  function showAlert(element, text, type) {
    element.textContent = text;
    element.className = 'form-alert show' + (type ? ' ' + type : '');
  }

  function hideAlert(element) {
    element.textContent = '';
    element.className = 'form-alert';
  }

  function setFieldError(field, input, invalid) {
    field.classList.toggle('invalid', invalid);
    if (input) {
      input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    }
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[a-zа-я]{2,}$/i.test(value);
  }

  function isPhone(value) {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15 && /^[\d\s()+\-]+$/.test(value);
  }

  function isContact(value) {
    return isEmail(value) || isPhone(value);
  }

  function switchTab(name, updateUrl) {
    const active = name === 'register' ? 'register' : 'login';
    els.tabs.forEach(function (tab) {
      const selected = tab.dataset.tab === active;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
    Object.keys(els.panels).forEach(function (key) {
      els.panels[key].hidden = key !== active;
    });

    if (updateUrl !== false && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', active);
      window.history.replaceState(null, '', url.toString());
    }

    const activeElement = document.activeElement;
    if (activeElement && activeElement.closest && activeElement.closest('[hidden]')) {
      const heading = els.panels[active].querySelector('h2');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }
  }

  els.tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      switchTab(tab.dataset.tab);
    });
  });

  els.tabs.forEach(function (tab, index) {
    tab.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
        return;
      }
      event.preventDefault();
      const nextIndex = (index + (event.key === 'ArrowRight' ? 1 : -1) + els.tabs.length) % els.tabs.length;
      els.tabs[nextIndex].focus();
      switchTab(els.tabs[nextIndex].dataset.tab);
    });
  });

  document.querySelectorAll('[data-switch-tab]').forEach(function (button) {
    button.addEventListener('click', function () {
      switchTab(button.dataset.switchTab);
    });
  });

  document.querySelectorAll('[data-toggle-password]').forEach(function (button) {
    button.addEventListener('click', function () {
      const input = document.getElementById(button.dataset.togglePassword);
      if (!input) {
        return;
      }
      const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password';
      button.textContent = visible ? 'Скрыть' : 'Показать';
      button.setAttribute('aria-pressed', visible ? 'true' : 'false');
    });
  });

  function bindClear(field, input, alert) {
    input.addEventListener('input', function () {
      field.classList.remove('invalid');
      input.removeAttribute('aria-invalid');
      hideAlert(alert);
    });
  }

  bindClear(els.loginIdentifierField, els.loginIdentifier, els.loginAlert);
  bindClear(els.loginPasswordField, els.loginPassword, els.loginAlert);
  bindClear(els.regNameField, els.regName, els.registerAlert);
  bindClear(els.regContactField, els.regContact, els.registerAlert);
  bindClear(els.regPasswordField, els.regPassword, els.registerAlert);
  els.regConsent.addEventListener('change', function () {
    els.consentWrap.classList.remove('invalid');
    hideAlert(els.registerAlert);
  });

  function completeAuth(profile) {
    HM.writeJSON(HM.KEYS.auth, { loggedIn: true, at: Date.now() });
    if (profile) {
      HM.writeJSON(HM.KEYS.profile, profile);
    }
    HM.commitPendingBooking();
    window.location.href = safeNext();
  }

  els.loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    hideAlert(els.loginAlert);

    const identifier = els.loginIdentifier.value.trim();
    const password = els.loginPassword.value;

    const identifierInvalid = !isContact(identifier);
    const passwordInvalid = password.length < 6;

    setFieldError(els.loginIdentifierField, els.loginIdentifier, identifierInvalid);
    setFieldError(els.loginPasswordField, els.loginPassword, passwordInvalid);

    if (identifierInvalid || passwordInvalid) {
      showAlert(els.loginAlert, 'Проверьте выделенные поля: укажите корректную почту или телефон и пароль не короче 6 символов.', 'error');
      (identifierInvalid ? els.loginIdentifier : els.loginPassword).focus();
      return;
    }

    const profile = HM.getProfile();
    if (isEmail(identifier)) {
      profile.email = identifier;
    } else {
      profile.phone = identifier;
    }
    completeAuth(profile);
  });

  els.forgotLink.addEventListener('click', function (event) {
    event.preventDefault();
    showAlert(els.loginAlert, 'В демонстрационной версии восстановление пароля недоступно. Войдите с любым корректным контактом и паролем от 6 символов — данные не отправляются на сервер.', 'info');
  });

  els.registerForm.addEventListener('submit', function (event) {
    event.preventDefault();
    hideAlert(els.registerAlert);

    const name = els.regName.value.trim();
    const contact = els.regContact.value.trim();
    const password = els.regPassword.value;
    const consent = els.regConsent.checked;

    const nameInvalid = name.length < 2;
    const contactInvalid = !isContact(contact);
    const passwordInvalid = password.length < 6;

    setFieldError(els.regNameField, els.regName, nameInvalid);
    setFieldError(els.regContactField, els.regContact, contactInvalid);
    setFieldError(els.regPasswordField, els.regPassword, passwordInvalid);
    els.consentWrap.classList.toggle('invalid', !consent);
    els.regConsent.setAttribute('aria-invalid', consent ? 'false' : 'true');

    if (nameInvalid || contactInvalid || passwordInvalid || !consent) {
      showAlert(els.registerAlert, 'Заполните все поля: имя от 2 символов, корректный контакт, пароль от 6 символов и согласие с правилами клуба.', 'error');
      if (nameInvalid) {
        els.regName.focus();
      } else if (contactInvalid) {
        els.regContact.focus();
      } else if (passwordInvalid) {
        els.regPassword.focus();
      } else {
        els.regConsent.focus();
      }
      return;
    }

    const profile = {
      name: name,
      email: isEmail(contact) ? contact : HM.DEMO_PROFILE.email,
      phone: isPhone(contact) ? contact : HM.DEMO_PROFILE.phone,
      birth: HM.DEMO_PROFILE.birth
    };
    completeAuth(profile);
  });

  if (reason === 'booking') {
    showAlert(els.loginAlert, 'Бронь сохранена. Войдите или зарегистрируйтесь, чтобы подтвердить её — после входа она появится в личном кабинете.', 'info');
  } else if (reason === 'auth') {
    showAlert(els.loginAlert, 'Войдите или зарегистрируйтесь, чтобы открыть личный кабинет.', 'info');
  }

  const tabParam = params.get('tab');
  switchTab(tabParam === 'register' ? 'register' : 'login', false);
})();
