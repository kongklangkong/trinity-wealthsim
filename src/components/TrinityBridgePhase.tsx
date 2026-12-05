import React, { useState, useEffect, useMemo } from 'react';
import { BehavioralProfile, RiskMismatchResult, RoundDecision, TrinityModelPortfolio } from '../types/wealth';
import { TRINITY_MODEL_PORTFOLIOS } from '../data/trinityPortfolios';
import { calculatePortfolioTrajectory } from '../utils/behavioralAnalysis';
import { matchApprovedTrinityPortfolio } from '../behaviorEngine.js';
import { playSound } from '../utils/audio';
import { RetroAvatar, AvatarMood } from './RetroAvatar';
import { ShareableRpgCardModal } from './ShareableRpgCardModal';
import { PortfolioDonutChart } from './PortfolioDonutChart';
import { 
  Calculator, 
  Fingerprint, 
  Award,
  Share2,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

interface TrinityBridgePhaseProps {
  profile: BehavioralProfile;
  initialCapital: number;
  decisions?: RoundDecision[];
  correlatedScenarioReturns?: Record<string, number>[];
  riskMismatch?: RiskMismatchResult;
  secSuitabilityTier?: number | null;
  onOpenBrokerModal: (selectedPortfolio?: TrinityModelPortfolio) => void;
  isBrokerConnected: boolean;
  onBrokerConnectSuccess: () => void;
}

export const TrinityBridgePhase: React.FC<TrinityBridgePhaseProps> = ({
  profile,
  initialCapital,
  decisions = [],
  correlatedScenarioReturns,
  riskMismatch,
  secSuitabilityTier = null,
  onOpenBrokerModal,
  isBrokerConnected
}) => {
  const [isRpgCardOpen, setIsRpgCardOpen] = useState<boolean>(false);

  const trajectory = calculatePortfolioTrajectory(decisions, initialCapital, correlatedScenarioReturns as any);
  const finalValue = trajectory[trajectory.length - 1]?.value || initialCapital;

  const guardrailMatch = useMemo(
    () => matchApprovedTrinityPortfolio(TRINITY_MODEL_PORTFOLIOS, profile, secSuitabilityTier),
    [profile, secSuitabilityTier]
  );
  const matchedPortfolio = guardrailMatch.portfolio;

  const [selectedPortfolioId, setSelectedPortfolioId] = useState<string>(matchedPortfolio.id);

  useEffect(() => {
    setSelectedPortfolioId(matchedPortfolio.id);
  }, [matchedPortfolio.id]);

  const currentPortfolio = TRINITY_MODEL_PORTFOLIOS.find(p => p.id === selectedPortfolioId) || matchedPortfolio;
  const isMatched = currentPortfolio.id === matchedPortfolio.id;

  const getPortfolioAvatarMood = (riskLevel: number): AvatarMood => {
    if (riskLevel === 1) return 'ready';
    if (riskLevel === 2) return 'rebound';
    if (riskLevel === 3) return 'mature';
    return 'bull';
  };

  const [monthlyContribution, setMonthlyContribution] = useState<number>(currentPortfolio.dcaSuggestedMonthlyThb || 5000);
  const [investmentYears, setInvestmentYears] = useState<number>(15);

  useEffect(() => {
    setMonthlyContribution(currentPortfolio.dcaSuggestedMonthlyThb || 5000);
  }, [currentPortfolio.id, currentPortfolio.dcaSuggestedMonthlyThb]);

  const months = investmentYears * 12;
  const annualRate = currentPortfolio.expectedAnnualReturn / 100;
  const monthlyRate = annualRate / 12;
  const bankRate = 0.015 / 12;

  const totalInvested = monthlyContribution * months;
  const futureValueTrinity = Math.round(
    monthlyContribution * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate)
  );
  const futureValueBank = Math.round(
    monthlyContribution * ((Math.pow(1 + bankRate, months) - 1) / bankRate)
  );
  const wealthDifference = futureValueTrinity - futureValueBank;

  const handleTriggerConnect = () => {
    playSound('trade');
    onOpenBrokerModal(currentPortfolio);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Institutional Portfolio Recommendation Header */}
      <RetroAvatar
        mood={getPortfolioAvatarMood(currentPortfolio.targetRiskLevel)}
        theme="institutional"
        dialogue={`พอร์ตต้นแบบที่แนะนำสำหรับคุณ: "${currentPortfolio.nameTh}" ${isMatched ? '(★ ตรงกับระดับความเสี่ยงที่วัดได้)' : '(พอร์ตที่คุณเลือกดู)'}`}
        subtext={`${currentPortfolio.taglineTh} — ${currentPortfolio.whyFitTh}`}
        realWorldImpactText={`ประมาณการอ้างอิง ~${currentPortfolio.expectedAnnualReturn}% ต่อปี · เคยย่อลงลึกสุดราว ${currentPortfolio.maxDrawdownEst}% · ตัวอย่างออม ฿${currentPortfolio.dcaSuggestedMonthlyThb.toLocaleString()}/เดือน`}
      />

      {/* Responsible AI & SEC Guardrail Verification Banner */}
      <div className="theme-card border border-emerald-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50/40">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <div className="text-[11px] font-mono font-bold text-emerald-800">
              MODEL PORTFOLIO TEMPLATE · ตัวอย่างจัดสรรหมวดสินทรัพย์มาตรฐาน (ไม่ชี้นำรายกองทุน)
            </div>
            <p className="text-xs text-slate-700 mt-0.5">
              พอร์ตด้านล่างเป็น <strong className="text-[#0F2537]">ต้นแบบตัวอย่างตามกลุ่มสินทรัพย์มาตรฐาน</strong> ที่จำกัดเฉพาะกรอบที่ปลอดภัย (ไม่ให้ AI คิดคำแนะนำใหม่เอง) ก่อนลงทุนจริงต้องทำแบบประเมิน Suitability ตามเกณฑ์ ก.ล.ต.
              {secSuitabilityTier ? ` · ผลประเมินตัวอย่างล่าสุด: ระดับ ${secSuitabilityTier}/4` : ''}
            </p>
          </div>
        </div>
        {riskMismatch?.hasMismatch && (
          <div className="px-3 py-1.5 rounded-xl bg-red-50 border border-[#C8102E]/40 text-[#C8102E] text-[11px] font-bold flex items-center gap-1.5 shrink-0">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>ปรับลดแนะนำเป็นระดับ {matchedPortfolio.targetRiskLevel}</span>
          </div>
        )}
      </div>

      {/* Recommended Model Portfolio Box */}
      <div className="theme-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#0F2537] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#C8102E]" />
              <span>เลือกดูพอร์ตต้นแบบตัวอย่างตามระดับความเสี่ยง</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              กดเลือกพอร์ตต้นแบบเพื่อดูตัวอย่างหมวดสินทรัพย์ (★ = ระดับที่เหมาะกับพฤติกรรมของคุณ)
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TRINITY_MODEL_PORTFOLIOS.map(port => {
              const active = selectedPortfolioId === port.id;
              return (
                <button
                  key={port.id}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSelectedPortfolioId(port.id);
                  }}
                  className={`px-3 py-2 text-xs font-bold rounded-xl border transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#0F2537] border-[#0F2537] text-white shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-[#0F2537] hover:border-slate-300'
                  }`}
                >
                  {port.nameTh.split('(')[0].trim()}
                  {port.id === matchedPortfolio.id && ' ★'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Circular Donut Chart */}
        <PortfolioDonutChart
          weights={currentPortfolio.allocation}
          totalValueThb={finalValue}
          title={`กราฟวงกลมสัดส่วนพอร์ต: ${currentPortfolio.nameTh}`}
          subtitle={`ประมาณการอ้างอิงเฉลี่ย ~${currentPortfolio.expectedAnnualReturn}% ต่อปี · เคยย่อตัวสูงสุดราว ${currentPortfolio.maxDrawdownEst}%`}
        />

        {/* Neutral Asset Sleeves List */}
        <div className="divide-y divide-slate-200 bg-white rounded-xl border border-slate-200 overflow-hidden">
          {currentPortfolio.recommendedProductsTh.map((prod, idx) => (
            <div key={idx} className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#0F2537] bg-slate-100 px-2 py-0.5 rounded border border-slate-300 shrink-0">
                    {prod.symbol}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-[#0F2537] leading-snug">
                    {prod.name}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {prod.category} · {prod.fundHouse}
                </div>
              </div>
              <div className="font-mono font-extrabold text-sm text-emerald-700 tabular-nums shrink-0">
                {prod.allocationPercent}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Compact DCA Wealth Calculator */}
      <div className="theme-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#0F2537] flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#C8102E]" />
            <span>จำลองการออมรายเดือนกับ "{currentPortfolio.nameTh.split('(')[0].trim()}"</span>
          </h2>
          <span className="text-xs font-mono text-emerald-700 font-bold">
            คำนวณอ้างอิง ~{currentPortfolio.expectedAnnualReturn}% ต่อปี
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-200">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 font-medium">ออมเท่ากันทุกเดือน</span>
              <span className="font-mono font-bold text-[#0F2537]">฿{monthlyContribution.toLocaleString()}/เดือน</span>
            </div>
            <input
              type="range"
              min="1000"
              max="30000"
              step="1000"
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(parseInt(e.target.value) || 1000)}
              className="w-full h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-[#0F2537]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 font-medium">ระยะเวลาลงทุน</span>
              <span className="font-mono font-bold text-[#0F2537]">{investmentYears} ปี</span>
            </div>
            <input
              type="range"
              min="3"
              max="30"
              step="1"
              value={investmentYears}
              onChange={(e) => setInvestmentYears(parseInt(e.target.value) || 5)}
              className="w-full h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-[#0F2537]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5">
            <div className="text-xs text-slate-500">เงินต้นสะสม</div>
            <div className="text-xl font-mono font-bold text-[#0F2537] tabular-nums mt-0.5">
              ฿{totalInvested.toLocaleString()}
            </div>
          </div>

          <div className="bg-[#0F2537] rounded-xl border border-[#0F2537] p-3.5 text-white">
            <div className="text-xs text-slate-200 font-semibold">มูลค่าพอร์ตต้นแบบคาดการณ์</div>
            <div className="text-xl font-mono font-extrabold text-emerald-300 tabular-nums mt-0.5">
              ฿{futureValueTrinity.toLocaleString()}
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5">
            <div className="text-xs text-slate-500">มากกว่าฝากออมทรัพย์ทั่วไป</div>
            <div className="text-xl font-mono font-bold text-blue-700 tabular-nums mt-0.5">
              +฿{wealthDifference.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Institutional Prototype NDID CTA */}
      <div className="bg-gradient-to-r from-[#0F2537] via-[#173652] to-[#0F2537] rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg text-white">
        <div>
          <h3 className="text-lg font-bold text-white">
            ทดลองขั้นตอนเปิดบัญชี &amp; ประเมิน Suitability ตัวอย่างกับ "{currentPortfolio.nameTh.split('(')[0].trim()}"
          </h3>
          <p className="text-xs text-slate-200 mt-0.5">
            สาธิตกระบวนการยืนยันตัวตน NDID และตั้งแผนออมรายเดือน (Prototype Demo — ไม่ใช่การส่งคำสั่งซื้อขายจริง)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              playSound('celebrate');
              setIsRpgCardOpen(true);
            }}
            className="flex-1 md:flex-initial px-4 py-3 text-xs sm:text-sm font-extrabold text-[#0F2537] bg-amber-400 hover:bg-amber-300 rounded-xl shadow transition-all flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            <span>การ์ดฉายายุค 90</span>
          </button>

          <button
            type="button"
            onClick={handleTriggerConnect}
            className="theme-btn-crimson flex-1 md:flex-initial px-6 py-3 text-xs sm:text-sm font-bold rounded-xl shadow transition-all flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Fingerprint className="w-4 h-4" />
            <span>{isBrokerConnected ? 'ทดลอง Flow เปิดบัญชีเสร็จสิ้น ✓' : 'ทดลองขั้นตอนเปิดบัญชี NDID (ตัวอย่าง)'}</span>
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
        recommendedPortfolioName={currentPortfolio.nameTh.split('(')[0].trim()}
      />
    </div>
  );
};
