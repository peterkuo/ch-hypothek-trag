// Non-destructive storage migration, bidirectional rollback drill, and domain mutation checks.
// Run: node tools/migration-drill.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDescriptor } from './calculator-kit/runtime/validate.mjs';
import { parseStrictInputNumber } from './calculator-kit/runtime/numeric.mjs';
import { selectRuleSetByDate } from './calculator-kit/runtime/calendar.mjs';

const require = createRequire(import.meta.url);
const calc = require('../calc.js');
const descriptor = JSON.parse(readFileSync(new URL('./calculator-kit/descriptor.json', import.meta.url), 'utf8'));

function createMemoryStorage(initial = {}) {
  const m = new Map(Object.entries(initial));
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(String(k), String(v)); },
    removeItem: k => { m.delete(k); }
  };
}

// 1. Bidirectional Upgrade -> Edit v2 -> Rollback v1 -> Edit v1 -> Re-upgrade v2
const v1Key = calc.STORAGE_KEYS.stateV1;
const v2Key = calc.STORAGE_KEYS.stateV2;
const initialV1 = {
  schemaVersion: 1,
  price: 1150000,
  hardEquity: 150000,
  pillar2: 85000,
  grossIncome: 195000,
  imputedRate: 0.05,
  amortYears: 15
};
const store = createMemoryStorage({ [v1Key]: JSON.stringify(initialV1) });

// Upgrade
const parsedV1 = JSON.parse(store.getItem(v1Key));
const upgradedV2 = calc.migrateV1ToV2(parsedV1);
assert.equal(calc.isValidStateV2(upgradedV2), true);
store.setItem(v2Key, JSON.stringify(upgradedV2));

// Edit in v2
const editedV2 = {
  ...upgradedV2,
  inputs: { ...upgradedV2.inputs, price: '1300000', imputedRateBps: '450', amortYears: '10' },
  preferences: { imputedRate: 0.045, amortYears: 10 }
};
assert.equal(calc.isValidStateV2(editedV2), true);
store.setItem(v2Key, JSON.stringify(editedV2));

// Project back to v1 (lossless required)
const rollback = calc.projectV2ToV1(editedV2);
assert.equal(rollback.lossless, true);
store.setItem(v1Key, JSON.stringify(rollback.v1State));
store.removeItem(v2Key);

// Simulate edit on older v1 app
const postRollbackV1 = { ...JSON.parse(store.getItem(v1Key)), grossIncome: 225000 };
store.setItem(v1Key, JSON.stringify(postRollbackV1));

// Re-upgrade to v2 and confirm full preservation
const reUpgradedV2 = calc.migrateV1ToV2(JSON.parse(store.getItem(v1Key)));
assert.equal(calc.isValidStateV2(reUpgradedV2), true);
assert.equal(reUpgradedV2.inputs.price, '1300000');
assert.equal(reUpgradedV2.inputs.grossIncome, '225000');
assert.equal(reUpgradedV2.inputs.imputedRateBps, '450');
assert.equal(reUpgradedV2.inputs.amortYears, '10');

// Reject corrupt / future v2 cleanly without silent overwrite
const corruptProj = calc.projectV2ToV1({ schemaVersion: 99, inputs: {} });
assert.equal(corruptProj.lossless, false);
assert.equal(calc.isValidStateV2({ schemaVersion: 2, inputs: { price: '-1' } }), false);

// 2. Deliberate Domain Mutation Suite (must catch 100% of injected faults)
const mutations = [];
const expectCaught = (id, cleanFn, mutantFn) => {
  cleanFn();
  let failed = false;
  try { mutantFn(); } catch { failed = true; }
  assert.equal(failed, true, `Mutation ${id} survived!`);
  mutations.push(id);
};

