// Finance Tracker - Renderer Process
// 12 months, each day has 3 number-only inputs. Month total = sum of all values in month. Year total = sum of 12 month totals.

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

let currentYear = Math.max(2026, new Date().getFullYear());
let financeData = {};
let saveTimeout = null;
let monthChartInstance = null;

// Normalize day data to array of 3 numbers (for migration from old single-value format)
function normalizeDayData(val) {
  if (val == null) return [null, null, null];
  if (Array.isArray(val)) {
    return [
      typeof val[0] === 'number' && !isNaN(val[0]) ? val[0] : null,
      typeof val[1] === 'number' && !isNaN(val[1]) ? val[1] : null,
      typeof val[2] === 'number' && !isNaN(val[2]) ? val[2] : null
    ];
  }
  const n = parseFloat(val);
  return !isNaN(n) ? [n, null, null] : [null, null, null];
}

async function init() {
  const logoImg = document.getElementById('logoImg');
  if (logoImg && window.electronAPI && window.electronAPI.getAssetUrl) {
    try {
      const url = await window.electronAPI.getAssetUrl('assets/image.png');
      if (url) logoImg.src = url;
    } catch (e) { /* fallback: leave img empty or use inline placeholder */ }
  }
  setupYearSelector();
  await loadData();
  renderMonths();
  updateSummary();
  updateChart();
}

function setupYearSelector() {
  document.getElementById('currentYear').textContent = currentYear;
  document.getElementById('prevYear').disabled = currentYear <= 2026;
  document.getElementById('prevYear').addEventListener('click', () => changeYear(-1));
  document.getElementById('nextYear').addEventListener('click', () => changeYear(1));
}

function changeYear(delta) {
  if (delta < 0 && currentYear + delta < 2026) {
    currentYear = 2026;
  } else {
    currentYear += delta;
  }
  document.getElementById('currentYear').textContent = currentYear;
  document.getElementById('prevYear').disabled = currentYear <= 2026;
  loadData().then(() => {
    renderMonths();
    updateSummary();
  });
}

async function loadData() {
  try {
    const result = await window.electronAPI.loadData();
    if (result.success && result.data) {
      financeData = result.data;
    }
    if (!financeData[currentYear]) {
      financeData[currentYear] = {};
    }
  } catch (error) {
    console.error('Error loading data:', error);
    financeData[currentYear] = {};
  }
}

async function saveData() {
  try {
    await window.electronAPI.saveData(financeData);
    showSaveIndicator();
  } catch (error) {
    console.error('Error saving data:', error);
  }
}

function showSaveIndicator() {
  const indicator = document.getElementById('saveIndicator');
  indicator.classList.add('show');
  setTimeout(() => indicator.classList.remove('show'), 2000);
}

function debouncedSave() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(saveData, 1000);
}

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

function getDaysInMonth(month, year) {
  if (month === 1 && isLeapYear(year)) return 29;
  return daysInMonth[month];
}

function renderMonths() {
  const grid = document.getElementById('monthsGrid');
  grid.innerHTML = '';
  for (let month = 0; month < 12; month++) {
    grid.appendChild(createMonthCard(month));
  }
}

function createMonthCard(month) {
  const card = document.createElement('div');
  card.className = 'month-card';

  const days = getDaysInMonth(month, currentYear);
  const monthData = financeData[currentYear][month] || {};
  const monthTotal = calculateMonthTotal(month);

  const header = document.createElement('div');
  header.className = 'month-header';
  header.innerHTML = `
    <h2>${monthNames[month]}</h2>
    <div class="month-total">${formatCurrency(monthTotal)}</div>
  `;

  const body = document.createElement('div');
  body.className = 'month-body';
  const daysList = document.createElement('div');
  daysList.className = 'days-list';

  for (let day = 1; day <= days; day++) {
    const dayData = normalizeDayData(monthData[day]);
    daysList.appendChild(createDayRow(month, day, dayData));
  }

  body.appendChild(daysList);
  card.appendChild(header);
  card.appendChild(body);
  return card;
}

// Date label as MM/DD (e.g. 01/01, 12/31)
function formatDateLabel(month, day) {
  const m = (month + 1).toString().padStart(2, '0');
  const d = day.toString().padStart(2, '0');
  return `${m}/${d}`;
}

function createDayRow(month, day, values) {
  const row = document.createElement('div');
  row.className = 'day-row';

  const dayLabel = document.createElement('div');
  dayLabel.className = 'day-label';
  dayLabel.textContent = formatDateLabel(month, day);

  const inputContainer = document.createElement('div');
  inputContainer.className = 'day-inputs';

  const inputLabels = ['cigarette', 'gum', 'döner'];
  for (let i = 0; i < 3; i++) {
    const inputWrapper = document.createElement('div');
    inputWrapper.className = 'input-wrapper';

    const label = document.createElement('label');
    label.className = 'input-label';
    label.textContent = inputLabels[i];
    label.setAttribute('for', `input-${month}-${day}-${i}`);

    const input = document.createElement('input');
    input.type = 'number';
    input.inputMode = 'decimal';
    input.placeholder = '0';
    input.step = 'any';
    input.min = '0';
    input.id = `input-${month}-${day}-${i}`;
    const val = values[i];
    input.value = val != null ? String(val) : '';
    input.dataset.month = String(month);
    input.dataset.day = String(day);
    input.dataset.index = String(i);

    // If value already exists (including 0), make it read-only (cannot edit after saved)
    if (val !== null && val !== undefined && val !== '') {
      input.readOnly = true;
      input.style.backgroundColor = '#f0f0f0';
    } else {
      input.addEventListener('input', handleInput);
      input.addEventListener('keydown', blockNonNumeric);
      input.addEventListener('blur', handleBlur);
    }

    inputWrapper.appendChild(label);
    inputWrapper.appendChild(input);
    inputContainer.appendChild(inputWrapper);
  }

  row.appendChild(inputContainer);
  row.appendChild(dayLabel);
  return row;
}

