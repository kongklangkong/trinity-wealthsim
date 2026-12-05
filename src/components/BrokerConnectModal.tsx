import React, { useState, useMemo, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { BehavioralProfile, RiskMismatchResult, TrinityModelPortfolio } from '../types/wealth';
import { TRINITY_MODEL_PORTFOLIOS } from '../data/trinityPortfolios';
import { validateGuardrailCompliance } from '../behaviorEngine.js';
import { playSound } from '../utils/audio';
import { 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight, 
  Download,
  Lock,
  AlertTriangle,
  ClipboardCheck,
  Info
} from 'lucide-react';

interface BrokerConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: BehavioralProfile;
  recommendedPortfolio: TrinityModelPortfolio;
  riskMismatch?: RiskMismatchResult;
  secSuitabilityTier: number | null;
  onSecSuitabilityComplete: (tier: number) => void;
  onSuccess: () => void;
}

const SEC_QUESTIONS = [
  {
    id: 'horizon',
    question: '1. ระยะเวลาที่คาดว่าจะถือเงินลงทุนก้อนนี้โดยไม่ถอนใช้',
    options: [
      { label: 'น้อยกว่า 1 ปี', score: 1 },
      { label: '1 – 3 ปี', score: 2 },
      { label: '3 – 5 ปี', score: 3 },
      { label: 'มากกว่า 5 ปีขึ้นไป', score: 4 }
    ]
  },
  {
    id: 'experience',
    question: '2. ความคุ้นเคยกับผลิตภัณฑ์การลงทุนของคุณ',
    options: [
      { label: 'มือใหม่ เน้นเงินฝาก/พันธบัตรรัฐบาล', score: 1 },
      { label: 'รู้จักกองทุนรวมตราสารหนี้/กองทุนผสม', score: 2 },
      { label: 'เข้าใจหุ้นและกองทุนหุ้น มีขึ้นมีลง', score: 3 },
      { label: 'คุ้นเคยหุ้นต่างประเทศ/สินทรัพย์เสี่ยงสูง', score: 4 }
    ]
  },
  {
    id: 'drawdown_tolerance',
    question: '3. หากพอร์ตลดลงชั่วคราว -20% ใน 1 ปี คุณรับมืออย่างไร',
    options: [
      { label: 'รับไม่ได้เลย อยากรักษาเงินต้นเป็นหลัก', score: 1 },
      { label: 'กังวลมาก อยากปรับลดความเสี่ยงลง', score: 2 },
      { label: 'เข้าใจความผันผวน ถือต่อได้ตามแผนระยะยาว', score: 3 },
      { label: 'มองเป็นโอกาสทยอยลงทุนเพิ่มตามแผน', score: 4 }
    ]
  }
];

