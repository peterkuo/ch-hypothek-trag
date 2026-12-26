'use strict';

const el = id => document.getElementById(id);
const storageKey = 'ch-hypothek-trag.language';
const stateKey = 'ch-hypothek-trag.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const { normalizeConfig, evaluateMortgage } = TragCalc;

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  price: 1000000,
  hardEquity: 120000,
  pillar2: 80000,
  grossIncome: 180000,
  imputedRate: 0.05,
  amortYears: 15
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

// Swiss-style apostrophe thousands separator (e.g. 1'000'000)
function formatChfNum(amount) {
  const n = Math.round(Number(amount) || 0);
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "'");
}

function formatChf(amount) {
  return 'CHF ' + formatChfNum(amount);
}

function formatPct(ratio, code) {
  const val = (ratio * 100).toFixed(1);
  return code === 'de' ? val.replace('.', ',') + ' %' : val + '%';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ch-hypothek-trag', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderGauge(res, code) {
  const svg = el('tragSvg');
  if (!svg) return;
  const W = 640;
  const padL = 18;
  const padR = 18;
  const barW = W - padL - padR;
  const nodes = [];

  // Track 1: Capital & LTV structure (0% .. 100% of purchase price)
  const y1 = 26;
  const h1 = 26;
  nodes.push(svgEl('text', { x: padL, y: 17, fill: '#58635c', 'font-size': 11.5, 'font-weight': 600 },
    code === 'de' ? 'Finanzierung (% Kaufpreis)' : 'Financing (% purchase price)'));

  nodes.push(svgEl('rect', { x: padL, y: y1, width: barW, height: h1, rx: 6, fill: '#e8e5da' }));

  const price = res.config.price;
  const wHard = Math.min(1, res.config.hardEquity / price) * barW;
  const wPk = Math.min(Math.max(0, 1 - res.config.hardEquity / price), res.config.pillar2 / price) * barW;
  const wFirst = (res.firstMortgage / price) * barW;
  const wSecond = (res.secondMortgage / price) * barW;

  let curX = padL;
  if (wHard > 0.5) {
    nodes.push(svgEl('rect', { x: curX, y: y1, width: wHard, height: h1, rx: 4, fill: '#234d3e' }));
    curX += wHard;
  }
  if (wPk > 0.5) {
    nodes.push(svgEl('rect', { x: curX, y: y1, width: wPk, height: h1, fill: '#5c8374' }));
    curX += wPk;
  }
  if (wSecond > 0.5) {
    nodes.push(svgEl('rect', { x: curX, y: y1, width: wSecond, height: h1, fill: '#c4872c' }));
    curX += wSecond;
  }
  if (wFirst > 0.5) {
    nodes.push(svgEl('rect', { x: curX, y: y1, width: Math.max(0, padL + barW - curX), height: h1, rx: 4, fill: '#b9b5a6' }));
  }

  // Markers at 10% hard-equity floor, 20% total-equity floor, and 33.3% (2nd mortgage cap)
  for (const m of [
    { pct: 0.10, label: '10%' },
    { pct: 0.20, label: '20%' },
    { pct: 1 / 3, label: '33.3%' }
  ]) {
    const mx = padL + m.pct * barW;
    nodes.push(svgEl('line', { x1: mx, y1: y1 - 3, x2: mx, y2: y1 + h1 + 3, stroke: '#1f2622', 'stroke-width': 1.4, 'stroke-dasharray': '3 2' }));
    nodes.push(svgEl('text', { x: mx, y: y1 + h1 + 15, 'text-anchor': 'middle', fill: '#58635c', 'font-size': 10.5 }, m.label));
  }

  // Track 2: Tragbarkeit gauge (0% .. 50% of gross income; 33.3% ceiling marker)
  const y2 = 104;
  const h2 = 26;
  const scaleMax = 0.50;
  nodes.push(svgEl('text', { x: padL, y: 95, fill: '#58635c', 'font-size': 11.5, 'font-weight': 600 },
    code === 'de' ? 'Tragbarkeit (% Bruttoeinkommen · Limit 33,3 %)' : 'Tragbarkeit (% gross income · 33.3% ceiling)'));

  nodes.push(svgEl('rect', { x: padL, y: y2, width: barW, height: h2, rx: 6, fill: '#e8e5da' }));

  const income = res.config.grossIncome;
  const segInt = (res.imputedInterest / income / scaleMax) * barW;
  const segMaint = (res.maintenance / income / scaleMax) * barW;
  const segAmort = (res.amortization / income / scaleMax) * barW;

  let cx2 = padL;
  const clipW = x => Math.max(0, Math.min(padL + barW, x));
  const drawSeg = (w, fill) => {
    const end = clipW(cx2 + w);
    const drawW = end - cx2;
    if (drawW > 0.5) {
      nodes.push(svgEl('rect', { x: cx2, y: y2, width: drawW, height: h2, fill }));
    }
    cx2 = end;
  };
  drawSeg(segInt, res.incomePass ? '#234d3e' : '#a63429');
  drawSeg(segMaint, res.incomePass ? '#5c8374' : '#c25247');
  drawSeg(segAmort, '#c4872c');

  // 33.3% ceiling line
  const limX = padL + ((1 / 3) / scaleMax) * barW;
  nodes.push(svgEl('line', { x1: limX, y1: y2 - 5, x2: limX, y2: y2 + h2 + 5, stroke: '#a63429', 'stroke-width': 2 }));
  nodes.push(svgEl('text', { x: limX, y: y2 + h2 + 17, 'text-anchor': 'middle', fill: '#a63429', 'font-size': 11, 'font-weight': 700 },
    code === 'de' ? '33,3 % Max.' : '33.3% Max'));

  // Ratio tag at bar end
  const ratioLabel = formatPct(res.ratio, code);
  const tagX = Math.min(padL + barW - 4, Math.max(padL + 36, cx2 + 6));
  const anchor = cx2 + 48 > padL + barW ? 'end' : 'start';
  const fillCol = anchor === 'end' ? '#fffef9' : '#1f2622';
  nodes.push(svgEl('text', {
    x: anchor === 'end' ? cx2 - 6 : tagX,
    y: y2 + 17,
    'text-anchor': anchor,
    fill: fillCol,
    'font-size': 12,
    'font-weight': 700
  }, ratioLabel));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateMortgage(state);
  state = res.config;

  // Hero card
  const pill = el('statusPill');
  const statusMap = {
    pass: t.statusPass,
    near: t.statusNear,
    fail: t.statusFail
  };
  pill.dataset.status = res.status;
  pill.textContent = statusMap[res.status];

  el('ratioValue').textContent = formatPct(res.ratio, code);
  el('annualCostValue').textContent = formatChf(res.totalAnnualCost);
  el('monthlyCostSub').textContent = t.monthlyCostSub.replace('{mo}', formatChfNum(res.monthlyCost));
  el('minIncomeValue').textContent = formatChf(res.requiredGrossIncome);

  const gapEl = el('incomeGapSub');
  if (res.incomeShortfall > 0) {
    gapEl.textContent = (code === 'de' ? 'Fehlt: ' : 'Short: ') + formatChf(res.incomeShortfall);
  } else {
    const headroom = res.config.grossIncome - res.requiredGrossIncome;
    gapEl.textContent = (code === 'de' ? 'Reserve: +' : 'Buffer: +') + formatChf(headroom);
  }

  el('maxPriceValue').textContent = formatChf(res.maxAffordable.maxPrice);
  const bottleneckMap = {
    income: t.bottleneckIncome,
    hardEquity: t.bottleneckHard,
    totalEquity: t.bottleneckEquity
  };
  el('maxPriceBottleneck').textContent = bottleneckMap[res.maxAffordable.bottleneck];

  // Equity hints & validation banner
  const hardPctStr = (res.hardEquityRatio * 100).toFixed(1);
  const pkPctStr = (res.pillar2Ratio * 100).toFixed(1);
  const totalPctStr = (res.totalEquityRatio * 100).toFixed(1);
  el('hardHint').textContent = t.hardEquityHint.replace('{pct}', code === 'de' ? hardPctStr.replace('.', ',') : hardPctStr);
  el('pkHint').textContent = t.pillar2Hint.replace('{pct}', code === 'de' ? pkPctStr.replace('.', ',') : pkPctStr);

  const banner = el('equityBanner');
  if (!res.hardEquityPass) {
    banner.dataset.ok = 'false';
    banner.textContent = t.equityFailHard.replace('{gap}', formatChfNum(res.hardEquityShortfall));
  } else if (!res.totalEquityPass) {
    banner.dataset.ok = 'false';
    banner.textContent = t.equityFailTotal.replace('{gap}', formatChfNum(res.totalEquityShortfall));
  } else if (res.pillar2ExceedsTenPct) {
    banner.dataset.ok = 'warn';
    banner.textContent = t.pillar2Note;
  } else {
    banner.dataset.ok = 'true';
    banner.textContent = t.equityPass
      .replace('{pct}', code === 'de' ? totalPctStr.replace('.', ',') : totalPctStr)
      .replace('{hard}', code === 'de' ? hardPctStr.replace('.', ',') : hardPctStr)
      .replace('{pk}', code === 'de' ? pkPctStr.replace('.', ',') : pkPctStr);
  }

  // Breakdown grid
  const ltvPct = (res.ltvRatio * 100).toFixed(1);
  el('bdMortgageLabel').textContent = t.bdMortgage.replace('{ltv}', code === 'de' ? ltvPct.replace('.', ',') : ltvPct);
  el('bdMortgage').textContent = formatChf(res.mortgage);
  el('bdMortgageSplit').textContent = t.bdMortgageSplit
    .replace('{m1}', formatChf(res.firstMortgage))
    .replace('{m2}', formatChf(res.secondMortgage));

  const rateStr = (res.config.imputedRate * 100).toFixed(1);
  el('bdInterestLabel').textContent = t.bdInterest.replace('{rate}', code === 'de' ? rateStr.replace('.', ',') : rateStr);
  el('bdInterest').textContent = formatChf(res.imputedInterest);
  el('bdMaintenance').textContent = formatChf(res.maintenance);
  el('bdAmortLabel').textContent = t.bdAmort.replace('{yrs}', String(res.config.amortYears));
  el('bdAmort').textContent = formatChf(res.amortization);

  // Sync inputs without overwriting active typing
  const syncField = (inputId, val) => {
    const node = el(inputId);
    if (node && document.activeElement !== node) node.value = String(val);
  };
  syncField('price', state.price);
  syncField('hardEquity', state.hardEquity);
  syncField('pillar2', state.pillar2);
  syncField('income', state.grossIncome);
  el('priceRange').value = String(Math.min(3000000, Math.max(300000, state.price)));
  el('incomeRange').value = String(Math.min(500000, Math.max(60000, state.grossIncome)));

  // Help dialog toggle buttons
  for (const btn of document.querySelectorAll('[data-rate]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.rate) === state.imputedRate));
  }
  for (const btn of document.querySelectorAll('[data-amort]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.amort) === state.amortYears));
  }

  renderGauge(res, code);
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

// Price events
el('priceDown').onclick = () => updateState({ price: state.price - 25000 });
el('priceUp').onclick = () => updateState({ price: state.price + 25000 });
el('price').oninput = () => {
  const v = Number(el('price').value);
  if (Number.isFinite(v) && v >= 100000) updateState({ price: v });
};
el('price').onblur = () => { el('price').value = String(state.price); };
el('priceRange').oninput = () => updateState({ price: Number(el('priceRange').value) });

// Hard equity events
el('hardDown').onclick = () => updateState({ hardEquity: Math.max(0, state.hardEquity - 10000) });
el('hardUp').onclick = () => updateState({ hardEquity: state.hardEquity + 10000 });
el('hardEquity').oninput = () => {
  const v = Number(el('hardEquity').value);
  if (Number.isFinite(v) && v >= 0) updateState({ hardEquity: v });
};
el('hardEquity').onblur = () => { el('hardEquity').value = String(state.hardEquity); };

// Pillar 2 events
el('pkDown').onclick = () => updateState({ pillar2: Math.max(0, state.pillar2 - 10000) });
el('pkUp').onclick = () => updateState({ pillar2: state.pillar2 + 10000 });
el('pillar2').oninput = () => {
  const v = Number(el('pillar2').value);
  if (Number.isFinite(v) && v >= 0) updateState({ pillar2: v });
};
el('pillar2').onblur = () => { el('pillar2').value = String(state.pillar2); };

// Gross income events
el('incomeDown').onclick = () => updateState({ grossIncome: Math.max(20000, state.grossIncome - 5000) });
el('incomeUp').onclick = () => updateState({ grossIncome: state.grossIncome + 5000 });
el('income').oninput = () => {
  const v = Number(el('income').value);
  if (Number.isFinite(v) && v >= 20000) updateState({ grossIncome: v });
};
el('income').onblur = () => { el('income').value = String(state.grossIncome); };
el('incomeRange').oninput = () => updateState({ grossIncome: Number(el('incomeRange').value) });

// Underwriting toggles in Help dialog
for (const btn of document.querySelectorAll('[data-rate]')) {
  btn.onclick = () => updateState({ imputedRate: Number(btn.dataset.rate) });
}
for (const btn of document.querySelectorAll('[data-amort]')) {
  btn.onclick = () => updateState({ amortYears: Number(btn.dataset.amort) });
}

// Share result (R053: high-motivation main-page share button)
el('share').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateMortgage(state);
  const statusMap = { pass: t.statusPass, near: t.statusNear, fail: t.statusFail };
  const summary = t.summaryTemplate
    .replace('{status}', statusMap[res.status])
    .replace('{price}', formatChfNum(state.price))
    .replace('{equity}', formatChfNum(res.totalEquity))
    .replace('{eqPct}', (res.totalEquityRatio * 100).toFixed(1))
    .replace('{hardPct}', (res.hardEquityRatio * 100).toFixed(1))
    .replace('{pkPct}', (res.pillar2Ratio * 100).toFixed(1))
    .replace('{mortgage}', formatChfNum(res.mortgage))
    .replace('{ltv}', (res.ltvRatio * 100).toFixed(1))
    .replace('{income}', formatChfNum(state.grossIncome))
    .replace('{ratio}', (res.ratio * 100).toFixed(1))
    .replace('{cost}', formatChfNum(res.totalAnnualCost))
    .replace('{int}', formatChfNum(res.imputedInterest))
    .replace('{maint}', formatChfNum(res.maintenance))
    .replace('{amort}', formatChfNum(res.amortization));
  const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
  const payload = url ? `${summary}\n${url}` : summary;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(url ? { title: t.appTitle, text: summary, url } : { title: t.appTitle, text: summary });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(payload);
      showToast(t.shareCopied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = payload;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.shareCopied : t.shareFailed);
  } catch {
    showToast(t.shareFailed);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
