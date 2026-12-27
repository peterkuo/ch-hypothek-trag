# ch-hypothek-trag 專案交接

## 專案定位與地區標記
- **產品名稱**：CH Mortgage Tragbarkeit（瑞士房貸負擔能力 Tragbarkeit）
- **Slug / 預定 Repo**：`ch-hypothek-trag` / `peterkuo/ch-hypothek-trag`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`data-region="CH"`**（Switzerland）。
- **語系政策**：產品內文 UI 支援 `de` + `en`（其餘首選語系依規範自動回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短在地名稱並註明瑞士地區（CH）。
- **目前版本**：**`v001 · Beta`**（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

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

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T21:49:02.823Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ch-hypothek-trag（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ch-hypothek-trag/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ch-hypothek-trag --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
