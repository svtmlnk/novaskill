{
const { PERIODS, FUNNELS, STAFF_CALC, NEED_HOURS_PER_DAY, HOURS_PER_SHIFT, SHIFTS_PER_DAY } = window.NS_DATA;
const { renderFlowChart } = window.NS_CHARTS;

const state = { period: 'august', funnel: 'warm', shiftManagers: 7 };

/* ---------- навигация между разделами ---------- */
const pages = document.querySelectorAll('.page');
const tabs = document.querySelectorAll('.tab[data-nav]');

function showPage(name) {
  pages.forEach(p => { p.hidden = p.dataset.page !== name; });
  tabs.forEach(t => t.classList.toggle('active', t.dataset.nav === name));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

tabs.forEach(t => t.addEventListener('click', () => showPage(t.dataset.nav)));

/* ---------- ПК: переключение «Главная / О проекте» ---------- */
const deskHome = document.getElementById('desk-home');
const deskAbout = document.getElementById('desk-about');

function setAbout(on) {
  document.body.classList.toggle('about', on);
  deskHome.classList.toggle('active', !on);
  deskAbout.classList.toggle('active', on);
}

deskHome.addEventListener('click', () => setAbout(false));
deskAbout.addEventListener('click', () => setAbout(true));

/* ---------- переключатель периода ---------- */
const periodSwitch = document.getElementById('period-switch');
const kpiGrid = document.getElementById('kpi-grid');
const flowChart = document.getElementById('flow-chart');
const periodLabel = document.getElementById('report-period-label');

function renderKpis() {
  const p = PERIODS[state.period];
  const items = [
    { v: p.warm, l: 'новых тёплых контактов в день' },
    { v: p.hot, l: 'горячих заявок в день' },
    { v: (p.warm / p.hot).toFixed(1).replace('.', ','), l: 'тёплых контакта на одну горячую заявку' },
    { v: '+91 %', l: 'рост тёплых контактов за три месяца' },
  ];
  kpiGrid.replaceChildren(...items.map(({ v, l }) => {
    const div = document.createElement('div');
    div.className = 'kpi';
    const val = document.createElement('span');
    val.className = 'kpi-value';
    val.textContent = v;
    const lab = document.createElement('span');
    lab.className = 'kpi-label';
    lab.textContent = l;
    div.append(val, lab);
    return div;
  }));
  periodLabel.textContent = `${p.label} 2026 · условные CRM, телефония и платформа курса`;
}

function renderPeriod() {
  periodSwitch.querySelectorAll('.seg-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.period === state.period));
  renderKpis();
  renderFlowChart(flowChart, state.period);
}

periodSwitch.addEventListener('click', e => {
  const btn = e.target.closest('[data-period]');
  if (!btn) return;
  state.period = btn.dataset.period;
  renderPeriod();
});

/* ---------- переключатель воронки ---------- */
const funnelSwitch = document.getElementById('funnel-switch');
const funnelEl = document.getElementById('funnel');

function renderFunnel() {
  funnelSwitch.querySelectorAll('.seg-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.funnel === state.funnel));
  const f = FUNNELS[state.funnel];
  const rows = f.stages.map(s => {
    const row = document.createElement('div');
    row.className = 'funnel-row';
    row.innerHTML = `
      <span class="funnel-label">${s.name}</span>
      <span class="funnel-bar"><span class="funnel-fill"></span></span>
      <span class="funnel-val">${s.value}</span>`;
    return row;
  });
  funnelEl.replaceChildren(...rows);
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      rows.forEach((row, i) => {
        row.querySelector('.funnel-fill').style.width = `${f.stages[i].value}%`;
      })));
}

funnelSwitch.addEventListener('click', e => {
  const btn = e.target.closest('[data-funnel]');
  if (!btn) return;
  state.funnel = btn.dataset.funnel;
  renderFunnel();
});

/* ---------- таблица расчёта штата ---------- */
const staffTable = document.getElementById('staff-table');
staffTable.replaceChildren(...STAFF_CALC.map(r => {
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${r.name}</td><td>${r.value}</td>`;
  return tr;
}));

/* ---------- слайдер «менеджеров в смене» ---------- */
const slider = document.getElementById('shift-slider');
const sliderValue = document.getElementById('shift-value');
const loadFill = document.getElementById('load-fill');
const loadText = document.getElementById('load-text');
const loadStatus = document.getElementById('load-status');

function fmt(n) {
  return n.toFixed(1).replace('.', ',');
}

function renderShift() {
  const m = state.shiftManagers;
  sliderValue.textContent = fmt(m);

  const capacity = m * HOURS_PER_SHIFT;          // полезных часов за смену
  const load = NEED_HOURS_PER_DAY / capacity;    // доля загрузки
  const hoursPerPerson = NEED_HOURS_PER_DAY / m; // часов на человека

  let status, color;
  if (m < SHIFTS_PER_DAY - 0.3) { status = 'Дефицит'; color = 'var(--bad)'; }
  else if (m <= SHIFTS_PER_DAY + 0.3) { status = 'Баланс'; color = 'var(--good)'; }
  else { status = 'Резерв'; color = 'var(--warn)'; }

  const pct = Math.min(load * 100, 100);
  loadFill.style.width = `${pct}%`;
  loadFill.style.background = color;
  loadStatus.textContent = status;
  loadStatus.style.background = color;

  loadText.textContent =
    `${fmt(hoursPerPerson)} ч полезной нагрузки на менеджера при потребности ${NEED_HOURS_PER_DAY} ч в день — загрузка смены ${Math.round(load * 100)} %.`;
}

slider.addEventListener('input', () => {
  state.shiftManagers = parseFloat(slider.value);
  renderShift();
});

/* ---------- модальное окно ---------- */
const modal = document.getElementById('modal');
document.getElementById('open-recommendation').addEventListener('click', () => {
  modal.hidden = false;
});
document.getElementById('close-modal').addEventListener('click', () => {
  modal.hidden = true;
});
modal.addEventListener('click', e => {
  if (e.target === modal) modal.hidden = true;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') modal.hidden = true;
});

/* ---------- тема ---------- */
const themeToggle = document.getElementById('theme-toggle');
function applyTheme(theme) {
  if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
  localStorage.setItem('ns-theme', theme);
  renderFlowChart(flowChart, state.period); // перерисовать график в новых цветах
}
themeToggle.addEventListener('click', () => {
  const cur = localStorage.getItem('ns-theme') || 'light';
  applyTheme(cur === 'dark' ? 'light' : 'dark');
});

/* ---------- старт ---------- */
applyTheme(localStorage.getItem('ns-theme') || 'light');
renderPeriod();
renderFunnel();
renderShift();

window.addEventListener('resize', () => renderFlowChart(flowChart, state.period));
}
