# ch-hypothek-trag 專案交接

## 專案定位與地區標記
- **產品名稱**：CH Mortgage Tragbarkeit（瑞士房貸負擔能力 Tragbarkeit）
- **Slug / 預定 Repo**：`ch-hypothek-trag` / `peterkuo/ch-hypothek-trag`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`data-region="CH"`**（Switzerland）。
- **語系政策**：產品內文 UI 支援 `de` + `en`（其餘首選語系依規範自動回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短在地名稱並註明瑞士地區（CH）。
- **目前版本**：**`v003 · Beta`**（`version.js` 為 `v003`，頁首純文字低調顯示 `v003 · Beta by TaiOne`）。

## 檔案分工、資料保存與離線單檔
- `calc.js`：瑞士房貸負擔能力與可負擔上限價格試算純函式引擎（20% 最低總自備款、≥ 10% 非第二支柱現金／3a 硬自備款、5% 設算利率、1% 維護費、二順位房貸 15 年線性攤還至 2/3 LTV、總負擔 ≤ 1/3 毛收入）。
- `locales.js`：`de` / `en` 介面字典與語言偵測／回退邏輯。
- `index.html`、`style.css`、`app.js`：極簡主畫面、純內聯 SVG 結構／負擔雙條圖、`#share` 分享鍵（主頁結果區）、`#moreApps` 與 `#feedback`（僅置於「？」彈窗底部）、`#resetBtn`＋Undo Toast。
- `offline.html`：由 `node tools/prepare-preview.mjs` 建置之零 CDN 單檔離線版，僅保留 `#moreApps` 與 `#feedback` 白名單外連，內含完整 MIT License。
- `localStorage` 鍵：`ch-hypothek-trag.language` 與 `ch-hypothek-trag.state.v1`（全數包覆 `try/catch`，不影響離線封存隔離）。

## 本機預覽、測試與共用庫指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-hypothek-trag --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-hypothek-trag
```

## GitHub 發布狀態（GH 單線發布解耦）
- **目前狀態**：本機已初始化獨立 Git（`main` 分支）並完成驗收與乾淨提交、登記 Local 清單（`catalog.mjs --add ch-hypothek-trag "CH Mortgage Tragbarkeit"`），**尚未建立 GitHub 遠端倉或推送**。
- **後續接手**：**待 GH 發布員統一建倉（`peterkuo/ch-hypothek-trag`）、推送 `main`、啟用 GitHub Pages（`https://peterkuo.github.io/ch-hypothek-trag/`）並投遞 `directory-queue`（標註 `data-region="CH"` 與 `Beta` 標籤）**。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 20% 總自備款／10% 硬自備款／二順位 15 年攤還／1/3 負擔能力邊界測試、`(A)` 類 `de`+`en` 語系回退、18 語系 `directory-names.json`、`#moreApps` 僅在彈窗與 `#share` 在主頁白名單、SW 快取與更新一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-hypothek-trag --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-hypothek-trag`（於 `concurrency-gate` 槽位保護下）：PASS（5/5 gates：clean-load、corrupt-storage、viewports-overflow、offline-mode、rapid-clicks）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`en`/`de`、`file://offline.html`、增減房價/Reset/Help 利率切換）：ALL PASS（0 `console.error`/`pageerror`、0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁皆明確標示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規與銀行承作基準（2025–2026）：Swiss Bankers Association (ASB / SBVg) 自律規範與 FINMA 指引（最低 20% 自備款且至少 10% 非第二支柱／最多 10% PK 計入 20% 門檻；一順位 2/3 LTV；二順位超過 2/3 部分於 15 年內或 65 歲前線性攤還；5% 設算利率；房價 1% 年維護費；年住宅負擔 ≤ 1/3 毛收入）。

## 已知限制與下一步
- 各瑞士銀行（如 UBS、ZKB、Raiffeisen）實務上對高齡借款人或投資出租物件之成數與例外條款略有差異，本工具以標準自住住宅承作準則為基準。
- 轉正（移除 `Beta` 標記）前需通過 5 角色黑盒假人驗貨（Persona QA）與實機 Safari / Chrome 安裝測試。

