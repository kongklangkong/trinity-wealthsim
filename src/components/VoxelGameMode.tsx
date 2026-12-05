import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { VoxelScene, WeatherMood, CharacterEmotion } from './VoxelScene';
import { playSound } from '../utils/audio';
import { Sparkles, ArrowRight, RotateCcw, Check, ShieldCheck, Heart } from 'lucide-react';

interface VoxelGameModeProps {
  onOpenBrokerModal: () => void;
  onSwitchToBlueprint: () => void;
}

interface LifeGoal {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  targetCoins: number;
}

const LIFE_GOALS: LifeGoal[] = [
  {
    id: 'condo',
    emoji: '🏠',
    title: 'บ้านในฝันหลังแรก',
    subtitle: 'สร้างพื้นที่อบอุ่นเป็นของตัวเองใน 5 ปี',
    targetCoins: 150000
  },
  {
    id: 'travel',
    emoji: '✈️',
    title: 'ทริปเที่ยวรอบโลกสุดชิล',
    subtitle: 'ออกเดินทางเก็บเกี่ยวประสบการณ์ใหม่ๆ',
    targetCoins: 140000
  },
  {
    id: 'retire',
    emoji: '🏖️',
    title: 'อิสระทางการเงินเร็วขึ้น',
    subtitle: 'ให้เมืองผลิตเหรียญเลี้ยงเราทุกเดือน',
    targetCoins: 165000
  }
];

interface VoxelYearEvent {
  year: number;
  weather: WeatherMood;
  emotion: CharacterEmotion;
  title: string;
  story: string;
  speech: string;
  returns: {
    piggy: number;
    fortress: number;
    orchard: number;
    rocket: number;
    gold: number;
  };
}

const VOXEL_EVENTS: VoxelYearEvent[] = [
  {
    year: 1,
    weather: 'sunny',
    emotion: 'excited',
    title: 'ปีที่ 1: แดดอุ่นฟ้าใส เมืองคึกคัก!',
    story: 'อากาศดีสุดๆ ตึกจรวดอนาคตและสวนผลไม้เติบโตงอกงาม ผลิตเหรียญออกมาเพียบเลย!',
    speech: 'เย้! แดดดีจัง เมืองเราโตไวมากเลย!',
    returns: { piggy: 2, fortress: 3, orchard: 10, rocket: 32, gold: 4 }
  },
  {
    year: 2,
    weather: 'storm',
    emotion: 'scared',
    title: 'ปีที่ 2: พายุฝนฟ้าคะนองพัดเข้าเมือง!',
    story: 'จู่ๆ พายุลูกใหญ่ก็พัดมา! ตึกจรวดและสวนผลไม้สั่นไหว มูลค่าลดลงชั่วคราว แต่ทองคำและป้อมปราการยังแข็งแรง',
    speech: 'หวา! ฝนตกหนักจัง เราจะกางร่มรอ หรือวิ่งหนีดีนะ?',
    returns: { piggy: 2, fortress: 5, orchard: -18, rocket: -34, gold: 22 }
  },
  {
    year: 3,
    weather: 'rainbow',
    emotion: 'excited',
    title: 'ปีที่ 3: ฟ้าหลังฝน รุ้งกินน้ำพาดผ่าน!',
    story: 'พายุผ่านไปแล้ว! แสงแดดและสายรุ้งกลับมาทำให้ต้นไม้และตึกจรวดที่ยังตั้งอยู่ ดีดตัวโตเร็วกว่าเดิมสองเท่า!',
    speech: 'โชคดีจังที่เมืองเรายังอยู่ รุ้งสวยมากๆ เลย!',
    returns: { piggy: 1, fortress: 0, orchard: 19, rocket: 42, gold: -2 }
  },
  {
    year: 4,
    weather: 'windy',
    emotion: 'chill',
    title: 'ปีที่ 4: ลมฤดูใบไม้ร่วงพัดแรง',
    story: 'ลมพัดใบไม้ปลิว ตึกจรวดพักเหนื่อยชั่วคราว แต่สวนผลไม้ปันผลและเหมืองทองคำออกผลให้เก็บกินอิ่มสบาย',
    speech: 'มีหลายบล็อกในเมือง ช่วยผลัดกันดูแลเราได้ดีจริงๆ!',
    returns: { piggy: 3, fortress: -5, orchard: 13, rocket: -12, gold: 10 }
  },
  {
    year: 5,
    weather: 'starry',
    emotion: 'proud',
    title: 'ปีที่ 5: เมืองแห่งความมั่งคั่งสมบูรณ์แบบ!',
    story: 'ผ่านครบ 5 ฤดูกาลแล้ว! ทุกบล็อกในเกาะของคุณเติบโตอย่างสมดุลและพร้อมพาคุณไปถึงเป้าหมายชีวิต',
    speech: 'ภูมิใจในตัวเองที่สุดเลย! เมืองของเราสวยงามมาก!',
    returns: { piggy: 2, fortress: 4, orchard: 9, rocket: 20, gold: 4 }
  }
];

