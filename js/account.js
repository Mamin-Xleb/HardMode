(function () {
  'use strict';

  if (!HM.getAuth()) {
    window.location.replace('auth.html?tab=login&next=account.html&reason=auth');
    return;
  }

  const VIEWS = ['overview', 'bookings', 'history', 'bonuses', 'settings'];
  const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  const HISTORY = [
    { date: '14 февраля 2025', zone: 'Стандарт', seat: '№ 12', time: '18:00 — 22:00', sum: '600 ₽', status: 'Завершено' },
    { date: '8 февраля 2025', zone: 'VIP-комната', seat: '№ 3', time: '20:00 — 01:00', sum: '1 750 ₽', status: 'Завершено' },
    { date: '31 января 2025', zone: 'Консоли', seat: '№ 5', time: '19:00 — 22:00', sum: '750 ₽', status: 'Завершено' },
    { date: '25 января 2025', zone: 'Bootcamp', seat: '№ 1', time: '16:00 — 21:00', sum: '6 300 ₽', status: 'Завершено' },
    { date: '18 января 2025', zone: 'Стандарт', seat: '№ 4', time: '23:00 — 08:00', sum: '900 ₽', status: 'Завершено' },
    { date: '9 января 2025', zone: 'Стандарт', seat: '№ 9', time: '15:00 — 19:00', sum: '560 ₽', status: 'Завершено' }
  ];

  const DEFAULT_PREFS = {
    reminder: true,
    promos: true,
    autoRenew: false,
    autoBonus: false
  };

  const els = {
    greeting: document.getElementById('accountGreeting'),
    sideAvatar: document.getElementById('sideAvatar'),
    sideName: document.getElementById('sideName'),
    infoName: document.getElementById('infoName'),
    infoPhone: document.getElementById('infoPhone'),
    infoEmail: document.getElementById('infoEmail'),
    infoLogin: document.getElementById('infoLogin'),
    navLinks: Array.from(document.querySelectorAll('.account-nav a[data-view]')),
    panels: Array.from(document.querySelectorAll('[data-view-panel]')),
    logoutBtn: document.getElementById('logoutBtn'),
    bookingsList: document.getElementById('bookingsList'),
    statBookings: document.getElementById('statBookings'),
    statNearest: document.getElementById('statNearest'),
    historyTableBody: document.getElementById('historyTableBody'),
    historyMobile: document.getElementById('historyMobile'),
    profileForm: document.getElementById('profileForm'),
    profileAlert: document.getElementById('profileAlert'),
    setName: document.getElementById('setName'),
    setPhone: document.getElementById('setPhone'),
    setEmail: document.getElementById('setEmail'),
    setBirth: document.getElementById('setBirth'),
    setNameField: document.getElementById('setNameField'),
    setPhoneField: document.getElementById('setPhoneField'),
    setEmailField: document.getElementById('setEmailField'),
    setBirthField: document.getElementById('setBirthField'),
    passwordForm: document.getElementById('passwordForm'),
    passwordAlert: document.getElementById('passwordAlert'),
    curPass: document.getElementById('curPass'),
    newPass: document.getElementById('newPass'),
    repPass: document.getElementById('repPass'),
    curPassField: document.getElementById('curPassField'),
    newPassField: document.getElementById('newPassField'),
    repPassField: document.getElementById('repPassField'),
    repPassError: document.getElementById('repPassError'),
    prefInputs: Array.from(document.querySelectorAll('[data-pref]')),
    prefStatus: document.getElementById('prefStatus')
  };

  function showAlert(element, text, type) {
    element.textContent = text;
    element.className = 'form-alert show' + (type ? ' ' + type : '');
  }

  function hideAlert(element) {
    element.textContent = '';
    element.className = 'form-alert';
  }

  function setFieldInvalid(field, input, invalid) {
    field.classList.toggle('invalid', invalid);
    if (input) {
      input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    }
  }

  function initialsFromName(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) {
      return 'HM';
    }
    return parts.slice(0, 2).map(function (part) {
      return part.charAt(0).toUpperCase();
    }).join('');
  }

  function firstName(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    return parts.length ? parts[0] : 'Гость';
  }

  function loginFromEmail(email) {
    const local = String(email || '').split('@')[0];
    return local.replace(/\./g, '_').toLowerCase() || 'player';
  }

  function formatBirth(value) {
    const text = String(value || '').trim();
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (iso) {
      const month = Number(iso[2]) - 1;
      if (month >= 0 && month <= 11) {
        return Number(iso[3]) + ' ' + MONTHS_GEN[month] + ' ' + iso[1];
      }
    }
    return text;
  }

  let currentProfile = HM.getProfile();

  function renderProfile(syncForm) {
    const profile = currentProfile;
    els.greeting.textContent = firstName(profile.name) + ', добро пожаловать';
    els.sideName.textContent = profile.name;
    els.sideAvatar.textContent = initialsFromName(profile.name);
    els.infoName.textContent = profile.name;
    els.infoPhone.textContent = profile.phone;
    els.infoEmail.textContent = profile.email;
    els.infoLogin.textContent = loginFromEmail(profile.email);

    if (syncForm) {
      els.setName.value = profile.name;
      els.setPhone.value = profile.phone;
      els.setEmail.value = profile.email;
      els.setBirth.value = profile.birthText || formatBirth(profile.birth);
    }
  }

  function readViewFromHash() {
    const hash = window.location.hash.replace('#', '');
    return VIEWS.indexOf(hash) !== -1 ? hash : 'overview';
  }

  function setView(name, scrollTop) {
    const active = VIEWS.indexOf(name) !== -1 ? name : 'overview';
    els.panels.forEach(function (panel) {
      panel.hidden = panel.dataset.viewPanel !== active;
    });
    els.navLinks.forEach(function (link) {
      const isActive = link.dataset.view === active;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    if (scrollTop) {
      window.scrollTo(0, 0);
    }
  }

  window.addEventListener('hashchange', function () {
    setView(readViewFromHash(), true);
  });

  function renderHistory() {
    els.historyTableBody.innerHTML = '';
    els.historyMobile.innerHTML = '';

    HISTORY.forEach(function (item) {
      const tr = document.createElement('tr');
      const cells = [
        ['col-date', item.date],
        ['col-zone', item.zone],
        ['col-seat', item.seat],
        ['col-time', item.time],
        ['col-sum', item.sum],
        ['col-status', item.status]
      ];
      cells.forEach(function (cell) {
        const td = document.createElement('td');
        td.className = cell[0];
        td.textContent = cell[1];
        tr.appendChild(td);
      });
      els.historyTableBody.appendChild(tr);

      const card = document.createElement('article');
      card.className = 'history-mcard';

      const head = document.createElement('div');
      head.className = 'history-mhead';
      const headDate = document.createElement('div');
      const dateLabel = document.createElement('span');
      dateLabel.textContent = 'Дата';
      const dateValue = document.createElement('b');
      dateValue.textContent = item.date;
      headDate.appendChild(dateLabel);
      headDate.appendChild(dateValue);
      const headSum = document.createElement('div');
      headSum.className = 'history-msum';
      const sumLabel = document.createElement('span');
      sumLabel.textContent = 'Сумма';
      const sumValue = document.createElement('b');
      sumValue.textContent = item.sum;
      headSum.appendChild(sumLabel);
      headSum.appendChild(sumValue);
      head.appendChild(headDate);
      head.appendChild(headSum);

      const grid = document.createElement('div');
      grid.className = 'history-mgrid';
      [
        ['Зона', item.zone],
        ['Место', item.seat],
        ['Время', item.time]
      ].forEach(function (pair) {
        const cell = document.createElement('div');
        const label = document.createElement('span');
        label.textContent = pair[0];
        const value = document.createElement('b');
        value.textContent = pair[1];
        cell.appendChild(label);
        cell.appendChild(value);
        grid.appendChild(cell);
      });

      const statusRow = document.createElement('div');
      statusRow.className = 'history-mstatus';
      const statusLabel = document.createElement('span');
      statusLabel.textContent = 'Статус';
      const statusValue = document.createElement('b');
      statusValue.textContent = item.status;
      statusRow.appendChild(statusLabel);
      statusRow.appendChild(statusValue);

      card.appendChild(head);
      card.appendChild(grid);
      card.appendChild(statusRow);
      els.historyMobile.appendChild(card);
    });
  }

  function createInfoCell(label, value, isBlue) {
    const cell = document.createElement('div');
    cell.className = 'info-cell';
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    if (isBlue) {
      dd.className = 'is-blue';
    }
    dd.textContent = value;
    cell.appendChild(dt);
    cell.appendChild(dd);
    return cell;
  }

  function renderUserBookings() {
    const bookings = HM.getBookings();
    els.statBookings.textContent = String(2 + bookings.length);
    if (bookings.length) {
      const nearest = bookings[0];
      els.statNearest.textContent = 'ближайшая — ' + nearest.dateLabel + ' в ' + nearest.timeStart;
    }

    bookings.slice().reverse().forEach(function (booking) {
      const card = document.createElement('article');
      card.className = 'booking-card panel';

      const head = document.createElement('div');
      head.className = 'acc-panel-head';
      const title = document.createElement('h3');
      title.textContent = 'Бронь ' + (booking.id || 'HM-0000');
      const pill = document.createElement('span');
      pill.className = 'pill';
      pill.textContent = booking.status || 'Подтверждено';
      head.appendChild(title);
      head.appendChild(pill);

      const grid = document.createElement('dl');
      grid.className = 'info-grid';
      const dateText = booking.dateLabel + (booking.weekday ? ', ' + booking.weekday : '');
      grid.appendChild(createInfoCell('Дата бронирования', dateText));
      grid.appendChild(createInfoCell('Время начала', booking.timeStart || '—'));
      grid.appendChild(createInfoCell('Продолжительность', booking.durationLabel || '—'));
      grid.appendChild(createInfoCell('Игровая зона', booking.zone || '—'));
      grid.appendChild(createInfoCell('Игровое место', booking.seat || '—', true));
      grid.appendChild(createInfoCell('Статус', 'Ожидает оплаты на стойке'));

      const foot = document.createElement('div');
      foot.className = 'booking-card-foot';
      const note = document.createElement('p');
      note.textContent = booking.note || ('Предварительная стоимость: ' + (booking.price || '—'));
      const link = document.createElement('a');
      link.href = 'booking.html';
      link.className = 'btn btn-outline btn-xs';
      link.textContent = 'Изменить';
      foot.appendChild(note);
      foot.appendChild(link);

      card.appendChild(head);
      card.appendChild(grid);
      card.appendChild(foot);
      els.bookingsList.insertBefore(card, els.bookingsList.firstChild);
    });
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[a-zа-я]{2,}$/i.test(value);
  }

  function isPhone(value) {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15 && /^[\d\s()+\-]+$/.test(value);
  }

  [
    [els.setNameField, els.setName],
    [els.setPhoneField, els.setPhone],
    [els.setEmailField, els.setEmail],
    [els.setBirthField, els.setBirth]
  ].forEach(function (pair) {
    pair[1].addEventListener('input', function () {
      setFieldInvalid(pair[0], pair[1], false);
      hideAlert(els.profileAlert);
    });
  });

  els.profileForm.addEventListener('submit', function (event) {
    event.preventDefault();
    hideAlert(els.profileAlert);

    const name = els.setName.value.trim();
    const phone = els.setPhone.value.trim();
    const email = els.setEmail.value.trim();
    const birth = els.setBirth.value.trim();

    const nameInvalid = name.length < 2;
    const phoneInvalid = !isPhone(phone);
    const emailInvalid = !isEmail(email);
    const birthInvalid = birth.length < 4;

    setFieldInvalid(els.setNameField, els.setName, nameInvalid);
    setFieldInvalid(els.setPhoneField, els.setPhone, phoneInvalid);
    setFieldInvalid(els.setEmailField, els.setEmail, emailInvalid);
    setFieldInvalid(els.setBirthField, els.setBirth, birthInvalid);

    if (nameInvalid || phoneInvalid || emailInvalid || birthInvalid) {
      showAlert(els.profileAlert, 'Проверьте выделенные поля и попробуйте снова.', 'error');
      const firstInvalid = [
        [nameInvalid, els.setName],
        [phoneInvalid, els.setPhone],
        [emailInvalid, els.setEmail],
        [birthInvalid, els.setBirth]
      ].find(function (item) { return item[0]; });
      if (firstInvalid) {
        firstInvalid[1].focus();
      }
      return;
    }

    currentProfile = Object.assign({}, currentProfile, {
      name: name,
      phone: phone,
      email: email,
      birthText: birth
    });
    HM.writeJSON(HM.KEYS.profile, currentProfile);
    renderProfile(true);
    showAlert(els.profileAlert, 'Личные данные сохранены. Они появятся в информации о пользователе.', 'success');
  });

  [
    [els.curPassField, els.curPass],
    [els.newPassField, els.newPass],
    [els.repPassField, els.repPass]
  ].forEach(function (pair) {
    pair[1].addEventListener('input', function () {
      setFieldInvalid(pair[0], pair[1], false);
      hideAlert(els.passwordAlert);
    });
  });

  els.passwordForm.addEventListener('submit', function (event) {
    event.preventDefault();
    hideAlert(els.passwordAlert);

    const current = els.curPass.value;
    const next = els.newPass.value;
    const repeat = els.repPass.value;

    const curInvalid = current.length === 0;
    const newInvalid = next.length < 6;
    const sameAsCurrent = !curInvalid && !newInvalid && next === current;
    const repInvalid = repeat !== next || repeat.length === 0;

    setFieldInvalid(els.curPassField, els.curPass, curInvalid);
    setFieldInvalid(els.newPassField, els.newPass, newInvalid || sameAsCurrent);
    setFieldInvalid(els.repPassField, els.repPass, repInvalid);
    els.repPassError.textContent = repInvalid && repeat.length > 0 ? 'Пароли не совпадают' : 'Повторите новый пароль';

    if (curInvalid || newInvalid || sameAsCurrent || repInvalid) {
      let message = 'Проверьте выделенные поля.';
      if (sameAsCurrent) {
        message = 'Новый пароль должен отличаться от текущего.';
      } else if (curInvalid) {
        message = 'Введите текущий пароль.';
      } else if (newInvalid) {
        message = 'Новый пароль должен содержать не менее 6 символов.';
      } else if (repInvalid) {
        message = 'Пароли не совпадают.';
      }
      showAlert(els.passwordAlert, message, 'error');
      (curInvalid ? els.curPass : newInvalid || sameAsCurrent ? els.newPass : els.repPass).focus();
      return;
    }

    els.passwordForm.reset();
    showAlert(els.passwordAlert, 'Пароль обновлён в демонстрационном режиме. В целях безопасности пароль не сохраняется — при следующем входе используйте любой пароль от 6 символов.', 'success');
  });

  function loadPrefs() {
    const saved = HM.readJSON(HM.KEYS.prefs) || {};
    return Object.assign({}, DEFAULT_PREFS, saved);
  }

  const prefs = loadPrefs();
  els.prefInputs.forEach(function (input) {
    input.checked = Boolean(prefs[input.dataset.pref]);
  });

  let prefTimer = null;
  els.prefInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      prefs[input.dataset.pref] = input.checked;
      HM.writeJSON(HM.KEYS.prefs, prefs);
      els.prefStatus.classList.add('show');
      if (prefTimer) {
        window.clearTimeout(prefTimer);
      }
      prefTimer = window.setTimeout(function () {
        els.prefStatus.classList.remove('show');
      }, 2400);
    });
  });

  els.logoutBtn.addEventListener('click', function () {
    HM.logout();
    window.location.href = 'index.html';
  });

  renderProfile(true);
  renderHistory();
  renderUserBookings();
  setView(readViewFromHash(), false);
})();
