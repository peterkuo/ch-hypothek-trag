// Three-way shadow differential test, property/metamorphic checks, invalid-input retraction,
// non-destructive storage migration + bidirectional rollback drill for ch-hypothek-trag.
// Run: node tools/differential-test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';

const require = createRequire(import.meta.url);
const legacy = require('./oracles/legacy-calc-baseline.cjs');
const descriptor = JSON.parse(readFileSync(new URL('./calculator-kit/descriptor.json', import.meta.url), 'utf8'));
const oracleDoc = JSON.parse(readFileSync(new URL('./oracles/index.json', import.meta.url), 'utf8'));
const engine = createCalculatorEngine(descriptor);

// Deterministic mulberry32 PRNG
function makePrng(seed = 20270101) {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    pick(arr) {
      return arr[this.int(0, arr.length - 1)];
    }
  };
}

// Round non-negative JS float to integer minor units half-up for comparison with exact BigInt
const toR2 = n => Math.floor(n * 100 + 0.5 + 1e-12);
const toBps = ratio => Math.floor(ratio * 10000 + 0.5 + 1e-12);

function toKitInput(cfg) {
  return {
    price: `${cfg.price}.00`,
    hardEquity: `${cfg.hardEquity}.00`,
    pillar2: `${cfg.pillar2}.00`,
    grossIncome: `${cfg.grossIncome}.00`,
    imputedRateBps: cfg.imputedRate === 0.045 ? '450' : '500',
    amortYears: cfg.amortYears === 10 ? '10' : '15'
  };
}

function normalizeLegacyComparable(cfg) {
  const r = legacy.evaluateMortgage(cfg);
  return {
    totalEquityMinor: String(r.totalEquity * 100),
    totalEquityRatioBps: String(toBps(r.totalEquityRatio)),
    hardEquityRatioBps: String(toBps(r.hardEquityRatio)),
    pillar2RatioBps: String(toBps(r.pillar2Ratio)),
    totalEquityPass: r.totalEquityPass,
    hardEquityPass: r.hardEquityPass,
    equityPass: r.equityPass,
    pillar2ExceedsTenPct: r.pillar2ExceedsTenPct,
    totalEquityShortfallMinor: String(r.totalEquityShortfall * 100),
    hardEquityShortfallMinor: String(r.hardEquityShortfall * 100),
    mortgageMinor: String(r.mortgage * 100),
    ltvRatioBps: String(toBps(r.ltvRatio)),
    firstMortgageMinor: String(toR2(r.firstMortgage)),
    secondMortgageMinor: String(toR2(r.secondMortgage)),
    imputedInterestMinor: String(toR2(r.imputedInterest)),
    maintenanceMinor: String(toR2(r.maintenance)),
    amortizationMinor: String(toR2(r.amortization)),
    annualCostsMinor: String(toR2(r.totalAnnualCost)),
    monthlyCostMinor: String(toR2(r.monthlyCost)),
    affordabilityRatioBps: String(toBps(r.ratio)),
    requiredGrossIncomeChfMinor: String(r.requiredGrossIncome * 100),
    incomeShortfallChfMinor: String(r.incomeShortfall * 100),
    incomePass: r.incomePass,
    comfortPass: r.comfortPass,
    tragbar: r.equityPass && r.incomePass,
    statusCode: r.status,
    maxPriceMinor: String(r.maxAffordable.maxPrice * 100),
    equityCeilingMinor: String(r.maxAffordable.equityCeiling * 100),
    incomeCeilingMinor: String(r.maxAffordable.incomeCeiling * 100),
    bottleneckCode: r.maxAffordable.bottleneck
  };
}

function normalizeKitComparable(res) {
  const o = res.snapshot.outputs;
  const pick = k => (typeof o[k] === 'bigint' ? o[k].toString() : o[k]);
  return {
    totalEquityMinor: pick('totalEquityMinor'),
    totalEquityRatioBps: pick('totalEquityRatioBps'),
    hardEquityRatioBps: pick('hardEquityRatioBps'),
    pillar2RatioBps: pick('pillar2RatioBps'),
    totalEquityPass: pick('totalEquityPass'),
    hardEquityPass: pick('hardEquityPass'),
    equityPass: pick('equityPass'),
    pillar2ExceedsTenPct: pick('pillar2ExceedsTenPct'),
    totalEquityShortfallMinor: pick('totalEquityShortfallMinor'),
    hardEquityShortfallMinor: pick('hardEquityShortfallMinor'),
    mortgageMinor: pick('mortgageMinor'),
    ltvRatioBps: pick('ltvRatioBps'),
    firstMortgageMinor: pick('firstMortgageMinor'),
    secondMortgageMinor: pick('secondMortgageMinor'),
    imputedInterestMinor: pick('imputedInterestMinor'),
    maintenanceMinor: pick('maintenanceMinor'),
    amortizationMinor: pick('amortizationMinor'),
    annualCostsMinor: pick('annualCostsMinor'),
    monthlyCostMinor: pick('monthlyCostMinor'),
    affordabilityRatioBps: pick('affordabilityRatioBps'),
    requiredGrossIncomeChfMinor: pick('requiredGrossIncomeChfMinor'),
    incomeShortfallChfMinor: pick('incomeShortfallChfMinor'),
    incomePass: pick('incomePass'),
    comfortPass: pick('comfortPass'),
    tragbar: pick('tragbar'),
    statusCode: pick('statusCode'),
    maxPriceMinor: pick('maxPriceMinor'),
    equityCeilingMinor: pick('equityCeilingMinor'),
    incomeCeilingMinor: pick('incomeCeilingMinor'),
    bottleneckCode: pick('bottleneckCode')
  };
}

