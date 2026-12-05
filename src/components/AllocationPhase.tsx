import React, { useState, useMemo, useEffect } from 'react';
import { AssetId, UserBasicInfo } from '../types/wealth';
import { ASSETS_MASTER, PRESET_ALLOCATIONS } from '../data/simulationData';
import { runMonteCarloSimulation } from '../quantEngine.js';
import { computeStatedRiskFromAllocation } from '../behaviorEngine.js';
import { playSound } from '../utils/audio';
import { RetroAvatar } from './RetroAvatar';
import { PortfolioDonutChart, normalizeWeightsLargestRemainder } from './PortfolioDonutChart';
import { 
  ShieldCheck, 
  Banknote, 
  Building2, 
  Globe, 
  Landmark, 
  Coins, 
  Zap, 
  ArrowRight, 
  TrendingUp,
  AlertTriangle,
  User,
  Briefcase,
  Target,
  Wallet,
  ChevronDown,
  ChevronUp,
  BarChart2,
  CheckCircle2
} from 'lucide-react';

interface AllocationPhaseProps {
  initialCapital: number;
  onCapitalChange: (cap: number) => void;
  userInfo: UserBasicInfo;
  onUserInfoChange: (info: UserBasicInfo) => void;
  allocation: Record<AssetId, number>;
  onAllocationChange: (alloc: Record<AssetId, number>) => void;
  onProceedToSimulation: () => void;
}

const OCCUPATION_OPTIONS = [
  'พนักงานบริษัทเอกชน',
  'ข้าราชการ / รัฐวิสาหกิจ',
  'เจ้าของธุรกิจ / ค้าขาย',
  'ฟรีแลนซ์ / อาชีพอิสระ',
  'วิชาชีพเฉพาะทาง (แพทย์/วิศวกร)',
  'นักศึกษา / เพิ่งเริ่มทำงาน',
  'อื่น ๆ'
];

const GOAL_OPTIONS = [
  'ปั้นพอร์ตโตชนะเงินเฟ้อระยะยาว',
  'สร้าง Passive Income เงินปันผล',
  'เกษียณสุขสบาย มีเงินใช้รายเดือน',
  'ซื้อบ้าน / คอนโด / รถยนต์ในฝัน',
  'สำรองเพื่อครอบครัวและการศึกษาบุตร'
];

const getAssetIcon = (iconName: string) => {
  switch (iconName) {
    case 'Banknote': return <Banknote className="w-4 h-4 text-sky-600" />;
    case 'ShieldCheck': return <ShieldCheck className="w-4 h-4 text-emerald-600" />;
    case 'Building2': return <Building2 className="w-4 h-4 text-blue-600" />;
    case 'Globe': return <Globe className="w-4 h-4 text-purple-600" />;
    case 'Landmark': return <Landmark className="w-4 h-4 text-amber-600" />;
    case 'Coins': return <Coins className="w-4 h-4 text-yellow-600" />;
    case 'Zap': return <Zap className="w-4 h-4 text-pink-600" />;
    default: return <Coins className="w-4 h-4 text-blue-600" />;
  }
};

