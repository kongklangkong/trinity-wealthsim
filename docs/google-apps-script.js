/**
 * ============================================================================
 * GOOGLE APPS SCRIPT FOR TRINITY WEALTHSIM PILOT TESTING (Google Sheets)
 * ============================================================================
 * วิธีใช้งาน (ใช้เวลา 1 นาที):
 *   1. เปิด Google Sheets สร้างชีตใหม่
 *   2. ไปที่เมนู Extensions -> Apps Script
 *   3. วางโค้ดนี้ลงไป แล้วกด Deploy -> New deployment -> Web app
 *      - Execute as: Me
 *      - Who has access: Anyone
 *   4. คัดลอก Web app URL (ลงท้ายด้วย /exec) ไปใส่ในหน้า Pilot Testing ของเว็บ
 *      หรือในไฟล์ .env (VITE_GOOGLE_SHEETS_WEBHOOK_URL="...")
 * ============================================================================
 */

function doPost(e) {
  var sheetName = 'PilotTelemetry';
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);

  var headers = [
    'session_id',
    'timestamp_iso',
    'session_type',
    'pdpa_consented',
    'age',
    'occupation',
    'investment_goal',
    'initial_capital_thb',
    'final_value_thb',
    'total_return_pct',
    'stated_risk_level',
    'portfolio_volatility_pct',
    'revealed_risk_level',
    'risk_mismatch_severity',
    'max_drawdown_pct',
    'loss_aversion_score',
    'disposition_effect_score',
    'panic_score',
    'discipline_score',
    'avg_decision_latency_sec',
    'sec_suitability_tier',
    'matched_portfolio_id',
    'rounds_completed',
  ];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }

  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    data.sessionId || '',
    data.timestampIso || new Date().toISOString(),
    data.sessionType || 'REAL_USER',
    data.pdpaConsented === true,
    data.age || '',
    data.occupation || '',
    data.investmentGoal || '',
    data.initialCapital || 0,
    data.finalValue || 0,
    data.totalReturnPct || 0,
    data.statedRiskLevel || '',
    data.statedVolatilityPct || 0,
    data.revealedRiskLevel || '',
    data.riskMismatchSeverity || 'NONE',
    data.maxDrawdownPct || 0,
    data.lossAversionScore || 0,
    data.dispositionEffectScore || 0,
    data.panicScore || 0,
    data.disciplineScore || 0,
    data.avgDecisionLatencySec || 0,
    data.secSuitabilityTier || '',
    data.matchedApprovedPortfolioId || '',
    data.roundsCompleted || 0,
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, sessionId: data.sessionId }))
    .setMimeType(ContentService.MimeType.JSON);
}