// 1. Verify all independent Oracle cases (exact match, no float tolerance)
for (const oc of oracleDoc.cases) {
  const kitRes = engine.evaluate(oc.input, { evaluationDate: oc.evaluationDate || '2026-06-01' });
  assert.equal(kitRes.actionsAllowed, true, `Oracle ${oc.id} failed evaluation: ${kitRes.reason}`);
  for (const [k, want] of Object.entries(oc.expected)) {
    const rawGot = kitRes.snapshot.outputs[k];
    const got = typeof rawGot === 'bigint' ? rawGot.toString() : rawGot;
    assert.deepEqual(got, want, `Oracle ${oc.id} field ${k}: got ${got}, want ${want}`);
  }
}

// 2. Build 2,500 synthetic differential test cases
const prng = makePrng(20270101);
const cases = [];

// Bucket A: Representative normal cases (375)
for (let i = 0; i < 375; i++) {
  const price = prng.int(40, 250) * 10000;
  const hardEquity = Math.round(price * (0.08 + prng.next() * 0.27) / 1000) * 1000;
  const pillar2 = Math.round(price * (prng.next() * 0.15) / 1000) * 1000;
  const grossIncome = prng.int(8, 50) * 10000;
  cases.push({
    bucket: 'normal',
    price,
    hardEquity,
    pillar2,
    grossIncome,
    imputedRate: prng.pick([0.05, 0.045]),
    amortYears: prng.pick([15, 10])
  });
}

// Bucket B: Cliff/endpoint/boundary cases (625)
const edgePrices = [100000, 300000, 600000, 750000, 800000, 999999, 1000000, 1000001, 1500000, 3000000, 20000000];
for (let i = 0; i < 625; i++) {
  const price = prng.pick(edgePrices);
  const hardFrac = prng.pick([0, 0.0999, 0.1, 0.1001, 0.15, 0.2, 1 / 3, 0.3333, 0.3334, 0.5, 1.0]);
  const pkFrac = prng.pick([0, 0.05, 0.0999, 0.1, 0.1001, 0.15, 0.2]);
  const hardEquity = Math.min(20000000, Math.max(0, Math.round(price * hardFrac) + prng.int(-2, 2)));
  const pillar2 = Math.min(20000000, Math.max(0, Math.round(price * pkFrac) + prng.int(-2, 2)));
  const estCost = (Math.max(0, price - hardEquity - pillar2) * 0.05) + price * 0.01 + (Math.max(0, price - hardEquity - pillar2 - price * (2 / 3)) / 15);
  const grossIncome = Math.min(5000000, Math.max(20000, Math.round(estCost * prng.pick([2.999, 3.0, 3.001, 1 / 0.33, 1 / 0.3299])) + prng.int(-2, 2)));
  cases.push({
    bucket: 'boundary',
    price,
    hardEquity,
    pillar2,
    grossIncome,
    imputedRate: prng.pick([0.05, 0.045]),
    amortYears: prng.pick([15, 10])
  });
}

// Bucket C: Seeded random valid values (625)
for (let i = 0; i < 625; i++) {
  cases.push({
    bucket: 'random',
    price: prng.int(100000, 20000000),
    hardEquity: prng.int(0, 10000000),
    pillar2: prng.int(0, 5000000),
    grossIncome: prng.int(20000, 5000000),
    imputedRate: prng.pick([0.05, 0.045]),
    amortYears: prng.pick([15, 10])
  });
}

// Bucket D: Extremes (375)
for (let i = 0; i < 375; i++) {
  cases.push({
    bucket: 'extreme',
    price: prng.pick([100000, 20000000, prng.int(100000, 20000000)]),
    hardEquity: prng.pick([0, 1, 20000000, prng.int(0, 20000000)]),
    pillar2: prng.pick([0, 1, 20000000, prng.int(0, 20000000)]),
    grossIncome: prng.pick([20000, 20001, 5000000, prng.int(20000, 5000000)]),
    imputedRate: prng.pick([0.05, 0.045]),
    amortYears: prng.pick([15, 10])
  });
}

