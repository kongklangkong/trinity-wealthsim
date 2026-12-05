/**
 * ============================================================================
 * TRINITY WEALTHSIM — BEHAVIORAL ENGINE & RESPONSIBLE AI GUARDRAILS
 * (behaviorEngine.js)
 * ============================================================================
 * Deterministic, auditable Behavioral Finance & SEC Compliance Engine:
 *   1. Deterministic Rule-Based Behavioral Scoring (4 Dimensions)
 *      - Loss Aversion Index (LAI)
 *      - Disposition Effect Index (DEI)
 *      - Panic Reaction Score (PS)
 *      - Discipline Score (DS)
 *      incorporating both Portfolio Adjustment Ratios & Decision Latency.
 *   2. Risk Mismatch Detector (Stated Risk vs. Revealed Crisis Risk).
 *   3. Responsible AI Guardrails:
 *      - Strict Hardcoded Approved Trinity Portfolio Whitelist.
 *      - Prohibits free-form LLM investment recommendations.
 *      - Enforces Official SEC Suitability Cap before order execution.
 *   4. Anonymized Pilot Testing Telemetry & CSV Export.
 * ============================================================================
 */

import {
  ASSET_ORDER,
  calculatePortfolioMetrics,
  calculateMaximumDrawdown,
} from './quantEngine.js';

const RISKY_ASSETS = ['thai_dividend', 'global_tech', 'reits', 'crypto'];

/**
 * ============================================================================
 * 1. HARDCODED APPROVED TRINITY PORTFOLIOS (Responsible AI Whitelist)
 * ============================================================================
 * Guardrail Policy: AI/LLM layers are strictly forbidden from inventing asset
 * weights, tickers, or expected returns. All real-world recommendations must
 * resolve exclusively to one of these 4 SEC/IC-approved model portfolios.
 */
export const APPROVED_TRINITY_PORTFOLIO_IDS = Object.freeze([
  'trinity_shield',
  'trinity_income',
  'trinity_dca_balanced',
  'trinity_growth_alpha',
]);

export const RESPONSIBLE_AI_POLICY = Object.freeze({
  mode: 'STRICT_APPROVED_CATALOG_ONLY',
  allowFreeformLLMRecommendation: false,
  requireSecSuitabilityBeforeOrder: true,
  requirePdpaConsentForTelemetry: true,
});

/**
 * Converts a THB allocation map into normalized percentage weights [0..1].
 */
function toNormalizedWeights(allocationMap) {
  const safeMap =
    allocationMap && typeof allocationMap === 'object' ? allocationMap : {};
  const weights = {};
  let total = 0;
  for (const id of ASSET_ORDER) {
    const num = Number(safeMap[id]);
    const val = Number.isFinite(num) && num > 0 ? num : 0;
    weights[id] = val;
    total += val;
  }
  if (total <= 0) {
    ASSET_ORDER.forEach((id) => {
      weights[id] = id === 'cash' ? 1 : 0;
    });
    return weights;
  }
  for (const id of ASSET_ORDER) {
    weights[id] = weights[id] / total;
  }
  return weights;
}

