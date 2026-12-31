'use strict';
// Single-engine adapter for ch-hypothek-trag backed by CalculatorKit + CalculatorDescriptor.
// Preserves full backward compatibility with the TragCalc public API while executing
// 100% of statutory calculations in exact BigInt minor units (Rappen / basis points).
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.TragCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, (root) => {
  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('ch-hypothek-trag: calc-kit.js and calc-descriptor.js must load before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const MIN_EQUITY_RATIO = 0.20;
  const MIN_HARD_EQUITY_RATIO = 0.10;
  const FIRST_MORTGAGE_CAP_RATIO = 2 / 3;
  const MAINTENANCE_RATE = 0.01;
  const MAX_INCOME_RATIO = 1 / 3;
  const COMFORT_INCOME_RATIO = 0.33;
  const DEFAULT_EVAL_DATE = '2026-06-01';

  const LAW_META = Object.freeze({
    region: 'CH',
    jurisdiction: 'CH-National',
    taxYear: '2026',
    effectiveFrom: '2026-01-01',
    effectiveTo: '2026-12-31',
    reviewDue: '2027-01-15',
    authority: 'FINMA / Swiss Bankers Association (SBA)',
    officialUrl: 'https://www.finma.ch/en/',
    checkedAt: '2026-12-31',
    timeZone: 'Europe/Zurich'
  });

  const STORAGE_KEYS = Object.freeze({
    stateV1: 'ch-hypothek-trag.state.v1',
    stateV2: 'ch-hypothek-trag.state.v2',
    language: 'ch-hypothek-trag.language'
  });

  const LIMITS = Object.freeze({
    priceMin: 100000,
    priceMax: 20000000,
    equityMin: 0,
    equityMax: 20000000,
    incomeMin: 20000,
    incomeMax: 5000000
  });

  const DEFAULTS = Object.freeze({
    schemaVersion: 1,
    price: 1000000,
    hardEquity: 120000,
    pillar2: 80000,
    grossIncome: 180000,
    imputedRate: 0.05,
    amortYears: 15
  });

  function clamp(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function normalizeConfig(raw = {}) {
    const obj = raw && typeof raw === 'object' ? raw : {};
    const price = Math.round(clamp(obj.price, LIMITS.priceMin, LIMITS.priceMax, DEFAULTS.price));
    const hardEquity = Math.round(clamp(obj.hardEquity, LIMITS.equityMin, LIMITS.equityMax, DEFAULTS.hardEquity));
    const pillar2 = Math.round(clamp(obj.pillar2, LIMITS.equityMin, LIMITS.equityMax, DEFAULTS.pillar2));
    const grossIncome = Math.round(clamp(obj.grossIncome, LIMITS.incomeMin, LIMITS.incomeMax, DEFAULTS.grossIncome));
    const imputedRate = Number(obj.imputedRate) === 0.045 ? 0.045 : 0.05;
    const amortYears = Number(obj.amortYears) === 10 ? 10 : 15;
    return {
      schemaVersion: 1,
      price,
      hardEquity,
      pillar2,
      grossIncome,
      imputedRate,
      amortYears
    };
  }

  function toDescriptorInput(cfg) {
    return {
      price: String(cfg.price),
      hardEquity: String(cfg.hardEquity),
      pillar2: String(cfg.pillar2),
      grossIncome: String(cfg.grossIncome),
      imputedRateBps: cfg.imputedRate === 0.045 ? '450' : '500',
      amortYears: cfg.amortYears === 10 ? '10' : '15'
    };
  }

  function minorToMajor(val) {
    return Number(val) / 100;
  }

  function bpsToRatio(val) {
    return Number(val) / 10000;
  }

  function ceilMinorToChf(val) {
    return Number((val + 99n) / 100n);
  }

  function checkReviewDue(now = new Date()) {
    return CK.checkLawReviewDue({
      reviewDue: LAW_META.reviewDue,
      timeZone: LAW_META.timeZone
    }, now);
  }

  function evaluateStrict(rawInput, options = {}) {
    const evalDate = options.evaluationDate ?? DEFAULT_EVAL_DATE;
    const now = options.now ?? new Date();
    return engine.evaluate(rawInput, { evaluationDate: evalDate, now });
  }

  function evaluateMortgage(rawConfig, options = {}) {
    const config = normalizeConfig(rawConfig);
    const evalDate = options.evaluationDate ?? DEFAULT_EVAL_DATE;
    const now = options.now ?? new Date();
    const res = engine.evaluate(toDescriptorInput(config), { evaluationDate: evalDate, now });

    if (!res || !res.actionsAllowed || !res.snapshot) {
      throw new Error('ch-hypothek-trag engine evaluation failed: ' + (res?.reason || 'unknown'));
    }

    const o = res.snapshot.outputs;
    const totalEquity = minorToMajor(o.totalEquityMinor);
    const mortgage = minorToMajor(o.mortgageMinor);
    const firstMortgage = minorToMajor(o.firstMortgageMinor);
    const secondMortgage = minorToMajor(o.secondMortgageMinor);
    const imputedInterest = minorToMajor(o.imputedInterestMinor);
    const maintenance = minorToMajor(o.maintenanceMinor);
    const amortization = minorToMajor(o.amortizationMinor);
    const totalAnnualCost = minorToMajor(o.annualCostsMinor);
    const monthlyCost = minorToMajor(o.monthlyCostMinor);
    const requiredGrossIncome = Math.round(minorToMajor(o.requiredGrossIncomeChfMinor));
    const incomeShortfall = Math.round(minorToMajor(o.incomeShortfallChfMinor));
    const totalEquityShortfall = ceilMinorToChf(o.totalEquityShortfallMinor);
    const hardEquityShortfall = ceilMinorToChf(o.hardEquityShortfallMinor);

    return {
      config,
      totalEquity,
      totalEquityRatio: bpsToRatio(o.totalEquityRatioBps),
      hardEquityRatio: bpsToRatio(o.hardEquityRatioBps),
      pillar2Ratio: bpsToRatio(o.pillar2RatioBps),
      totalEquityPass: o.totalEquityPass,
      hardEquityPass: o.hardEquityPass,
      equityPass: o.equityPass,
      totalEquityShortfall,
      hardEquityShortfall,
      pillar2ExceedsTenPct: o.pillar2ExceedsTenPct,
      ltvRatio: bpsToRatio(o.ltvRatioBps),
      mortgage,
      firstMortgage,
      secondMortgage,
      imputedInterest,
      maintenance,
      amortization,
      totalAnnualCost,
      monthlyCost,
      ratio: bpsToRatio(o.affordabilityRatioBps),
      requiredGrossIncome,
      requiredGrossIncomeExact: minorToMajor(o.requiredGrossIncomeMinor),
      incomeShortfall,
      incomePass: o.incomePass,
      comfortPass: o.comfortPass,
      tragbar: o.tragbar,
      status: o.statusCode,
      maxAffordable: {
        maxPrice: Math.round(minorToMajor(o.maxPriceMinor)),
        equityCeiling: Math.round(minorToMajor(o.equityCeilingMinor)),
        incomeCeiling: Math.round(minorToMajor(o.incomeCeilingMinor)),
        bottleneck: o.bottleneckCode
      },
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate,
      reviewNotice: res.snapshot.reviewNotice,
      exactOutputs: o
    };
  }

  function migrateV1ToV2(v1) {
    const cfg = normalizeConfig(v1);
    return {
      schemaVersion: 2,
      ruleSetId: 'ch-sba-2026',
      inputs: toDescriptorInput(cfg),
      preferences: {
        imputedRate: cfg.imputedRate,
        amortYears: cfg.amortYears
      }
    };
  }

  function projectV2ToV1(v2) {
    if (!v2 || typeof v2 !== 'object' || v2.schemaVersion !== 2 || !v2.inputs) {
      return { lossless: false, v1State: null };
    }
    const i = v2.inputs;
    const p = Number(i.price);
    const h = Number(i.hardEquity);
    const pk = Number(i.pillar2);
    const inc = Number(i.grossIncome);
    if (![p, h, pk, inc].every(n => Number.isFinite(n) && Number.isInteger(n))) {
      return { lossless: false, v1State: null };
    }
    const v1State = normalizeConfig({
      price: p,
      hardEquity: h,
      pillar2: pk,
      grossIncome: inc,
      imputedRate: i.imputedRateBps === '450' ? 0.045 : 0.05,
      amortYears: i.amortYears === '10' ? 10 : 15
    });
    return { lossless: true, v1State };
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || raw.schemaVersion !== 2 || !raw.inputs) return false;
    return evaluateStrict(raw.inputs).actionsAllowed === true;
  }

  return Object.freeze({
    MIN_EQUITY_RATIO,
    MIN_HARD_EQUITY_RATIO,
    FIRST_MORTGAGE_CAP_RATIO,
    MAINTENANCE_RATE,
    MAX_INCOME_RATIO,
    COMFORT_INCOME_RATIO,
    LAW_META,
    STORAGE_KEYS,
    LIMITS,
    DEFAULTS,
    DEFAULT_EVAL_DATE,
    checkReviewDue,
    normalizeConfig,
    evaluateStrict,
    evaluateMortgage,
    migrateV1ToV2,
    projectV2ToV1,
    isValidStateV2
  });
});
