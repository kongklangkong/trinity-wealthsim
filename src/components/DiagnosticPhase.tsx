import React, { useState, useMemo } from 'react';
import { AssetId, BehavioralProfile, RiskMismatchResult, RoundDecision } from '../types/wealth';
import { calculatePortfolioTrajectory } from '../utils/behavioralAnalysis';
import { calculateMaximumDrawdown } from '../quantEngine.js';
import {
  matchApprovedTrinityPortfolio,
  buildBehavioralTelemetry,
  exportBehavioralLogCSV
} from '../behaviorEngine.js';
import { TRINITY_MODEL_PORTFOLIOS } from '../data/trinityPortfolios';
import { playSound } from '../utils/audio';
import { RetroAvatar } from './RetroAvatar';
import { ShareableRpgCardModal } from './ShareableRpgCardModal';
import { 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Compass, 
  RotateCcw,
  BarChart3,
  Sparkles,
  Share2,
  Download,
  AlertTriangle,
  ShieldCheck,
  Clock
} from 'lucide-react';

interface DiagnosticPhaseProps {
  profile: BehavioralProfile;
  decisions: RoundDecision[];
  initialCapital: number;
  initialAllocation: Record<AssetId, number>;
  correlatedScenarioReturns?: Record<AssetId, number>[];
  riskMismatch: RiskMismatchResult;
  pdpaConsented: boolean;
  sessionId: string;
  isJudgeDemo?: boolean;
  telemetrySyncStatus?: 'idle' | 'saving' | 'saved' | 'error' | 'opt_out';
  secSuitabilityTier: number | null;
  userInfo?: {
    age: number;
    occupation: string;
    investmentGoal: string;
  };
  onProceedToTrinityBridge: () => void;
  onRestartSimulation: () => void;
}

