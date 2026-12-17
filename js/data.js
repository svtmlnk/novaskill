const PERIODS = {
  june:   { label: 'Июнь',   warm: 92,  hot: 9 },
  july:   { label: 'Июль',   warm: 127, hot: 14 },
  august: { label: 'Август', warm: 176, hot: 18 },
};

const PEAKS = { warm: 690, hot: 86 };

const FUNNELS = {
  warm: {
    label: 'Тёплые контакты',
    stages: [
      { name: 'Начали диалог', value: 64 },
      { name: 'Оформили заказ или внесли деньги', value: 18 },
      { name: 'Полностью оплатили за 14 дней', value: 7 },
    ],
  },
  hot: {
    label: 'Горячие заявки',
    stages: [
      { name: 'Начали диалог', value: 82 },
      { name: 'Оформили заказ или внесли деньги', value: 61 },
      { name: 'Полностью оплатили за 14 дней', value: 43 },
    ],
  },
};

// Расчёт штата
const NEED_HOURS_PER_DAY = 48;   // полезных часов в день требует поток
const HOURS_PER_SHIFT = 7;       // полезных часов одного менеджера за смену
const DAYS_PER_WEEK = 7;         // отдел работает без выходных

const SHIFTS_PER_DAY = NEED_HOURS_PER_DAY / HOURS_PER_SHIFT; // ≈ 6.86
const SHIFTS_PER_WEEK = SHIFTS_PER_DAY * DAYS_PER_WEEK;      // 48

const STAFF_CALC = [
  {
    name: 'Расчётная потребность, смен в день',
    value: `${SHIFTS_PER_DAY.toFixed(1).replace('.', ',')} (≈ ${Math.round(NEED_HOURS_PER_DAY)} ч полезной работы)`,
  },
  {
    name: 'Смен в неделю',
    value: `${Math.round(SHIFTS_PER_WEEK)}`,
  },
  {
    name: 'Базовый штат, график 5/2 (5 смен в неделю)',
    value: `${Math.ceil(SHIFTS_PER_WEEK / 5)} менеджеров`,
  },
  {
    name: 'Штат, график 2/2 (6 смен в неделю)',
    value: `${Math.ceil(SHIFTS_PER_WEEK / 6)} менеджеров`,
  },
  {
    name: 'Штат с резервом на отпуска, болезни и пики (+25 %)',
    value: `${Math.ceil(Math.ceil(SHIFTS_PER_WEEK / 5) * 1.25)}–${Math.ceil(Math.ceil(SHIFTS_PER_WEEK / 5) * 1.25) + 1} менеджеров`,
  },
];

window.NS_DATA = { PERIODS, PEAKS, FUNNELS, NEED_HOURS_PER_DAY, HOURS_PER_SHIFT, DAYS_PER_WEEK, SHIFTS_PER_DAY, SHIFTS_PER_WEEK, STAFF_CALC };
