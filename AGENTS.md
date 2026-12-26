# ch-hypothek-trag 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes ch-hypothek-trag`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。
- 每次交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有規範與地區豁免（CH / (A) 類硬地區限定）

- **地區分類**：本專案屬於 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`CH`**（Switzerland），公開清單 `webApps` 投遞標記為 `data-region="CH"`。
- **介面語系豁免（Beta 期）**：依專案派工規格與 `languages.md`，產品內文 UI 支援德文（`de`）與英文（`en`），其餘首選語系自動回退至 `en`；公開清單 `tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用瑞士（CH / Switzerland）。日後轉正前可依正式版規範補齊 18 語系或維持核准豁免。
- **目前版號狀態**：首版標記為 `v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。
- **免責底線**：主畫面結果區與「？」說明頁須清楚標示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 年度官方常數來源（SBVg / FINMA 20% 最低自備款含至少 10% 非第二支柱現金／3a、5% 設算利率、1% 維護費、二順位房貸 15 年線性攤還、總負擔 ≤ 1/3 毛收入）。
