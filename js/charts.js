{
const { PERIODS } = window.NS_DATA;

const NS = 'http://www.w3.org/2000/svg';

function el(name, attrs = {}) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

/**
 * Сгруппированная столбчатая диаграмма: тёплые контакты (закрашенный)
 * и горячие заявки (контурный) по месяцам. Активный месяц подсвечивается,
 * неактивные приглушаются.
 */
function renderFlowChart(container, activePeriod) {
  const periods = Object.entries(PERIODS); // [key, data]
  const max = Math.max(...periods.map(([, p]) => p.warm)) * 1.15;

  const W = 520;
  const H = 240;
  const padB = 34;
  const padT = 14;
  const groupW = W / periods.length;
  const maxBarH = H - padB - padT;

  const svg = el('svg', { viewBox: `0 0 ${W} ${H}` });
  const isDark = document.documentElement.dataset.theme === 'dark';
  const ink = isDark ? '#ece9e2' : '#1c1c1a';

  // горизонтальные линии-разделители
  for (let i = 1; i <= 3; i++) {
    const y = padT + (maxBarH / 4) * i;
    svg.appendChild(el('line', {
      x1: 0, x2: W, y1: y, y2: y,
      stroke: ink, 'stroke-opacity': .1, 'stroke-width': 1,
    }));
  }

  periods.forEach(([key, p], i) => {
    const active = key === activePeriod;
    const cx = groupW * i + groupW / 2;
    const barW = 26;
    const gap = 8;
    const warmH = (p.warm / max) * maxBarH;
    const hotH = (p.hot / max) * maxBarH;

    // тёплые
    svg.appendChild(el('rect', {
      x: cx - barW - gap / 2, y: H - padB - warmH,
      width: barW, height: warmH, rx: 5,
      fill: ink, 'fill-opacity': active ? 1 : .3,
    }));
    // горячие
    svg.appendChild(el('rect', {
      x: cx + gap / 2, y: H - padB - hotH,
      width: barW, height: hotH, rx: 5,
      fill: 'none', stroke: ink, 'stroke-width': 2,
      'stroke-opacity': active ? .9 : .3,
    }));

    // значения
    const warmVal = el('text', {
      x: cx - barW / 2 - gap / 2, y: H - padB - warmH - 8,
      'text-anchor': 'middle', 'font-size': 13, 'font-weight': 600,
      fill: ink, 'fill-opacity': active ? 1 : .35,
    });
    warmVal.textContent = p.warm;
    svg.appendChild(warmVal);

    const hotVal = el('text', {
      x: cx + barW / 2 + gap / 2, y: H - padB - hotH - 8,
      'text-anchor': 'middle', 'font-size': 13, 'font-weight': 600,
      fill: ink, 'fill-opacity': active ? 1 : .35,
    });
    hotVal.textContent = p.hot;
    svg.appendChild(hotVal);

    // подпись месяца
    const label = el('text', {
      x: cx, y: H - 12, 'text-anchor': 'middle', 'font-size': 13,
      fill: ink, 'fill-opacity': active ? .8 : .35, 'font-weight': active ? 600 : 400,
    });
    label.textContent = p.label;
    svg.appendChild(label);
  });

  container.replaceChildren(svg);
}

window.NS_CHARTS = { renderFlowChart };
}