## 目前版本與 A 軌 `calculator-kit` 同位取代紀錄（2027-01-01）
- **目前版本**：**`v003 · Beta`**（已整合未提交之 `CH-HYPOTHEK-TRAG-P1-001` 滑桿錨點修正與 `T3 phase9 v003` 靜態合規修正，並完成 A 軌 `calculator-kit` 12 步同位取代）。
- **基準 SHA**：`origin/main` `69703dc` → `b68efae`（`LAW-SPEC.md` R0 雙核）→ 本次 `v003` 遷移提交。
- **單一引擎架構**：根目錄新增 `calc-kit.js`、`calc-descriptor.js` 與 `tools/calculator-kit/*`、`tools/oracles/index.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`；`calc.js` 改為零重複公式之單一引擎薄轉接層，完整保留 `TragCalc` API、`LAW_META`（`region: CH`、`reviewDue: 2027-01-15`、`timeZone: Europe/Zurich`）與 `ch-hypothek-trag.state.v1` 儲存鍵。
- **Parity Matrix（零功能閹割）**：
  - `CH-01` 瑞士負擔能力核心（5%/4.5% 設算利率、1% 維護、15/10 年線性攤還、≤1/3 上限、33% 臨界）：`improved`（精確 `BigInt` 有理數，消除舊版 `Math.ceil(cost/(1/3))` 浮點多算 +1 CHF 共 106 組與 `costR2` 30 組誤差）。
  - `CH-02` 雙層自備款門檻（≥20% 總額、≥10% 非 PK 硬自備款、PK > 10% 提醒）：`preserved`（精確整數比較，移除 `1e-9` 容差）。
  - `CH-03` 最高可負擔房價與瓶頸（`income`/`hardEquity`/`totalEquity`）：`improved`（三區段閉式精確有理數解，消除舊版 48 步二分浮點少算 1k CHF 共 9 組誤差）。
  - `CH-04`–`CH-06` 純 SVG 雙軌圖、`?` 利率／年期切換、`de`/`en`、`#language` 移入彈窗、`data-region="CH"`、18 語 `directory-names.json`、`R053` 主頁 `#share`、`R110` `#moreApps`、`#resetBtn`＋Undo Toast：`preserved`。
  - `CH-07` `CH-HYPOTHEK-TRAG-P1-001` `syncAmountRange` 同時套用至 `#priceRange` 與 `#incomeRange`（Chrome 實測 `100000→125000→100000`、`25000→30000→25000` 無跳號）：`improved`。
  - `CH-08` `LAW_META`＋`Europe/Zurich` `reviewDue`（`2027-01-15`）低調黃條提醒（R130/R196）＋模糊離焦範圍提示＋`#applyMaxBtn` 最高房價捷徑：`improved`。
  - `CH-09` `rulesNote`（`de`/`en`）誠實區分 SBVg 2025-01-01 法定最低自律規範與銀行常用模型假設（FINMA Guidance 02/2025 示例，如新屋 ~0.8% 維護費），對齊 `law-evidence.mjs` 來源核查：`corrected`。
  - `CH-10`–`CH-11` `ch-hypothek-trag.state.v1` 無損相容、`v1↔v2` 雙向回退演練、`sw.js`／`offline.html` 單檔重建同步：`preserved`。
  - `CH-12` 桌機 `1280×800` 雙欄零捲軸對稱一屏（`scrollW=1280, scrollH=800`），手機 `390×844` 單行 `44px` 頁首、零溢位、11 鈕全 ≥ 44×44px：`improved`。
- **驗收結果（全綠）**：
  - `check-law-spec.mjs ch-hypothek-trag --require-r0-verified`：PASS（`R0-VERIFIED`）。
  - `node tools/differential-test.mjs`：PASS（11 組獨立 Oracle 全吻合；2,500 組三方對拍 2,126 完全一致＋374 組已解釋舊版浮點修正、0 未決差異、200 組變形測試、無效輸入撤回與跨年規則檢查全過）。
  - `node tools/migration-drill.mjs`：PASS（`v1→v2→編輯→回退 v1→v1 編輯→重升 v2` 無損往返，6/6 領域突變攔截）。
  - `node --test tools/verify.mjs`：20/20 PASS。
  - `node tools/verify-calc-app.mjs ch-hypothek-trag --require-law-spec --smoke`：PASS（11 Oracle、6 R230 probes、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）。
  - Chrome 實測截圖自評（評審團 2.1 標準）：**94 / 100**（0 P0 / 0 P1，桌機 `1280×800` 無捲軸、手機 `390×844` `hdrH=44px`、R203 最短路徑、`file://offline.html` 正常、0 console/page errors）。
- **GitHub 發布紀錄（待本次提交後推送）**：
  - 原 `v001` 發布：2026-12-26T21:49:02.823Z（`https://github.com/peterkuo/ch-hypothek-trag`，Pages：`https://peterkuo.github.io/ch-hypothek-trag/`）。
  - `v002`：2026-12-27 R105/R154 防護。
  - `v003`：2027-01-01 A 軌 `calculator-kit` 同位取代＋`CH-HYPOTHEK-TRAG-P1-001`＋`T3 phase9` 合規整合。
