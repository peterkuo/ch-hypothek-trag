# ch-hypothek-trag 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `ch-hypothek-trag` 專案專屬知識（純標準 Markdown、隨專案 Git 保存；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓瑞士購屋族與在瑞外籍工作者在手機上 1 秒驗算房產價格、自備款（現金／3a vs 第二支柱 PK）與年收是否符合瑞士銀行 **Tragbarkeit（1/3 負擔能力）** 承作門檻，並直接算出目前財務條件下的最高可負擔房價。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`CH`)**：僅針對瑞士（Switzerland / `CH`）房貸銀行承作法規設計，公開清單標記 `data-region="CH"`。
- **語系規則**：產品內文 UI 支援 `de` + `en`，其餘語言依規範回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系。
- **100% 本機試算＋明確免責**：所有財務數字只存本機 `localStorage`，零上傳、零外部 CDN，並在結果區與「？」頁面明示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 官方常數來源。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Swiss bank affordability rule: min 20% equity (max 10% from Pillar 2), 5% imputed interest, 1% maintenance, 15-year 2nd mortgage amortization <= 33% gross income」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜瑞士 20% 自備款與第二支柱（Pillar 2 / PK）10% 上限的真實結構｜依 SBVg（瑞士銀行家協會）自律規範，買房須至少 20% 自備款，且**至少 10% 必須來自非第二支柱**（現金、儲蓄、Pillar 3a 等「硬自備款」）。因此即使總自備款達 20%（如 5% 現金＋15% PK），仍因硬自備款不足 10% 而無法核貸；若硬自備款已達 ≥10% 且 PK 超過 10%（如 12% 現金＋15% PK），實務上可核貸但須提醒養老金減少。｜`calc.js` 同時檢核 `totalEquity >= 20%` 與 `hardEquity >= 10%`，並於超過 10% PK 時顯示提醒。
- `2026-12-27`｜1/3（33.3%）與 33% 邊界處理｜瑞士銀行多稱「ein Drittel（1/3 ≈ 33.33%）」或「33%」；`calc.js` 以 `totalAnnualCost <= grossIncome / 3` 判定可負擔，並於 `31.5%–33.3%` 區間標示「臨界（Near ceiling）」，明確提醒邊緣風險。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜雙向計算最高可負擔房價｜除驗證目標房價外，`calc.js` 以二分搜尋同步算出當前現金、PK 與年收下「最高可負擔房價」並指出瓶頸（年收 / 10% 硬自備款 / 20% 總自備款），大幅提升實用價值。
- `2026-12-27`｜R053 雙導流配置｜因具備完整試算結果與對比分享動機，`#share` 置於主頁結果區，作品主頁 `#moreApps` 嚴格僅置於「？」彈窗底部 `#feedback` 旁。

- `2027-01-01`｜A 軌 `calculator-kit` 單一引擎與精確有理數修正｜以 `tools/calculator-kit/descriptor.json` 搭配 `calc-kit.js` 執行精確 `BigInt` Rappen/bps 計算，`calc.js` 保留 `TragCalc` 相容轉接層與 `LAW_META`（`reviewDue: 2027-01-15`）。在 2,500 組三方對拍中抓出並修正舊版 IEEE-754 浮點瑕疵（106 組 `Math.ceil(cost/(1/3))` 多算 +1 CHF、9 組二分搜尋 `maxPrice` 少算 1k CHF、30 組半進位平手誤差），無任何布林翻轉或退步；`rulesNote` 亦已明確區分 SBVg 2025-01-01 法定最低規範與 FINMA Guidance 02/2025 銀行示例模型假設。
- `2027-01-01`｜`descriptor.json` 欄位單位踩坑｜`calculator-kit` 編譯時 `inputs[].min`/`max` 使用 **minor unit**（例如 `"10000000"` = CHF 100,000.00），但 `inputs[].default` 經 `parseFieldInput` 解析，必須寫成 **major-unit 十進位字串**（`"1000000.00"`）；另外離線白名單正則 `/(?:href|src)\s*=/i` 會誤抓名為 `src` 的區域變數賦值，寫 `calc.js` 時避開 `src =`。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
