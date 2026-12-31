'use strict';

(function (root) {
  const MIN_EQUITY_RATIO = 0.20;
  const MIN_HARD_EQUITY_RATIO = 0.10;
  const FIRST_MORTGAGE_CAP_RATIO = 2 / 3;
  const MAINTENANCE_RATE = 0.01;
  const MAX_INCOME_RATIO = 1 / 3; // Standard Swiss 1/3 (33.33%) Tragbarkeit rule
  const COMFORT_INCOME_RATIO = 0.33;

  function clamp(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function normalizeConfig(raw = {}) {
    const price = Math.round(clamp(raw.price, 100000, 20000000, 1000000));
    const hardEquity = Math.round(clamp(raw.hardEquity, 0, 20000000, 120000));
    const pillar2 = Math.round(clamp(raw.pillar2, 0, 20000000, 80000));
    const grossIncome = Math.round(clamp(raw.grossIncome, 20000, 5000000, 180000));
    const imputedRate = raw.imputedRate === 0.045 ? 0.045 : 0.05;
    const amortYears = raw.amortYears === 10 ? 10 : 15;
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

  function computeAnnualCost(price, totalEquity, imputedRate, amortYears) {
    const mortgage = Math.max(0, price - totalEquity);
    const firstCap = price * FIRST_MORTGAGE_CAP_RATIO;
    const firstMortgage = Math.min(mortgage, firstCap);
    const secondMortgage = Math.max(0, mortgage - firstCap);
    const imputedInterest = mortgage * imputedRate;
    const maintenance = price * MAINTENANCE_RATE;
    const amortization = secondMortgage > 0 ? secondMortgage / amortYears : 0;
    const totalAnnualCost = imputedInterest + maintenance + amortization;
    return {
      mortgage,
      firstMortgage,
      secondMortgage,
      imputedInterest,
      maintenance,
      amortization,
      totalAnnualCost
    };
  }

  function findMaxAffordablePrice(cfg) {
    const totalEquity = cfg.hardEquity + cfg.pillar2;
    const maxByTotalEquity = totalEquity / MIN_EQUITY_RATIO;
    const maxByHardEquity = cfg.hardEquity / MIN_HARD_EQUITY_RATIO;
    const equityCeiling = Math.min(maxByTotalEquity, maxByHardEquity);

    const maxAllowedCost = cfg.grossIncome * MAX_INCOME_RATIO;
    let lo = 0;
    let hi = Math.max(20000000, totalEquity + cfg.grossIncome * 15);
    for (let i = 0; i < 48; i++) {
      const mid = (lo + hi) / 2;
      const c = computeAnnualCost(mid, totalEquity, cfg.imputedRate, cfg.amortYears);
      if (c.totalAnnualCost <= maxAllowedCost) lo = mid;
      else hi = mid;
    }
    const incomeCeiling = lo;
    const rawMax = Math.max(0, Math.min(equityCeiling, incomeCeiling));
    const maxPrice = Math.floor(rawMax / 1000) * 1000;

    let bottleneck = 'income';
    if (maxByHardEquity <= maxByTotalEquity && maxByHardEquity <= incomeCeiling) {
      bottleneck = 'hardEquity';
    } else if (maxByTotalEquity <= incomeCeiling) {
      bottleneck = 'totalEquity';
    }

    return {
      maxPrice,
      equityCeiling: Math.floor(equityCeiling / 1000) * 1000,
      incomeCeiling: Math.floor(incomeCeiling / 1000) * 1000,
      bottleneck
    };
  }

  function evaluateMortgage(rawConfig) {
    const config = normalizeConfig(rawConfig);
    const { price, hardEquity, pillar2, grossIncome, imputedRate, amortYears } = config;

    const totalEquity = hardEquity + pillar2;
    const totalEquityRatio = totalEquity / price;
    const hardEquityRatio = hardEquity / price;
    const pillar2Ratio = pillar2 / price;

    const totalEquityPass = totalEquityRatio + 1e-9 >= MIN_EQUITY_RATIO;
    const hardEquityPass = hardEquityRatio + 1e-9 >= MIN_HARD_EQUITY_RATIO;
    const equityPass = totalEquityPass && hardEquityPass;

    const totalEquityShortfall = Math.max(0, Math.ceil(price * MIN_EQUITY_RATIO - totalEquity));
    const hardEquityShortfall = Math.max(0, Math.ceil(price * MIN_HARD_EQUITY_RATIO - hardEquity));
    const pillar2ExceedsTenPct = pillar2Ratio > MIN_HARD_EQUITY_RATIO + 1e-9;

    const costs = computeAnnualCost(price, totalEquity, imputedRate, amortYears);
    const ltvRatio = costs.mortgage / price;
    const ratio = costs.totalAnnualCost / grossIncome;
    const monthlyCost = costs.totalAnnualCost / 12;
    const requiredGrossIncome = Math.ceil(costs.totalAnnualCost / MAX_INCOME_RATIO);
    const incomeShortfall = Math.max(0, requiredGrossIncome - grossIncome);
    const incomePass = ratio <= MAX_INCOME_RATIO + 1e-9;
    const comfortPass = ratio <= COMFORT_INCOME_RATIO + 1e-9;

    let status = 'pass';
    if (!equityPass || !incomePass) {
      status = 'fail';
    } else if (!comfortPass) {
      status = 'near';
    }

    const maxAffordable = findMaxAffordablePrice(config);

    return {
      config,
      totalEquity,
      totalEquityRatio,
      hardEquityRatio,
      pillar2Ratio,
      totalEquityPass,
      hardEquityPass,
      equityPass,
      totalEquityShortfall,
      hardEquityShortfall,
      pillar2ExceedsTenPct,
      ltvRatio,
      mortgage: costs.mortgage,
      firstMortgage: costs.firstMortgage,
      secondMortgage: costs.secondMortgage,
      imputedInterest: costs.imputedInterest,
      maintenance: costs.maintenance,
      amortization: costs.amortization,
      totalAnnualCost: costs.totalAnnualCost,
      monthlyCost,
      ratio,
      requiredGrossIncome,
      incomeShortfall,
      incomePass,
      comfortPass,
      status,
      maxAffordable
    };
  }

  const api = {
    MIN_EQUITY_RATIO,
    MIN_HARD_EQUITY_RATIO,
    FIRST_MORTGAGE_CAP_RATIO,
    MAINTENANCE_RATE,
    MAX_INCOME_RATIO,
    COMFORT_INCOME_RATIO,
    normalizeConfig,
    evaluateMortgage
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.TragCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
