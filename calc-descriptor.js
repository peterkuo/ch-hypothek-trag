'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ch-hypothek-trag",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CH",
    "jurisdiction": "CH-National",
    "taxYear": "2026",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "FINMA / Swiss Bankers Association (SBA)",
    "officialUrl": "https://www.finma.ch/en/",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Zurich",
    "sources": [
      "FINMA — Minimum Requirements for Mortgage Financing & Guidance 02/2025 (Mortgage risks): https://www.finma.ch/en/",
      "Swiss Bankers Association (SBA / SBVg) — Self-regulation minimum requirements (in force 2025-01-01): >= 10% non-2nd-pillar hard equity and linear amortization to 2/3 LTV within 15 years",
      "Swiss Confederation (ch.ch) — Buying a Home & Mortgage Affordability: https://www.ch.ch/en/housing/buying-a-home/"
    ],
    "exclusions": [
      "Does not model individual lender exceptions, investment/buy-to-let LTV rules, tax deductions on mortgage interest, or mandatory age-65 retirement income recalculation.",
      "Standard 20% total equity, 5.0% imputed interest, 1.0% maintenance, and 1/3 gross income ratio reflect common Swiss bank underwriting model assumptions alongside SBA statutory minimums."
    ],
    "assumptions": [
      "Owner-occupied residential property in Switzerland (CH).",
      "CHF amounts calculated in exact Rappen (2 decimal places) with HALF_UP rounding."
    ]
  },
  "ruleSets": [
    {
      "id": "ch-sba-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ch2026"
    }
  ],
  "format": {
    "currency": "CHF",
    "moneyDigits": 2,
    "decimal": ".",
    "group": "'",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "price",
      "type": "money",
      "min": "10000000",
      "max": "2000000000",
      "default": "1000000.00",
      "allowGrouping": true,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "hardEquity",
      "type": "money",
      "min": "0",
      "max": "2000000000",
      "default": "120000.00",
      "allowGrouping": true,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pillar2",
      "type": "money",
      "min": "0",
      "max": "2000000000",
      "default": "80000.00",
      "allowGrouping": true,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "grossIncome",
      "type": "money",
      "min": "2000000",
      "max": "500000000",
      "default": "180000.00",
      "allowGrouping": true,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "imputedRateBps",
      "type": "enum",
      "options": [
        "500",
        "450"
      ],
      "default": "500",
      "privacy": "private",
      "required": true
    },
    {
      "id": "amortYears",
      "type": "enum",
      "options": [
        "15",
        "10"
      ],
      "default": "15",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "ch-baseline-1m",
      "kind": "synthetic",
      "values": {
        "price": "1000000.00",
        "hardEquity": "120000.00",
        "pillar2": "80000.00",
        "grossIncome": "180000.00",
        "imputedRateBps": "500",
        "amortYears": "15"
      }
    },
    {
      "id": "ch-law-spec-case1",
      "kind": "synthetic",
      "values": {
        "price": "1000000.00",
        "hardEquity": "100000.00",
        "pillar2": "100000.00",
        "grossIncome": "180000.00",
        "imputedRateBps": "500",
        "amortYears": "15"
      }
    }
  ],
  "params": {
    "ch2026": {
      "stdImputedRateBps": "500",
      "altImputedRateBps": "450",
      "maintenanceRateBps": "100",
      "stdAmortYears": "15",
      "altAmortYears": "10"
    }
  },
  "nodes": [
    {
      "id": "checkedPrice",
      "op": "round.clamp",
      "args": [
        "$in.price"
      ],
      "hardMin": {
        "minor": "10000000"
      },
      "hardMax": {
        "minor": "2000000000"
      }
    },
    {
      "id": "checkedHard",
      "op": "round.clamp",
      "args": [
        "$in.hardEquity"
      ],
      "hardMin": {
        "minor": "0"
      },
      "hardMax": {
        "minor": "2000000000"
      }
    },
    {
      "id": "checkedPillar2",
      "op": "round.clamp",
      "args": [
        "$in.pillar2"
      ],
      "hardMin": {
        "minor": "0"
      },
      "hardMax": {
        "minor": "2000000000"
      }
    },
    {
      "id": "checkedIncome",
      "op": "round.clamp",
      "args": [
        "$in.grossIncome"
      ],
      "hardMin": {
        "minor": "2000000"
      },
      "hardMax": {
        "minor": "500000000"
      }
    },
    {
      "id": "isRate45",
      "op": "logic.eq",
      "args": [
        "$in.imputedRateBps",
        {
          "literal": "450"
        }
      ]
    },
    {
      "id": "rateBps",
      "op": "logic.if",
      "args": [
        "$n.isRate45",
        "$p.altImputedRateBps",
        "$p.stdImputedRateBps"
      ]
    },
    {
      "id": "isAmort10",
      "op": "logic.eq",
      "args": [
        "$in.amortYears",
        {
          "literal": "10"
        }
      ]
    },
    {
      "id": "amortY",
      "op": "logic.if",
      "args": [
        "$n.isAmort10",
        "$p.altAmortYears",
        "$p.stdAmortYears"
      ]
    },
    {
      "id": "totalEquityMinor",
      "op": "math.add",
      "args": [
        "$n.checkedHard",
        "$n.checkedPillar2"
      ]
    },
    {
      "id": "totalEquityX5",
      "op": "math.mul",
      "args": [
        "$n.totalEquityMinor",
        {
          "int": "5"
        }
      ]
    },
    {
      "id": "totalEquityPass",
      "op": "logic.gte",
      "args": [
        "$n.totalEquityX5",
        "$n.checkedPrice"
      ]
    },
    {
      "id": "hardEquityX10",
      "op": "math.mul",
      "args": [
        "$n.checkedHard",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "hardEquityPass",
      "op": "logic.gte",
      "args": [
        "$n.hardEquityX10",
        "$n.checkedPrice"
      ]
    },
    {
      "id": "equityPass",
      "op": "logic.and",
      "args": [
        "$n.totalEquityPass",
        "$n.hardEquityPass"
      ]
    },
    {
      "id": "pillar2X10",
      "op": "math.mul",
      "args": [
        "$n.checkedPillar2",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "pillar2ExceedsTenPct",
      "op": "logic.gt",
      "args": [
        "$n.pillar2X10",
        "$n.checkedPrice"
      ]
    },
    {
      "id": "minTotalEquityMinor",
      "op": "math.divRound",
      "args": [
        "$n.checkedPrice",
        {
          "int": "5"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "rawTotalEqGap",
      "op": "math.sub",
      "args": [
        "$n.minTotalEquityMinor",
        "$n.totalEquityMinor"
      ]
    },
    {
      "id": "totalEquityShortfallMinor",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawTotalEqGap"
      ]
    },
    {
      "id": "minHardEquityMinor",
      "op": "math.divRound",
      "args": [
        "$n.checkedPrice",
        {
          "int": "10"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "rawHardEqGap",
      "op": "math.sub",
      "args": [
        "$n.minHardEquityMinor",
        "$n.checkedHard"
      ]
    },
    {
      "id": "hardEquityShortfallMinor",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawHardEqGap"
      ]
    },
    {
      "id": "totalEquityRatioBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalEquityMinor",
        {
          "int": "10000"
        },
        "$n.checkedPrice"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hardEquityRatioBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedHard",
        {
          "int": "10000"
        },
        "$n.checkedPrice"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "pillar2RatioBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedPillar2",
        {
          "int": "10000"
        },
        "$n.checkedPrice"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawMortgage",
      "op": "math.sub",
      "args": [
        "$n.checkedPrice",
        "$n.totalEquityMinor"
      ]
    },
    {
      "id": "mortgageMinor",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawMortgage"
      ]
    },
    {
      "id": "ltvRatioBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.mortgageMinor",
        {
          "int": "10000"
        },
        "$n.checkedPrice"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "priceX2",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "firstCapMinor",
      "op": "math.divRound",
      "args": [
        "$n.priceX2",
        {
          "int": "3"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "firstMortgageMinor",
      "op": "math.min",
      "args": [
        "$n.mortgageMinor",
        "$n.firstCapMinor"
      ]
    },
    {
      "id": "secondMortgageMinor",
      "op": "math.sub",
      "args": [
        "$n.mortgageMinor",
        "$n.firstMortgageMinor"
      ]
    },
    {
      "id": "mortgageX3",
      "op": "math.mul",
      "args": [
        "$n.mortgageMinor",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "rawSecondX3",
      "op": "math.sub",
      "args": [
        "$n.mortgageX3",
        "$n.priceX2"
      ]
    },
    {
      "id": "secondX3",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawSecondX3"
      ]
    },
    {
      "id": "amortDen",
      "op": "math.mul",
      "args": [
        "$n.amortY",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "imputedInterestMinor",
      "op": "math.mulDivRound",
      "args": [
        "$n.mortgageMinor",
        "$n.rateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maintenanceMinor",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedPrice",
        "$p.maintenanceRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "amortizationMinor",
      "op": "math.divRound",
      "args": [
        "$n.secondX3",
        "$n.amortDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "interestTerm",
      "op": "math.mul",
      "args": [
        "$n.mortgageMinor",
        "$n.rateBps"
      ]
    },
    {
      "id": "interestScaled",
      "op": "math.mul",
      "args": [
        "$n.interestTerm",
        "$n.amortDen"
      ]
    },
    {
      "id": "maintTerm",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        "$p.maintenanceRateBps"
      ]
    },
    {
      "id": "maintScaled",
      "op": "math.mul",
      "args": [
        "$n.maintTerm",
        "$n.amortDen"
      ]
    },
    {
      "id": "amortScaled",
      "op": "math.mul",
      "args": [
        "$n.secondX3",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "costSub1",
      "op": "math.add",
      "args": [
        "$n.interestScaled",
        "$n.maintScaled"
      ]
    },
    {
      "id": "totalCostNum",
      "op": "math.add",
      "args": [
        "$n.costSub1",
        "$n.amortScaled"
      ]
    },
    {
      "id": "commonDen",
      "op": "math.mul",
      "args": [
        "$n.amortDen",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "annualCostsMinor",
      "op": "math.divRound",
      "args": [
        "$n.totalCostNum",
        "$n.commonDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyDen",
      "op": "math.mul",
      "args": [
        "$n.commonDen",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlyCostMinor",
      "op": "math.divRound",
      "args": [
        "$n.totalCostNum",
        "$n.monthlyDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ratioNum",
      "op": "math.mul",
      "args": [
        "$n.totalCostNum",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "ratioDen",
      "op": "math.mul",
      "args": [
        "$n.commonDen",
        "$n.checkedIncome"
      ]
    },
    {
      "id": "affordabilityRatioBps",
      "op": "math.divRound",
      "args": [
        "$n.ratioNum",
        "$n.ratioDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "costX3",
      "op": "math.mul",
      "args": [
        "$n.totalCostNum",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "incomeXDen",
      "op": "math.mul",
      "args": [
        "$n.checkedIncome",
        "$n.commonDen"
      ]
    },
    {
      "id": "incomePass",
      "op": "logic.lte",
      "args": [
        "$n.costX3",
        "$n.incomeXDen"
      ]
    },
    {
      "id": "costX100",
      "op": "math.mul",
      "args": [
        "$n.totalCostNum",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "incomeX33Den",
      "op": "math.mul",
      "args": [
        "$n.incomeXDen",
        {
          "int": "33"
        }
      ]
    },
    {
      "id": "comfortPass",
      "op": "logic.lte",
      "args": [
        "$n.costX100",
        "$n.incomeX33Den"
      ]
    },
    {
      "id": "tragbar",
      "op": "logic.and",
      "args": [
        "$n.equityPass",
        "$n.incomePass"
      ]
    },
    {
      "id": "statusIfPass",
      "op": "logic.if",
      "args": [
        "$n.comfortPass",
        {
          "literal": "pass"
        },
        {
          "literal": "near"
        }
      ]
    },
    {
      "id": "statusCode",
      "op": "logic.if",
      "args": [
        "$n.tragbar",
        "$n.statusIfPass",
        {
          "literal": "fail"
        }
      ]
    },
    {
      "id": "requiredGrossIncomeMinor",
      "op": "math.divRound",
      "args": [
        "$n.costX3",
        "$n.commonDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "commonDenX100",
      "op": "math.mul",
      "args": [
        "$n.commonDen",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "reqIncomeWholeChf",
      "op": "math.divRound",
      "args": [
        "$n.costX3",
        "$n.commonDenX100"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "requiredGrossIncomeChfMinor",
      "op": "math.mul",
      "args": [
        "$n.reqIncomeWholeChf",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "rawIncomeGap",
      "op": "math.sub",
      "args": [
        "$n.requiredGrossIncomeChfMinor",
        "$n.checkedIncome"
      ]
    },
    {
      "id": "incomeShortfallChfMinor",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawIncomeGap"
      ]
    },
    {
      "id": "maxByTotalEquityMinor",
      "op": "math.mul",
      "args": [
        "$n.totalEquityMinor",
        {
          "int": "5"
        }
      ]
    },
    {
      "id": "maxByHardEquityMinor",
      "op": "math.mul",
      "args": [
        "$n.checkedHard",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "rawEquityCeiling",
      "op": "math.min",
      "args": [
        "$n.maxByTotalEquityMinor",
        "$n.maxByHardEquityMinor"
      ]
    },
    {
      "id": "p1Max",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedIncome",
        {
          "int": "100"
        },
        {
          "int": "3"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "inRegime1",
      "op": "logic.lte",
      "args": [
        "$n.p1Max",
        "$n.totalEquityMinor"
      ]
    },
    {
      "id": "incX10000",
      "op": "math.mul",
      "args": [
        "$n.checkedIncome",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "eqXRateBps",
      "op": "math.mul",
      "args": [
        "$n.totalEquityMinor",
        "$n.rateBps"
      ]
    },
    {
      "id": "eqXRateBpsX3",
      "op": "math.mul",
      "args": [
        "$n.eqXRateBps",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "r2Num",
      "op": "math.add",
      "args": [
        "$n.incX10000",
        "$n.eqXRateBpsX3"
      ]
    },
    {
      "id": "ratePlusMaintBps",
      "op": "math.add",
      "args": [
        "$n.rateBps",
        "$p.maintenanceRateBps"
      ]
    },
    {
      "id": "r2Den",
      "op": "math.mul",
      "args": [
        "$n.ratePlusMaintBps",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "p2Max",
      "op": "math.divRound",
      "args": [
        "$n.r2Num",
        "$n.r2Den"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "threeEquity",
      "op": "math.mul",
      "args": [
        "$n.totalEquityMinor",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "inRegime2",
      "op": "logic.lte",
      "args": [
        "$n.p2Max",
        "$n.threeEquity"
      ]
    },
    {
      "id": "r3IncTerm",
      "op": "math.mul",
      "args": [
        "$n.incX10000",
        "$n.amortY"
      ]
    },
    {
      "id": "rateX3Y",
      "op": "math.mul",
      "args": [
        "$n.rateBps",
        "$n.amortDen"
      ]
    },
    {
      "id": "eqCoeffNum",
      "op": "math.add",
      "args": [
        "$n.rateX3Y",
        {
          "int": "30000"
        }
      ]
    },
    {
      "id": "r3EqTerm",
      "op": "math.mul",
      "args": [
        "$n.totalEquityMinor",
        "$n.eqCoeffNum"
      ]
    },
    {
      "id": "r3Num",
      "op": "math.add",
      "args": [
        "$n.r3IncTerm",
        "$n.r3EqTerm"
      ]
    },
    {
      "id": "slopeBase",
      "op": "math.mul",
      "args": [
        "$n.ratePlusMaintBps",
        "$n.amortDen"
      ]
    },
    {
      "id": "r3Den",
      "op": "math.add",
      "args": [
        "$n.slopeBase",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "p3Max",
      "op": "math.divRound",
      "args": [
        "$n.r3Num",
        "$n.r3Den"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "r2OrR3",
      "op": "logic.if",
      "args": [
        "$n.inRegime2",
        "$n.p2Max",
        "$n.p3Max"
      ]
    },
    {
      "id": "rawIncomeCeiling",
      "op": "logic.if",
      "args": [
        "$n.inRegime1",
        "$n.p1Max",
        "$n.r2OrR3"
      ]
    },
    {
      "id": "eqCeilK",
      "op": "math.divRound",
      "args": [
        "$n.rawEquityCeiling",
        {
          "minor": "100000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "equityCeilingMinor",
      "op": "math.mul",
      "args": [
        "$n.eqCeilK",
        {
          "minor": "100000"
        }
      ]
    },
    {
      "id": "incCeilK",
      "op": "math.divRound",
      "args": [
        "$n.rawIncomeCeiling",
        {
          "minor": "100000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "incomeCeilingMinor",
      "op": "math.mul",
      "args": [
        "$n.incCeilK",
        {
          "minor": "100000"
        }
      ]
    },
    {
      "id": "rawMaxPrice",
      "op": "math.min",
      "args": [
        "$n.rawEquityCeiling",
        "$n.rawIncomeCeiling"
      ]
    },
    {
      "id": "maxPriceK",
      "op": "math.divRound",
      "args": [
        "$n.rawMaxPrice",
        {
          "minor": "100000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "maxPriceMinor",
      "op": "math.mul",
      "args": [
        "$n.maxPriceK",
        {
          "minor": "100000"
        }
      ]
    },
    {
      "id": "hardLeTotal",
      "op": "logic.lte",
      "args": [
        "$n.maxByHardEquityMinor",
        "$n.maxByTotalEquityMinor"
      ]
    },
    {
      "id": "hardLeIncome",
      "op": "logic.lte",
      "args": [
        "$n.maxByHardEquityMinor",
        "$n.rawIncomeCeiling"
      ]
    },
    {
      "id": "isHardBottleneck",
      "op": "logic.and",
      "args": [
        "$n.hardLeTotal",
        "$n.hardLeIncome"
      ]
    },
    {
      "id": "totalLeIncome",
      "op": "logic.lte",
      "args": [
        "$n.maxByTotalEquityMinor",
        "$n.rawIncomeCeiling"
      ]
    },
    {
      "id": "nonHardBottleneck",
      "op": "logic.if",
      "args": [
        "$n.totalLeIncome",
        {
          "literal": "totalEquity"
        },
        {
          "literal": "income"
        }
      ]
    },
    {
      "id": "bottleneckCode",
      "op": "logic.if",
      "args": [
        "$n.isHardBottleneck",
        {
          "literal": "hardEquity"
        },
        "$n.nonHardBottleneck"
      ]
    }
  ],
  "outputs": [
    {
      "id": "totalEquityMinor",
      "ref": "$n.totalEquityMinor",
      "type": "money"
    },
    {
      "id": "totalEquityRatioBps",
      "ref": "$n.totalEquityRatioBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "hardEquityRatioBps",
      "ref": "$n.hardEquityRatioBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "pillar2RatioBps",
      "ref": "$n.pillar2RatioBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "totalEquityPass",
      "ref": "$n.totalEquityPass",
      "type": "boolean"
    },
    {
      "id": "hardEquityPass",
      "ref": "$n.hardEquityPass",
      "type": "boolean"
    },
    {
      "id": "equityPass",
      "ref": "$n.equityPass",
      "type": "boolean"
    },
    {
      "id": "pillar2ExceedsTenPct",
      "ref": "$n.pillar2ExceedsTenPct",
      "type": "boolean"
    },
    {
      "id": "totalEquityShortfallMinor",
      "ref": "$n.totalEquityShortfallMinor",
      "type": "money"
    },
    {
      "id": "hardEquityShortfallMinor",
      "ref": "$n.hardEquityShortfallMinor",
      "type": "money"
    },
    {
      "id": "mortgageMinor",
      "ref": "$n.mortgageMinor",
      "type": "money"
    },
    {
      "id": "ltvRatioBps",
      "ref": "$n.ltvRatioBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "firstMortgageMinor",
      "ref": "$n.firstMortgageMinor",
      "type": "money"
    },
    {
      "id": "secondMortgageMinor",
      "ref": "$n.secondMortgageMinor",
      "type": "money"
    },
    {
      "id": "imputedInterestMinor",
      "ref": "$n.imputedInterestMinor",
      "type": "money"
    },
    {
      "id": "maintenanceMinor",
      "ref": "$n.maintenanceMinor",
      "type": "money"
    },
    {
      "id": "amortizationMinor",
      "ref": "$n.amortizationMinor",
      "type": "money"
    },
    {
      "id": "annualCostsMinor",
      "ref": "$n.annualCostsMinor",
      "type": "money"
    },
    {
      "id": "monthlyCostMinor",
      "ref": "$n.monthlyCostMinor",
      "type": "money"
    },
    {
      "id": "affordabilityRatioBps",
      "ref": "$n.affordabilityRatioBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "requiredGrossIncomeMinor",
      "ref": "$n.requiredGrossIncomeMinor",
      "type": "money"
    },
    {
      "id": "requiredGrossIncomeChfMinor",
      "ref": "$n.requiredGrossIncomeChfMinor",
      "type": "money"
    },
    {
      "id": "incomeShortfallChfMinor",
      "ref": "$n.incomeShortfallChfMinor",
      "type": "money"
    },
    {
      "id": "incomePass",
      "ref": "$n.incomePass",
      "type": "boolean"
    },
    {
      "id": "comfortPass",
      "ref": "$n.comfortPass",
      "type": "boolean"
    },
    {
      "id": "tragbar",
      "ref": "$n.tragbar",
      "type": "boolean"
    },
    {
      "id": "statusCode",
      "ref": "$n.statusCode",
      "type": "enum"
    },
    {
      "id": "maxPriceMinor",
      "ref": "$n.maxPriceMinor",
      "type": "money"
    },
    {
      "id": "equityCeilingMinor",
      "ref": "$n.equityCeilingMinor",
      "type": "money"
    },
    {
      "id": "incomeCeilingMinor",
      "ref": "$n.incomeCeilingMinor",
      "type": "money"
    },
    {
      "id": "bottleneckCode",
      "ref": "$n.bottleneckCode",
      "type": "enum"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "affordabilityRatioBps",
          "annualCostsMinor",
          "requiredGrossIncomeChfMinor",
          "maxPriceMinor"
        ]
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "CH-TRAG-LAW-CASE1-1M-100H-100PK",
      "CH-TRAG-LAW-CASE2-1M-350H-NO-AMORT",
      "CH-TRAG-LAW-CASE3-1M-150H-LOW-TOTAL",
      "CH-TRAG-LAW-CASE4-1M-0H-200PK",
      "CH-TRAG-LAW-CASE5-800K-160H-150INC",
      "CH-TRAG-DEFAULT-1M-120H-80PK-180INC",
      "CH-TRAG-EXACT-ONE-THIRD-40K-120K",
      "CH-TRAG-PK-EXCEEDS-10PCT-VALID-WARN",
      "CH-TRAG-NEAR-33PCT-CEILING",
      "CH-TRAG-ALT-45PCT-10YR-AMORT",
      "CH-TRAG-REGIME1-ALL-CASH-LOW-INCOME"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
