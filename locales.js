'use strict';

// (A)-class Switzerland-specific app: UI supports German (de) + English (en).
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "CH Mortgage Tragbarkeit",
    "regionBadge": "CH · Switzerland",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Rules",
    "close": "Close",
    "reviewDueNotice": "Rule check reminder: 2026 Swiss mortgage reference rules are past their {due} review date. Estimates remain available — verify current bank & SBA guidelines.",
    "heroLabel": "Affordability ratio (Tragbarkeit)",
    "heroLimit": "Bank limit ≤ 33.3% (1/3 gross income)",
    "statusPass": "Affordable (Pass)",
    "statusNear": "Near 33.3% ceiling",
    "statusFail": "Not affordable (Fail)",
    "annualCostLabel": "Imputed cost / yr",
    "monthlyCostSub": "CHF {mo} / mo",
    "minIncomeLabel": "Min. required gross income",
    "maxPriceLabel": "Max. price for your finances",
    "applyMaxPrice": "Use max price",
    "bottleneckIncome": "limited by income",
    "bottleneckHard": "limited by 10% hard equity",
    "bottleneckEquity": "limited by 20% equity",
    "priceLabel": "Purchase price (CHF)",
    "priceRangeHint": "Range CHF 100'000 – 20'000'000 · step CHF 25'000",
    "hardEquityLabel": "Cash & Pillar 3a (Hard equity)",
    "hardEquityHint": "{pct}% of price · min 10%",
    "pillar2Label": "Pillar 2 / Pension fund (LPP/BVG)",
    "pillar2Hint": "{pct}% of price · max 10% toward 20% floor",
    "pillar2Note": "Pillar 2 > 10% of price (valid since hard equity ≥ 10%, reduces pension).",
    "equityPass": "Equity OK: {pct}% ({hard}% hard + {pk}% Pillar 2)",
    "equityFailTotal": "Equity < 20%: short by CHF {gap}",
    "equityFailHard": "Hard equity < 10%: need CHF {gap} more non-Pillar-2 funds",
    "incomeLabel": "Gross annual household income (CHF)",
    "incomeRangeHint": "Range CHF 20'000 – 5'000'000 · step CHF 5'000",
    "inputClampedHint": "Value adjusted to valid range ({min} – {max}).",
    "chartTitle": "Financing Stack & 33.3% Affordability Gauge",
    "legHard": "Hard equity",
    "legPk": "Pillar 2",
    "legFirst": "1st mortgage",
    "legSecond": "2nd mortgage",
    "bdMortgage": "Total mortgage ({ltv}% LTV)",
    "bdMortgageSplit": "1st: {m1} · 2nd: {m2}",
    "bdInterest": "Imputed interest ({rate}%)",
    "bdMaintenance": "Maintenance (1.0% price)",
    "bdAmort": "2nd amort. ({yrs}y linear)",
    "share": "Share result",
    "reset": "Reset",
    "shareCopied": "Result summary copied to clipboard.",
    "shareFailed": "Unable to share or copy summary.",
    "resetDone": "Inputs reset to CHF 1'000'000 baseline.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only (CH 2026 SBA minimum & common Swiss bank model assumptions). Not official financial, tax, or legal advice.",
    "rulesHeading": "Rules vs. Bank Assumptions (2026)",
    "rateBasisLabel": "Imputed interest rate",
    "rate50": "5.0% (Swiss standard)",
    "rate45": "4.5% (Select lenders)",
    "amortBasisLabel": "2nd mortgage amortization",
    "amort15": "15 years (SBA max)",
    "amort10": "10 years (closer to age 65)",
    "rulesNote": "Statutory minimum (Swiss Bankers Association / SBA self-regulation, revised 2025-01-01): at least 10% hard equity (non-Pillar-2) and linear amortization of debt above 2/3 LTV within 15 years (lender-specific exceptions and retirement rules may apply). Common bank underwriting assumptions (illustrated in FINMA Guidance 02/2025; individual banks set their own policies, e.g. ~0.8% maintenance for new builds): 20% total equity benchmark, 5.0% imputed interest, 1.0% maintenance, and ≤ 1/3 (33.3%) sustainable gross income.",
    "regionHeading": "Applicable Region & Privacy",
    "regionNotice": "Built specifically for Swiss residential mortgages (Switzerland / CH). All numbers stay in your browser storage on this device — zero data leaves your device. For official financing approval, consult a Swiss bank or mortgage advisor.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTemplate": "CH Mortgage Tragbarkeit ({status})\nPrice: CHF {price} · Equity: CHF {equity} ({eqPct}%: {hardPct}% hard + {pkPct}% Pillar 2)\nMortgage: CHF {mortgage} ({ltv}% LTV) · Income: CHF {income}/yr\nTragbarkeit: {ratio}% (Cost CHF {cost}/yr = Interest {int} + Maint. {maint} + Amort. {amort})",
    "shareApp": "Share this app"
  },
  "de": {
    "name": "Deutsch",
    "appTitle": "Hypothek Tragbarkeit (CH)",
    "regionBadge": "CH · Schweiz",
    "language": "Sprache",
    "auto": "Automatisch",
    "help": "Regeln & Hilfe",
    "close": "Schließen",
    "reviewDueNotice": "Hinweis zur Regelprüfung: Die Schweizer Referenzwerte 2026 haben das Prüfdatum {due} überschritten. Die Berechnung bleibt nutzbar — bitte aktuelle Bank- und SBVg-Vorgaben prüfen.",
    "heroLabel": "Tragbarkeit (Belastung)",
    "heroLimit": "Bank-Limit ≤ 33,3 % (1/3 Bruttoeinkommen)",
    "statusPass": "Tragbar (Erfüllt)",
    "statusNear": "Knapp an 33,3-%-Grenze",
    "statusFail": "Nicht tragbar",
    "annualCostLabel": "Kalk. Wohnkosten / Jahr",
    "monthlyCostSub": "CHF {mo} / Mt.",
    "minIncomeLabel": "Mind. Bruttoeinkommen",
    "maxPriceLabel": "Max. Kaufpreis (aktuell)",
    "applyMaxPrice": "Max. Preis nutzen",
    "bottleneckIncome": "begrenzt durch Einkommen",
    "bottleneckHard": "begrenzt durch 10 % harte Eigenmittel",
    "bottleneckEquity": "begrenzt durch 20 % Eigenkapital",
    "priceLabel": "Kaufpreis (CHF)",
    "priceRangeHint": "Bereich CHF 100'000 – 20'000'000 · Schritt CHF 25'000",
    "hardEquityLabel": "Barmittel & Säule 3a (Harte Eigenmittel)",
    "hardEquityHint": "{pct} % vom Preis · mind. 10 %",
    "pillar2Label": "Pensionskasse (2. Säule / BVG)",
    "pillar2Hint": "{pct} % vom Preis · max. 10 % für 20 %-Basis",
    "pillar2Note": "2. Säule > 10 % vom Preis (zulässig bei ≥ 10 % harten Mitteln, kürzt Rente).",
    "equityPass": "Eigenkapital OK: {pct} % ({hard} % hart + {pk} % PK)",
    "equityFailTotal": "Eigenkapital < 20 %: es fehlen CHF {gap}",
    "equityFailHard": "Harte Mittel < 10 %: CHF {gap} ohne PK nötig",
    "incomeLabel": "Brutto-Haushaltseinkommen / Jahr (CHF)",
    "incomeRangeHint": "Bereich CHF 20'000 – 5'000'000 · Schritt CHF 5'000",
    "inputClampedHint": "Wert auf zulässigen Bereich korrigiert ({min} – {max}).",
    "chartTitle": "Finanzierungsstruktur & 33,3-%-Tragbarkeitsbalken",
    "legHard": "Hartes EK",
    "legPk": "2. Säule",
    "legFirst": "1. Hypothek",
    "legSecond": "2. Hypothek",
    "bdMortgage": "Hypothek total ({ltv} % Bel.)",
    "bdMortgageSplit": "1.: {m1} · 2.: {m2}",
    "bdInterest": "Kalk. Zins ({rate} %)",
    "bdMaintenance": "Unterhalt (1,0 % Preis)",
    "bdAmort": "Amortisation 2. Hyp. ({yrs} J.)",
    "share": "Ergebnis teilen",
    "reset": "Zurücksetzen",
    "shareCopied": "Zusammenfassung in Zwischenablage kopiert.",
    "shareFailed": "Teilen oder Kopieren fehlgeschlagen.",
    "resetDone": "Eingaben auf CHF 1'000'000 zurückgesetzt.",
    "undo": "Rückgängig",
    "disclaimerShort": "Nur lokale Richtwertberechnung (CH-SBVg-Mindestanforderung 2026 & übliche Bankannahmen). Keine offizielle Finanz-, Steuer- oder Rechtsberatung.",
    "rulesHeading": "Mindestvorgaben vs. Bankannahmen (2026)",
    "rateBasisLabel": "Kalkulatorischer Zinssatz",
    "rate50": "5,0 % (CH-Standard)",
    "rate45": "4,5 % (einzelne Banken)",
    "amortBasisLabel": "Amortisationsdauer 2. Hypothek",
    "amort15": "15 Jahre (SBVg-Max.)",
    "amort10": "10 Jahre (näher an Alter 65)",
    "rulesNote": "Mindestanforderung der SBVg-Selbstregulierung (revidiert ab 01.01.2025): mind. 10 % harte Eigenmittel ohne 2. Säule sowie lineare Amortisation der Belehnung über 2/3 innert 15 Jahren (Ausnahmen und Ruhestandsregeln je nach Institut). Übliche Modellannahmen der Banken (vgl. FINMA-Aufsichtsmitteilung 02/2025 als Beispielwerte, z. B. ~0,8 % Unterhalt bei Neubauten; Institute legen interne Richtlinien fest): 20 % Gesamteigenkapital, 5,0 % kalk. Zins, 1,0 % Unterhalt und Belastung ≤ 1/3 (33,3 %) des nachhaltigen Bruttoeinkommens.",
    "regionHeading": "Geltungsbereich & Datenschutz",
    "regionNotice": "Speziell für Schweizer Wohnhypotheken (Schweiz / CH) entwickelt. Alle Eingaben bleiben lokal im Browserspeicher — nichts wird hochgeladen. Verbindliche Kreditzusagen erteilen Schweizer Banken.",
    "pastTitle": "Versionsverlauf",
    "pastCurrent": "Aktuelle Version",
    "pastHint": "Öffne eine feste Version mit eigenen Einstellungen in einem neuen Tab oder lade die HTML-Datei herunter. Die aktuelle Version bleibt unverändert.",
    "openPast": "Öffnen",
    "savePast": "Herunterladen",
    "pastAll": "Alle Versionen anzeigen",
    "pastLoading": "Wird geladen…",
    "pastEmpty": "Keine älteren Versionen verfügbar.",
    "pastUnavailable": "Prüfe die Internetverbindung und öffne den Versionsverlauf erneut.",
    "installApple": "In Safari auf Teilen → Zum Home-Bildschirm → Hinzufügen tippen.",
    "installAndroid": "Öffne in Chrome das Menü ⋮, wähle „Installieren“ oder „Zum Startbildschirm hinzufügen“ und folge den Anweisungen.",
    "download": "HTML für die Offline-Nutzung laden",
    "browserUpdates": "Der Browser sucht bei jedem Öffnen nach Updates.",
    "updates": "Zum Aktualisieren der installierten App „Updates suchen und installieren“ wählen. Die neue Version wird beim nächsten Öffnen aktiv.",
    "downloadHelp": "Speichert die aktuelle Version als Offline-HTML. Die installierte App bleibt unverändert. Nach einem Update die Datei erneut herunterladen.",
    "fixedVersion": "Die HTML-Datei wird auch mit Internetverbindung nicht automatisch aktualisiert. Lade sie für eine neuere Version erneut herunter.",
    "author": "TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.",
    "moreApps": "Weitere Apps von TaiOne ↗",
    "moreAppsAria": "Weitere Apps von TaiOne (öffnet in einem neuen Tab)",
    "feedback": "Problem melden / Vorschlag / Wunsch",
    "checkUpdate": "Updates suchen und installieren",
    "checking": "Suche läuft…",
    "latest": "Die Version ist aktuell.",
    "updated": "Das Update wird beim nächsten Öffnen wirksam.",
    "updateFailed": "Update fehlgeschlagen. Prüfe die Verbindung und versuche es erneut.",
    "summaryTemplate": "CH Hypothek Tragbarkeit ({status})\nKaufpreis: CHF {price} · Eigenkapital: CHF {equity} ({eqPct}%: {hardPct}% hart + {pkPct}% PK)\nHypothek: CHF {mortgage} ({ltv}% Bel.) · Einkommen: CHF {income}/J.\nTragbarkeit: {ratio}% (Kosten CHF {cost}/J. = Zins {int} + Unterhalt {maint} + Amort. {amort})",
    "shareApp": "Diese App teilen"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
