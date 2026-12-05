import React, { useState, useEffect, useRef, useMemo } from 'react';
import { AssetId, ActionType, RoundDecision } from '../types/wealth';
import { ASSETS_MASTER, SIMULATION_ROUNDS, BEHAVIORAL_REASONS } from '../data/simulationData';
import { calculatePortfolioMetrics, calculateMaximumDrawdown } from '../quantEngine.js';
import { playSound } from '../utils/audio';
import { RetroAvatar, AvatarMood } from './RetroAvatar';
import {
  PortfolioDonutChart,
  normalizeWeightsLargestRemainder,
  normalizeThbLargestRemainder
} from './PortfolioDonutChart';
import { 
  TrendingUp, 
  TrendingDown, 
  ArrowRight, 
  RotateCcw, 
  CheckCircle2, 
  Sliders,
  RefreshCw,
  ShieldAlert,
  AlertTriangle,
  Activity
} from 'lucide-react';

interface SimulationPhaseProps {
  currentRoundYear: number;
  initialCapital: number;
  initialCashPct?: number;
  currentHoldings: Record<AssetId, number>;
  decisionsHistory: RoundDecision[];
  correlatedScenarioReturns?: Record<AssetId, number>[];
  onCommitRoundDecision: (decision: RoundDecision) => void;
}

