# LAW-SPEC: Switzerland Mortgage Affordability & Equity Rules (Hypothek Tragbarkeit) (`ch-hypothek-trag`)

## 1. Metadata & Effective Window
- **App Slug**: `ch-hypothek-trag`
- **Jurisdiction**: Switzerland (CH — FINMA / Swiss Bankers Association Self-Regulation Guidelines)
- **Statute / Scheme**: SBA Minimum Requirements for Mortgage Financing — Min 20% Equity (Min 10% Hard Equity), 5% Imputed Interest, 1% Maintenance, 15-Year Linear Amortization of 2nd Mortgage (> 66.67% LTV), & Max 33.33% Affordability Ratio
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CHF; rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Swiss Financial Market Supervisory Authority (FINMA) | Minimum Requirements for Mortgage Financing (20% Equity, 10% Hard Equity, 15-Year Amortization to 2/3 LTV) | https://www.finma.ch/en/ |
| S2 | Swiss Confederation (ch.ch) | Buying a Home & Mortgage Affordability (5% Imputed Interest, 1% Maintenance, 33% Gross Income Rule) | https://www.ch.ch/en/housing/buying-a-home/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `purchasePriceChf` | number | `> 0` | `1000000` | Property purchase price / lower-of-cost-or-market value in CHF. |
| `hardEquityChf` | number | `>= 0` | `100000` | Non-2nd-pillar equity (cash, Pillar 3a, securities; must be `>= 10%` of purchase price). |
| `pillar2EquityChf` | number | `>= 0` | `100000` | 2nd pillar (Pensionskasse) withdrawal/pledge (`hard + pillar2 >= 20%` of purchase price). |
| `grossAnnualIncomeChf` | number | `> 0` | `180000` | Gross annual household income in CHF. |

### 3.2 Core Statutory Constants (FINMA / SBA, S1, S2)
1. **Equity Rules**: `totalEquity >= 0.20 * purchasePriceChf` AND `hardEquity >= 0.10 * purchasePriceChf`.
2. **Mortgage Split**: `mortgage = max(0, purchasePriceChf - totalEquity)`; `secondMortgage = max(0, mortgage - purchasePriceChf * (2 / 3))`.
3. **Imputed Annual Costs**:
   - Imputed interest: **`5.0%`** of `mortgage`
   - Maintenance/ancillary (*Nebenkosten*): **`1.0%`** of `purchasePriceChf`
   - Linear amortization: `secondMortgage / 15` (15 years to reach 2/3 LTV)
4. **Affordability (*Tragbarkeit*)**: `totalAnnualCosts / grossAnnualIncomeChf <= 1/3` (`33.33%`).

### 3.3 Exact Calculation Algorithm
```text
totalEquity = hardEquityChf + pillar2EquityChf
equityOk = (totalEquity >= purchasePriceChf * 0.20) and (hardEquityChf >= purchasePriceChf * 0.10)
mortgage = max(0, purchasePriceChf - totalEquity)
secondMortgage = max(0, mortgage - purchasePriceChf * (2 / 3))
annualCostsChf = round2(mortgage * 0.05 + purchasePriceChf * 0.01 + secondMortgage / 15)
affordabilityRatioPct = round2((annualCostsChf / grossAnnualIncomeChf) * 100)
tragbar = equityOk and (annualCostsChf <= grossAnnualIncomeChf / 3)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (CHF 1,000,000, CHF 200k equity -> CHF 800k mortgage -> 40k int + 10k maint + 8,888.89 amort = CHF 58,888.89/yr; min income CHF 176,666.67)**: `purchasePriceChf=1000000, hardEquityChf=100000, pillar2EquityChf=100000, annualCostsChf=58888.89` (S1, S2).
2. **Case 2 (CHF 1,000,000, CHF 350k hard equity -> CHF 650k mortgage <= 2/3 LTV -> 0 amort -> 32.5k + 10k = CHF 42,500.00/yr)**: `purchasePriceChf=1000000, hardEquityChf=350000, pillar2EquityChf=0, annualCostsChf=42500` (S1).
3. **Case 3 (CHF 1,000,000, CHF 150k equity = 15% < 20% -> equityOk = false)**: `purchasePriceChf=1000000, hardEquityChf=150000, pillar2EquityChf=0, equityOk=false` (S1).
4. **Case 4 (CHF 1,000,000, CHF 0 hard + CHF 200k Pillar 2 -> fails 10% hard-equity rule -> equityOk = false)**: `purchasePriceChf=1000000, hardEquityChf=0, pillar2EquityChf=200000, equityOk=false` (S1).
5. **Case 5 (CHF 800,000, CHF 160k hard equity, CHF 150,000 income -> costs CHF 47,111.11 -> 31.41% <= 33.33% -> tragbar = true)**: `purchasePriceChf=800000, hardEquityChf=160000, pillar2EquityChf=0, grossAnnualIncomeChf=150000, annualCostsChf=47111.11, tragbar=true` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Switzerland FINMA/SBA mortgage affordability rules (20% equity / 10% hard, 5% imputed rate, 1% maintenance, 15-yr amortization, 33.33% cap) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 FINMA/SBA spot checks (calc.js 20%/10%/5%/1%/15y constants); upgraded to R0-VERIFIED. | S1, S2 |
