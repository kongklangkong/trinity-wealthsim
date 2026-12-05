import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Coins, 
  Sun, 
  Moon, 
  CloudRain, 
  Backpack, 
  Settings, 
  Sparkles, 
  Eye, 
  Hand,
  Volume2
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface VoxelHudSimulatorProps {
  showErgonomics: boolean;
  onToggleErgonomics: () => void;
}

export const VoxelHudSimulator: React.FC<VoxelHudSimulatorProps> = ({
  showErgonomics,
  onToggleErgonomics
}) => {
  // Game simulation state
  const [hearts, setHearts] = useState<number>(4);
  const [maxHearts] = useState<number>(5);
  const [coins, setCoins] = useState<number>(240);
  const [timeHour, setTimeHour] = useState<number>(9); // 0-23
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [cropStage, setCropStage] = useState<number>(1); // 0=dry, 1=wet, 2=grown
  const [actionFeedback, setActionFeedback] = useState<{ id: number; text: string; x: number; y: number }[]>([]);
  const [isDay, setIsDay] = useState<boolean>(true);

  // Tools definition (Universal iconography)
  const hotbarTools = [
    { id: 'water', emoji: '💧', labelTh: 'บัวรดน้ำ', color: '#4E9F3D' },
    { id: 'hoe', emoji: '⛏️', labelTh: 'จอบขุดดิน', color: '#B68973' },
    { id: 'seeds', emoji: '🌱', labelTh: 'เมล็ดพืช', color: '#7AA874' },
    { id: 'apple', emoji: '🍎', labelTh: 'แอปเปิ้ล (กิน)', color: '#F67B50' },
    { id: 'fish', emoji: '🎣', labelTh: 'เบ็ดตกปลา', color: '#5B9A8B' },
  ];

  // Advance time slowly
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeHour(prev => {
        const next = (prev + 1) % 24;
        setIsDay(next >= 6 && next < 18);
        return next;
      });
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleUseAction = (e: React.MouseEvent) => {
    playSound('trade');
    const currentTool = hotbarTools[activeSlot];

    // Trigger visual floating feedback
    const feedbackId = Date.now();
    let feedbackIcon = '✨';

    if (currentTool.id === 'water') {
      feedbackIcon = '💧 +1';
      setCropStage(1);
    } else if (currentTool.id === 'apple') {
      feedbackIcon = '❤️ +1';
      setHearts(prev => Math.min(maxHearts, prev + 1));
    } else if (currentTool.id === 'seeds') {
      feedbackIcon = '🌱 ปลูกแล้ว';
      setCropStage(2);
    } else {
      feedbackIcon = '⭐';
    }

    setCoins(prev => prev + 5);

    // Add particle
    setActionFeedback(prev => [
      ...prev,
      { id: feedbackId, text: feedbackIcon, x: 50 + (Math.random() * 20 - 10), y: 45 + (Math.random() * 10 - 5) }
    ]);

    setTimeout(() => {
      setActionFeedback(prev => prev.filter(f => f.id !== feedbackId));
    }, 1200);
  };

  return (
    <div className="relative w-full aspect-[16/10] max-h-[720px] min-h-[500px] rounded-3xl overflow-hidden border-4 border-[#3D352E] shadow-2xl bg-gradient-to-b from-[#87CEEB] to-[#B0E0E6] flex flex-col justify-between p-4 md:p-6 select-none transition-colors duration-1000">
      {/* Background Day / Night Sky & Voxel Farm Diorama */}
      <div className={`absolute inset-0 transition-opacity duration-1000 pointer-events-none ${
        isDay ? 'opacity-100 bg-[#A0D8EF]' : 'opacity-100 bg-[#1E2749]'
      }`}>
        {/* Voxel Isometric Landscape Canvas Simulation */}
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Voxel Terrain Isometric Platform */}
          <div className="relative w-[340px] md:w-[500px] h-[260px] md:h-[340px] mt-12">
            {/* Ground Dirt Block */}
            <div className={`w-full h-full rounded-3xl transform -rotate-12 skew-x-12 transition-colors duration-700 shadow-2xl border-4 ${
              isDay ? 'bg-[#7EAA55] border-[#5E833D]' : 'bg-[#3A5A40] border-[#2B4230]'
            }`}>
              {/* Soil Farmland Grid */}
              <div className="absolute top-1/4 left-1/4 w-36 h-36 bg-[#8B5A2B] rounded-2xl border-2 border-[#654321] grid grid-cols-2 gap-2 p-2">
                {[0, 1, 2, 3].map(i => (
                  <div 
                    key={i} 
                    className={`rounded-lg flex items-center justify-center text-2xl transition-all ${
                      cropStage === 1 ? 'bg-[#5c3a21]' : 'bg-[#734828]'
                    }`}
                  >
                    {cropStage === 2 ? '🥕' : cropStage === 1 ? '🌱' : '🕳️'}
                  </div>
                ))}
              </div>

              {/* Voxel Cozy House */}
              <div className="absolute top-6 right-8 w-24 h-24 bg-[#E0A96D] border-4 border-[#996515] rounded-xl flex items-center justify-center shadow-lg">
                <div className="w-8 h-10 bg-[#5C4033] rounded-t-md self-end mb-1" />
                <div className="absolute -top-4 w-28 h-8 bg-[#C84B31] border-2 border-[#8B0000] rounded-lg -rotate-3" />
              </div>

              {/* Cute Voxel Sheep / Pet */}
              <div className="absolute bottom-8 left-12 w-14 h-12 bg-white rounded-xl border-2 border-slate-300 flex items-center justify-center text-xl shadow-md animate-bounce">
                🐑
              </div>

              {/* Apple Tree */}
              <div className="absolute bottom-10 right-14 w-20 h-24 flex flex-col items-center">
                <div className="w-16 h-16 bg-[#38761D] rounded-2xl border-2 border-[#274E13] flex items-center justify-center text-base shadow">
                  🍎
                </div>
                <div className="w-5 h-8 bg-[#5C4033] rounded-b-md" />
              </div>
            </div>
          </div>
        </div>

        {/* Floating particles/reactions */}
        {actionFeedback.map(item => (
          <div
            key={item.id}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            className="absolute z-20 font-bold text-lg text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] animate-bounce pointer-events-none"
          >
            {item.text}
          </div>
        ))}
      </div>

      {/* Ergonomics Heatmap Overlay (Optional Toggle) */}
      {showErgonomics && (
        <div className="absolute inset-0 z-30 pointer-events-none flex flex-col justify-between p-4">
          <div className="h-28 bg-red-500/20 rounded-2xl border-2 border-dashed border-red-500/50 flex items-center justify-center text-red-800 font-bold text-xs">
            ⚠️ Hard-to-reach Zone (พื้นที่เอื้อมยากบนมือถือ - เหมาะสำหรับแสดงข้อมูล Passive เท่านั้น)
          </div>
          <div className="h-32 bg-amber-500/15 rounded-2xl border-2 border-dashed border-amber-500/40 flex items-center justify-center text-amber-800 font-bold text-xs">
            🟡 Neutral Reach Zone (พื้นที่เอื้อมปานกลาง - มุมมองเกม)
          </div>
          <div className="h-36 bg-emerald-500/25 rounded-2xl border-2 border-dashed border-emerald-500/60 flex items-center justify-between px-6 text-emerald-900 font-bold text-xs">
            <span>🟢 Natural Thumb Arc (นิ้วโป้งซ้าย: เดิน/D-Pad)</span>
            <span>🟢 Natural Thumb Arc (นิ้วโป้งขวา: Action Button หลัก)</span>
          </div>
        </div>
      )}

      {/* ================= IN-GAME HUD LAYOUT ================= */}

      {/* 1. TOP BAR: PASSIVE METRICS (TOP-LEFT & TOP-RIGHT) */}
      <div className="relative z-10 flex items-start justify-between w-full">
        {/* Top-Left: Stamina Hearts & Coin Pouch (Clean, unboxed, zero text clutter) */}
        <div className="flex items-center gap-3">
          {/* Chunky Hearts Stamina Bar */}
          <div className="bg-[#FAF7F0]/90 backdrop-blur-sm px-3.5 py-2 rounded-2xl border-3 border-[#D1C2A5] shadow-[0_4px_0_#B6A489] flex items-center gap-1.5">
            {[...Array(maxHearts)].map((_, i) => (
              <Heart
                key={i}
                className={`w-6 h-6 transition-transform ${
                  i < hearts
                    ? 'fill-[#F67B50] text-[#D84A1B] scale-100 animate-pulse'
                    : 'fill-slate-300 text-slate-400 scale-90'
                }`}
              />
            ))}
          </div>

          {/* Chunky Coin Purse (Only Coin Icon + Tabular Numbers) */}
          <div className="bg-[#FAF7F0]/90 backdrop-blur-sm px-3.5 py-2 rounded-2xl border-3 border-[#D1C2A5] shadow-[0_4px_0_#B6A489] flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#FFD93D] border-2 border-[#D4AC0D] flex items-center justify-center shadow-inner">
              <Coins className="w-3.5 h-3.5 text-[#7D5A00]" />
            </div>
            <span className="font-extrabold text-[#2D2622] text-sm tabular-nums tracking-wide">
              {coins.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Top-Right: Sun/Moon Dial & Settings (Zero text, pure pictorial) */}
        <div className="flex items-center gap-2">
          {/* Day & Night Time Dial */}
          <div className="bg-[#FAF7F0]/90 backdrop-blur-sm px-3 py-1.5 rounded-2xl border-3 border-[#D1C2A5] shadow-[0_4px_0_#B6A489] flex items-center gap-2">
            <div className={`p-1 rounded-xl transition-colors ${isDay ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'}`}>
              {isDay ? <Sun className="w-5 h-5 animate-spin" style={{ animationDuration: '20s' }} /> : <Moon className="w-5 h-5" />}
            </div>
            <span className="font-extrabold text-xs text-[#2D2622] tabular-nums font-mono">
              {timeHour.toString().padStart(2, '0')}:00
            </span>
          </div>

          {/* Quick Backpack / Inventory Icon */}
          <button
            onClick={() => {
              playSound('click');
            }}
            className="p-2.5 bg-[#FAF7F0] hover:bg-white active:translate-y-1 active:shadow-none rounded-2xl border-3 border-[#D1C2A5] shadow-[0_4px_0_#B6A489] text-[#2D2622] transition-all"
            title="กระเป๋าสะพาย (Backpack)"
          >
            <Backpack className="w-5 h-5 text-[#8B5A2B]" />
          </button>
        </div>
      </div>

      {/* 2. MIDDLE ZONE: CLEAN VIEWPORT (NO CLUTTER) */}
      <div className="relative z-10 flex-1 flex items-center justify-center pointer-events-none">
        {/* Quiet contextual indicator above crop */}
        <div className="bg-[#2D2622]/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 shadow">
          <span>{hotbarTools[activeSlot].emoji}</span>
          <span>แตะปุ่มเขียวด้านขวาล่างเพื่อใช้งาน</span>
        </div>
      </div>

      {/* 3. BOTTOM BAR: PRIMARY THUMB REACH ZONE (ERGONOMICS FOCUSED) */}
      <div className="relative z-10 flex items-end justify-between w-full gap-4">
        {/* Bottom-Left: Virtual Movement D-Pad (Touch arc for left thumb) */}
        <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-[#FAF7F0]/50 backdrop-blur-md border-3 border-[#D1C2A5]/80 shadow-[0_4px_0_#B6A489]/50 flex items-center justify-center p-2 relative">
          <div className="w-12 h-12 rounded-full bg-[#4E9F3D] border-2 border-[#2E6B20] shadow-[0_3px_0_#235017] flex items-center justify-center text-white active:scale-95 transition-transform">
            <Hand className="w-5 h-5" />
          </div>
        </div>

        {/* Bottom-Center: 5-Slot Chunky Quick Hotbar */}
        <div className="flex items-center gap-1.5 md:gap-2.5 bg-[#FAF7F0]/95 backdrop-blur-md p-2 rounded-2xl border-3 border-[#D1C2A5] shadow-[0_5px_0_#B6A489]">
          {hotbarTools.map((tool, idx) => {
            const isActive = activeSlot === idx;
            return (
              <button
                key={tool.id}
                onClick={() => {
                  playSound('click');
                  setActiveSlot(idx);
                }}
                className={`w-11 h-11 md:w-13 md:h-13 rounded-xl border-3 flex items-center justify-center text-xl md:text-2xl transition-all relative ${
                  isActive
                    ? 'bg-[#4E9F3D] border-[#2C6E1E] shadow-[0_3px_0_#1E4D15] -translate-y-1 scale-105'
                    : 'bg-white border-[#D1C2A5] shadow-[0_3px_0_#B6A489] hover:bg-[#FAF7F0] active:translate-y-0.5 active:shadow-none'
                }`}
                title={tool.labelTh}
              >
                <span>{tool.emoji}</span>
                {/* Micro slot number in top corner */}
                <span className={`absolute top-0.5 left-1 text-[9px] font-mono font-bold leading-none ${
                  isActive ? 'text-white' : 'text-slate-400'
                }`}>
                  {idx + 1}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom-Right: Oversized Contextual Action Button (Right Thumb Natural Hotzone) */}
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={handleUseAction}
            className="w-18 h-18 md:w-22 md:h-22 rounded-3xl bg-[#4E9F3D] hover:bg-[#459035] active:translate-y-1.5 active:shadow-none border-4 border-[#2E6B20] shadow-[0_6px_0_#235017] flex flex-col items-center justify-center text-white transition-all group"
            title="ปุ่มกระทำหลัก (Action Button)"
          >
            <span className="text-2xl md:text-3xl group-hover:scale-110 transition-transform">
              {hotbarTools[activeSlot].emoji}
            </span>
            <span className="text-[10px] font-bold tracking-wider mt-0.5 text-emerald-100">
              ACTION
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