export const SimulationPhase: React.FC<SimulationPhaseProps> = ({
  currentRoundYear,
  initialCapital,
  initialCashPct = 10,
  currentHoldings,
  decisionsHistory,
  correlatedScenarioReturns,
  onCommitRoundDecision
}) => {
  const currentRoundIndex = currentRoundYear - 1;
  const baseRound = SIMULATION_ROUNDS[currentRoundIndex] || SIMULATION_ROUNDS[0];
  const roundReturns = correlatedScenarioReturns?.[currentRoundIndex] || baseRound.assetReturns;
  const round = { ...baseRound, assetReturns: roundReturns };
  const assetKeys = Object.keys(ASSETS_MASTER) as AssetId[];

  // Track Decision Latency (ms) per round for Deterministic Behavioral Engine
  const roundStartTimestampRef = useRef<number>(Date.now());

  // 1. Calculate holdings & weights BEFORE and AFTER this year's market movement
  const simulatedHoldingsAfterMarket: Record<AssetId, number> = {} as Record<AssetId, number>;
  let totalPortfolioValueAfterMarket = 0;
  let totalPortfolioValueBeforeMarket = 0;

  assetKeys.forEach(id => {
    const priorValue = currentHoldings[id] || 0;
    const returnPct = round.assetReturns[id] || 0;
    const afterValue = Math.max(0, Math.round(priorValue * (1 + returnPct / 100)));
    simulatedHoldingsAfterMarket[id] = afterValue;
    totalPortfolioValueBeforeMarket += priorValue;
    totalPortfolioValueAfterMarket += afterValue;
  });

  // Calculate percentage weights after market movement (Largest-Remainder guarantees exact 100%)
  const baselineWeightsAfterMarket = useMemo(
    () => normalizeWeightsLargestRemainder(simulatedHoldingsAfterMarket, assetKeys),
    [totalPortfolioValueAfterMarket, currentRoundYear, currentHoldings, roundReturns]
  );
  const priorRoundWeights = useMemo(
    () => normalizeWeightsLargestRemainder(currentHoldings, assetKeys),
    [currentHoldings]
  );

  // 2. State for user's granular per-asset new weights (%)
  const [newWeights, setNewWeights] = useState<Record<AssetId, number>>(baselineWeightsAfterMarket);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedReasonId, setSelectedReasonId] = useState<string>('');
  const [selectedReasonCategory, setSelectedReasonCategory] = useState<'fear' | 'greed' | 'discipline' | 'timing' | 'cash_need' | 'apathy'>('discipline');

  useEffect(() => {
    setNewWeights(baselineWeightsAfterMarket);
    setShowModal(false);
    roundStartTimestampRef.current = Date.now();
  }, [currentRoundYear, currentHoldings, correlatedScenarioReturns]);

  const totalNewWeight = Object.values(newWeights).reduce((a, b) => a + b, 0);

  // Real-time Portfolio Volatility & Maximum Drawdown (MDD) via quantEngine.js
  const liveQuantMetrics = useMemo(
    () => calculatePortfolioMetrics(newWeights),
    [newWeights]
  );

  const liveMddStats = useMemo(() => {
    const series = [
      initialCapital,
      ...decisionsHistory.map(d => d.portfolioValueAfterAction),
      totalPortfolioValueAfterMarket
    ];
    return calculateMaximumDrawdown(series);
  }, [initialCapital, decisionsHistory, totalPortfolioValueAfterMarket]);

  const yearReturnThb = totalPortfolioValueAfterMarket - totalPortfolioValueBeforeMarket;
  const yearReturnPct = totalPortfolioValueBeforeMarket > 0 
    ? ((yearReturnThb / totalPortfolioValueBeforeMarket) * 100)
    : 0;
  
  const totalGainFromInitial = totalPortfolioValueAfterMarket - initialCapital;
  const totalGainPctFromInitial = ((totalGainFromInitial / initialCapital) * 100);

  // Direct % adjustment: NEVER silently subtracts from other assets
  const handleSetNewWeight = (targetId: AssetId, rawNewPct: number) => {
    playSound('click');
    const clampedPct = Math.max(0, Math.min(100, Math.round(rawNewPct || 0)));
    setNewWeights(prev => ({
      ...prev,
      [targetId]: clampedPct
    }));
  };

  const remainingPct = 100 - totalNewWeight;

  const handleFillRemainingCash = () => {
    if (remainingPct <= 0) return;
    playSound('trade');
    setNewWeights(prev => ({
      ...prev,
      cash: Math.min(100, (prev.cash || 0) + remainingPct)
    }));
  };

  const handleNormalizeWeights = () => {
    playSound('trade');
    if (totalNewWeight === 0) {
      setNewWeights(baselineWeightsAfterMarket);
      return;
    }
    setNewWeights(normalizeWeightsLargestRemainder(newWeights, assetKeys));
  };

  // Quick helper actions
  const handleResetToCurrentMarket = () => {
    playSound('click');
    setNewWeights(baselineWeightsAfterMarket);
  };

  const handleRebalanceToInitialPlan = () => {
    playSound('trade');
    const firstRoundPrior = decisionsHistory[0]?.priorAllocation || currentHoldings;
    setNewWeights(normalizeWeightsLargestRemainder(firstRoundPrior, assetKeys));
  };

  const handlePanicAllToCash = () => {
    playSound('crash');
    setNewWeights({
      cash: 100,
      bonds: 0,
      thai_dividend: 0,
      global_tech: 0,
      reits: 0,
      gold: 0,
      crypto: 0
    });
  };

  // Analyze what the user changed across individual assets
  const changedAssets = assetKeys
    .map(id => ({
      id,
      asset: ASSETS_MASTER[id],
      beforePct: baselineWeightsAfterMarket[id],
      afterPct: newWeights[id],
      diffPct: newWeights[id] - baselineWeightsAfterMarket[id],
      diffThb: Math.round(((newWeights[id] - baselineWeightsAfterMarket[id]) / 100) * totalPortfolioValueAfterMarket)
    }))
    .filter(item => item.diffPct !== 0);

  const isUnchanged = changedAssets.length === 0;

  const inferActionType = (): ActionType => {
    if (isUnchanged) return 'HOLD';
    const cashDiff = newWeights.cash - baselineWeightsAfterMarket.cash;
    const riskyAdded = (newWeights.global_tech - baselineWeightsAfterMarket.global_tech) +
                       (newWeights.thai_dividend - baselineWeightsAfterMarket.thai_dividend) +
                       (newWeights.crypto - baselineWeightsAfterMarket.crypto);

    if (newWeights.cash >= 80 && cashDiff >= 30) return 'PANIC_SELL';
    if (cashDiff >= 10 && riskyAdded < 0) return 'TRIM_PROFIT';
    if (riskyAdded >= 10) return 'BUY_DIP';
    return 'REBALANCE';
  };

  const inferredAction = inferActionType();

  const isHoldingSidelinedCash = isUnchanged && newWeights.cash >= 70 && initialCashPct < 50;

  const handleOpenConfirmModal = () => {
    if (totalNewWeight !== 100) {
      return;
    }
    playSound('click');
    const act = inferActionType();
    if (act === 'PANIC_SELL' || act === 'TRIM_PROFIT') {
      const def = BEHAVIORAL_REASONS.SELL[0];
      setSelectedReasonId(def.id);
      setSelectedReasonCategory(def.category);
    } else if (act === 'BUY_DIP') {
      const def = BEHAVIORAL_REASONS.BUY[0];
      setSelectedReasonId(def.id);
      setSelectedReasonCategory(def.category);
    } else if (act === 'REBALANCE') {
      const def = BEHAVIORAL_REASONS.SELL[3];
      setSelectedReasonId(def.id);
      setSelectedReasonCategory(def.category);
    } else if (isHoldingSidelinedCash) {
      const def = BEHAVIORAL_REASONS.HOLD_CASH_SIDELINED[0];
      setSelectedReasonId(def.id);
      setSelectedReasonCategory(def.category);
    } else {
      const def = BEHAVIORAL_REASONS.HOLD[0];
      setSelectedReasonId(def.id);
      setSelectedReasonCategory(def.category);
    }
    setShowModal(true);
  };

  const handleConfirmDecision = () => {
    const decisionLatencyMs = Math.max(500, Date.now() - roundStartTimestampRef.current);
    const newAllocationThb = normalizeThbLargestRemainder(newWeights, totalPortfolioValueAfterMarket, assetKeys);

    const decision: RoundDecision = {
      roundYear: currentRoundYear,
      actionTaken: inferredAction,
      priorAllocation: currentHoldings,
      newAllocation: newAllocationThb,
      portfolioValueBeforeRound: totalPortfolioValueBeforeMarket,
      portfolioValueAfterMarket: totalPortfolioValueAfterMarket,
      portfolioValueAfterAction: totalPortfolioValueAfterMarket,
      reasonSelected: selectedReasonId,
      reasonCategory: selectedReasonCategory,
      decisionLatencyMs,
      portfolioVolatilityPct: liveQuantMetrics.portfolioVolatilityPct,
      runningMaxDrawdownPct: liveMddStats.maxDrawdownPct
    };

    setShowModal(false);
    playSound(currentRoundYear >= 5 ? 'celebrate' : 'trade');
    onCommitRoundDecision(decision);
  };

  // Map round to 90s Avatar Mood
  const getAvatarConfig = (): { mood: AvatarMood; dialogue: string; realWorldText: string } => {
    const absChange = Math.abs(yearReturnThb).toLocaleString();
    const isGain = yearReturnThb >= 0;
    switch (round.marketCondition) {
      case 'bull':
        return {
          mood: 'bull',
          dialogue: isGain
            ? `สุดยอด! ตลาดหุ้นเทคพุ่งทะยาน เงินลงทุนของเรางอกเพิ่มมา +฿${absChange} บาทในพริบตา!`
            : `ตลาดหุ้นเทคพุ่งแรง แต่พอร์ตแนวปลอดภัยของคุณย่อตัวเล็กน้อย -฿${absChange} บาท ลองทบทวนสัดส่วนดูได้นะ!`,
          realWorldText: isGain
            ? `กำไรรอบนี้ +฿${absChange} บาท ช่วยพอร์ตเติบโตอย่างก้าวกระโดด!`
            : `พอร์ตย่อตัว -฿${absChange} บาท จากสัดส่วนสินทรัพย์ปลอดภัยในตลาดขาขึ้น`
        };
      case 'crash':
        return {
          mood: 'crash',
          dialogue: isGain
            ? `วิกฤติตลาดถล่ม! แต่พอร์ตกันชนของคุณแกร่งมาก ยังบวกสวนตลาดได้ +฿${absChange} บาท!`
            : `ม่ายยย!! วิกฤติตลาดถล่ม! มูลค่าพอร์ตลดลงไป -฿${absChange} บาท! จะเลื่อนปรับพอร์ตยังไงดี?!`,
          realWorldText: isGain
            ? `พอร์ตยังบวกสวนวิกฤติได้ +฿${absChange} บาท จากเกราะป้องกันความเสี่ยง!`
            : `มูลค่าลดลง -฿${absChange} บาท บททดสอบจิตใจครั้งสำคัญของนักลงทุน!`
        };
      case 'rebound':
        return {
          mood: 'rebound',
          dialogue: isGain
            ? `ตลาดดีดกลับแรงมาก! ใครถือสินทรัพย์เติบโตไว้ได้กำไรคืนมาเพียบ รอบนี้พอร์ตบวกเพิ่ม +฿${absChange} บาท!`
            : `ตลาดหุ้นดีดกลับแรง แต่พอร์ตปลอดภัยของคุณย่อตัว -฿${absChange} บาท จากดอกเบี้ยและทองคำที่พักฐาน`,
          realWorldText: isGain
            ? `พอร์ตฟื้นตัวบวกเพิ่ม +฿${absChange} บาทในรอบปีนี้!`
            : `พอร์ตย่อตัว -฿${absChange} บาท ขณะที่สินทรัพย์เสี่ยงฟื้นตัว`
        };
      case 'inflation_shock':
        return {
          mood: 'inflation',
          dialogue: `เงินเฟ้อพุ่ง ดอกเบี้ยขาขึ้น! พันธบัตรและหุ้นเทคแกว่งหนัก ลองเลื่อนปรับสัดส่วนแต่ละสินทรัพย์ดูสิ!`,
          realWorldText: isGain
            ? `พอร์ตยังบวกได้ +฿${absChange} บาท ชนะค่าครองชีพที่แพงขึ้น!`
            : `พอร์ตย่อตัวลง -฿${absChange} บาท จากแรงกดดันดอกเบี้ยขาขึ้น`
        };
      default:
        return {
          mood: 'mature',
          dialogue: `มาถึงปีสุดท้าย! ยุค AI เติบโตเต็มที่ ปรับพอร์ตโค้งสุดท้ายก่อนดูสรุปนิสัยการลงทุนกัน!`,
          realWorldText: `มูลค่าพอร์ตแตะ ฿${totalPortfolioValueAfterMarket.toLocaleString()} บาท จากเงินตั้งต้น ฿${initialCapital.toLocaleString()}!`
        };
    }
  };

  const avatarInfo = getAvatarConfig();

  const reasonOptions = isHoldingSidelinedCash
    ? BEHAVIORAL_REASONS.HOLD_CASH_SIDELINED
    : isUnchanged
      ? BEHAVIORAL_REASONS.HOLD
      : [
          BEHAVIORAL_REASONS.SELL[3],
          BEHAVIORAL_REASONS.BUY[0],
          BEHAVIORAL_REASONS.SELL[0],
          BEHAVIORAL_REASONS.SELL[1],
          BEHAVIORAL_REASONS.BUY[1],
          BEHAVIORAL_REASONS.SELL[2]
        ];

  const fmtRet = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`;
  const dynamicHeadline = `${round.headlineTh} · [Tech ${fmtRet(round.assetReturns.global_tech)} | หุ้นไทย ${fmtRet(round.assetReturns.thai_dividend)} | ทองคำ ${fmtRet(round.assetReturns.gold)} | พันธบัตร ${fmtRet(round.assetReturns.bonds)} | คริปโต ${fmtRet(round.assetReturns.crypto)}]`;

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Compact Year Progress Bar (Cozy Light Retro) */}
      <div className="theme-card rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
            STAGE {currentRoundYear}/5 · {round.titleTh}
          </div>
        </div>
        <div className="flex items-center gap-1.5 w-40 sm:w-56">
          {[1, 2, 3, 4, 5].map(yr => (
            <div
              key={yr}
              className={`h-2 flex-1 rounded-full transition-all ${
                yr < currentRoundYear
                  ? 'bg-blue-600'
                  : yr === currentRoundYear
                    ? 'bg-amber-500'
                    : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 90s Cozy Retro Avatar Reacting to the Market Event */}
      <RetroAvatar
        mood={avatarInfo.mood}
        theme="cozy-retro"
        dialogue={avatarInfo.dialogue}
        subtext={dynamicHeadline}
        portfolioChangePct={yearReturnPct}
        realWorldImpactText={avatarInfo.realWorldText}
      />

      {/* Real-Time Quant Risk & Scoreboard Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="theme-card rounded-xl p-4">
          <div className="text-xs theme-text-muted">มูลค่าพอร์ตรวมหลังตลาดวิ่ง</div>
          <div className="text-xl sm:text-2xl font-mono font-extrabold text-slate-900 tabular-nums mt-0.5">
            ฿{totalPortfolioValueAfterMarket.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500">จากเงินตั้งต้น ฿{initialCapital.toLocaleString()}</div>
        </div>

        <div className="theme-card rounded-xl p-4">
          <div className="text-xs theme-text-muted">เงินเพิ่ม/ลด ในปีที่ {currentRoundYear}</div>
          <div className={`text-xl sm:text-2xl font-mono font-extrabold tabular-nums mt-0.5 flex items-center gap-1.5 ${
            yearReturnThb >= 0 ? 'text-emerald-700' : 'text-red-700'
          }`}>
            {yearReturnThb >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
            <span>{yearReturnThb >= 0 ? '+' : ''}฿{yearReturnThb.toLocaleString()}</span>
          </div>
          <div className={`text-[11px] font-mono ${yearReturnThb >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
            ({yearReturnThb >= 0 ? '+' : ''}{yearReturnPct.toFixed(1)}% · สุทธิ {totalGainFromInitial >= 0 ? '+' : ''}{totalGainPctFromInitial.toFixed(1)}%)
          </div>
        </div>

        <div className="quant-metric-card rounded-xl p-4">
          <div className="text-xs theme-text-muted flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-amber-600" />
            <span>ระดับความแกว่งพอร์ต (ปีที่ {currentRoundYear})</span>
          </div>
          <div className="text-xl sm:text-2xl font-mono font-extrabold text-amber-700 tabular-nums mt-0.5">
            ±{liveQuantMetrics.portfolioVolatilityPct.toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500">
            คาดหวังเฉลี่ย {liveQuantMetrics.expectedReturnPct.toFixed(1)}%/ปี
          </div>
        </div>

        <div className="quant-metric-card rounded-xl p-4">
          <div className="text-xs theme-text-muted">เคยติดลบหนักสุดระหว่างทาง</div>
          <div className={`text-xl sm:text-2xl font-mono font-extrabold tabular-nums mt-0.5 ${
            liveMddStats.maxDrawdownPct <= -15 ? 'text-red-700' : 'text-blue-700'
          }`}>
            {liveMddStats.maxDrawdownPct.toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500 font-mono">
            เทียบจากจุดสูงสุด ฿{liveMddStats.peakValue.toLocaleString()}
          </div>
        </div>
      </div>

      {/* =====================================================================
          INTERACTIVE PER-ASSET PORTFOLIO ADJUSTER + DONUT CHART
      ===================================================================== */}
      <div className="theme-card rounded-2xl border-2 border-blue-200 p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#E5DEC9] pb-4">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-blue-600" />
              <span>ปรับพอร์ตแยกตามสินทรัพย์ (พร้อมกราฟวงกลมเปรียบเทียบ)</span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              กรอกตัวเลข % หรือกดปุ่ม -1 / +1 ของแต่ละสินทรัพย์ได้อย่างอิสระ (รวมให้ครบ 100%)
            </p>
          </div>

          {/* Quick Preset Shortcuts */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetToCurrentMarket}
              className="px-3 py-1.5 rounded-lg bg-[#F7F2E8] hover:bg-[#EDE4D3] text-slate-800 text-xs font-semibold flex items-center gap-1.5 border border-[#D8CEBB] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ถือต่อตามเดิม</span>
            </button>
            <button
              type="button"
              onClick={handleRebalanceToInitialPlan}
              className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1.5 border border-emerald-300 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>ดึงกลับสัดส่วนตั้งต้น</span>
            </button>
            <button
              type="button"
              onClick={handlePanicAllToCash}
              className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-800 text-xs font-semibold flex items-center gap-1.5 border border-red-300 transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>ขายเข้าเงินสด 100%</span>
            </button>
          </div>
        </div>

        {/* Live Circular Donut Chart showing New Weights vs Post-Market Baseline */}
        <PortfolioDonutChart
          weights={newWeights}
          compareWeights={baselineWeightsAfterMarket}
          totalValueThb={totalPortfolioValueAfterMarket}
          title={`กราฟวงกลมสัดส่วนพอร์ตใหม่ (ปีที่ ${currentRoundYear})`}
          subtitle={
            isUnchanged
              ? 'คงสัดส่วนเดิมหลังตลาดวิ่ง (ยังไม่มีการซื้อ-ขายสับเปลี่ยน)'
              : `คุณปรับเปลี่ยนสัดส่วนแล้ว ${changedAssets.length} สินทรัพย์`
          }
        />

        {totalNewWeight !== 100 && (
          <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl p-3.5 border ${
            totalNewWeight > 100
              ? 'bg-red-50 border-red-300 text-red-900'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}>
            <div className="flex items-center gap-2 text-xs">
              <AlertTriangle className={`w-4 h-4 shrink-0 ${totalNewWeight > 100 ? 'text-red-600' : 'text-amber-600'}`} />
              <span>
                {totalNewWeight > 100
                  ? `⚠️ สัดส่วนรวมเป็น ${totalNewWeight}% (เกิน 100% อยู่ ${totalNewWeight - 100}%) — กรุณาลดบางรายการก่อนยืนยัน`
                  : `สัดส่วนรวมตอนนี้ ${totalNewWeight}% (ยังเหลือให้จัดอีก ${remainingPct}%)`}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {remainingPct > 0 && (
                <button
                  type="button"
                  onClick={handleFillRemainingCash}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg"
                >
                  เติม +{remainingPct}% เข้าเงินสด
                </button>
              )}
              <button
                type="button"
                onClick={handleNormalizeWeights}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg ${
                  totalNewWeight > 100
                    ? 'text-white bg-red-600 hover:bg-red-700'
                    : 'text-amber-900 bg-white hover:bg-amber-100 border border-amber-300'
                }`}
              >
                ปรับเฉลี่ยครบ 100%
              </button>
            </div>
          </div>
        )}

        {/* Individual Asset Rows */}
        <div className="space-y-3">
          {assetKeys.map(id => {
            const asset = ASSETS_MASTER[id];
            const roundRet = round.assetReturns[id];
            const priorThb = currentHoldings[id] || 0;
            const afterMarketThb = simulatedHoldingsAfterMarket[id] || 0;
            const roundGainThb = afterMarketThb - priorThb;

            const oldWeight = priorRoundWeights[id];
            const postMarketWeight = baselineWeightsAfterMarket[id];
            const targetNewWeight = newWeights[id];
            const targetNewThb = Math.round((targetNewWeight / 100) * totalPortfolioValueAfterMarket);

            const deltaPct = targetNewWeight - postMarketWeight;
            const deltaThb = targetNewThb - afterMarketThb;

            return (
              <div
                key={id}
                className={`rounded-xl border p-3.5 transition-all ${
                  deltaPct !== 0
                    ? 'bg-blue-50/40 border-blue-400 shadow-xs'
                    : 'bg-white border-[#E0D7C6]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: asset.color }}
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                          {asset.nameTh}
                        </span>
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                          roundRet >= 0
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                        }`}>
                          ปีนี้ {roundRet >= 0 ? '+' : ''}{roundRet.toFixed(1)}% ({roundGainThb >= 0 ? '+' : ''}฿{roundGainThb.toLocaleString()})
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-500 mt-0.5 font-mono">
                        ต้นปี: {oldWeight}% (฿{priorThb.toLocaleString()}) → หลังตลาดวิ่ง: <strong className="text-slate-800">{postMarketWeight}% (฿{afterMarketThb.toLocaleString()})</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    {deltaPct !== 0 ? (
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                        deltaPct > 0
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}>
                        {deltaPct > 0 ? `ซื้อเพิ่ม +${deltaPct}% (+฿${deltaThb.toLocaleString()})` : `ขายลด ${deltaPct}% (-฿${Math.abs(deltaThb).toLocaleString()})`}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400 font-medium">
                        จุดเดิม (ไม่เปลี่ยน)
                      </span>
                    )}

                    <div className="text-right font-mono min-w-[90px]">
                      <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                        ใหม่: {targetNewWeight}%
                      </div>
                      <div className="text-[11px] text-blue-700 tabular-nums">
                        ฿{targetNewThb.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Visual Progress Bar + Direct % Input & Quick Steppers */}
                <div className="space-y-2">
                  <div className="w-full h-1.5 bg-slate-200 rounded-full relative overflow-hidden">
                    <div
                      style={{
                        width: `${Math.min(100, targetNewWeight)}%`,
                        backgroundColor: asset.color
                      }}
                      className="h-full transition-all duration-200"
                    />
                  </div>

                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSetNewWeight(id, targetNewWeight - 1)}
                      className="w-9 py-1.5 rounded-lg bg-[#F7F2E8] hover:bg-[#EDE4D3] border border-[#D8CEBB] text-xs font-mono font-bold text-slate-700"
                    >
                      -1
                    </button>

                    <div className="flex items-center gap-1.5 bg-[#FDFBF7] border border-[#C7BBA5] rounded-lg px-2.5 py-1">
                      <span className="text-[11px] text-slate-600">สัดส่วนใหม่</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={String(targetNewWeight)}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => {
                          const clean = e.target.value.replace(/[^0-9]/g, '');
                          handleSetNewWeight(id, clean === '' ? 0 : parseInt(clean, 10));
                        }}
                        className="w-12 text-center bg-transparent text-sm font-mono font-extrabold text-slate-900 focus:outline-none"
                      />
                      <span className="text-xs font-mono text-slate-500">%</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSetNewWeight(id, targetNewWeight + 1)}
                      className="w-9 py-1.5 rounded-lg bg-[#F7F2E8] hover:bg-[#EDE4D3] border border-[#D8CEBB] text-xs font-mono font-bold text-slate-700"
                    >
                      +1
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Confirm Adjustments CTA */}
        <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E5DEC9]">
          <div className="text-xs text-slate-700">
            {isUnchanged ? (
              <span>คุณเลือก <strong className="text-slate-900">ถือสัดส่วนปัจจุบันต่อ</strong> โดยไม่ซื้อขายสับเปลี่ยน</span>
            ) : (
              <span>
                คุณได้ปรับสัดส่วนพอร์ต <strong className="text-amber-700">{changedAssets.length} รายการ</strong> · กดยืนยันเพื่อระบุเหตุผลของคุณ
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={totalNewWeight !== 100}
            onClick={handleOpenConfirmModal}
            className="w-full sm:w-auto px-5 sm:px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-extrabold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 sm:whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {totalNewWeight !== 100
                ? `ปรับสัดส่วนให้ครบ 100% ก่อนยืนยัน (${totalNewWeight}%)`
                : isUnchanged
                  ? `ยืนยันถือพอร์ตเดิมต่อ (ปีที่ ${currentRoundYear})`
                  : `ยืนยันการปรับพอร์ตใหม่ (ปีที่ ${currentRoundYear})`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* =====================================================================
          MODAL: SHOWS EXACT ASSET CHANGES & ASKS WHY THEY CHANGED (COZY LIGHT)
      ===================================================================== */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="retro-modal-enter bg-[#FDFBF7] border-2 border-[#C7BBA5] rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div>
              <span className="text-[11px] font-bold text-blue-700">
                ยืนยันการปรับพอร์ต · ปีที่ {currentRoundYear}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                {isHoldingSidelinedCash
                  ? `คุณยังคงถือเงินสดสูงถึง ${newWeights.cash}% (ต่างจากแผนเดิม) ทำไมถึงยังไม่กลับเข้าลงทุน?`
                  : isUnchanged
                    ? 'ทำไมคุณถึงเลือกถือพอร์ตสัดส่วนเดิมต่อในรอบนี้?'
                    : 'ทำไมคุณถึงปรับเปลี่ยนสัดส่วนสินทรัพย์เหล่านี้?'}
              </h3>
            </div>

            {!isUnchanged && (
              <div className="bg-white border border-[#E0D7C6] rounded-xl p-3 space-y-1.5">
                <div className="text-[11px] font-bold text-slate-500 mb-1">
                  รายการสินทรัพย์ที่คุณปรับเปลี่ยน:
                </div>
                {changedAssets.map(ch => (
                  <div key={ch.id} className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-800 font-sans font-medium truncate pr-2">
                      • {ch.asset.nameTh}
                    </span>
                    <span className={ch.diffPct > 0 ? 'text-emerald-700 font-bold whitespace-nowrap' : 'text-amber-700 font-bold whitespace-nowrap'}>
                      {ch.beforePct}% → {ch.afterPct}% ({ch.diffPct > 0 ? `+${ch.diffPct}%` : `${ch.diffPct}%`})
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              {reasonOptions.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSelectedReasonId(item.id);
                    setSelectedReasonCategory(item.category);
                  }}
                  className={`w-full p-3 rounded-xl text-left border transition-all ${
                    selectedReasonId === item.id
                      ? 'bg-blue-50 border-blue-600 text-blue-950 font-semibold shadow-xs'
                      : 'bg-white border-[#E0D7C6] text-slate-700 hover:bg-amber-50/50'
                  }`}
                >
                  <div className="text-xs sm:text-sm">{item.labelTh}</div>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg"
              >
                กลับไปปรับพอร์ต
              </button>
              <button
                type="button"
                onClick={handleConfirmDecision}
                disabled={!selectedReasonId}
                className="px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md flex items-center gap-1.5"
              >
                <span>{currentRoundYear >= 5 ? 'ดูสรุปนิสัยการลงทุน' : 'บันทึกและไปปีถัดไป'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