// M1: 10% hard equity cliff >= vs >
expectCaught('M1-hard-equity-cliff-strict-gt',
  () => {
    const ok = createCalculatorEngine(descriptor).evaluate({
      price: '1000000.00', hardEquity: '100000.00', pillar2: '100000.00',
      grossIncome: '180000.00', imputedRateBps: '500', amortYears: '15'
    }, { evaluationDate: '2026-06-01' });
    assert.equal(ok.snapshot.outputs.hardEquityPass, true);
  },
  () => {
    const m = structuredClone(descriptor);
    m.nodes.find(n => n.id === 'hardEquityPass').op = 'logic.gt';
    const r = createCalculatorEngine(m).evaluate({
      price: '1000000.00', hardEquity: '100000.00', pillar2: '100000.00',
      grossIncome: '180000.00', imputedRateBps: '500', amortYears: '15'
    }, { evaluationDate: '2026-06-01' });
    assert.equal(r.snapshot.outputs.hardEquityPass, true);
  }
);

// M2: 20% total equity cliff >= vs >
expectCaught('M2-total-equity-cliff-strict-gt',
  () => {
    const ok = createCalculatorEngine(descriptor).evaluate({
      price: '1000000.00', hardEquity: '120000.00', pillar2: '80000.00',
      grossIncome: '180000.00', imputedRateBps: '500', amortYears: '15'
    }, { evaluationDate: '2026-06-01' });
    assert.equal(ok.snapshot.outputs.totalEquityPass, true);
  },
  () => {
    const m = structuredClone(descriptor);
    m.nodes.find(n => n.id === 'totalEquityPass').op = 'logic.gt';
    const r = createCalculatorEngine(m).evaluate({
      price: '1000000.00', hardEquity: '120000.00', pillar2: '80000.00',
      grossIncome: '180000.00', imputedRateBps: '500', amortYears: '15'
    }, { evaluationDate: '2026-06-01' });
    assert.equal(r.snapshot.outputs.totalEquityPass, true);
  }
);

// M3: Stale year ruleSet rejected on 2027-01-01
expectCaught('M3-stale-year-fallback',
  () => assert.equal(selectRuleSetByDate(descriptor.ruleSets, '2026-12-31').status, 'ok'),
  () => assert.equal(selectRuleSetByDate(descriptor.ruleSets, '2027-01-01').status, 'ok')
);

// M4: Negative price rejected
expectCaught('M4-negative-amount-rejected',
  () => assert.equal(parseStrictInputNumber("1'000'000.00", { digits: 2, decimal: '.', group: "'", signed: false }).status, 'ok'),
  () => assert.equal(parseStrictInputNumber('-100000.00', { digits: 2, decimal: '.', group: "'", signed: false }).status, 'ok')
);

// M5: Cyclic DAG rejected
expectCaught('M5-dag-cycle-rejected',
  () => assert.equal(validateDescriptor(descriptor).valid, true),
  () => {
    const m = structuredClone(descriptor);
    m.nodes.push(
      { id: 'c1', op: 'math.add', args: ['$n.c2', { int: '1' }] },
      { id: 'c2', op: 'math.add', args: ['$n.c1', { int: '1' }] }
    );
    assert.equal(validateDescriptor(m).valid, true);
  }
);

// M6: Exact 1/3 boundary <= vs <
expectCaught('M6-one-third-cap-strict-lt',
  () => {
    const ok = createCalculatorEngine(descriptor).evaluate({
      price: '1000000.00', hardEquity: '400000.00', pillar2: '0.00',
      grossIncome: '120000.00', imputedRateBps: '500', amortYears: '15'
    }, { evaluationDate: '2026-06-01' });
    assert.equal(ok.snapshot.outputs.incomePass, true);
  },
  () => {
    const m = structuredClone(descriptor);
    m.nodes.find(n => n.id === 'incomePass').op = 'logic.lt';
    const r = createCalculatorEngine(m).evaluate({
      price: '1000000.00', hardEquity: '400000.00', pillar2: '0.00',
      grossIncome: '120000.00', imputedRateBps: '500', amortYears: '15'
    }, { evaluationDate: '2026-06-01' });
    assert.equal(r.snapshot.outputs.incomePass, true);
  }
);

console.log(JSON.stringify({ ok: true, rollbackDrill: 'passed', mutationsCaught: mutations.length, mutations }, null, 2));