export const VoxelGameMode: React.FC<VoxelGameModeProps> = ({
  onOpenBrokerModal,
  onSwitchToBlueprint
}) => {
  // Game Screen State: 'screen1_setup' | 'screen2_loop' | 'screen3_impact'
  const [screen, setScreen] = useState<'screen1_setup' | 'screen2_loop' | 'screen3_impact'>('screen1_setup');

  // Screen 1 States
  const [selectedGoal, setSelectedGoal] = useState<LifeGoal>(LIFE_GOALS[0]);
  // 10 total blocks to distribute (each block = 10% = 10,000 coins out of 100,000)
  const [blocks, setBlocks] = useState({
    piggy: 2,    // 20%
    fortress: 2, // 20%
    orchard: 2,  // 20%
    rocket: 3,   // 30%
    gold: 1      // 10%
  });

  // Screen 2 States
  const [currentYear, setCurrentYear] = useState<number>(1);
  const [coins, setCoins] = useState<number>(100000);
  const [lastYearChangePct, setLastYearChangePct] = useState<number>(0);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [feelingModalOpen, setFeelingModalOpen] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<'HOLD' | 'BUY' | 'SELL' | null>(null);
  const [actionHistory, setActionHistory] = useState<{ year: number; action: string; feeling: string }[]>([]);

  const totalBlocks = blocks.piggy + blocks.fortress + blocks.orchard + blocks.rocket + blocks.gold;

  // Quick Block Presets
  const applyPreset = (type: 'safe' | 'balanced' | 'rocket') => {
    playSound('click');
    if (type === 'safe') {
      setBlocks({ piggy: 4, fortress: 3, orchard: 2, rocket: 0, gold: 1 });
    } else if (type === 'balanced') {
      setBlocks({ piggy: 2, fortress: 2, orchard: 2, rocket: 3, gold: 1 });
    } else {
      setBlocks({ piggy: 1, fortress: 1, orchard: 2, rocket: 5, gold: 1 });
    }
  };

  const adjustBlock = (key: keyof typeof blocks, delta: number) => {
    playSound('click');
    const nextVal = blocks[key] + delta;
    if (nextVal < 0 || nextVal > 10) return;
    if (delta > 0 && totalBlocks >= 10) return;
    setBlocks(prev => ({ ...prev, [key]: nextVal }));
  };

  // Start Game Loop
  const handleStartSimulation = () => {
    playSound('trade');
    // Calculate Year 1 initial market effect
    const ev = VOXEL_EVENTS[0];
    const weightedRet =
      (blocks.piggy * ev.returns.piggy +
        blocks.fortress * ev.returns.fortress +
        blocks.orchard * ev.returns.orchard +
        blocks.rocket * ev.returns.rocket +
        blocks.gold * ev.returns.gold) /
      Math.max(1, totalBlocks);

    const newCoins = Math.round(100000 * (1 + weightedRet / 100));
    setCoins(newCoins);
    setLastYearChangePct(weightedRet);
    setCurrentYear(1);
    setActionHistory([]);
    setScreen('screen2_loop');
  };

  // Player taps 1 of the 3 Thumb-friendly Action Buttons
  const handleTapAction = (action: 'HOLD' | 'BUY' | 'SELL') => {
    if (action === 'SELL') {
      playSound('crash');
    } else {
      playSound('click');
    }
    setPendingAction(action);
    setFeelingModalOpen(true);
  };

  // Confirm Feeling & Advance Year
  const handleSelectFeeling = (feelingLabel: string) => {
    if (!pendingAction) return;
    playSound('trade');
    setFeelingModalOpen(false);

    // Apply micro-adjustment to blocks based on decision
    let updatedBlocks = { ...blocks };
    if (pendingAction === 'SELL') {
      updatedBlocks = { piggy: 7, fortress: 2, orchard: 1, rocket: 0, gold: 0 };
      setFeedbackToast('🏃 ย้ายเข้าบล็อกหมูออมสินปลอดภัยแล้ว!');
    } else if (pendingAction === 'BUY') {
      updatedBlocks = {
        ...blocks,
        piggy: Math.max(0, blocks.piggy - 1),
        rocket: Math.min(8, blocks.rocket + 1)
      };
      setFeedbackToast('🛒 ช้อปบล็อกตึกจรวดเพิ่มตอนลดราคาสำเร็จ!');
    } else {
      setFeedbackToast('🛡️ กางร่มถือต่ออย่างใจเย็น เยี่ยมมาก!');
    }
    setBlocks(updatedBlocks);

    const newHist = [...actionHistory, { year: currentYear, action: pendingAction, feeling: feelingLabel }];
    setActionHistory(newHist);

    setTimeout(() => setFeedbackToast(null), 1800);

    if (currentYear < 5) {
      const nextYear = currentYear + 1;
      const ev = VOXEL_EVENTS[nextYear - 1];
      const sumB =
        updatedBlocks.piggy +
        updatedBlocks.fortress +
        updatedBlocks.orchard +
        updatedBlocks.rocket +
        updatedBlocks.gold || 10;

      const weightedRet =
        (updatedBlocks.piggy * ev.returns.piggy +
          updatedBlocks.fortress * ev.returns.fortress +
          updatedBlocks.orchard * ev.returns.orchard +
          updatedBlocks.rocket * ev.returns.rocket +
          updatedBlocks.gold * ev.returns.gold) /
        sumB;

      const nextCoins = Math.round(coins * (1 + weightedRet / 100));
      setCoins(nextCoins);
      setLastYearChangePct(weightedRet);
      setCurrentYear(nextYear);
    } else {
      playSound('celebrate');
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch {
        // ignore
      }
      setScreen('screen3_impact');
    }
  };

  // Determine Voxel Character Class for Screen 3
  const sellCount = actionHistory.filter(a => a.action === 'SELL').length;
  const buyCount = actionHistory.filter(a => a.action === 'BUY').length;

  const characterClass =
    sellCount >= 1
      ? {
          badge: '🛡️ ผู้พิทักษ์เมืองแสนอบอุ่น (Cozy Guardian)',
          desc: 'คุณชอบความสบายใจ ไม่ชอบเห็นพายุพัดเมืองเสียหาย เหมาะกับพอร์ตที่เน้นป้อมปราการและสวนปันผลสม่ำเสมอ',
          trinityBoxName: 'Trinity Cozy Shield Box (พอร์ตเกราะอุ่นใจ + ปันผล)',
          expectedYield: '+5.5% ต่อปี',
          monthlyStart: '1,000 บาท/เดือน',
          items: ['🏛️ พันธบัตรและหุ้นกู้คุณภาพดี 50%', '🌳 หุ้นไทยปันผลสม่ำเสมอ 30%', '🐷 เงินสดสภาพคล่อง 10%', '🏆 ทองคำกันภัย 10%']
        }
      : buyCount >= 2
        ? {
            badge: '🚀 นักสำรวจผู้กล้าหาญ (Brave Explorer)',
            desc: 'คุณมองเห็นพายุเป็นโอกาสช้อปของดีราคาถูก! จิตใจเข้มแข็งมาก เหมาะกับพอร์ตเติบโตระดับโลก',
            trinityBoxName: 'Trinity Rocket Growth Box (พอร์ตเติบโตเมกะเทรนด์โลก)',
            expectedYield: '+10.8% ต่อปี',
            monthlyStart: '2,000 บาท/เดือน',
            items: ['🚀 หุ้นเทคโนโลยีนวัตกรรมโลก 55%', '🌳 หุ้นไทยเติบโตและปันผล 25%', '🏛️ ป้อมปราการตราสารหนี้ 10%', '🏆 ทองคำ 10%']
          }
        : {
            badge: '🌱 สถาปนิกผู้ใจเย็น (Zen Architect)',
            desc: 'คุณวางแผนสมดุลตั้งแต่ต้น และถือร่มรอให้พายุผ่านไปอย่างมีสติ เหมาะกับพอร์ตสมดุลอัตโนมัติที่สุด!',
            trinityBoxName: 'Trinity All-Weather Auto Box (พอร์ตสมดุลทุกฤดูกาล)',
            expectedYield: '+8.4% ต่อปี',
            monthlyStart: '1,500 บาท/เดือน',
            items: ['🚀 หุ้นโลก S&P500 & Tech 35%', '🌳 หุ้นปันผลไทย SET50 30%', '🏛️ ตราสารหนี้มั่นคง 25%', '🏆 ทองคำแท่ง 10%']
          };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Game Mode Header Banner */}
      <div className="bg-[#FFFBEB] border-3 border-[#1E293B] rounded-3xl p-4 shadow-[0_6px_0_0_#1E293B] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#3B82F6] border-2 border-[#1E293B] shadow-[0_3px_0_0_#1E293B] flex items-center justify-center text-xl">
            🧱
          </div>
          <div>
            <div className="text-sm sm:text-base font-extrabold text-[#1E293B]">
              TRINITY VOXEL TOWN · สร้างเมืองมั่งคั่งฉบับเข้าใจง่าย
            </div>
            <div className="text-xs text-slate-600">
              ไม่มีศัพท์การเงินยากๆ · ดูสีหน้าน้องทรีนและสภาพอากาศแล้วกดตัดสินใจได้เลย!
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            playSound('click');
            onSwitchToBlueprint();
          }}
          className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-[#1E293B] border-2 border-[#1E293B] shadow-[0_3px_0_0_#1E293B] active:translate-y-0.5 active:shadow-none text-xs font-bold transition-all"
        >
          📐 ดูพิมพ์เขียว UX/UI Blueprint
        </button>
      </div>

      {/* =====================================================================
          SCREEN 1: GOAL & ALLOCATION (เลือกเป้าหมาย & จัดบล็อกสร้างเมือง)
      ===================================================================== */}
      {screen === 'screen1_setup' && (
        <div className="bg-[#F8FAFC] border-3 border-[#1E293B] rounded-3xl p-5 sm:p-7 shadow-[0_8px_0_0_#1E293B] space-y-6 text-[#1E293B]">
          {/* Step Progress */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB] bg-[#DBEAFE] px-3 py-1 rounded-xl border-2 border-[#1E293B]">
              ด่านที่ 1 / 3 · เตรียมสร้างเมืองของคุณ
            </span>
            <span className="text-xs font-bold text-slate-600">
              งบเริ่มต้น: 🪙 100,000 เหรียญ
            </span>
          </div>

          {/* Live Voxel Town Preview */}
          <VoxelScene
            weather="sunny"
            emotion="happy"
            townBlocks={blocks}
            speechText={`เป้าหมายของเราคือ "${selectedGoal.title}" มาจัดบล็อกกันเถอะ!`}
          />

          {/* 1. Choose Life Goal */}
          <div className="space-y-3">
            <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <span>🎯 1. เลือกเป้าหมายชีวิตที่คุณอยากสร้าง</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {LIFE_GOALS.map(g => {
                const active = selectedGoal.id === g.id;
                return (
                  <button
                    key={g.id}
                    onClick={() => {
                      playSound('click');
                      setSelectedGoal(g);
                    }}
                    className={`p-4 rounded-2xl border-3 text-left transition-all ${
                      active
                        ? 'bg-[#DBEAFE] border-[#1E293B] shadow-[0_5px_0_0_#1E293B] -translate-y-0.5'
                        : 'bg-white border-slate-300 hover:border-[#1E293B]'
                    }`}
                  >
                    <div className="text-2xl mb-1">{g.emoji}</div>
                    <div className="text-sm font-extrabold text-[#1E293B]">{g.title}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{g.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Allocate Town Blocks */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-extrabold">
                🧱 2. เลือกวางบล็อกในเมืองให้ครบ 10 ชิ้น (ตอนนี้ {totalBlocks}/10)
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => applyPreset('safe')}
                  className="px-3 py-1.5 rounded-xl bg-white border-2 border-[#1E293B] text-xs font-bold shadow-[0_2px_0_0_#1E293B] active:translate-y-0.5"
                >
                  🛡️ เมืองสายเซฟ
                </button>
                <button
                  onClick={() => applyPreset('balanced')}
                  className="px-3 py-1.5 rounded-xl bg-[#DCFCE7] border-2 border-[#1E293B] text-xs font-bold shadow-[0_2px_0_0_#1E293B] active:translate-y-0.5"
                >
                  ⚖️ เมืองสมดุล
                </button>
                <button
                  onClick={() => applyPreset('rocket')}
                  className="px-3 py-1.5 rounded-xl bg-[#F3E8FF] border-2 border-[#1E293B] text-xs font-bold shadow-[0_2px_0_0_#1E293B] active:translate-y-0.5"
                >
                  🚀 เมืองโตไว
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                { key: 'piggy' as const, emoji: '🐷', name: 'กระปุกหมูอุ่นใจ', desc: 'เงินสด ไม่หวั่นพายุ', bg: 'bg-[#FCE7F3]' },
                { key: 'fortress' as const, emoji: '🏛️', name: 'ป้อมปราการหิน', desc: 'ตราสารหนี้ มั่นคง', bg: 'bg-[#DBEAFE]' },
                { key: 'orchard' as const, emoji: '🌳', name: 'สวนผลไม้ปันผล', desc: 'หุ้นปันผล เก็บกินเรื่อยๆ', bg: 'bg-[#DCFCE7]' },
                { key: 'rocket' as const, emoji: '🚀', name: 'ตึกจรวดอนาคต', desc: 'หุ้นเทคโลก โตไวแต่แกว่ง', bg: 'bg-[#F3E8FF]' },
                { key: 'gold' as const, emoji: '🏆', name: 'เหมืองทองคำ', desc: 'เกราะป้องกันยามพายุเข้า', bg: 'bg-[#FEF9C3]' }
              ].map(item => (
                <div
                  key={item.key}
                  className={`${item.bg} border-2 border-[#1E293B] rounded-2xl p-3.5 shadow-[0_4px_0_0_#1E293B] flex flex-col justify-between space-y-3`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{item.emoji}</span>
                      <span className="font-mono font-extrabold text-sm bg-white px-2 py-0.5 rounded-lg border border-[#1E293B]">
                        {blocks[item.key]} บล็อก
                      </span>
                    </div>
                    <div className="text-xs font-extrabold text-[#1E293B] mt-2">{item.name}</div>
                    <div className="text-[11px] text-slate-600">{item.desc}</div>
                  </div>

                  {/* Thumb-friendly +/- buttons (min 44px height) */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => adjustBlock(item.key, -1)}
                      className="min-h-[42px] rounded-xl bg-white hover:bg-slate-100 border-2 border-[#1E293B] font-extrabold text-base shadow-[0_2px_0_0_#1E293B] active:translate-y-0.5 active:shadow-none"
                    >
                      −
                    </button>
                    <button
                      onClick={() => adjustBlock(item.key, 1)}
                      className="min-h-[42px] rounded-xl bg-[#1E293B] text-white hover:bg-slate-800 border-2 border-[#1E293B] font-extrabold text-base shadow-[0_2px_0_0_#475569] active:translate-y-0.5 active:shadow-none"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Primary Bottom Thumb CTA */}
          <button
            onClick={handleStartSimulation}
            className="w-full min-h-[56px] rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-base border-3 border-[#1E293B] shadow-[0_6px_0_0_#1E293B] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2"
          >
            <span>🚀 เริ่มออกเดินทางผ่าน 5 ฤดูกาลตลาด!</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* =====================================================================
          SCREEN 2: MARKET SIMULATION - THE CORE LOOP
      ===================================================================== */}
      {screen === 'screen2_loop' && (
        <div className="bg-[#F8FAFC] border-3 border-[#1E293B] rounded-3xl p-5 sm:p-7 shadow-[0_8px_0_0_#1E293B] space-y-5 text-[#1E293B]">
          {/* Top HUD: Year Progress & Piggy Bank Coins */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map(yr => (
                <div
                  key={yr}
                  className={`px-3 py-1 rounded-xl border-2 border-[#1E293B] text-xs font-extrabold ${
                    yr === currentYear
                      ? 'bg-[#FACC15] text-[#1E293B] shadow-[0_3px_0_0_#1E293B]'
                      : yr < currentYear
                        ? 'bg-[#4ADE80] text-[#1E293B]'
                        : 'bg-white text-slate-400'
                  }`}
                >
                  ปีที่ {yr}
                </div>
              ))}
            </div>

            <div className="bg-[#FEF9C3] border-2 border-[#1E293B] px-4 py-1.5 rounded-2xl shadow-[0_3px_0_0_#1E293B] flex items-center gap-2">
              <span className="text-lg">🪙</span>
              <div>
                <div className="text-[10px] font-bold text-slate-600">มูลค่าเมืองของคุณ</div>
                <div className="text-base font-mono font-extrabold text-[#1E293B] tabular-nums">
                  {coins.toLocaleString()} เหรียญ
                </div>
              </div>
            </div>
          </div>

          {/* Voxel Environment Stage */}
          <VoxelScene
            weather={VOXEL_EVENTS[currentYear - 1].weather}
            emotion={VOXEL_EVENTS[currentYear - 1].emotion}
            townBlocks={blocks}
            yearChangePct={lastYearChangePct}
            speechText={VOXEL_EVENTS[currentYear - 1].speech}
          />

          {/* Toast Micro-Feedback */}
          {feedbackToast && (
            <div className="bg-[#DCFCE7] border-2 border-[#15803D] text-[#15803D] px-4 py-2.5 rounded-2xl text-xs font-extrabold text-center shadow-sm">
              {feedbackToast}
            </div>
          )}

          {/* Story Card (No Jargon!) */}
          <div className="bg-white border-2 border-[#1E293B] rounded-2xl p-4 shadow-[0_4px_0_0_#CBD5E1] space-y-1">
            <div className="text-base font-extrabold text-[#1E293B]">
              {VOXEL_EVENTS[currentYear - 1].title}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {VOXEL_EVENTS[currentYear - 1].story}
            </p>
          </div>

          {/* Thumb-Friendly 3-Button Decision Deck */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-extrabold text-slate-600 text-center">
              👇 กดเลือกวิธีรับมือของคุณด้วยนิ้วโป้งเดียวได้เลย!
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Button 1: Hold */}
              <button
                onClick={() => handleTapAction('HOLD')}
                className="min-h-[68px] p-3.5 rounded-2xl bg-[#DBEAFE] hover:bg-[#BFDBFE] border-3 border-[#1E293B] shadow-[0_5px_0_0_#1E293B] active:translate-y-1 active:shadow-none transition-all flex items-center gap-3 text-left"
              >
                <span className="text-2xl shrink-0">🛡️</span>
                <div>
                  <div className="text-sm font-extrabold text-[#1E293B]">กางร่มรอชิลๆ</div>
                  <div className="text-[11px] text-slate-700">ถือต่อตามแผน ไม่ต้องทำอะไร</div>
                </div>
              </button>

              {/* Button 2: Buy More */}
              <button
                onClick={() => handleTapAction('BUY')}
                className="min-h-[68px] p-3.5 rounded-2xl bg-[#DCFCE7] hover:bg-[#BBF7D0] border-3 border-[#1E293B] shadow-[0_5px_0_0_#1E293B] active:translate-y-1 active:shadow-none transition-all flex items-center gap-3 text-left"
              >
                <span className="text-2xl shrink-0">🛒</span>
                <div>
                  <div className="text-sm font-extrabold text-[#1E293B]">ช้อปเพิ่มตอนลดราคา</div>
                  <div className="text-[11px] text-slate-700">เอาเงินในหมูออมสินมาสร้างตึกเพิ่ม</div>
                </div>
              </button>

              {/* Button 3: Sell / Hide */}
              <button
                onClick={() => handleTapAction('SELL')}
                className="min-h-[68px] p-3.5 rounded-2xl bg-[#FFE4E6] hover:bg-[#FECDD3] border-3 border-[#1E293B] shadow-[0_5px_0_0_#1E293B] active:translate-y-1 active:shadow-none transition-all flex items-center gap-3 text-left"
              >
                <span className="text-2xl shrink-0">🏃</span>
                <div>
                  <div className="text-sm font-extrabold text-[#1E293B]">เก็บเข้ากระปุกหมู</div>
                  <div className="text-[11px] text-slate-700">รื้อตึกเสี่ยง เก็บเป็นเงินสดไว้ก่อน</div>
                </div>
              </button>
            </div>
          </div>

          {/* Quick 1-Tap Emoji Feeling Popup */}
          {feelingModalOpen && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
              <div className="bg-[#FFFBEB] border-3 border-[#1E293B] rounded-3xl max-w-md w-full p-6 shadow-[0_8px_0_0_#1E293B] space-y-4 text-[#1E293B]">
                <div className="text-center space-y-1">
                  <div className="text-3xl">💬</div>
                  <h3 className="text-base sm:text-lg font-extrabold">
                    แอบถามนิดนึง... ทำไมถึงเลือกปุ่มนี้เหรอ?
                  </h3>
                  <p className="text-xs text-slate-600">
                    แตะความรู้สึกของคุณ 1 ครั้งเพื่อเดินทางต่อไปปีหน้า!
                  </p>
                </div>

                <div className="space-y-2.5">
                  {[
                    { emoji: '😌', text: 'สบายใจ เชื่อมั่นในแผนที่วางไว้ตั้งแต่แรก' },
                    { emoji: '🤩', text: 'เห็นโอกาสทอง ของดีราคาถูกน่าสะสมเพิ่ม!' },
                    { emoji: '😱', text: 'ใจคอไม่ดี กลัวเหรียญในเมืองหายไปมากกว่านี้' },
                    { emoji: '💰', text: 'พอใจกำไรตอนนี้แล้ว อยากเก็บเข้ากระปุกก่อน' }
                  ].map((f, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectFeeling(f.text)}
                      className="w-full min-h-[52px] p-3.5 rounded-2xl bg-white hover:bg-[#DBEAFE] border-2 border-[#1E293B] shadow-[0_3px_0_0_#1E293B] active:translate-y-0.5 active:shadow-none flex items-center gap-3 text-left text-xs sm:text-sm font-bold transition-all"
                    >
                      <span className="text-xl">{f.emoji}</span>
                      <span>{f.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SCREEN 3: THE IMPACT & PRODUCT MATCH (สรุปคลาสตัวละคร & พอร์ตทรีนีตี้)
      ===================================================================== */}
      {screen === 'screen3_impact' && (
        <div className="bg-[#F8FAFC] border-3 border-[#1E293B] rounded-3xl p-5 sm:p-7 shadow-[0_8px_0_0_#1E293B] space-y-6 text-[#1E293B]">
          {/* Celebration Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-xl border-2 border-[#1E293B]">
              🎉 ภารกิจสำเร็จ! ครบ 5 ฤดูกาลแล้ว
            </span>
            <button
              onClick={() => setScreen('screen1_setup')}
              className="px-3 py-1.5 rounded-xl bg-white border-2 border-[#1E293B] text-xs font-bold flex items-center gap-1 shadow-[0_2px_0_0_#1E293B]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>เล่นใหม่อีกรอบ</span>
            </button>
          </div>

          <VoxelScene
            weather="starry"
            emotion="proud"
            townBlocks={blocks}
            speechText={`เมืองของเราโตเป็น ${coins.toLocaleString()} เหรียญแล้ว!`}
          />

          {/* Character Class Discovery Card */}
          <div className="bg-[#FEF9C3] border-3 border-[#1E293B] rounded-2xl p-5 shadow-[0_5px_0_0_#1E293B] space-y-2">
            <div className="text-xs font-extrabold text-amber-800">
              ✨ คลาสตัวละครนักสร้างเมืองของคุณคือ:
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
              {characterClass.badge}
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {characterClass.desc}
            </p>
          </div>

          {/* Trinity Ready-to-Build Box Match */}
          <div className="bg-white border-3 border-[#1E293B] rounded-2xl p-5 shadow-[0_5px_0_0_#1E293B] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-slate-200 pb-3">
              <div>
                <div className="text-xs font-extrabold text-[#2563EB]">
                  🎁 กล่องสร้างเมืองจริงที่ บล. ทรีนีตี้ จัดให้คุณโดยเฉพาะ
                </div>
                <h3 className="text-lg font-extrabold text-[#1E293B] mt-0.5">
                  {characterClass.trinityBoxName}
                </h3>
              </div>
              <div className="bg-[#DCFCE7] border-2 border-[#1E293B] px-3 py-1.5 rounded-xl text-xs font-extrabold text-[#15803D]">
                ผลตอบแทนเฉลี่ย {characterClass.expectedYield}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {characterClass.items.map((it, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs font-bold text-[#1E293B] flex items-center gap-2"
                >
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{it}</span>
                </div>
              ))}
            </div>

            <div className="bg-[#DBEAFE] border-2 border-[#1E293B] rounded-xl p-3.5 flex items-center justify-between">
              <div className="text-xs font-bold text-[#1E293B]">
                💡 เริ่มสร้างเมืองของจริงอัตโนมัติ (DCA) ได้ตั้งแต่:
              </div>
              <div className="text-sm font-extrabold text-[#2563EB]">
                {characterClass.monthlyStart}
              </div>
            </div>
          </div>

          {/* Seamless Broker CTA */}
          <button
            onClick={() => {
              playSound('celebrate');
              onOpenBrokerModal();
            }}
            className="w-full min-h-[58px] rounded-2xl bg-[#10B981] hover:bg-[#059669] text-white font-extrabold text-base border-3 border-[#1E293B] shadow-[0_6px_0_0_#1E293B] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>เปิดบัญชี บล. ทรีนีตี้ & รับกล่องพอร์ตนี้ไปสร้างจริงเลย!</span>
          </button>
        </div>
      )}
    </div>
  );
};