export const BrokerConnectModal: React.FC<BrokerConnectModalProps> = ({
  isOpen,
  onClose,
  profile,
  recommendedPortfolio,
  riskMismatch,
  secSuitabilityTier,
  onSecSuitabilityComplete,
  onSuccess
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [secAnswers, setSecAnswers] = useState<Record<string, number>>({
    horizon: 3,
    experience: 2,
    drawdown_tolerance: Math.min(4, Math.max(1, profile.riskToleranceScore || 2))
  });
  const [mismatchAcknowledged, setMismatchAcknowledged] = useState<boolean>(false);
  const [selectedBank, setSelectedBank] = useState<string>('kbank');
  const [displayName, setDisplayName] = useState<string>('ผู้ทดสอบต้นแบบ (Demo User)');
  const [ndidError, setNdidError] = useState<string>('');
  const [monthlyDCAAmount, setMonthlyDCAAmount] = useState<number>(recommendedPortfolio.dcaSuggestedMonthlyThb || 3000);
  const [sampleRefId, setSampleRefId] = useState<string>('');
  const [overridePortfolio, setOverridePortfolio] = useState<TrinityModelPortfolio | null>(null);
  const [secWaiverSigned, setSecWaiverSigned] = useState<boolean>(false);

  const wasOpenRef = useRef<boolean>(false);

  // Reset modal flow ONLY when transitioning from closed -> open (not when recommendedPortfolio updates on Step 1)
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setStep(1);
      setOverridePortfolio(null);
      setSecWaiverSigned(false);
      setMismatchAcknowledged(false);
      setNdidError('');
      setMonthlyDCAAmount(recommendedPortfolio.dcaSuggestedMonthlyThb || 3000);
      if (secSuitabilityTier === null) {
        setSecAnswers(prev => ({
          ...prev,
          drawdown_tolerance: Math.min(4, Math.max(1, profile.riskToleranceScore || 2))
        }));
      }
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, recommendedPortfolio.dcaSuggestedMonthlyThb, profile.riskToleranceScore, secSuitabilityTier]);

  const activePortfolio = overridePortfolio || recommendedPortfolio;

  const computedSecTier = useMemo(() => {
    const total = Object.values(secAnswers).reduce((s, v) => s + v, 0);
    if (total <= 4) return 1;
    if (total <= 7) return 2;
    if (total <= 10) return 3;
    return 4;
  }, [secAnswers]);

  const effectiveSecTier = secSuitabilityTier ?? computedSecTier;
  const complianceCheck = useMemo(
    () => validateGuardrailCompliance(activePortfolio, effectiveSecTier, riskMismatch),
    [activePortfolio, effectiveSecTier, riskMismatch]
  );

  if (!isOpen) return null;

  const banks = [
    { id: 'kbank', name: 'ตัวอย่างแอปธนาคารสีเขียว (Mock K PLUS)', color: 'bg-emerald-600' },
    { id: 'scb', name: 'ตัวอย่างแอปธนาคารสีม่วง (Mock SCB EASY)', color: 'bg-purple-600' },
    { id: 'bbl', name: 'ตัวอย่างแอปธนาคารสีน้ำเงิน (Mock BBL)', color: 'bg-blue-700' },
    { id: 'ktb', name: 'ตัวอย่างแอปธนาคารสีฟ้า (Mock Krungthai NEXT)', color: 'bg-sky-500' }
  ];

  const handleCompleteSecTier1 = () => {
    playSound('trade');
    onSecSuitabilityComplete(computedSecTier);
    setStep(2);
  };

  const handleNextStep2 = () => {
    if (displayName.trim().length < 2) {
      setNdidError('กรุณาระบุชื่อเรียกหรือชื่อสมมติสำหรับแสดงในตัวอย่างใบสรุป');
      return;
    }
    setNdidError('');
    playSound('trade');
    setStep(3);
  };

  const handleConfirmAccountAndOrder = () => {
    playSound('celebrate');
    const randRef = `DEMO-${Math.floor(100000 + Math.random() * 900000)}`;
    setSampleRefId(randRef);
    setStep(4);
    onSuccess();

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }
  };

  const secAlignedPortfolio =
    TRINITY_MODEL_PORTFOLIOS.find(p => p.targetRiskLevel === Math.min(4, effectiveSecTier)) ||
    TRINITY_MODEL_PORTFOLIOS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm">
      <div className="retro-modal-enter bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl relative max-h-[92vh] overflow-y-auto text-slate-800">
        {/* Close Button */}
        <button
          onClick={() => {
            playSound('click');
            onClose();
          }}
          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-[#0F2537] rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header (Institutional Light + Prototype Badge) */}
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#0F2537] bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-full">
            <Info className="w-3.5 h-3.5 text-amber-700" />
            <span>INTERACTIVE PROTOTYPE DEMO · ตัวอย่างขั้นตอนจำลอง</span>
          </div>
          <h2 className="text-xl font-extrabold text-[#0F2537] mt-2">
            ตัวอย่างขั้นตอนเปิดบัญชี &amp; ประเมินความเสี่ยง (NDID Flow)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            สาธิตลำดับการทำงานจริงตามเกณฑ์ ก.ล.ต.: แบบประเมิน Suitability → ยืนยันตัวตนตัวอย่าง → ตั้งแผน DCA (ไม่มีการเชื่อมต่อระบบธนาคารจริง)
          </p>
        </div>

        {/* 4-Step Institutional Progress Indicator */}
        <div className="grid grid-cols-4 gap-2">
          <div className={`h-1.5 rounded-full ${step >= 1 ? 'bg-[#C8102E]' : 'bg-slate-200'}`} />
          <div className={`h-1.5 rounded-full ${step >= 2 ? 'bg-[#0F2537]' : 'bg-slate-200'}`} />
          <div className={`h-1.5 rounded-full ${step >= 3 ? 'bg-[#0F2537]' : 'bg-slate-200'}`} />
          <div className={`h-1.5 rounded-full ${step >= 4 ? 'bg-emerald-600' : 'bg-slate-200'}`} />
        </div>

        {/* STEP 1: TWO-TIER SUITABILITY FLOW DEMO */}
        {step === 1 && (
          <div className="space-y-4">
            {riskMismatch?.hasMismatch && (
              <div className={`rounded-xl p-3.5 border space-y-1.5 ${
                riskMismatch.severity === 'CRITICAL'
                  ? 'bg-red-50 border-[#C8102E]/50'
                  : 'bg-amber-50 border-amber-300'
              }`}>
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#C8102E]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>แจ้งเตือนตัวอย่าง: ความเสี่ยงพอร์ตตั้งต้นต่างจากพฤติกรรมจริง</span>
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  {riskMismatch.alertMessageTh}
                </p>
              </div>
            )}

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F2537]">
                  <ClipboardCheck className="w-4 h-4 text-[#C8102E] shrink-0" />
                  <span>ตัวอย่างแบบประเมินความเหมาะสม (SEC Suitability Demo)</span>
                </div>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#0F2537] text-white shrink-0">
                  ระดับ {computedSecTier}/4
                </span>
              </div>

              <div className="space-y-3">
                {SEC_QUESTIONS.map((q) => (
                  <div key={q.id} className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-800">{q.question}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {q.options.map((opt) => {
                        const selected = secAnswers[q.id] === opt.score;
                        return (
                          <button
                            key={opt.score}
                            type="button"
                            onClick={() => {
                              playSound('click');
                              setSecAnswers(prev => ({ ...prev, [q.id]: opt.score }));
                            }}
                            className={`px-2.5 py-2 rounded-lg border text-left text-[11px] transition-all ${
                              selected
                                ? 'bg-[#0F2537] border-[#0F2537] text-white font-semibold'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={mismatchAcknowledged}
                onChange={(e) => setMismatchAcknowledged(e.target.checked)}
                className="mt-0.5 accent-[#0F2537]"
              />
              <span className="text-[11px] text-slate-700 leading-snug">
                รับทราบว่าหน้าจอนี้เป็น <strong className="text-[#0F2537]">ตัวอย่างขั้นตอนการประเมิน Suitability ตามเกณฑ์ ก.ล.ต.</strong> เพื่อการศึกษาและสาธิตระบบ
              </span>
            </label>

            <button
              type="button"
              onClick={handleCompleteSecTier1}
              disabled={!mismatchAcknowledged}
              className="w-full py-3 text-xs md:text-sm font-bold text-white bg-[#0F2537] hover:bg-[#173652] disabled:bg-slate-200 disabled:text-slate-400 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <span>ดูขั้นตอนถัดไป: ตัวอย่างยืนยันตัวตน NDID (ระดับ {computedSecTier}/4)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: SAFE SANDBOX NDID DEMO */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-900">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>ตัวอย่างผลประเมิน Suitability: ระดับ {effectiveSecTier}/4</span>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-[11px] underline text-slate-600 hover:text-[#0F2537]"
              >
                แก้ไข
              </button>
            </div>

            <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-[11px] text-amber-900 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Sandbox Demo Notice:</strong> ขั้นตอนนี้เป็นหน้าจอตัวอย่าง UI ของการเชื่อมต่อ NDID <strong>ไม่ต้องกรอกเลขบัตรประชาชนจริง</strong> และไม่มีการส่งข้อมูลไปยังธนาคารใด ๆ
              </span>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
              <label className="text-xs font-semibold text-slate-700">
                ตัวอย่างการเลือกแอปธนาคารสำหรับยืนยันตัวตน (Demo UI):
              </label>
              <div className="grid grid-cols-1 gap-2">
                {banks.map(bank => (
                  <button
                    key={bank.id}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setSelectedBank(bank.id);
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                      selectedBank === bank.id
                        ? 'bg-blue-50 border-[#0F2537] text-[#0F2537] font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${bank.color}`} />
                      <span className="text-xs md:text-sm font-medium">{bank.name}</span>
                    </div>
                    {selectedBank === bank.id && (
                      <CheckCircle2 className="w-4 h-4 text-[#0F2537]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] text-slate-600 font-medium">ชื่อเรียกหรือชื่อสมมติสำหรับแสดงบนใบสรุปตัวอย่าง</label>
              <input
                type="text"
                value={displayName}
                placeholder="เช่น ผู้ทดสอบต้นแบบ (Demo User)"
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (ndidError) setNdidError('');
                }}
                className="w-full mt-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-[#0F2537] focus:border-[#0F2537] focus:outline-none"
              />
            </div>

            {ndidError && (
              <div className="text-xs text-[#C8102E] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {ndidError}
              </div>
            )}

            <button
              type="button"
              onClick={handleNextStep2}
              className="w-full py-3 text-xs md:text-sm font-bold text-white bg-[#0F2537] hover:bg-[#173652] rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <span>จำลองขั้นตอนยืนยันตัวตนสำเร็จ → ไปขั้นตั้งแผนออม</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 3: SAMPLE MODEL PORTFOLIO & SEC GUARDRAIL GATE */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2.5 text-xs text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>จำลองขั้นตอนยืนยันตัวตน (NDID Prototype) สำเร็จแล้ว</span>
            </div>

            {!complianceCheck.isCompliant && (
              <div className="bg-red-50 border border-[#C8102E]/40 rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#C8102E]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>SEC Suitability Guardrail: พอร์ตตัวอย่างนี้เสี่ยงสูงกว่าผลประเมิน</span>
                </div>
                <p className="text-[11px] text-slate-700">{complianceCheck.reasonTh}</p>
                <button
                  type="button"
                  onClick={() => {
                    playSound('trade');
                    setOverridePortfolio(secAlignedPortfolio);
                    setMonthlyDCAAmount(secAlignedPortfolio.dcaSuggestedMonthlyThb || 3000);
                    setSecWaiverSigned(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#0F2537] hover:bg-[#173652] text-white text-xs font-bold"
                >
                  สลับมาใช้พอร์ตต้นแบบที่ตรงเกณฑ์ ({secAlignedPortfolio.nameEn})
                </button>
                <label className="flex items-start gap-2 pt-1.5 border-t border-red-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={secWaiverSigned}
                    onChange={(e) => setSecWaiverSigned(e.target.checked)}
                    className="mt-0.5 accent-[#C8102E]"
                  />
                  <span className="text-[11px] text-slate-800 leading-snug">
                    <strong>ตัวอย่างหนังสือยืนยันรับความเสี่ยงเพิ่ม (Risk Override Waiver):</strong> รับทราบว่าพอร์ตต้นแบบนี้มีความเสี่ยงสูงกว่าเกณฑ์ประเมิน
                  </span>
                </label>
              </div>
            )}

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">พอร์ตต้นแบบตัวอย่าง (Model Portfolio):</span>
                <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                  SAMPLE MODEL
                </span>
              </div>
              <div className="text-sm font-bold text-[#0F2537]">
                {activePortfolio.nameTh}
              </div>
              <div className="text-[11px] text-slate-600">
                ประมาณการอ้างอิง: ~{activePortfolio.expectedAnnualReturn}% ต่อปี · ระดับความเสี่ยง {activePortfolio.targetRiskLevel}/4 (Suitability: {effectiveSecTier}/4)
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-2">
                <label className="text-xs font-semibold text-slate-700">
                  ตัวอย่างเป้าหมายออมรายเดือน (Sample Smart DCA Plan):
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-500">฿</span>
                  <input
                    type="number"
                    value={monthlyDCAAmount}
                    onChange={(e) => setMonthlyDCAAmount(parseInt(e.target.value) || 1000)}
                    min="1000"
                    step="500"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-[#0F2537] font-mono font-bold focus:border-[#0F2537] focus:outline-none"
                  />
                  <span className="text-xs text-slate-600 whitespace-nowrap">บาท/เดือน</span>
                </div>
                <p className="text-[10px] text-slate-500">
                  * เป็นเพียงการจำลองแผนการออม ไม่มีการหักเงินจากบัญชีธนาคารจริง
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmAccountAndOrder}
              disabled={!complianceCheck.isCompliant && !secWaiverSigned}
              className="w-full py-3 text-xs md:text-sm font-bold text-white bg-[#C8102E] hover:bg-[#A60D26] disabled:bg-slate-200 disabled:text-slate-400 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>จำลองการบันทึกแผน (Prototype Complete)</span>
            </button>
          </div>
        )}

        {/* STEP 4: SAMPLE CONFIRMATION CERTIFICATE */}
        {step === 4 && (
          <div className="space-y-4 text-center py-2">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-300">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                SAMPLE PROTOTYPE OUTPUT
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-[#0F2537]">
                จบขั้นตอนตัวอย่างการเปิดบัญชี &amp; วางแผนออม!
              </h3>
              <p className="text-xs text-slate-600">
                นี่คือตัวอย่างหน้าจอยืนยันหลังผ่าน SEC Suitability Test &amp; NDID Flow (ไม่มีคำสั่งซื้อขายจริง)
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-left space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">รหัสอ้างอิงตัวอย่าง (Demo Ref):</span>
                <span className="font-mono font-bold text-[#0F2537]">{sampleRefId}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">ชื่อผู้ทดสอบตัวอย่าง:</span>
                <span className="text-[#0F2537] font-semibold">{displayName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">ผล Suitability / พฤติกรรมจริง:</span>
                <span className="font-mono font-bold text-[#C8102E]">
                  Suitability {effectiveSecTier}/4 · พฤติกรรม {profile.riskToleranceScore}/5
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">พอร์ตต้นแบบตัวอย่างที่เลือก:</span>
                <span className="text-[#0F2537] font-semibold">{activePortfolio.nameEn}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">แผนออมเป้าหมายตัวอย่าง:</span>
                <span className="font-mono font-bold text-emerald-700">฿{monthlyDCAAmount.toLocaleString()} บาท/เดือน</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  window.print();
                }}
                className="w-full sm:w-1/2 py-2.5 text-xs font-semibold text-[#0F2537] bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>พิมพ์สรุปตัวอย่าง (Demo)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  onClose();
                }}
                className="w-full sm:w-1/2 py-2.5 text-xs font-bold text-white bg-[#0F2537] hover:bg-[#173652] rounded-xl transition-colors"
              >
                กลับสู่หน้าหลัก
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
