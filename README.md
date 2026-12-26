# CH Mortgage Tragbarkeit (`ch-hypothek-trag`)

**Live App**: https://peterkuo.github.io/ch-hypothek-trag/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable Swiss mortgage affordability (**Tragbarkeit**) calculator (`CH` / Switzerland only). Evaluates Swiss bank underwriting rules — minimum 20% equity (with at least 10% non-Pillar-2 hard equity / max 10% Pillar 2 toward the 20% floor), 5% imputed interest, 1% annual maintenance, and 15-year linear amortization of the 2nd mortgage against the 1/3 (33.3%) gross income ceiling — and computes your maximum affordable property price.

> **Disclaimer**: For local estimation reference only — not official financial, tax, or legal advice. Constants reflect 2025–2026 Swiss Bankers Association (ASB / SBVg) & FINMA residential mortgage self-regulation standards.

## Features

- **Instant Swiss Tragbarkeit Check**: Adjust purchase price, hard equity (cash / Pillar 3a), Pillar 2 pension fund withdrawal (`LPP / BVG`), and gross annual household income to see the affordability ratio (`≤ 33.3%`), imputed annual/monthly housing cost, and minimum required income.
- **Equity Floor Enforcement**: Explicitly checks both the **20% total equity** rule (`80%` max LTV) and the **≥ 10% non-Pillar-2 hard equity** rule (`max 10%` Pillar 2 toward the 20% floor).
- **Max Affordable Property Price**: Computes the exact maximum property price supported by your current income and equity, identifying whether income, 10% hard equity, or 20% total equity is the binding bottleneck.
- **Visual Financing & Burden Gauge**: Pure inline SVG diagram displaying your financing stack (`Hard equity` / `Pillar 2` / `1st mortgage` / `2nd mortgage`) and your cost breakdown against the `33.3%` ceiling.
- **Assumption Toggles in Help (`?`)**: Compare standard `5.0%` vs `4.5%` imputed rate and `15-year` vs `10-year` 2nd-mortgage amortization (for borrowers closer to retirement age 65).
- **100% Local & Offline**: Inputs stay in browser `localStorage` on your device. Zero runtime CDN dependencies, works offline via Service Worker or single-file `offline.html`.
- **Languages**: Supports German (`de`) and English (`en`) UI per `(A)`-class region-specific rules (`CH`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ch-hypothek-trag/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