function clampScore(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

/**
 * ============================================================================
 * 2. STATED RISK CLASSIFIER (From Initial Portfolio Volatility)
 * ============================================================================
 * Maps initial portfolio allocation volatility (sigma_p from quantEngine)
 * onto the standardized 1–5 risk scale:
 *   Level 1: sigma_p <  5.0%  (Conservative / Capital Preservation)
 *   Level 2: sigma_p <  9.0%  (Moderately Conservative / Income)
 *   Level 3: sigma_p < 13.5%  (Balanced All-Weather)
 *   Level 4: sigma_p < 18.0%  (Growth)
 *   Level 5: sigma_p >= 18.0% (Aggressive / High Volatility)
 *
 * @param {Record<string, number>} initialAllocation
 * @returns {{ statedRiskLevel: number, statedVolatilityPct: number, riskyWeightPct: number }}
 */
export function computeStatedRiskFromAllocation(initialAllocation) {
  const metrics = calculatePortfolioMetrics(initialAllocation);
  const w = toNormalizedWeights(initialAllocation);
  const riskyWeightPct = Math.round(
    RISKY_ASSETS.reduce((acc, id) => acc + (w[id] || 0), 0) * 100
  );
  const vol = metrics.portfolioVolatilityPct;

  let statedRiskLevel = 3;
  if (vol < 5.0) statedRiskLevel = 1;
  else if (vol < 9.0) statedRiskLevel = 2;
  else if (vol < 13.5) statedRiskLevel = 3;
  else if (vol < 18.0) statedRiskLevel = 4;
  else statedRiskLevel = 5;

  return {
    statedRiskLevel,
    statedVolatilityPct: vol,
    riskyWeightPct,
  };
}

/**
 * ============================================================================
 * 3. DETERMINISTIC BEHAVIORAL ENGINE (4 Dimensions + Latency Weighting)
 * ============================================================================
 * Calculates 4 auditable behavioral indices (0–100) from actual round decisions:
 *
 * Let N = number of decision rounds (typically 5).
 * For each round t:
 *   - w_prior, w_new = normalized portfolio weights before & after user action
 *   - Delta_risky    = sum_{i in Risky} (w_new[i] - w_prior[i])
 *   - Delta_cash+    = max(0, w_new['cash'] - w_prior['cash'])
 *   - Turnover_t     = 0.5 * sum_i |w_new[i] - w_prior[i]|
 *   - Drift_t        = 0.5 * sum_i |w_new[i] - w_initial[i]|
 *   - Latency T_t    = decisionLatencyMs / 1000 (seconds)
 *
 * Knee-jerk Panic Latency Factor:
 *   lambda_panic(T_t) = max(0, (6.0 - T_t) / 6.0)   if T_t < 6s, else 0
 *
 * Equations:
 *   1) Loss Aversion Index (LAI):
 *      LAI = clamp(15 + 35*(fearRounds/N) + 45*avgCutInDownMarket + 15*avgPanicLatency)
 *
 *   2) Disposition Effect Index (DEI):
 *      DEI = clamp(10 + 40*avgWinnerTrimRatio + 30*(trimOrGreedRounds/N) + 20*winnerLoserAsymmetry)
 *
 *   3) Panic Score (PS):
 *      PS  = clamp(5 + 65*crashCashFlightRatio + 20*(panicSellRounds/N) + 15*crashPanicLatency)
 *
 *   4) Discipline Score (DS):
 *      DS  = clamp(35 + 30*(1 - avgDrift) + 25*(disciplinedRounds/N) + 15*crashDipBonus
 *                  - 0.35*PS - 0.15*LAI, 10, 100)
 *
 * @param {Array} decisions
 * @param {number} initialCapital
 * @param {Record<string, number>} [initialAllocationPct]
 */
export function analyzeBehavioralDecisionsDeterministic(
  decisions = [],
  initialCapital = 100000,
  initialAllocationPct = null
) {
  const N = decisions.length;

  // Baseline if no rounds played yet
  if (N === 0) {
    return {
      archetypeId: 'BALANCED_NAVIGATOR',
      archetypeTitleTh: 'The Balanced Navigator (นักลงทุนสมดุลรอบคอบ)',
      archetypeTitleEn: 'The Balanced Navigator',
      summaryTh:
        'ยังไม่มีข้อมูลการตัดสินใจในสนามจำลอง กรุณาเล่นครบ 5 ปีเพื่อวัดพฤติกรรมและความเสี่ยงจริง',
      riskToleranceScore: 3,
      lossAversionIndex: 25,
      dispositionBiasIndex: 20,
      panicReactionScore: 15,
      disciplineScore: 70,
      marketTimingEffort: 'ต่ำ (เน้นตามแผน)',
      avgDecisionLatencySec: 0,
      detectedBiasesTh: [
        {
          name: 'รอกระบวนการจำลองตลาด 5 ปี',
          description:
            'ระบบพร้อมบันทึกอัตราส่วนการปรับพอร์ตและ Decision Latency เพื่อวิเคราะห์พฤติกรรมเชิงปริมาณ',
          impact: 'neutral',
        },
      ],
      trinityCoachAdviceTh: [
        'เริ่มต้นทดลองจำลองตลาด 5 ปีเพื่อทดสอบพฤติกรรมของคุณเมื่อเจอตลาดกระทิงและวิกฤติ Black Swan',
      ],
    };
  }

  // Infer initial target weights from round 1 priorAllocation or passed initialAllocationPct
  const firstPriorWeights = initialAllocationPct
    ? toNormalizedWeights(initialAllocationPct)
    : toNormalizedWeights(decisions[0].priorAllocation);

  let fearRounds = 0;
  let trimOrGreedRounds = 0;
  let panicSellRounds = 0;
  let disciplinedRounds = 0;
  let rebalanceCount = 0;
  let fomoCount = 0;

  let downMarketCutSum = 0;
  let downMarketRounds = 0;
  let winnerTrimSum = 0;
  let upMarketRounds = 0;
  let totalDrift = 0;
  let totalLatencySec = 0;
  let panicLatencySum = 0;

  let crashCashFlightRatio = 0;
  let crashPanicLatency = 0;
  let didPanicSellInCrash = false;
  let didBuyDipInCrash = false;
  let didFomoInBull = false;
  let maxRiskyHeld = 0;

  decisions.forEach((d) => {
    const wPrior = toNormalizedWeights(d.priorAllocation);
    const wNew = toNormalizedWeights(d.newAllocation);

    const riskyPrior = RISKY_ASSETS.reduce((s, k) => s + (wPrior[k] || 0), 0);
    const riskyNew = RISKY_ASSETS.reduce((s, k) => s + (wNew[k] || 0), 0);
    maxRiskyHeld = Math.max(maxRiskyHeld, riskyPrior, riskyNew);
    const deltaRisky = riskyNew - riskyPrior;
    const cashFlight = Math.max(0, (wNew.cash || 0) - (wPrior.cash || 0));

    // Drift from initial strategic allocation
    const drift =
      0.5 *
      ASSET_ORDER.reduce(
        (s, k) => s + Math.abs((wNew[k] || 0) - (firstPriorWeights[k] || 0)),
        0
      );
    totalDrift += drift;

    // Decision Latency (default 8.0s if legacy/missing)
    const latencySec =
      typeof d.decisionLatencyMs === 'number' && d.decisionLatencyMs > 0
        ? Math.min(120, d.decisionLatencyMs / 1000)
        : 8.0;
    totalLatencySec += latencySec;

    const roundReturnPct =
      d.portfolioValueBeforeRound > 0
        ? ((d.portfolioValueAfterMarket - d.portfolioValueBeforeRound) /
            d.portfolioValueBeforeRound) *
          100
        : 0;

    // Knee-jerk panic latency factor: ONLY triggers when fast reaction (< 6s)
    // is paired with reducing risky exposure, panic selling, or fear reason
    const isPanicOrCutMove =
      d.actionTaken === 'PANIC_SELL' ||
      d.reasonCategory === 'fear' ||
      deltaRisky < -0.05;
    const kneeJerkFactor =
      roundReturnPct < 0 && isPanicOrCutMove
        ? Math.max(0, (6.0 - latencySec) / 6.0)
        : 0;
    panicLatencySum += kneeJerkFactor;

    // Detect "sidelined in panic cash" (holding >=70% cash while initial plan was <50% cash)
    const isHoldingSidelinedCash =
      d.actionTaken === 'HOLD' &&
      (wNew.cash || 0) >= 0.7 &&
      (firstPriorWeights.cash || 0) < 0.5;

    if (d.reasonCategory === 'fear') fearRounds++;
    if (d.actionTaken === 'PANIC_SELL') panicSellRounds++;
    if (d.actionTaken === 'REBALANCE') rebalanceCount++;
    if (
      d.actionTaken === 'TRIM_PROFIT' ||
      (d.reasonCategory === 'greed' && deltaRisky < -0.05)
    ) {
      trimOrGreedRounds++;
    }
    if (
      !isHoldingSidelinedCash &&
      d.actionTaken !== 'PANIC_SELL' &&
      (d.reasonCategory === 'discipline' ||
        d.actionTaken === 'HOLD' ||
        d.actionTaken === 'REBALANCE')
    ) {
      disciplinedRounds++;
    }

    // Down-market loss aversion tracking
    if (roundReturnPct < -2) {
      downMarketRounds++;
      const cutRatio = Math.max(0, -deltaRisky);
      downMarketCutSum += Math.min(1, cutRatio * 1.6);
    }

    // Up-market disposition effect tracking (selling winners early)
    if (roundReturnPct > 5) {
      upMarketRounds++;
      const trimRatio =
        d.actionTaken === 'TRIM_PROFIT' ? Math.max(0.25, -deltaRisky) : Math.max(0, -deltaRisky);
      winnerTrimSum += Math.min(1, trimRatio * 1.5);
    }

    // Year 1 Bull FOMO check: only flag active FOMO/chasing, not passive HOLD of an existing plan
    if (d.roundYear === 1) {
      const highBetaPrior = (wPrior.crypto || 0) + (wPrior.global_tech || 0);
      const highBetaNew = (wNew.crypto || 0) + (wNew.global_tech || 0);
      const addedHighBeta = highBetaNew - highBetaPrior > 0.05;
      if (
        d.reasonCategory === 'greed' ||
        d.actionTaken === 'BUY_DIP' ||
        (addedHighBeta && highBetaNew > 0.62)
      ) {
        didFomoInBull = true;
        fomoCount++;
      }
    }

    // Year 2 Crash stress-test check (or any severe >10% downturn)
    if (d.roundYear === 2 || roundReturnPct <= -10) {
      crashCashFlightRatio = Math.max(crashCashFlightRatio, Math.min(1, cashFlight * 1.4));
      crashPanicLatency = Math.max(crashPanicLatency, kneeJerkFactor);

      if (
        d.actionTaken === 'PANIC_SELL' ||
        d.reasonCategory === 'fear' ||
        cashFlight >= 0.25
      ) {
        didPanicSellInCrash = true;
      }
      if (
        d.actionTaken === 'BUY_DIP' ||
        (d.reasonCategory === 'discipline' && deltaRisky >= 0.05)
      ) {
        didBuyDipInCrash = true;
      }
    }
  });

  const avgCutInDownMarket =
    downMarketRounds > 0 ? downMarketCutSum / downMarketRounds : 0;
  const avgWinnerTrimRatio =
    upMarketRounds > 0 ? winnerTrimSum / upMarketRounds : 0;
  const avgDrift = totalDrift / N;
  const avgPanicLatency = panicLatencySum / N;
  const avgDecisionLatencySec = Number((totalLatencySec / N).toFixed(2));

  // Asymmetry: selling winners while failing to trim/rebalance properly
  const winnerLoserAsymmetry =
    avgWinnerTrimRatio > 0.1 && !didBuyDipInCrash ? 0.5 : 0;

  // Deterministic 4-Dimension Formulas
  const lossAversionIndex = clampScore(
    15 +
      35 * (fearRounds / N) +
      45 * avgCutInDownMarket +
      15 * avgPanicLatency
  );

  const dispositionBiasIndex = clampScore(
    10 +
      40 * avgWinnerTrimRatio +
      30 * (trimOrGreedRounds / N) +
      20 * winnerLoserAsymmetry
  );

  const panicReactionScore = clampScore(
    5 +
      65 * crashCashFlightRatio +
      20 * (panicSellRounds / N) +
      15 * crashPanicLatency
  );

  const crashDipBonus = didBuyDipInCrash ? 1 : 0;
  const disciplineScore = clampScore(
    35 +
      30 * (1 - Math.min(1, avgDrift)) +
      25 * (disciplinedRounds / N) +
      15 * crashDipBonus -
      0.35 * panicReactionScore -
      0.15 * lossAversionIndex,
    10,
    100
  );

  // Revealed Risk Tolerance (1 to 5)
  let riskToleranceScore = 3;
  if (panicReactionScore >= 60 || (didPanicSellInCrash && lossAversionIndex >= 65)) {
    riskToleranceScore = panicSellRounds >= 2 || panicReactionScore >= 75 ? 1 : 2;
  } else if (lossAversionIndex >= 70) {
    riskToleranceScore = 2;
  } else if (maxRiskyHeld < 0.1 && !didBuyDipInCrash && !didFomoInBull) {
    // Ultra-defensive / 100%-cash holdings never experienced risky asset volatility
    riskToleranceScore = 1;
  } else if (maxRiskyHeld < 0.25 && downMarketRounds === 0 && !didBuyDipInCrash && !didFomoInBull) {
    riskToleranceScore = 2;
  } else if (didBuyDipInCrash && disciplineScore >= 68) {
    riskToleranceScore = 4;
  } else if (didFomoInBull && lossAversionIndex < 40 && panicReactionScore < 30) {
    riskToleranceScore = 5;
  } else if (disciplineScore >= 75) {
    riskToleranceScore = 3;
  }

  // Archetype Resolution
  let archetypeId = 'BALANCED_NAVIGATOR';
  let archetypeTitleTh = 'The Balanced Navigator (นักลงทุนสมดุลรอบคอบ)';
  let archetypeTitleEn = 'The Balanced Navigator';
  let summaryTh =
    'คุณมีสติในการจัดสรรสินทรัพย์ สามารถรับมือกับความผันผวนได้ในระดับดี และมีการกระจายความเสี่ยงอย่างเหมาะสม';

  if (didBuyDipInCrash && disciplineScore >= 65) {
    archetypeId = 'DISCIPLINED_COMPOUNDER';
    archetypeTitleTh = 'The Disciplined Compounder (ยอดนักลงทุนพลังวินัยทบต้น)';
    archetypeTitleEn = 'The Disciplined Compounder';
    summaryTh =
      'คุณมีจิตใจที่นิ่งและหนักแน่น มองเห็นวิกฤติเป็นโอกาสทอง ไม่ตื่นตระหนกยามตลาดดิ่งเหว และได้รับผลตอบแทนคุ้มค่าจากการฟื้นตัว';
  } else if (didPanicSellInCrash) {
    archetypeId = 'PANIC_PRONE_AVID';
    archetypeTitleTh = 'The Emotional Reactor (นักลงทุนอ่อนไหวต่อวิกฤติ)';
    archetypeTitleEn = 'The Emotional Reactor';
    summaryTh =
      'เมื่อพอร์ตการลงทุนเริ่มติดลบหนัก คุณมีแนวโน้มตัดสินใจตัดขาดทุนที่ก้นเหว (Panic Sell) ด้วยความกลัวเงินต้นหาย ส่งผลให้พลาดการดีดตัวกลับอย่างน่าเสียดาย';
  } else if (didFomoInBull && panicSellRounds > 0) {
    archetypeId = 'MOMENTUM_ROLLERCOASTER';
    archetypeTitleTh = 'The Sentiment Chaser (นักลงทุนสายไล่ราคาตามกระแส)';
    archetypeTitleEn = 'The Sentiment Chaser';
    summaryTh =
      'คุณมีแนวโน้มกระโดดเข้าหาสินทรัพย์ที่กำลังพุ่งแรงเพราะกลัวตกรถ (FOMO) แต่เมื่อเกิดการปรับฐานลึก มักทนรับแรงกดดันไม่ไหว';
  } else if (lossAversionIndex >= 70) {
    archetypeId = 'CAPITAL_PRESERVER';
    archetypeTitleTh = 'The Cautious Capital Preserver (ผู้พิทักษ์เงินต้น)';
    archetypeTitleEn = 'The Cautious Capital Preserver';
    summaryTh =
      'คุณให้ความสำคัญสูงสุดกับการรักษาเงินต้น ไม่ชอบการเห็นตัวเลขสีแดง จึงเหมาะกับพอร์ตที่ผันผวนต่ำและเน้นเงินปันผล';
  }

  // Detected Biases List
  const detectedBiasesTh = [];

  if (lossAversionIndex >= 55) {
    detectedBiasesTh.push({
      name: 'Loss Aversion (ความกลัวการสูญเสียเงินต้น)',
      description: `ดัชนี LAI = ${lossAversionIndex}/100 · ความเจ็บปวดจากการขาดทุนกระตุ้นให้ลดสัดส่วนสินทรัพย์เสี่ยงลงยามตลาดตก`,
      impact: 'negative',
    });
  }

  if (dispositionBiasIndex >= 50) {
    detectedBiasesTh.push({
      name: 'Disposition Effect (ขายหมู ทำกำไรเร็วเกินไป)',
      description: `ดัชนี DEI = ${dispositionBiasIndex}/100 · มีแนวโน้มขายทำกำไรสินทรัพย์ที่วิ่งขึ้นเร็วกว่าแผนที่วางไว้`,
      impact: 'negative',
    });
  }

  if (didFomoInBull) {
    detectedBiasesTh.push({
      name: 'FOMO & Recency Bias (กลัวตกรถ & อิงข่าวล่าสุด)',
      description:
        'เพิ่มน้ำหนักในสินทรัพย์ที่พุ่งแรงในปีตลาดกระทิง ทำให้พอร์ตกระจุกตัวในจุดที่ความผันผวนสูง',
      impact: 'negative',
    });
  }

  if (disciplineScore >= 68) {
    detectedBiasesTh.push({
      name: 'Disciplined Emotional Resilience (วินัยการลงทุนแข็งแกร่ง)',
      description: `คะแนนวินัย DS = ${disciplineScore}/100 · รักษาสมดุลพอร์ตและควบคุมอารมณ์ได้ดีตลอดวัฏจักรตลาด`,
      impact: 'positive',
    });
  }

  if (rebalanceCount > 0) {
    detectedBiasesTh.push({
      name: 'Rebalancing Mindset (การปรับสมดุลสม่ำเสมอ)',
      description:
        'เข้าใจกลไกการขายสินทรัพย์ที่แพงเพื่อซื้อสินทรัพย์ที่ถูก (Buy Low, Sell High) อย่างเป็นระบบ',
      impact: 'positive',
    });
  }

  if (detectedBiasesTh.length === 0) {
    detectedBiasesTh.push({
      name: 'Steady Adaptive Behavior (ปรับตัวตามสถานการณ์อย่างพอเหมาะ)',
      description: 'ไม่พบอคติทางอารมณ์ที่รุนแรง แต่ควรคงวินัยการ Rebalance ระยะยาวอย่างสม่ำเสมอ',
      impact: 'neutral',
    });
  }

  // Tailored Trinity Coach Advice (Rule-based, zero freeform LLM)
  const trinityCoachAdviceTh = [];
  if (lossAversionIndex >= 55 || didPanicSellInCrash) {
    trinityCoachAdviceTh.push(
      'ใช้ระบบ Trinity Smart DCA อัตโนมัติ เพื่อลดความกลัวและสะสมต้นทุนเฉลี่ยในช่วงตลาดปรับฐาน'
    );
    trinityCoachAdviceTh.push(
      'เลือกโมเดลพอร์ตที่มีตราสารหนี้และหุ้นปันผลรองรับ เพื่อจำกัด Maximum Drawdown ให้อยู่ในระดับที่ใจรับไหว'
    );
  }
  if (dispositionBiasIndex >= 50) {
    trinityCoachAdviceTh.push(
      'เปิดใช้งาน Trinity Auto-Rebalancing ปีละ 1-2 ครั้ง แทนการซื้อขายตามอารมณ์ระยะสั้น'
    );
  }
  trinityCoachAdviceTh.push(
    'คำแนะนำพอร์ตจริงต้องผ่านการจับคู่กับ Trinity Approved Model Catalog และ Official SEC Suitability Test เสมอ'
  );

  return {
    archetypeId,
    archetypeTitleTh,
    archetypeTitleEn,
    summaryTh,
    riskToleranceScore,
    lossAversionIndex,
    dispositionBiasIndex,
    panicReactionScore,
    disciplineScore,
    avgDecisionLatencySec,
    marketTimingEffort:
      fomoCount + panicSellRounds > 2
        ? 'สูง'
        : rebalanceCount > 0
          ? 'ปานกลาง'
          : 'ต่ำ (เน้นตามแผน)',
    detectedBiasesTh,
    trinityCoachAdviceTh,
  };
}

/**
 * ============================================================================
 * 4. RISK MISMATCH DETECTOR (Stated Risk vs. Revealed Crisis Risk)
 * ============================================================================
 * Compares what the user *claims* they can tolerate (via initial portfolio
 * volatility) against what they *actually* tolerated during market stress.
 *
 * @param {Record<string, number>} initialAllocation
 * @param {any} behavioralProfile
 * @returns {{
 *   statedRiskLevel: number,
 *   statedVolatilityPct: number,
 *   statedRiskyWeightPct: number,
 *   revealedRiskLevel: number,
 *   gap: number,
 *   hasMismatch: boolean,
 *   severity: 'NONE' | 'MODERATE' | 'CRITICAL',
 *   direction: 'OVERCONFIDENT' | 'UNDERESTIMATED' | 'ALIGNED',
 *   alertTitleTh: string,
 *   alertMessageTh: string
 * }}
 */
export function detectRiskMismatch(initialAllocation, behavioralProfile) {
  const stated = computeStatedRiskFromAllocation(initialAllocation);
  const revealedRiskLevel = Math.min(
    5,
    Math.max(1, Number(behavioralProfile?.riskToleranceScore || 3))
  );
  const gap = stated.statedRiskLevel - revealedRiskLevel;

  /** @type {'NONE' | 'MODERATE' | 'CRITICAL'} */
  let severity = 'NONE';
  /** @type {'OVERCONFIDENT' | 'UNDERESTIMATED' | 'ALIGNED'} */
  let direction = 'ALIGNED';
  let alertTitleTh = 'ความเสี่ยงที่จัดสอดคล้องกับพฤติกรรมจริง (Risk Aligned)';
  let alertMessageTh = `พอร์ตเริ่มต้นของคุณมีความเสี่ยงระดับ ${stated.statedRiskLevel}/5 (Vol ${stated.statedVolatilityPct}%) ซึ่งสอดคล้องกับพฤติกรรมจริงระดับ ${revealedRiskLevel}/5`;

  if (gap >= 2) {
    severity = 'CRITICAL';
    direction = 'OVERCONFIDENT';
    alertTitleTh =
      'ตรวจพบ Risk Mismatch ขั้นสูง! (จัดพอร์ตเสี่ยงเกินกว่าใจรับไหว)';
    alertMessageTh = `ตอนเริ่มต้นคุณเลือกพอร์ตความเสี่ยงระดับ ${stated.statedRiskLevel}/5 (Volatility ${stated.statedVolatilityPct}%) แต่เมื่อเจอวิกฤติจริง พฤติกรรมของคุณสะท้อนการรับความเสี่ยงได้เพียงระดับ ${revealedRiskLevel}/5 (Panic ${behavioralProfile?.panicReactionScore ?? 0}%) ระบบแนะนำให้ลดระดับความเสี่ยงลงเพื่อความปลอดภัย`;
  } else if (gap === 1) {
    severity = 'MODERATE';
    direction = 'OVERCONFIDENT';
    alertTitleTh = 'พบ Risk Mismatch เล็กน้อย (ควรปรับลดความเสี่ยงลง 1 ระดับ)';
    alertMessageTh = `คุณตั้งเป้าหมายเริ่มต้นที่ระดับ ${stated.statedRiskLevel}/5 แต่พฤติกรรมจริงระหว่างตลาดผันผวนอยู่ที่ระดับ ${revealedRiskLevel}/5`;
  } else if (gap <= -2) {
    severity = 'MODERATE';
    direction = 'UNDERESTIMATED';
    alertTitleTh = 'คุณรับความผันผวนได้ดีกว่าที่คิด (Conservative Bias)';
    alertMessageTh = `ตอนเริ่มต้นคุณจัดพอร์ตปลอดภัยมาก (ระดับ ${stated.statedRiskLevel}/5) ทั้งที่จริงคุณมีวินัยและรับมือวิกฤติได้ถึงระดับ ${revealedRiskLevel}/5`;
  }

  return {
    statedRiskLevel: stated.statedRiskLevel,
    statedVolatilityPct: stated.statedVolatilityPct,
    statedRiskyWeightPct: stated.riskyWeightPct,
    revealedRiskLevel,
    gap,
    hasMismatch: severity !== 'NONE',
    severity,
    direction,
    alertTitleTh,
    alertMessageTh,
  };
}

/**
 * ============================================================================
 * 5. RESPONSIBLE AI GUARDRAILS (Approved Trinity Catalog & SEC Cap)
 * ============================================================================
 * Guarantees that ALL investment recommendations resolve strictly to one of the
 * pre-approved Trinity Securities model portfolios. Enforces SEC Suitability
 * risk ceiling when completed.
 *
 * @template {{ id: string, targetRiskLevel: number }} T
 * @param {T[]} approvedPortfolios - TRINITY_MODEL_PORTFOLIOS
 * @param {any} behavioralProfile
 * @param {number | null} [secSuitabilityTier] - Official SEC Risk Tier (1..4/5)
 * @returns {{ portfolio: T, effectiveTier: number, cappedBySecSuitability: boolean, guardrailStatus: string }}
 */
export function matchApprovedTrinityPortfolio(
  approvedPortfolios = [],
  behavioralProfile,
  secSuitabilityTier = null
) {
  // Guardrail 1: Filter strictly against hardcoded approved whitelist
  const verifiedCatalog = approvedPortfolios.filter((p) =>
    APPROVED_TRINITY_PORTFOLIO_IDS.includes(p.id)
  );

  if (verifiedCatalog.length === 0) {
    throw new Error(
      'SEC GUARDRAIL VIOLATION: No approved Trinity model portfolios available.'
    );
  }

  const revealedTier = Math.min(
    4,
    Math.max(1, Number(behavioralProfile?.riskToleranceScore || 3))
  );

  // Guardrail 2: Cap permitted tier by Official SEC Suitability Test if taken
  const hasValidSecTier =
    typeof secSuitabilityTier === 'number' &&
    Number.isFinite(secSuitabilityTier) &&
    secSuitabilityTier >= 1;
  const effectiveTier = hasValidSecTier
    ? Math.min(revealedTier, Math.min(4, Math.round(secSuitabilityTier)))
    : revealedTier;

  const matched =
    verifiedCatalog.find((p) => p.targetRiskLevel === effectiveTier) ||
    verifiedCatalog[Math.min(2, verifiedCatalog.length - 1)];

  return {
    portfolio: matched,
    effectiveTier,
    cappedBySecSuitability: hasValidSecTier && effectiveTier < revealedTier,
    guardrailStatus: 'VERIFIED_APPROVED_CATALOG',
  };
}

/**
 * Validates whether a user-selected portfolio complies with SEC Suitability & Guardrails.
 */
export function validateGuardrailCompliance(
  selectedPortfolio,
  secSuitabilityTier,
  riskMismatch
) {
  const isApprovedCatalog =
    selectedPortfolio &&
    APPROVED_TRINITY_PORTFOLIO_IDS.includes(selectedPortfolio.id);

  if (!isApprovedCatalog) {
    return {
      isCompliant: false,
      requiresWarningAck: true,
      reasonTh: 'พอร์ตที่เลือกไม่อยู่ในรายการที่ผ่านการอนุมัติจากคณะกรรมการลงทุน บล. ทรีนีตี้',
    };
  }

  if (
    typeof secSuitabilityTier === 'number' &&
    selectedPortfolio.targetRiskLevel > secSuitabilityTier
  ) {
    return {
      isCompliant: false,
      requiresWarningAck: true,
      reasonTh: `พอร์ต "${selectedPortfolio.nameEn}" มีความเสี่ยงระดับ ${selectedPortfolio.targetRiskLevel} สูงกว่าผลประเมิน SEC Suitability Test ของคุณ (ระดับ ${secSuitabilityTier})`,
    };
  }

  if (riskMismatch?.severity === 'CRITICAL') {
    return {
      isCompliant: true,
      requiresWarningAck: true,
      reasonTh:
        'ตรวจพบ Risk Mismatch ระหว่างพอร์ตเริ่มต้นกับพฤติกรรมยามวิกฤติ กรุณายืนยันความเข้าใจความเสี่ยงก่อนดำเนินการ',
    };
  }

  return {
    isCompliant: true,
    requiresWarningAck: false,
    reasonTh: 'ผ่านเกณฑ์ SEC Compliance และ Responsible AI Guardrails',
  };
}

/**
 * ============================================================================
 * 6. TELEMETRY & PILOT TESTING CSV EXPORTER
 * ============================================================================
 * Builds an anonymized telemetry payload (requires PDPA consent) and provides
 * one-click CSV download for Pilot Testing statistical analysis.
 *
 * @param {{
 *   sessionId: string,
 *   sessionType?: 'REAL_USER' | 'JUDGE_DEMO',
 *   pdpaConsented: boolean,
 *   userInfo?: any,
 *   initialCapital: number,
 *   initialAllocation: Record<string, number>,
 *   decisions?: any[],
 *   behavioralProfile: any,
 *   riskMismatch: any,
 *   matchedPortfolioId: string,
 *   secSuitabilityTier?: number | null
 * }} params
 */
export function buildBehavioralTelemetry({
  sessionId,
  sessionType = 'REAL_USER',
  pdpaConsented,
  userInfo,
  initialCapital,
  initialAllocation,
  decisions = [],
  behavioralProfile,
  riskMismatch,
  matchedPortfolioId,
  secSuitabilityTier = null,
}) {
  const valueSeries = [
    initialCapital,
    ...decisions.map((d) => d.portfolioValueAfterAction),
  ];
  const mddStats = calculateMaximumDrawdown(valueSeries);
  const initialMetrics = calculatePortfolioMetrics(initialAllocation);
  const rawFinalValue = Number(valueSeries[valueSeries.length - 1]);
  const finalValue =
    Number.isFinite(rawFinalValue) && rawFinalValue >= 0
      ? rawFinalValue
      : Math.max(0, Number(initialCapital) || 0);
  const consented = pdpaConsented === true;

  return {
    sessionId: sessionId || `WS-${Date.now().toString(36).toUpperCase()}`,
    sessionType,
    timestampIso: new Date().toISOString(),
    pdpaConsented: consented,
    age: consented ? (userInfo?.age ?? null) : null,
    occupation: consented ? userInfo?.occupation || 'Anonymous' : 'Redacted',
    investmentGoal: consented ? userInfo?.investmentGoal || '' : 'Redacted',
    initialCapital,
    finalValue: Math.round(finalValue),
    totalReturnPct: Number(
      (((finalValue - initialCapital) / Math.max(1, initialCapital)) * 100).toFixed(2)
    ),
    statedRiskLevel: riskMismatch?.statedRiskLevel ?? 3,
    statedVolatilityPct: initialMetrics.portfolioVolatilityPct,
    revealedRiskLevel: behavioralProfile?.riskToleranceScore ?? 3,
    riskMismatchSeverity: riskMismatch?.severity ?? 'NONE',
    maxDrawdownPct: mddStats.maxDrawdownPct,
    lossAversionScore: behavioralProfile?.lossAversionIndex ?? 0,
    dispositionEffectScore: behavioralProfile?.dispositionBiasIndex ?? 0,
    panicScore: behavioralProfile?.panicReactionScore ?? 0,
    disciplineScore: behavioralProfile?.disciplineScore ?? 0,
    avgDecisionLatencySec: behavioralProfile?.avgDecisionLatencySec ?? 0,
    secSuitabilityTier: secSuitabilityTier ?? 'NOT_TAKEN',
    matchedApprovedPortfolioId: matchedPortfolioId || 'trinity_dca_balanced',
    roundsCompleted: decisions.length,
    roundDecisions: decisions.map((d) => ({
      year: d.roundYear,
      action: d.actionTaken,
      reason: d.reasonSelected || '',
      reasonCategory: d.reasonCategory || '',
      latencyMs: d.decisionLatencyMs ?? null,
      valueAfterAction: d.portfolioValueAfterAction,
    })),
  };
}

export function escapeCsvCell(val) {
  let str = String(val ?? '');
  const isPureNumber =
    (typeof val === 'number' && Number.isFinite(val)) ||
    /^-?\d+(\.\d+)?$/.test(str);
  if (!isPureNumber && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[,"\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildBehavioralLogCsvString(telemetry) {
  const headers = [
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

  const row = [
    telemetry.sessionId,
    telemetry.timestampIso,
    telemetry.sessionType || 'REAL_USER',
    telemetry.pdpaConsented,
    telemetry.age,
    telemetry.occupation,
    telemetry.investmentGoal || '',
    telemetry.initialCapital,
    telemetry.finalValue,
    telemetry.totalReturnPct,
    telemetry.statedRiskLevel,
    telemetry.statedVolatilityPct,
    telemetry.revealedRiskLevel,
    telemetry.riskMismatchSeverity,
    telemetry.maxDrawdownPct,
    telemetry.lossAversionScore,
    telemetry.dispositionEffectScore,
    telemetry.panicScore,
    telemetry.disciplineScore,
    telemetry.avgDecisionLatencySec,
    telemetry.secSuitabilityTier,
    telemetry.matchedApprovedPortfolioId,
    telemetry.roundsCompleted,
  ];

  // UTF-8 BOM (\uFEFF) ensures Thai characters open cleanly in Microsoft Excel
  return '\uFEFF' + headers.join(',') + '\n' + row.map(escapeCsvCell).join(',') + '\n';
}

/**
 * Exports anonymized Pilot Testing Behavioral Log to UTF-8 BOM CSV for Excel/R/Python.
 */
export function exportBehavioralLogCSV(telemetry) {
  const csvContent = buildBehavioralLogCsvString(telemetry);

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `trinity-wealthsim-telemetry-${telemetry.sessionId}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * ============================================================================
 * 7. SECURE ONLINE PILOT TESTING TELEMETRY (Write-Only Public / Admin Read)
 * ============================================================================
 */
export function getSavedGoogleSheetsWebhook() {
  try {
    const envUrl =
      typeof import.meta !== 'undefined' &&
      import.meta.env &&
      import.meta.env.VITE_GOOGLE_SHEETS_WEBHOOK_URL;
    if (envUrl && String(envUrl).startsWith('https://')) {
      return String(envUrl);
    }
  } catch {
    // ignore
  }
  return '';
}

export function computeAggregatePilotStats(sessions = []) {
  const realSessions = sessions.filter(
    (s) => (s.sessionType || 'REAL_USER') === 'REAL_USER'
  );
  const count = realSessions.length;
  if (count === 0) {
    return {
      totalTesters: 0,
      riskMismatchCount: 0,
      riskMismatchRatePct: 0,
      criticalMismatchCount: 0,
      avgLossAversion: 0,
      avgDisposition: 0,
      avgPanic: 0,
      avgDiscipline: 0,
      avgMaxDrawdownPct: 0,
      avgDecisionLatencySec: 0,
    };
  }

  const avg = (fn) =>
    Number(
      (
        realSessions.reduce((acc, s) => acc + Number(fn(s) || 0), 0) / count
      ).toFixed(1)
    );

  const riskMismatchCount = realSessions.filter(
    (s) => s.riskMismatchSeverity && s.riskMismatchSeverity !== 'NONE'
  ).length;
  const criticalMismatchCount = realSessions.filter(
    (s) => s.riskMismatchSeverity === 'CRITICAL'
  ).length;

  return {
    totalTesters: count,
    riskMismatchCount,
    riskMismatchRatePct: Number(((riskMismatchCount / count) * 100).toFixed(1)),
    criticalMismatchCount,
    avgLossAversion: avg((s) => s.lossAversionScore),
    avgDisposition: avg((s) => s.dispositionEffectScore),
    avgPanic: avg((s) => s.panicScore),
    avgDiscipline: avg((s) => s.disciplineScore),
    avgMaxDrawdownPct: avg((s) => s.maxDrawdownPct),
    avgDecisionLatencySec: avg((s) => s.avgDecisionLatencySec),
  };
}

const sessionWriteTokens = new Map();

function getCachedWriteToken(sessionId) {
  if (!sessionId) return '';
  const mem = sessionWriteTokens.get(sessionId);
  if (mem) return mem;
  if (typeof window !== 'undefined') {
    try {
      return window.sessionStorage.getItem(`trinity_write_token_${sessionId}`) || '';
    } catch {
      return '';
    }
  }
  return '';
}

function setCachedWriteToken(sessionId, token) {
  if (!sessionId || !token) return;
  sessionWriteTokens.set(sessionId, token);
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(`trinity_write_token_${sessionId}`, token);
    } catch {
      // ignore
    }
  }
}

/**
 * Write-only public telemetry ingestion:
 * Submits anonymized Pilot Telemetry to Express API (/api/pilot-telemetry)
 * and optional write-only Google Apps Script Web App URL.
 * Never reads or exposes other testers' data on public browsers.
 */
export async function submitPilotTelemetry(
  telemetry,
  webhookUrlOverride,
  writeTokenOverride
) {
  if (telemetry?.pdpaConsented !== true) {
    return { apiSaved: false, sheetsSent: false, writeToken: null };
  }

  const sessionId = String(telemetry.sessionId || '');
  let writeToken =
    writeTokenOverride ||
    telemetry.writeToken ||
    getCachedWriteToken(sessionId) ||
    '';

  let apiSaved = false;
  let sheetsSent = false;

  try {
    const payloadToSend = writeToken ? { ...telemetry, writeToken } : telemetry;
    const headers = { 'Content-Type': 'application/json' };
    if (writeToken) {
      headers['x-session-token'] = writeToken;
    }
    const res = await fetch('/api/pilot-telemetry', {
      method: 'POST',
      headers,
      body: JSON.stringify(payloadToSend),
    });
    apiSaved = res.ok;
    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data?.writeToken) {
        writeToken = String(data.writeToken);
        setCachedWriteToken(sessionId, writeToken);
      }
    }
  } catch {
    apiSaved = false;
  }

  const webhookUrl = webhookUrlOverride ?? getSavedGoogleSheetsWebhook();
  if (webhookUrl && webhookUrl.startsWith('https://')) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(telemetry),
      });
      sheetsSent = true;
    } catch {
      sheetsSent = false;
    }
  }

  return { apiSaved, sheetsSent, writeToken: writeToken || null };
}

/**
 * Admin-only: Fetches all collected Pilot Testing sessions using PILOT_ADMIN_KEY.
 * @param {string} adminKey
 */
export async function fetchPilotSessionsAndStats(adminKey) {
  if (!adminKey) {
    return { authorized: false, status: 401, sessions: [], summary: computeAggregatePilotStats([]) };
  }
  try {
    const res = await fetch('/api/pilot-telemetry', {
      headers: {
        'x-admin-key': adminKey,
      },
    });
    if (!res.ok) {
      return {
        authorized: false,
        status: res.status,
        sessions: [],
        summary: computeAggregatePilotStats([]),
      };
    }
    const data = await res.json();
    const sessions = Array.isArray(data?.sessions) ? data.sessions : [];
    return {
      authorized: true,
      status: res.status,
      sessions,
      summary: data?.summary || computeAggregatePilotStats(sessions),
    };
  } catch {
    return {
      authorized: false,
      status: 0,
      sessions: [],
      summary: computeAggregatePilotStats([]),
    };
  }
}

/**
 * Admin-only: Downloads server CSV directly using PILOT_ADMIN_KEY.
 * @param {string} adminKey
 */
export async function downloadAdminPilotCSV(adminKey) {
  const res = await fetch('/api/pilot-telemetry/export.csv', {
    headers: {
      'x-admin-key': adminKey,
    },
  });
  if (!res.ok) {
    throw new Error('Unauthorized CSV export');
  }
  const csvText = await res.text();
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `trinity-wealthsim-pilot-all-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