export const AllocationPhase: React.FC<AllocationPhaseProps> = ({
  initialCapital,
  onCapitalChange,
  userInfo,
  onUserInfoChange,
  allocation,
  onAllocationChange,
  onProceedToSimulation
}) => {
  const assetKeys = Object.keys(ASSETS_MASTER) as AssetId[];

  const selectedPreset = useMemo(() => {
    const match = PRESET_ALLOCATIONS.find(p =>
      assetKeys.every(k => (p.allocation[k] || 0) === (allocation[k] || 0))
    );
    return match ? match.id : 'custom';
  }, [allocation, assetKeys]);

  const [ageInputStr, setAgeInputStr] = useState<string>(userInfo.age.toString());
  const [capitalInputStr, setCapitalInputStr] = useState<string>(initialCapital.toString());
  const [showExpertStats, setShowExpertStats] = useState<boolean>(false);
  const [isCustomOccupation, setIsCustomOccupation] = useState<boolean>(
    !OCCUPATION_OPTIONS.slice(0, -1).includes(userInfo.occupation)
  );
  const [customOccText, setCustomOccText] = useState<string>(
    !OCCUPATION_OPTIONS.slice(0, -1).includes(userInfo.occupation) && userInfo.occupation !== 'อื่น ๆ'
      ? userInfo.occupation
      : ''
  );

  useEffect(() => {
    setAgeInputStr(userInfo.age.toString());
  }, [userInfo.age]);

  useEffect(() => {
    setCapitalInputStr(initialCapital.toString());
  }, [initialCapital]);

  const totalPercentage = Object.values(allocation).reduce((a, b) => a + b, 0);
  const remainingPct = 100 - totalPercentage;

  const weightedReturn = assetKeys.reduce((acc, key) => {
    const normPct = totalPercentage > 0 ? (allocation[key] / totalPercentage) * 100 : 0;
    return acc + (normPct / 100) * ASSETS_MASTER[key].expectedReturnAvg;
  }, 0);

  const monteCarlo = useMemo(
    () => runMonteCarloSimulation(allocation, initialCapital, { numPaths: 1000, years: 5, seed: 20261204 }),
    [allocation, initialCapital]
  );
  const statedRisk = useMemo(
    () => computeStatedRiskFromAllocation(allocation),
    [allocation]
  );

  const getRiskLabelTh = (level: number) => {
    if (level <= 1) return { text: 'เสี่ยงต่ำมาก (สบายใจสูง)', color: 'text-emerald-700' };
    if (level === 2) return { text: 'เสี่ยงค่อนข้างต่ำ', color: 'text-sky-700' };
    if (level === 3) return { text: 'เสี่ยงปานกลาง (สมดุล)', color: 'text-blue-700' };
    if (level === 4) return { text: 'เสี่ยงค่อนข้างสูง', color: 'text-amber-700' };
    return { text: 'เสี่ยงสูง (ผันผวนแรง)', color: 'text-red-700' };
  };
  const riskBadge = getRiskLabelTh(statedRisk.statedRiskLevel);

  const handleSetAssetPct = (targetId: AssetId, rawVal: number) => {
    playSound('click');
    const clampedVal = Math.max(0, Math.min(100, Math.round(rawVal || 0)));
    onAllocationChange({
      ...allocation,
      [targetId]: clampedVal
    });
  };

  const handleApplyPreset = (presetId: string) => {
    playSound('trade');
    const found = PRESET_ALLOCATIONS.find(p => p.id === presetId);
    if (found) {
      onAllocationChange({ ...found.allocation });
    }
  };

  const handleFillRemainingCash = () => {
    if (remainingPct <= 0) return;
    playSound('trade');
    onAllocationChange({
      ...allocation,
      cash: Math.min(100, (allocation.cash || 0) + remainingPct)
    });
  };

  const handleAutoNormalize = () => {
    playSound('trade');
    if (totalPercentage === 0) {
      onAllocationChange({ ...PRESET_ALLOCATIONS[1].allocation });
      return;
    }
    onAllocationChange(normalizeWeightsLargestRemainder(allocation, assetKeys));
  };

  const handleCapitalTextChange = (valStr: string) => {
    const clean = valStr.replace(/[^0-9]/g, '');
    setCapitalInputStr(clean);
    const num = parseInt(clean, 10);
    if (!isNaN(num) && num >= 1000) {
      onCapitalChange(Math.min(100000000, num));
    }
  };

  const handleCapitalPreset = (amount: number) => {
    playSound('click');
    setCapitalInputStr(amount.toString());
    onCapitalChange(amount);
  };

  const estimatedDipValue = Math.max(
    0,
    Math.round(initialCapital * (1 + monteCarlo.worst95MaxDrawdownPct / 100))
  );

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* 90s Cozy Retro Character Intro */}
      <RetroAvatar
        mood="ready"
        theme="cozy-retro"
        dialogue={`สวัสดีคุณ${userInfo.occupation} (อายุ ${userInfo.age} ปี)! มาลองจัดพอร์ตเงิน ฿${initialCapital.toLocaleString()} เพื่อเป้าหมาย "${userInfo.investmentGoal}" กันเลย!`}
        subtext="ตั้งค่าข้อมูลง่าย ๆ ด้านล่าง แล้วจัดสัดส่วนสินทรัพย์ให้รวมครบ 100% เพื่อเข้าสู่เกมจำลองตลาด 5 ปี"
      />

      {/* =====================================================================
          STEP 1: COMPACT USER PROFILE & INITIAL CAPITAL (COZY LIGHT RETRO)
      ===================================================================== */}
      <section className="theme-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-2">
          <h2 className="text-sm sm:text-base font-bold theme-text-primary flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            <span>1. ข้อมูลผู้ลงทุนเบื้องต้น &amp; เงินตั้งต้น</span>
          </h2>
          <span className="text-[11px] theme-text-muted">ปรับตามข้อมูลของคุณ</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
          {/* Age: Numeric Input Only */}
          <div className="md:col-span-2 theme-card-soft rounded-xl p-3 space-y-1.5">
            <label className="text-[11px] font-bold theme-text-secondary flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-blue-600" />
              <span>อายุ (ปี)</span>
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                inputMode="numeric"
                value={ageInputStr}
                onChange={(e) => {
                  const clean = e.target.value.replace(/[^0-9]/g, '').slice(0, 2);
                  setAgeInputStr(clean);
                  const num = parseInt(clean, 10);
                  if (!isNaN(num) && num >= 18 && num <= 90) {
                    onUserInfoChange({ ...userInfo, age: num });
                  }
                }}
                onBlur={() => {
                  const num = Math.max(18, Math.min(90, parseInt(ageInputStr, 10) || 25));
                  setAgeInputStr(num.toString());
                  onUserInfoChange({ ...userInfo, age: num });
                }}
                placeholder="25"
                className="theme-input w-full px-2.5 py-1.5 text-center font-mono font-bold text-sm rounded-lg"
              />
              <span className="text-xs theme-text-muted shrink-0">ปี</span>
            </div>
          </div>

          {/* Occupation: Dropdown */}
          <div className="md:col-span-3 theme-card-soft rounded-xl p-3 space-y-1.5">
            <label className="text-[11px] font-bold theme-text-secondary flex items-center gap-1">
              <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
              <span>อาชีพปัจจุบัน</span>
            </label>
            <select
              value={isCustomOccupation ? 'อื่น ๆ' : userInfo.occupation}
              onChange={(e) => {
                playSound('click');
                const val = e.target.value;
                if (val === 'อื่น ๆ') {
                  setIsCustomOccupation(true);
                  onUserInfoChange({ ...userInfo, occupation: customOccText.trim() || 'อาชีพอื่น ๆ' });
                } else {
                  setIsCustomOccupation(false);
                  onUserInfoChange({ ...userInfo, occupation: val });
                }
              }}
              className="theme-input w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg"
            >
              {OCCUPATION_OPTIONS.map(occ => (
                <option key={occ} value={occ}>{occ}</option>
              ))}
            </select>
            {isCustomOccupation && (
              <input
                type="text"
                value={customOccText}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomOccText(val);
                  onUserInfoChange({ ...userInfo, occupation: val.trim() || 'อาชีพอื่น ๆ' });
                }}
                placeholder="ระบุอาชีพ..."
                className="theme-input w-full px-2.5 py-1 text-xs rounded-lg"
              />
            )}
          </div>

          {/* Investment Goal: Dropdown */}
          <div className="md:col-span-3 theme-card-soft rounded-xl p-3 space-y-1.5">
            <label className="text-[11px] font-bold theme-text-secondary flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-amber-600" />
              <span>เป้าหมายการลงทุน</span>
            </label>
            <select
              value={userInfo.investmentGoal}
              onChange={(e) => {
                playSound('click');
                onUserInfoChange({ ...userInfo, investmentGoal: e.target.value });
              }}
              className="theme-input w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg"
            >
              {GOAL_OPTIONS.map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          {/* Initial Capital: Compact Input + Chips */}
          <div className="md:col-span-4 bg-blue-50/70 rounded-xl p-3 border border-blue-200 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-blue-900 flex items-center gap-1">
                <Wallet className="w-3.5 h-3.5 text-blue-600" />
                <span>เงินตั้งต้น</span>
              </label>
              <span className="text-[10px] text-slate-500">ขั้นต่ำ ฿1,000</span>
            </div>

            <div className="relative flex items-center">
              <span className="absolute left-2.5 text-xs font-mono font-bold text-emerald-700">฿</span>
              <input
                type="text"
                inputMode="numeric"
                value={capitalInputStr}
                onChange={(e) => handleCapitalTextChange(e.target.value)}
                onBlur={() => {
                  const parsed = parseInt(capitalInputStr, 10);
                  const num = isNaN(parsed)
                    ? 100000
                    : Math.min(100000000, Math.max(1000, parsed));
                  setCapitalInputStr(num.toString());
                  onCapitalChange(num);
                }}
                className="w-full pl-6 pr-10 py-1.5 text-sm font-mono font-extrabold bg-white border border-blue-300 focus:border-blue-600 rounded-lg text-slate-900 focus:outline-none"
              />
              <span className="absolute right-2.5 text-[10px] text-slate-500">บาท</span>
            </div>
            {capitalInputStr !== '' && parseInt(capitalInputStr, 10) < 1000 && (
              <div className="text-[10px] text-amber-700 font-medium">
                ขั้นต่ำ ฿1,000 (ระบบจะปรับเป็น ฿1,000 อัตโนมัติ)
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1">
              {[50000, 100000, 500000, 1000000].map(amt => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleCapitalPreset(amt)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition-all ${
                    initialCapital === amt
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-slate-300 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {amt >= 1000000 ? '1M' : `${amt / 1000}K`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          STEP 2: PORTFOLIO ALLOCATION (DONUT CHART + DIRECT % INPUTS)
      ===================================================================== */}
      <section className="theme-card rounded-2xl p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold theme-text-primary">
              2. จัดสรรสัดส่วนพอร์ตเริ่มต้น (รวมให้ครบ 100%)
            </h2>
            <p className="text-xs theme-text-muted">
              เลือกสูตรแนะนำสำหรับมือใหม่ หรือกรอกตัวเลข % / กดปุ่ม -1 / +1 ของแต่ละสินทรัพย์ได้อย่างอิสระ
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {PRESET_ALLOCATIONS.map(preset => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap ${
                  selectedPreset === preset.id
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : 'bg-[#F7F2E8] border-[#DDD4C3] text-slate-700 hover:bg-amber-50'
                }`}
              >
                {preset.nameTh.split('(')[0].trim()}
              </button>
            ))}
          </div>
        </div>

        {/* Circular Donut Portfolio Chart */}
        <PortfolioDonutChart
          weights={allocation}
          totalValueThb={initialCapital}
          title="กราฟวงกลมแสดงสัดส่วนพอร์ตเริ่มต้นของคุณ"
          subtitle={`เงินทุนตั้งต้น ฿${initialCapital.toLocaleString()} บาท · ผลตอบแทนคาดหวังเฉลี่ย ~${weightedReturn.toFixed(1)}% ต่อปี`}
        />

        {/* Beginner-Friendly Risk & Forecast Cards + Optional Expert Drawer */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="quant-metric-card rounded-xl p-3.5">
              <div className="text-[11px] theme-text-muted">ระดับความเสี่ยงของพอร์ตนี้</div>
              <div className={`text-base font-extrabold mt-0.5 ${riskBadge.color}`}>
                {riskBadge.text}
              </div>
              <div className="text-[11px] theme-text-secondary mt-0.5">
                ขึ้นลงเฉลี่ยประมาณ ±{monteCarlo.portfolioVolatilityPct.toFixed(1)}% ต่อปี
              </div>
            </div>

            <div className="quant-metric-card rounded-xl p-3.5">
              <div className="text-[11px] theme-text-muted">โอกาสติดลบหนักสุด (ยามวิกฤติ)</div>
              <div className="text-base font-mono font-extrabold text-red-700 tabular-nums mt-0.5">
                ประมาณ {monteCarlo.worst95MaxDrawdownPct.toFixed(0)}%
              </div>
              <div className="text-[11px] theme-text-secondary mt-0.5">
                เงินอาจย่อลงชั่วคราวเหลือ ~฿{estimatedDipValue.toLocaleString()}
              </div>
            </div>

            <div className="quant-metric-card rounded-xl p-3.5">
              <div className="text-[11px] theme-text-muted">เงินคาดการณ์หลังครบ 5 ปี (จากสถิติ)</div>
              <div className="text-base font-mono font-extrabold text-emerald-700 tabular-nums mt-0.5">
                ราว ฿{monteCarlo.medianTerminalValue.toLocaleString()}
              </div>
              <div className="text-[11px] theme-text-secondary mt-0.5">
                โอกาสไม่ขาดทุนหลังครบ 5 ปี: {monteCarlo.probPositiveReturnPct}%
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setShowExpertStats(prev => !prev);
              }}
              className="text-[11px] font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1 transition-colors"
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>{showExpertStats ? 'ซ่อนรายละเอียดเชิงสถิติ' : 'ดูรายละเอียดเชิงสถิติ (สำหรับผู้เชี่ยวชาญ)'}</span>
              {showExpertStats ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {showExpertStats && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <div className="text-[10px] text-slate-500">Portfolio Volatility (σ_p)</div>
                <div className="font-mono font-bold text-amber-700 mt-0.5">
                  {monteCarlo.portfolioVolatilityPct.toFixed(2)}% / yr (Stated Risk {statedRisk.statedRiskLevel}/5)
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Expected MDD (Median / 95%)</div>
                <div className="font-mono font-bold text-red-700 mt-0.5">
                  {monteCarlo.medianMaxDrawdownPct.toFixed(1)}% / {monteCarlo.worst95MaxDrawdownPct.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Monte Carlo P10 – P90 (1,000 Paths)</div>
                <div className="font-mono font-bold text-blue-700 mt-0.5">
                  ฿{monteCarlo.p10TerminalValue.toLocaleString()} – ฿{monteCarlo.p90TerminalValue.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Sharpe Proxy &amp; 95% VaR Terminal</div>
                <div className="font-mono font-bold text-emerald-700 mt-0.5">
                  SR {monteCarlo.sharpeProxy} · VaR ฿{monteCarlo.var95TerminalValue.toLocaleString()}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live 100% Status Banner */}
        {totalPercentage === 100 ? (
          <div className="flex items-center justify-between bg-emerald-50 border border-emerald-300 rounded-xl px-4 py-2.5 text-xs text-emerald-900">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>จัดสรรสัดส่วนครบ 100% เรียบร้อย พร้อมเริ่มจำลองตลาด 5 ปี</span>
            </div>
            <span className="font-mono font-bold">100% / 100%</span>
          </div>
        ) : totalPercentage > 100 ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-red-50 border-2 border-red-300 rounded-xl p-3.5">
            <div className="flex items-center gap-2 text-xs text-red-900">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
              <span>
                ⚠️ สัดส่วนรวมเป็น <strong className="font-mono">{totalPercentage}%</strong> (เกิน 100% อยู่ <strong className="font-mono text-red-700">{totalPercentage - 100}%</strong>) — กรุณาปรับลดบางรายการก่อนไปต่อ
              </span>
            </div>
            <button
              type="button"
              onClick={handleAutoNormalize}
              className="px-3 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              ปรับเฉลี่ยให้ครบ 100%
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-amber-50 border border-amber-300 rounded-xl p-3.5">
            <div className="flex items-center gap-2 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                สัดส่วนรวมตอนนี้ <strong className="font-mono">{totalPercentage}%</strong> (ยังเหลือจัดอีก <strong className="font-mono text-amber-700">{remainingPct}%</strong>)
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleFillRemainingCash}
                className="px-3 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors whitespace-nowrap"
              >
                เติม +{remainingPct}% เข้าเงินสด
              </button>
              <button
                type="button"
                onClick={handleAutoNormalize}
                className="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-white hover:bg-amber-100 border border-amber-300 rounded-lg transition-colors whitespace-nowrap"
              >
                เฉลี่ยครบ 100%
              </button>
            </div>
          </div>
        )}

        {/* Asset Allocation Cards: Direct % Input + Quick Stepper Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {assetKeys.map(key => {
            const asset = ASSETS_MASTER[key];
            const pct = allocation[key];
            const thbValue = Math.round((pct / 100) * initialCapital);

            return (
              <div
                key={key}
                className="bg-white rounded-xl border border-[#E0D7C6] p-3.5 flex flex-col justify-between gap-2.5 hover:border-blue-400 transition-colors shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="p-2 rounded-lg bg-[#FDFBF7] border shrink-0"
                      style={{ borderColor: `${asset.color}66` }}
                    >
                      {getAssetIcon(asset.iconName)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                        {asset.nameTh}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        ความผันผวน: {asset.volatility} · เฉลี่ย ~{asset.expectedReturnAvg}%/ปี
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 font-mono">
                    <div className="text-[11px] text-blue-700 font-bold tabular-nums">
                      ฿{thbValue.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, pct)}%`, backgroundColor: asset.color }}
                    className="h-full transition-all duration-200"
                  />
                </div>

                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSetAssetPct(key, pct - 1)}
                    className="w-9 py-1.5 rounded-lg bg-[#F7F2E8] hover:bg-[#EDE4D3] border border-[#D8CEBB] text-xs font-mono font-bold text-slate-700"
                  >
                    -1
                  </button>

                  <div className="flex items-center gap-1 bg-[#FDFBF7] border border-[#C7BBA5] rounded-lg px-2.5 py-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={String(pct)}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const clean = e.target.value.replace(/[^0-9]/g, '');
                        handleSetAssetPct(key, clean === '' ? 0 : parseInt(clean, 10));
                      }}
                      className="w-12 text-center bg-transparent text-sm font-mono font-extrabold text-slate-900 focus:outline-none"
                    />
                    <span className="text-xs font-mono text-slate-500">%</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSetAssetPct(key, pct + 1)}
                    className="w-9 py-1.5 rounded-lg bg-[#F7F2E8] hover:bg-[#EDE4D3] border border-[#D8CEBB] text-xs font-mono font-bold text-slate-700"
                  >
                    +1
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Action Bar */}
        <div className="theme-card-soft rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs theme-text-muted">ผลตอบแทนคาดหวังเฉลี่ยของพอร์ตนี้</div>
              <div className="text-base font-bold font-mono text-emerald-700 tabular-nums">
                ~{weightedReturn.toFixed(1)}% ต่อปี (ประมาณ +฿{Math.round(initialCapital * (weightedReturn / 100)).toLocaleString()}/ปี)
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={totalPercentage !== 100}
            onClick={() => {
              if (totalPercentage !== 100) return;
              const parsedCap = parseInt(capitalInputStr, 10);
              const normalizedCap = isNaN(parsedCap)
                ? 100000
                : Math.min(100000000, Math.max(1000, parsedCap));
              if (normalizedCap !== initialCapital) {
                setCapitalInputStr(normalizedCap.toString());
                onCapitalChange(normalizedCap);
              }
              const parsedAge = Math.max(18, Math.min(90, parseInt(ageInputStr, 10) || userInfo.age || 25));
              if (parsedAge !== userInfo.age) {
                setAgeInputStr(parsedAge.toString());
                onUserInfoChange({ ...userInfo, age: parsedAge });
              }
              playSound('trade');
              onProceedToSimulation();
            }}
            className="w-full sm:w-auto px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed rounded-xl shadow-md transition-all flex items-center justify-center gap-2 group sm:whitespace-nowrap"
          >
            <span>
              {totalPercentage === 100
                ? `นำเงิน ฿${initialCapital.toLocaleString()} เริ่มจำลองตลาด 5 ปี`
                : `ปรับสัดส่วนให้ครบ 100% ก่อนเริ่ม (${totalPercentage}%)`}
            </span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>
    </div>
  );
};