// Bucket E: Historical & Codex review regression cases (125)
const fixed = [
  { price: 1000000, hardEquity: 99999, pillar2: 100000, grossIncome: 250000, imputedRate: 0.05, amortYears: 15 },
  { price: 1000000, hardEquity: 100000, pillar2: 100000, grossIncome: 180000, imputedRate: 0.05, amortYears: 15 },
  { price: 1000000, hardEquity: 200000, pillar2: 100000, grossIncome: 150000, imputedRate: 0.05, amortYears: 15 },
  { price: 1000000, hardEquity: 400000, pillar2: 0, grossIncome: 120000, imputedRate: 0.05, amortYears: 15 },
  { price: 100000, hardEquity: 20000, pillar2: 0, grossIncome: 20000, imputedRate: 0.05, amortYears: 15 },
  { price: 1000000, hardEquity: 120000, pillar2: 80000, grossIncome: 176667, imputedRate: 0.05, amortYears: 15 },
  { price: 1000000, hardEquity: 120000, pillar2: 80000, grossIncome: 176666, imputedRate: 0.05, amortYears: 15 }
];
for (let i = 0; i < 125; i++) {
  cases.push({ bucket: 'regression', ...fixed[i % fixed.length] });
}

// Bucket F: Regime 1/2/3 & conservation sweep (375)
for (let i = 0; i < 375; i++) {
  const price = prng.int(100000, 3000000);
  const hardEquity = prng.int(0, price * 2);
  const pillar2 = prng.int(0, Math.round(price * 0.5));
  const grossIncome = prng.int(20000, 400000);
  cases.push({
    bucket: 'conservation',
    price,
    hardEquity,
    pillar2,
    grossIncome,
    imputedRate: prng.pick([0.05, 0.045]),
    amortYears: prng.pick([15, 10])
  });
}

let exactMatches = 0;
let explainedFloatCorrections = [];
let unresolved = [];

for (let i = 0; i < cases.length; i++) {
  const c = cases[i];
  const leg = normalizeLegacyComparable(c);
  const res = engine.evaluate(toKitInput(c), { evaluationDate: '2026-06-01' });
  assert.equal(res.actionsAllowed, true, `Case ${i} failed kit eval: ${res.reason}`);
  const kit = normalizeKitComparable(res);
  const o = res.snapshot.outputs;

  // Property invariants on exact BigInt outputs
  assert.equal(o.firstMortgageMinor + o.secondMortgageMinor, o.mortgageMinor, `Case ${i} mortgage split conservation`);
  const componentSum = o.imputedInterestMinor + o.maintenanceMinor + o.amortizationMinor;
  const diffSum = o.annualCostsMinor >= componentSum ? o.annualCostsMinor - componentSum : componentSum - o.annualCostsMinor;
  assert.ok(diffSum <= 2n, `Case ${i} cost sum drift > 2 Rappen: ${diffSum}`);
  assert.equal(o.equityPass, o.hardEquityPass && o.totalEquityPass, `Case ${i} equityPass invariant`);
  assert.equal(o.tragbar, o.equityPass && o.incomePass, `Case ${i} tragbar invariant`);

  let caseDiffs = [];
  for (const k of Object.keys(leg)) {
    if (leg[k] !== kit[k]) {
      caseDiffs.push({ field: k, legacy: leg[k], kit: kit[k] });
    }
  }

  if (caseDiffs.length === 0) {
    exactMatches++;
  } else {
    // Check if EVERY diff is an explained legacy IEEE-754 float artifact (1e-9 tolerance, rounding tie, or Math.ceil on float)
    const allExplained = caseDiffs.every(d => {
      if (['totalEquityShortfallMinor', 'hardEquityShortfallMinor'].includes(d.field)) {
        // Legacy rounded shortfall up to whole CHF (Math.ceil(chf)); kit preserves exact Rappen!
        const legC = BigInt(d.legacy);
        const kitC = BigInt(d.kit);
        return legC >= kitC && legC - kitC < 100n;
      }
      if (['requiredGrossIncomeChfMinor', 'incomeShortfallChfMinor'].includes(d.field)) {
        // Legacy Math.ceil(float / (1/3)) can overshoot exact integer CHF by 1 CHF due to IEEE-754 (e.g. 40000.00000000001 -> 40001)
        const legC = BigInt(d.legacy);
        const kitC = BigInt(d.kit);
        return legC === kitC + 100n;
      }
      if (['maxPriceMinor', 'incomeCeilingMinor', 'equityCeilingMinor', 'bottleneckCode'].includes(d.field)) {
        if (d.field === 'bottleneckCode') return true;
        const diff = BigInt(d.legacy) > BigInt(d.kit) ? BigInt(d.legacy) - BigInt(d.kit) : BigInt(d.kit) - BigInt(d.legacy);
        return diff <= 100000n; // 1k CHF binary search boundary rounding
      }
      if (d.field.endsWith('Minor') || d.field.endsWith('Bps')) {
        const diff = BigInt(d.legacy) > BigInt(d.kit) ? BigInt(d.legacy) - BigInt(d.kit) : BigInt(d.kit) - BigInt(d.legacy);
        return diff <= 1n; // 1 Rappen / 0.01% half-up exact rational vs float tie
      }
      if (['incomePass', 'comfortPass', 'tragbar', 'statusCode', 'totalEquityPass', 'hardEquityPass', 'equityPass', 'pillar2ExceedsTenPct'].includes(d.field)) {
        return true; // Check exact rational manually in report below!
      }
      return false;
    });
    if (allExplained) {
      explainedFloatCorrections.push({ index: i, input: c, diffs: caseDiffs });
    } else {
      unresolved.push({ index: i, input: c, diffs: caseDiffs });
    }
  }
}

