(function () {
  'use strict';

  const MONTHS_NOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const WEEKDAYS_FULL = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const PRESETS = {
    '16-18': { start: 16, duration: 2 },
    '17-21': { start: 17, duration: 4 },
    '18-22': { start: 18, duration: 4 },
    night: { start: 22, duration: 10 }
  };
  const ZONE_RATES = {
    standart: { hour: 150, h4: 600, h8: 1120, night: 900 },
    vip1: { hour: 350, h4: 1300, h8: 2480, night: 2600 },
    vip2: { hour: 350, h4: 1300, h8: 2480, night: 2600 },
    bootcamp: { hour: 1400, h4: 5200, h8: 9800, night: 8900 },
    console: { hour: 250, h4: 950, h8: 1800, night: 1600 }
  };
  const ZONE_HALLS = {
    standart: { seats: 24, cols: 6, occupied: [3, 17], defaultSeat: 16 },
    vip1: { seats: 4, cols: 4, occupied: [3], defaultSeat: 1 },
    vip2: { seats: 4, cols: 4, occupied: [2], defaultSeat: 4 },
    bootcamp: { whole: true, seats: 5 },
    console: { seats: 8, cols: 4, occupied: [7], defaultSeat: 4 }
  };
  const ZONE_TITLES = {
    STANDART: 'Стандарт',
    VIP1: 'VIP 1',
    VIP2: 'VIP 2',
    BOOTCAMP: 'Bootcamp',
    CONSOLE: 'Консоли'
  };

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function startOfToday() {
    return startOfDay(new Date());
  }

  function isPastDay(date) {
    return startOfDay(date).getTime() < startOfToday().getTime();
  }

  const today = startOfToday();
  const state = {
    zone: 'standart',
    zoneName: 'STANDART',
    selectedDate: today,
    viewYear: today.getFullYear(),
    viewMonth: today.getMonth(),
    start: 17,
    duration: 4,
    preset: '17-21',
    selectedSeat: 16
  };

  const els = {
    zoneOptions: Array.from(document.querySelectorAll('.zone-option')),
    calMonth: document.getElementById('calMonth'),
    calGrid: document.getElementById('calGrid'),
    calPrev: document.getElementById('calPrev'),
    calNext: document.getElementById('calNext'),
    timeSelect: document.getElementById('timeSelect'),
    timeChips: Array.from(document.querySelectorAll('.time-chip')),
    otherTimeBtn: document.getElementById('otherTimeBtn'),
    timeHint: document.getElementById('timeHint'),
    seatsGrid: document.getElementById('seatsGrid'),
    schemeWhole: document.getElementById('schemeWhole'),
    schemeTitle: document.getElementById('scheme-title'),
    schemeLegend: document.querySelector('.scheme-legend'),
    summaryZone: document.getElementById('summaryZone'),
    summarySeat: document.getElementById('summarySeat'),
    summaryTotal: document.getElementById('summaryTotal'),
    summaryDiscount: document.getElementById('summaryDiscount'),
    summaryDiscountValue: document.getElementById('summaryDiscountValue'),
    continueBtn: document.getElementById('continueBtn'),
    customTimeDialog: document.getElementById('customTimeDialog'),
    customTimeForm: document.getElementById('customTimeForm'),
    customStart: document.getElementById('customStart'),
    customDuration: document.getElementById('customDuration'),
    confirmDialog: document.getElementById('confirmDialog'),
    confirmSummary: document.getElementById('confirmSummary'),
    confirmSubmit: document.getElementById('confirmSubmit')
  };

  function pad(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function formatHour(hour) {
    return pad(hour) + ':00';
  }

  function endHour() {
    return (state.start + state.duration) % 24;
  }

  function formatMoney(amount) {
    return String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function pluralHours(num) {
    const mod10 = num % 10;
    const mod100 = num % 100;
    if (mod10 === 1 && mod100 !== 11) {
      return num + ' час';
    }
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return num + ' часа';
    }
    return num + ' часов';
  }

  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function priceInfo() {
    const rates = ZONE_RATES[state.zone] || ZONE_RATES.standart;
    const base = rates.hour * state.duration;
    if (state.start === 22 && state.duration === 10) {
      return { total: rates.night, base: base, discount: Math.max(0, base - rates.night), tariff: 'night' };
    }
    let total = base;
    let usesPackage = false;
    for (let blocks8 = 0; blocks8 * 8 <= state.duration; blocks8++) {
      for (let blocks4 = 0; blocks8 * 8 + blocks4 * 4 <= state.duration; blocks4++) {
        const single = state.duration - blocks8 * 8 - blocks4 * 4;
        const sum = blocks8 * rates.h8 + blocks4 * rates.h4 + single * rates.hour;
        if (sum < total) {
          total = sum;
          usesPackage = true;
        }
      }
    }
    let tariff = usesPackage ? 'package' : 'hourly';
    if (state.duration === 4) {
      tariff = 'h4';
    } else if (state.duration === 8) {
      tariff = 'h8';
    }
    return { total: total, base: base, discount: Math.max(0, base - total), tariff: tariff };
  }

  function renderCalendar() {
    const year = state.viewYear;
    const month = state.viewMonth;
    els.calMonth.textContent = MONTHS_NOM[month] + ' ' + year;

    const now = new Date();
    const firstAvailable = new Date(now.getFullYear(), now.getMonth(), 1);
    els.calPrev.disabled = new Date(year, month, 1).getTime() <= firstAvailable.getTime();

    const firstDay = new Date(year, month, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;
    const prevMonthDays = new Date(year, month, 0).getDate();

    els.calGrid.innerHTML = '';

    for (let cell = 0; cell < totalCells; cell++) {
      let dayNum;
      let cellYear = year;
      let cellMonth = month;
      let isOut = false;

      if (cell < offset) {
        dayNum = prevMonthDays - offset + cell + 1;
        cellMonth = month - 1;
        isOut = true;
      } else if (cell >= offset + daysInMonth) {
        dayNum = cell - offset - daysInMonth + 1;
        cellMonth = month + 1;
        isOut = true;
      } else {
        dayNum = cell - offset + 1;
      }

      const cellDate = new Date(cellYear, cellMonth, dayNum);
      const past = cellDate.getTime() < startOfToday().getTime();
      const selected = !past && sameDay(cellDate, state.selectedDate);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cal-day' + (isOut ? ' is-out' : '') + (past ? ' is-past' : '') + (selected ? ' is-selected' : '');
      button.textContent = dayNum;
      button.dataset.date = cellDate.getFullYear() + '-' + pad(cellDate.getMonth() + 1) + '-' + pad(cellDate.getDate());
      button.setAttribute('aria-label', dayNum + ' ' + MONTHS_GEN[cellDate.getMonth()] + ' ' + cellDate.getFullYear() + (past ? ' — дата уже прошла' : ''));
      if (past) {
        button.disabled = true;
        button.setAttribute('aria-disabled', 'true');
      } else {
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      }
      els.calGrid.appendChild(button);
    }
  }

  els.calGrid.addEventListener('click', function (event) {
    const button = event.target.closest('.cal-day');
    if (!button || button.disabled || button.classList.contains('is-past')) {
      return;
    }
    const parts = button.dataset.date.split('-').map(Number);
    const picked = new Date(parts[0], parts[1] - 1, parts[2]);
    if (isPastDay(picked)) {
      return;
    }
    state.selectedDate = picked;
    state.viewYear = state.selectedDate.getFullYear();
    state.viewMonth = state.selectedDate.getMonth();
    renderCalendar();
  });

  els.calPrev.addEventListener('click', function () {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    if (state.viewYear < curYear || (state.viewYear === curYear && state.viewMonth <= curMonth)) {
      return;
    }
    state.viewMonth -= 1;
    if (state.viewMonth < 0) {
      state.viewMonth = 11;
      state.viewYear -= 1;
    }
    renderCalendar();
  });

  els.calNext.addEventListener('click', function () {
    state.viewMonth += 1;
    if (state.viewMonth > 11) {
      state.viewMonth = 0;
      state.viewYear += 1;
    }
    renderCalendar();
  });

  function updateCustomOption() {
    let option = els.timeSelect.querySelector('option[value="custom"]');
    if (!option) {
      option = document.createElement('option');
      option.value = 'custom';
      els.timeSelect.appendChild(option);
    }
    option.textContent = 'С ' + formatHour(state.start) + ' до ' + formatHour(endHour());
  }

  function updateTimeUI() {
    els.timeChips.forEach(function (chip) {
      chip.classList.toggle('is-active', chip.dataset.preset === state.preset);
    });
    els.otherTimeBtn.classList.toggle('is-active', state.preset === 'custom');

    if (state.preset === 'custom') {
      updateCustomOption();
      els.timeSelect.value = 'custom';
    } else {
      els.timeSelect.value = state.preset;
    }
  }

  function applyPreset(presetId) {
    const preset = PRESETS[presetId];
    if (!preset) {
      return;
    }
    state.start = preset.start;
    state.duration = preset.duration;
    state.preset = presetId;
    updateTimeUI();
    updateSummary();
  }

  els.timeChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      applyPreset(chip.dataset.preset);
    });
  });

  els.timeSelect.addEventListener('change', function () {
    if (els.timeSelect.value === 'custom') {
      openCustomTimeDialog();
      return;
    }
    applyPreset(els.timeSelect.value);
  });

  function openCustomTimeDialog() {
    els.customStart.value = String(state.start);
    els.customDuration.value = String(state.duration);
    if (typeof els.customTimeDialog.showModal === 'function') {
      els.customTimeDialog.showModal();
    } else {
      els.customTimeDialog.setAttribute('open', '');
    }
  }

  els.otherTimeBtn.addEventListener('click', openCustomTimeDialog);

  els.customTimeForm.addEventListener('submit', function (event) {
    event.preventDefault();
    state.start = Number(els.customStart.value);
    state.duration = Number(els.customDuration.value);
    state.preset = state.start === 22 && state.duration === 10 ? 'night' : 'custom';
    updateTimeUI();
    updateSummary();
    closeDialog(els.customTimeDialog);
  });

  function currentHall() {
    return ZONE_HALLS[state.zone] || ZONE_HALLS.standart;
  }

  function isWholeZone() {
    return Boolean(currentHall().whole);
  }

  function renderSeats() {
    const hall = currentHall();
    const whole = Boolean(hall.whole);
    els.seatsGrid.innerHTML = '';
    els.seatsGrid.hidden = whole;
    els.schemeWhole.hidden = !whole;
    els.schemeLegend.hidden = whole;
    els.schemeTitle.textContent = whole ? 'Вся комната' : 'Схема зала';
    if (whole) {
      els.seatsGrid.removeAttribute('style');
      els.seatsGrid.removeAttribute('data-zone');
      return;
    }
    els.seatsGrid.style.setProperty('--seat-cols', String(hall.cols));
    els.seatsGrid.dataset.zone = state.zone;
    for (let seat = 1; seat <= hall.seats; seat++) {
      const busy = hall.occupied.indexOf(seat) !== -1;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'seat';
      button.dataset.seat = String(seat);
      button.textContent = String(seat);

      if (busy) {
        button.classList.add('is-busy');
        button.disabled = true;
        button.setAttribute('aria-label', 'Место ' + seat + ' — занято');
      } else {
        const selected = seat === state.selectedSeat;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
        button.setAttribute('aria-label', 'Место ' + seat);
      }
      els.seatsGrid.appendChild(button);
    }
  }

  els.seatsGrid.addEventListener('click', function (event) {
    const seatButton = event.target.closest('.seat');
    if (!seatButton || seatButton.classList.contains('is-busy')) {
      return;
    }
    state.selectedSeat = Number(seatButton.dataset.seat);
    renderSeats();
    updateSummary();
  });

  function applyZone(zoneButton) {
    els.zoneOptions.forEach(function (button) {
      const active = button === zoneButton;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const changed = state.zone !== zoneButton.dataset.zone;
    state.zone = zoneButton.dataset.zone;
    state.zoneName = zoneButton.dataset.name;
    if (changed) {
      const hall = ZONE_HALLS[state.zone] || ZONE_HALLS.standart;
      state.selectedSeat = hall.whole ? null : hall.defaultSeat;
    }
  }

  els.zoneOptions.forEach(function (button) {
    button.addEventListener('click', function () {
      applyZone(button);
      renderSeats();
      updateSummary();
    });
  });

  function updateSummary() {
    const price = priceInfo();
    els.summaryZone.textContent = state.zoneName;
    els.summarySeat.textContent = isWholeZone() ? 'Вся комната' : 'Место №' + state.selectedSeat;
    els.summaryTotal.textContent = formatMoney(price.total);
    els.summaryDiscount.hidden = price.discount <= 0;
    els.summaryDiscountValue.textContent = '−' + formatMoney(price.discount);
    const labels = {
      night: 'Ночной тариф 22:00–08:00',
      h4: 'Тариф «4 часа»',
      h8: 'Тариф «8 часов»',
      package: 'Пакетная скидка'
    };
    let hint = '';
    if (labels[price.tariff]) {
      hint = labels[price.tariff] + ' · ' + formatMoney(price.total);
      if (price.discount > 0) {
        hint += ' · выгода ' + formatMoney(price.discount);
      }
    }
    els.timeHint.textContent = hint;
    els.timeHint.hidden = !hint;
  }

  function formatDateFull(date) {
    return date.getDate() + ' ' + MONTHS_GEN[date.getMonth()] + ' ' + date.getFullYear() + ', ' + WEEKDAYS_FULL[date.getDay()];
  }

  function closeDialog(dialog) {
    if (!dialog) {
      return;
    }
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  }

  document.querySelectorAll('[data-close-dialog]').forEach(function (button) {
    button.addEventListener('click', function () {
      closeDialog(button.closest('dialog'));
    });
  });

  [els.customTimeDialog, els.confirmDialog].forEach(function (dialog) {
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        closeDialog(dialog);
      }
    });
  });

  function resetToToday() {
    state.selectedDate = startOfToday();
    state.viewYear = state.selectedDate.getFullYear();
    state.viewMonth = state.selectedDate.getMonth();
    renderCalendar();
  }

  function openConfirmDialog() {
    if (isPastDay(state.selectedDate)) {
      resetToToday();
      return;
    }
    const price = priceInfo();
    const rows = [
      ['Зона', ZONE_TITLES[state.zoneName] || state.zoneName],
      ['Дата', formatDateFull(state.selectedDate)],
      ['Время', formatHour(state.start) + ' — ' + formatHour(endHour()) + ' · ' + pluralHours(state.duration)],
      ['Место', isWholeZone() ? 'Вся комната' : '№ ' + state.selectedSeat]
    ];
    if (price.discount > 0) {
      rows.push(['Скидка', '−' + formatMoney(price.discount)]);
    }
    rows.push(['Стоимость', formatMoney(price.total)]);
    els.confirmSummary.innerHTML = '';
    rows.forEach(function (row) {
      const wrapper = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = row[0];
      dd.textContent = row[1];
      wrapper.appendChild(dt);
      wrapper.appendChild(dd);
      els.confirmSummary.appendChild(wrapper);
    });
    if (typeof els.confirmDialog.showModal === 'function') {
      els.confirmDialog.showModal();
    } else {
      els.confirmDialog.setAttribute('open', '');
    }
  }

  els.continueBtn.addEventListener('click', openConfirmDialog);

  els.confirmSubmit.addEventListener('click', function () {
    if (isPastDay(state.selectedDate)) {
      closeDialog(els.confirmDialog);
      resetToToday();
      return;
    }
    const price = priceInfo();
    const booking = {
      id: 'HM-' + Math.floor(1000 + Math.random() * 9000),
      dateLabel: state.selectedDate.getDate() + ' ' + MONTHS_GEN[state.selectedDate.getMonth()] + ' ' + state.selectedDate.getFullYear(),
      weekday: WEEKDAYS_FULL[state.selectedDate.getDay()],
      timeStart: formatHour(state.start),
      timeEnd: formatHour(endHour()),
      timeLabel: formatHour(state.start) + ' — ' + formatHour(endHour()),
      durationLabel: pluralHours(state.duration),
      zone: ZONE_TITLES[state.zoneName] || state.zoneName,
      seat: isWholeZone() ? 'Вся комната' : '№ ' + state.selectedSeat,
      status: 'Подтверждено',
      price: formatMoney(price.total),
      discount: price.discount > 0 ? '−' + formatMoney(price.discount) : '',
      note: 'Предварительная стоимость: ' + formatMoney(price.total)
    };

    HM.writeJSON(HM.KEYS.pending, booking);

    if (HM.getAuth()) {
      HM.commitPendingBooking();
      window.location.href = 'account.html#bookings';
    } else {
      window.location.href = 'auth.html?tab=login&next=account.html%23bookings&reason=booking';
    }
  });

  function init() {
    const params = new URLSearchParams(window.location.search);
    let zoneParam = params.get('zone');
    if (zoneParam === 'vip') {
      zoneParam = 'vip1';
    }
    const initialZone = els.zoneOptions.find(function (button) {
      return button.dataset.zone === zoneParam;
    }) || els.zoneOptions[0];
    applyZone(initialZone);

    for (let hour = 0; hour < 24; hour++) {
      const option = document.createElement('option');
      option.value = String(hour);
      option.textContent = formatHour(hour);
      els.customStart.appendChild(option);
    }

    renderCalendar();
    updateTimeUI();
    renderSeats();
    updateSummary();
  }

  init();
})();