export const DiagnosticPhase: React.FC<DiagnosticPhaseProps> = ({
  profile,
  decisions,
  initialCapital,
  initialAllocation,
  correlatedScenarioReturns,
  riskMismatch,
  pdpaConsented,
  sessionId,
  isJudgeDemo = false,
  telemetrySyncStatus = 'idle',
  secSuitabilityTier,
  userInfo,
  onProceedToTrinityBridge,
  onRestartSimulation
}) => {
  const [isRpgCardOpen, setIsRpgCardOpen] = useState<boolean>(false);
  const [csvExported, setCsvExported] = useState<boolean>(false);

  const trajectory = calculatePortfolioTrajectory(decisions, initialCapital, correlatedScenarioReturns);
  const finalValue = trajectory[trajectory.length - 1].value;
  const benchmarkFinal = trajectory[trajectory.length - 1].benchmarkValue;
  const returnThb = finalValue - initialCapital;
  const returnPct = ((returnThb / initialCapital) * 100);

  const mddStats = useMemo(() => {
    const series = trajectory.map(t => t.value);
    return calculateMaximumDrawdown(series);
  }, [trajectory]);

  const guardrailMatch = useMemo(
    () => matchApprovedTrinityPortfolio(TRINITY_MODEL_PORTFOLIOS, profile, secSuitabilityTier),
    [profile, secSuitabilityTier]
  );
  const matchedPortfolio = guardrailMatch.portfolio;

  const handleExportCsv = () => {
    playSound('trade');
    const telemetry = buildBehavioralTelemetry({
      sessionId,
      sessionType: isJudgeDemo ? 'JUDGE_DEMO' : 'REAL_USER',
      pdpaConsented,
      userInfo,
      initialCapital,
      initialAllocation,
      decisions,
      behavioralProfile: profile,
      riskMismatch,
      matchedPortfolioId: matchedPortfolio.id,
      secSuitabilityTier
    });
    exportBehavioralLogCSV(telemetry);
    setCsvExported(true);
    setTimeout(() => setCsvExported(false), 3000);
  };

  // SVG Chart Math (with top/side padding so labels never clip or overlap lines)
  const rawMax = Math.max(...trajectory.map(t => Math.max(t.value, t.benchmarkValue)));
  const rawMin = Math.min(...trajectory.map(t => Math.min(t.value, t.benchmarkValue)));
  const maxVal = rawMax * 1.08;
  const minVal = rawMin * 0.92;
  const chartWidth = 600;
  const topPad = 26;
  const plotHeight = 164;
  const bottomPad = 30;
  const svgHeight = topPad + plotHeight + bottomPad;
  const padX = 42;

  const getY = (val: number) => {
    const range = maxVal - minVal || 1;
    const y = topPad + plotHeight - ((val - minVal) / range) * plotHeight;
    return Number.isFinite(y) ? Math.round(y * 10) / 10 : topPad + plotHeight / 2;
  };

  const getX = (idx: number) => {
    const denom = Math.max(1, trajectory.length - 1);
    const x = (idx / denom) * (chartWidth - padX * 2) + padX;
    return Number.isFinite(x) ? Math.round(x * 10) / 10 : padX;
  };

  const userPathD = trajectory.map((t, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(t.value)}`).join(' ');
  const benchPathD = trajectory.map((t, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(t.benchmarkValue)}`).join(' ');

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Institutional Header Strip */}
      {userInfo && (
        <div className="theme-card rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div>
            รายงานวิเคราะห์ Risk DNA · ผู้ทดสอบ: <strong className="text-[#0F2537]">{userInfo.occupation}</strong> (อายุ <strong className="text-[#0F2537]">{userInfo.age} ปี</strong>)
          </div>
          <div>
            เป้าหมายหลัก: <strong className="text-[#C8102E]">{userInfo.investmentGoal}</strong>
          </div>
        </div>
      )}

      {/* Institutional Summary Banner with Pixel Advisor */}
      <RetroAvatar
        mood={returnThb >= 0 ? 'mature' : 'crash'}
        theme="institutional"
        dialogue={`จบการจำลอง 5 ปี! จากเงินตั้งต้น ฿${initialCapital.toLocaleString()} พอร์ตของคุณจบที่ ฿${finalValue.toLocaleString()} บาท`}
        subtext={`${profile.archetypeTitleTh} — ${profile.summaryTh}`}
        portfolioChangePct={returnPct}
        realWorldImpactText={
          returnThb >= 0
            ? `สร้างผลตอบแทนสะสม +฿${returnThb.toLocaleString()} บาท (+${returnPct.toFixed(1)}%)`
            : `พอร์ตลดลง -฿${Math.abs(returnThb).toLocaleString()} บาท จากการตัดสินใจในช่วงผันผวน`
        }
      />

      {/* Risk Mismatch Detector & Pilot Testing Export Card (Institutional) */}
      <div className={`theme-card rounded-2xl border-2 p-4 sm:p-5 space-y-3 ${
        riskMismatch.severity === 'CRITICAL'
          ? 'border-[#C8102E] bg-red-50/40'
          : riskMismatch.hasMismatch
            ? 'border-amber-400 bg-amber-50/40'
            : 'border-emerald-400 bg-emerald-50/30'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            {riskMismatch.hasMismatch ? (
              <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${
                riskMismatch.severity === 'CRITICAL' ? 'text-[#C8102E]' : 'text-amber-600'
              }`} />
            ) : (
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-[11px] font-mono font-bold uppercase tracking-wide text-slate-500">
                เทียบความเสี่ยงที่คิดไว้ vs พฤติกรรมจริงยามตลาดผันผวน
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#0F2537] mt-0.5">
                {riskMismatch.alertTitleTh}
              </h3>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                {riskMismatch.alertMessageTh}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-[#0F2537]/25 text-xs font-bold text-[#0F2537] flex items-center justify-center gap-2 transition-colors shadow-xs"
              title="ดาวน์โหลด Telemetry Log (Anonymized CSV) สำหรับรวบรวมสถิติ Pilot Testing"
            >
              <Download className="w-4 h-4 text-[#C8102E]" />
              <span>{csvExported ? 'ดาวน์โหลด CSV สำเร็จ ✓' : 'Export Behavioral Log (CSV)'}</span>
            </button>
            <span className={`text-[10px] font-mono text-center sm:text-right ${
              telemetrySyncStatus === 'error' ? 'text-amber-700 font-semibold' : 'text-slate-500'
            }`}>
              {isJudgeDemo
                ? 'โหมด Demo กรรมการ (ไม่ปนสถิติจริง)'
                : telemetrySyncStatus === 'saved'
                  ? 'บันทึกเข้าตารางกลาง Pilot Testing แล้ว ✓'
                  : telemetrySyncStatus === 'saving'
                    ? 'กำลังส่งข้อมูลเข้าตารางกลาง...'
                    : telemetrySyncStatus === 'error'
                      ? 'บันทึกออนไลน์ไม่สำเร็จ (ยัง Export CSV ได้)'
                      : telemetrySyncStatus === 'opt_out'
                        ? 'โหมด Opt-Out (ไม่บันทึกข้อมูล)'
                        : 'รอการบันทึกข้อมูล'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          <div className="bg-white border border-slate-200 rounded-xl p-2.5">
            <div className="text-[10px] text-slate-500">ความเสี่ยงพอร์ตที่จัดตอนแรก</div>
            <div className="text-sm font-mono font-bold text-[#0F2537]">
              ระดับ {riskMismatch.statedRiskLevel}/5 (แกว่ง ±{riskMismatch.statedVolatilityPct.toFixed(1)}%)
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-2.5">
            <div className="text-[10px] text-slate-500">ความเสี่ยงที่ใจรับได้จริง</div>
            <div className="text-sm font-mono font-bold text-[#C8102E]">
              ระดับ {riskMismatch.revealedRiskLevel}/5
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-2.5">
            <div className="text-[10px] text-slate-500">เคยลดลงลึกสุด (MDD)</div>
            <div className={`text-sm font-mono font-bold ${mddStats.maxDrawdownPct <= -15 ? 'text-[#C8102E]' : 'text-blue-700'}`}>
              {mddStats.maxDrawdownPct.toFixed(1)}%
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-2.5">
            <div className="text-[10px] text-slate-500 flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#0F2537]" />
              <span>เวลาตัดสินใจเฉลี่ย</span>
            </div>
            <div className="text-sm font-mono font-bold text-emerald-700">
              {(profile.avgDecisionLatencySec ?? 0).toFixed(1)} วินาที/รอบ
            </div>
          </div>
        </div>
      </div>

      {/* 4 Concise Psychological Bars */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="theme-card rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-semibold">ความกลัวขาดทุน</span>
            <span className="font-mono text-[#0F2537] font-bold">{profile.lossAversionIndex}%</span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div 
              style={{ width: `${profile.lossAversionIndex}%` }}
              className={`h-full ${profile.lossAversionIndex >= 60 ? 'bg-[#C8102E]' : 'bg-[#0F2537]'}`}
            />
          </div>
        </div>

        <div className="theme-card rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-semibold">นิสัยรีบขายหมู</span>
            <span className="font-mono text-[#0F2537] font-bold">{profile.dispositionBiasIndex}%</span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div 
              style={{ width: `${profile.dispositionBiasIndex}%` }}
              className={`h-full ${profile.dispositionBiasIndex >= 60 ? 'bg-amber-600' : 'bg-[#0F2537]'}`}
            />
          </div>
        </div>

        <div className="theme-card rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-semibold">ความตื่นตระหนก</span>
            <span className="font-mono text-[#0F2537] font-bold">{profile.panicReactionScore}%</span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div 
              style={{ width: `${profile.panicReactionScore}%` }}
              className={`h-full ${profile.panicReactionScore >= 50 ? 'bg-[#C8102E]' : 'bg-emerald-600'}`}
            />
          </div>
        </div>

        <div className="theme-card rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-semibold">วินัยการลงทุน</span>
            <span className="font-mono text-[#0F2537] font-bold">{profile.disciplineScore}%</span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div 
              style={{ width: `${profile.disciplineScore}%` }}
              className="h-full bg-emerald-600"
            />
          </div>
        </div>
      </div>

      {/* Institutional Trajectory Chart */}
      <div className="theme-card rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0F2537] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#C8102E]" />
            <span>พอร์ตเงิน ฿{initialCapital.toLocaleString()} ของคุณ (เส้นกรมท่า) เทียบกับ พอร์ตสมดุลมีวินัย 60:40 (เส้นเขียว)</span>
          </h3>
          <div className="text-xs font-mono text-slate-600">
            พอร์ตมีวินัยจบที่: <strong className="text-emerald-700">฿{benchmarkFinal.toLocaleString()}</strong>
          </div>
        </div>

        <div className="w-full bg-slate-50 rounded-xl p-2 sm:p-3 border border-slate-200">
          <svg viewBox={`0 0 ${chartWidth} ${svgHeight}`} className="w-full h-auto">
            <line x1={padX} y1={getY(minVal)} x2={chartWidth - padX} y2={getY(minVal)} stroke="#CBD5E1" strokeDasharray="3 3" />
            <line x1={padX} y1={getY(maxVal)} x2={chartWidth - padX} y2={getY(maxVal)} stroke="#CBD5E1" strokeDasharray="3 3" />

            <path d={benchPathD} fill="none" stroke="#059669" strokeWidth="2.5" strokeDasharray="5 4" />
            <path d={userPathD} fill="none" stroke="#0F2537" strokeWidth="3.5" />

            {trajectory.map((point, idx) => {
              const ptY = getY(point.value);
              const benchY = getY(point.benchmarkValue);
              // Place label below dot when benchmark line runs right above it (e.g. start point or close overlap)
              const placeBelow = idx === 0 ? true : (ptY - benchY > 4 && ptY - benchY < 20);
              const labelY = placeBelow ? ptY + 16 : ptY - 9;
              return (
                <g key={idx}>
                  <circle cx={getX(idx)} cy={ptY} r="4.5" fill="#C8102E" stroke="#ffffff" strokeWidth="1.5" />
                  <text x={getX(idx)} y={topPad + plotHeight + 20} textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">
                    {point.label}
                  </text>
                  <text
                    x={getX(idx)}
                    y={labelY}
                    textAnchor="middle"
                    fill="#0F2537"
                    fontSize="10.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                    paintOrder="stroke"
                    stroke="#F8FAFC"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  >
                    {point.value >= 1000000
                      ? `฿${(point.value / 1000000).toFixed(2)}M`
                      : `฿${Math.round(point.value / 1000).toLocaleString()}K`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Shareable 90s RPG Investor Card Banner */}
      <div className="bg-gradient-to-r from-[#0F2537] to-[#1E3A5F] border border-[#0F2537] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md text-white">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-400 text-[#0F2537] flex items-center justify-center shrink-0 font-mono font-extrabold text-sm shadow">
            90s
          </div>
          <div>
            <div className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ปลดล็อกการ์ดสรุปฉายานักลงทุนของคุณ</span>
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-white">
              การ์ดฉายานักลงทุนยุค 90 ประจำตัวคุณ (Shareable RPG Card)
            </h3>
            <p className="text-xs text-slate-200">
              ใส่ชื่อของคุณบนการ์ด ดูค่าพลัง VIT / CALM / LUK และดาวน์โหลดรูป PNG แชร์อวดเพื่อนได้ทันที
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            playSound('celebrate');
            setIsRpgCardOpen(true);
          }}
          className="w-full sm:w-auto px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0F2537] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all whitespace-nowrap shrink-0"
        >
          <Share2 className="w-4 h-4" />
          <span>เปิดการ์ดฉายายุค 90 &amp; แชร์โซเชียล</span>
        </button>
      </div>

      {/* Compact Biases Detected */}
      <div className="theme-card rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-bold text-[#0F2537] flex items-center gap-2">
          <Compass className="w-4 h-4 text-[#C8102E]" />
          <span>สรุปนิสัยการลงทุนที่พบจากตัวคุณ</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {profile.detectedBiasesTh.map((b, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                b.impact === 'positive'
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : b.impact === 'neutral'
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-red-50/70 border-red-200'
              }`}
            >
              {b.impact === 'positive' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
              )}
              <div>
                <div className={`text-xs font-bold ${
                  b.impact === 'positive'
                    ? 'text-emerald-900'
                    : b.impact === 'neutral'
                      ? 'text-slate-800'
                      : 'text-[#991B1B]'
                }`}>
                  {b.name}
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  {b.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Next Step Action Bar (Trinity Institutional Navy + Crimson) */}
      <div className="theme-card border-2 border-[#0F2537] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#0F2537]">
            จับคู่พอร์ตต้นแบบที่เหมาะกับระดับความเสี่ยงของคุณ (บล. ทรีนีตี้)
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            ดูสัดส่วนพอร์ตมาตรฐานและทดลองขั้นตอนประเมิน Suitability ตามเกณฑ์ ก.ล.ต. ก่อนเปิดบัญชีจริง
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
          <button
            onClick={() => {
              playSound('click');
              onRestartSimulation();
            }}
            className="px-4 py-2.5 text-xs font-semibold text-slate-700 hover:text-[#0F2537] bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>เล่นใหม่</span>
          </button>

          <button
            onClick={() => {
              playSound('trade');
              onProceedToTrinityBridge();
            }}
            className="theme-btn-crimson flex-1 sm:flex-initial px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl shadow-md flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <span>ดูพอร์ตต้นแบบที่เหมาะกับคุณ</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Shareable 90s RPG Investor Card Modal */}
      <ShareableRpgCardModal
        isOpen={isRpgCardOpen}
        onClose={() => setIsRpgCardOpen(false)}
        profile={profile}
        initialCapital={initialCapital}
        finalValue={finalValue}
        recommendedPortfolioName={matchedPortfolio.nameTh.split('(')[0].trim()}
      />
    </div>
  );
};