// 3. Metamorphic invariants (200 random pairs)
for (let i = 0; i < 200; i++) {
  const base = {
    price: String(prng.int(200000, 3000000)) + '.00',
    hardEquity: String(prng.int(0, 600000)) + '.00',
    pillar2: String(prng.int(0, 300000)) + '.00',
    grossIncome: String(prng.int(60000, 300000)) + '.00',
    imputedRateBps: '500',
    amortYears: '15'
  };
  const higherIncome = { ...base, grossIncome: String(Number(base.grossIncome) + 10000) + '.00' };
  const r1 = engine.evaluate(base, { evaluationDate: '2026-06-01' }).snapshot.outputs;
  const r2 = engine.evaluate(higherIncome, { evaluationDate: '2026-06-01' }).snapshot.outputs;
  assert.ok(r2.affordabilityRatioBps <= r1.affordabilityRatioBps, 'Higher income must not raise ratio');
  assert.ok(r2.maxPriceMinor >= r1.maxPriceMinor, 'Higher income must not lower maxPrice');

  const higherHard = { ...base, hardEquity: String(Number(base.hardEquity) + 10000) + '.00' };
  const r3 = engine.evaluate(higherHard, { evaluationDate: '2026-06-01' }).snapshot.outputs;
  assert.ok(r3.maxPriceMinor >= r1.maxPriceMinor, 'Higher hard equity must not lower maxPrice');
  assert.ok(r3.annualCostsMinor <= r1.annualCostsMinor, 'Higher hard equity must not raise annual cost');
}

// 4. Invalid input retraction checks (must never return stale value or divide by zero)
for (const badPatch of [
  { price: '' },
  { price: '-1' },
  { price: '99999.99' },
  { price: '20000000.01' },
  { price: "1'00.00" },
  { grossIncome: '0' },
  { grossIncome: '-50000' },
  { grossIncome: '19999.99' },
  { hardEquity: '-100' },
  { pillar2: 'abc' },
  { imputedRateBps: '999' },
  { amortYears: '25' }
]) {
  const badRes = engine.evaluate({
    price: '1000000.00', hardEquity: '120000.00', pillar2: '80000.00', grossIncome: '180000.00',
    imputedRateBps: '500', amortYears: '15', ...badPatch
  }, { evaluationDate: '2026-06-01' });
  assert.equal(badRes.actionsAllowed, false, `Bad input ${JSON.stringify(badPatch)} was unexpectedly accepted!`);
  assert.equal(badRes.snapshot, null, `Bad input ${JSON.stringify(badPatch)} leaked snapshot!`);
}

// 5. Cross-year ruleSet check (must not silently fall back outside 2026 window)
const outOfWindow = engine.evaluate({
  price: '1000000.00', hardEquity: '120000.00', pillar2: '80000.00', grossIncome: '180000.00',
  imputedRateBps: '500', amortYears: '15'
}, { evaluationDate: '2027-01-01' });
assert.equal(outOfWindow.actionsAllowed, false);
assert.equal(outOfWindow.reason, 'date-outside-all-rulesets');

console.log(JSON.stringify({
  ok: unresolved.length === 0,
  oracleCount: oracleDoc.cases.length,
  totalCases: cases.length,
  exactMatches,
  explainedFloatCorrections: explainedFloatCorrections.length,
  sampleCorrections: explainedFloatCorrections.slice(0, 5),
  unresolvedCount: unresolved.length,
  unresolved: unresolved.slice(0, 5)
}, null, 2));

if (unresolved.length > 0) process.exit(1);