function blockNonNumeric(e) {
  const invalid = ['e', 'E', '+', '-'];
  if (invalid.includes(e.key)) e.preventDefault();
}

function handleInput(e) {
  const input = e.target;

  const month = parseInt(input.dataset.month, 10);
  const day = parseInt(input.dataset.day, 10);
  const index = parseInt(input.dataset.index, 10);
  const raw = input.value.trim();

  if (!financeData[currentYear][month]) {
    financeData[currentYear][month] = {};
  }

  let arr = normalizeDayData(financeData[currentYear][month][day]);
  if (raw === '' || raw === '-') {
    arr[index] = null;
  } else {
    const num = parseFloat(raw);
    // Prevent negative numbers
    if (!isNaN(num) && num >= 0) {
      arr[index] = num;
    }
  }

  const allEmpty = arr.every(v => v == null);
  if (allEmpty) {
    delete financeData[currentYear][month][day];
  } else {
    financeData[currentYear][month][day] = arr;
  }

  updateMonthTotal(month);
  updateSummary();
  debouncedSave();
}

function handleBlur(e) {
  const input = e.target;
  const raw = input.value.trim();
  if (raw === '') return;
  const num = parseFloat(raw);
  // Only allow positive numbers (including 0), prevent negative
  if (!isNaN(num) && num >= 0) {
    input.value = num.toFixed(2);
    // Lock the input after entering a value (cannot edit again)
    input.readOnly = true;
    input.style.backgroundColor = '#f0f0f0';
    input.removeEventListener('input', handleInput);
    input.removeEventListener('keydown', blockNonNumeric);
    input.removeEventListener('blur', handleBlur);
  }
}

function calculateMonthTotal(month) {
  const monthData = financeData[currentYear][month];
  if (!monthData) return 0;

  let sum = 0;
  for (const dayKey of Object.keys(monthData)) {
    const arr = normalizeDayData(monthData[dayKey]);
    for (let i = 0; i < 3; i++) {
      const v = arr[i];
      if (v != null && !isNaN(v)) sum += v;
    }
  }
  return sum;
}

// Year totals per category: [cigarette, gum, döner] (indices 0, 1, 2)
function calculateCategoryTotals() {
  const totals = [0, 0, 0];
  const yearData = financeData[currentYear];
  if (!yearData) return totals;

  for (let month = 0; month < 12; month++) {
    const monthData = yearData[month];
    if (!monthData) continue;
    const days = getDaysInMonth(month, currentYear);
    for (let day = 1; day <= days; day++) {
      const arr = normalizeDayData(monthData[day]);
      for (let i = 0; i < 3; i++) {
        const v = arr[i];
        if (v != null && !isNaN(v)) totals[i] += v;
      }
    }
  }
  return totals;
}

function updateMonthTotal(month) {
  const total = calculateMonthTotal(month);
  const cards = document.querySelectorAll('.month-card');
  const monthCard = cards[month];
  if (monthCard) {
    const totalEl = monthCard.querySelector('.month-total');
    if (totalEl) totalEl.textContent = formatCurrency(total);
  }
}

function updateSummary() {
  let yearTotal = 0;
  let filledDays = 0;
  let maxMonth = { name: '-', value: 0 };

  for (let month = 0; month < 12; month++) {
    const monthTotal = calculateMonthTotal(month);
    yearTotal += monthTotal;

    if (monthTotal > maxMonth.value) {
      maxMonth = { name: monthNames[month], value: monthTotal };
    }

    const monthData = financeData[currentYear][month];
    if (monthData) {
      filledDays += Object.keys(monthData).length;
    }
  }

  const avgMonthly = yearTotal / 12;
  document.getElementById('yearTotal').textContent = formatCurrency(yearTotal);
  document.getElementById('avgMonthly').textContent = formatCurrency(avgMonthly);
  document.getElementById('highestMonth').textContent =
    maxMonth.value > 0 ? `${maxMonth.name}: ${formatCurrency(maxMonth.value)}` : '-';

  const totalDays = isLeapYear(currentYear) ? 366 : 365;
  document.getElementById('filledDays').textContent = `${filledDays} / ${totalDays}`;

  updateChart();
}

function updateChart() {
  const canvas = document.getElementById('monthChart');
  if (!canvas || typeof Chart === 'undefined') return;

  const labels = ['Cigarette', 'Gum', 'Döner'];
  const data = calculateCategoryTotals();

  const categoryColors = ['#a0b8d4', '#81c784', '#ffcc80'];

  if (monthChartInstance) {
    monthChartInstance.data.labels = labels;
    monthChartInstance.data.datasets[0].data = data;
    monthChartInstance.data.datasets[0].backgroundColor = categoryColors;
    monthChartInstance.update();
    return;
  }

  monthChartInstance = new Chart(canvas, {
    type: 'pie',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: categoryColors,
        borderColor: '#fff',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            color: '#2d3748',
            padding: 10
          }
        }
      }
    }
  });
}

function formatCurrency(value, showSymbol = true) {
  const num = parseFloat(value) || 0;
  const formatted = num.toLocaleString('az-AZ', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return showSymbol ? `${formatted} ₼` : formatted;
}

init();
