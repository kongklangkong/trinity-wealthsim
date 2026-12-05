import React from 'react';

export type WeatherMood = 'sunny' | 'storm' | 'rainbow' | 'windy' | 'starry';
export type CharacterEmotion = 'happy' | 'excited' | 'scared' | 'chill' | 'proud';

interface VoxelSceneProps {
  weather: WeatherMood;
  emotion: CharacterEmotion;
  townBlocks: {
    piggy: number;    // Cash
    fortress: number; // Bonds
    orchard: number;  // Thai Dividend
    rocket: number;   // Global Tech
    gold: number;     // Gold
  };
  yearChangePct?: number;
  speechText?: string;
}

export const VoxelScene: React.FC<VoxelSceneProps> = ({
  weather,
  emotion,
  townBlocks,
  yearChangePct = 0,
  speechText
}) => {
  // Sky background palettes (Soft pastel & eye-friendly)
  const skyBg: Record<WeatherMood, string> = {
    sunny: 'from-[#E0F2FE] via-[#BAE6FD] to-[#FEF9C3]',
    storm: 'from-[#CBD5E1] via-[#94A3B8] to-[#E2E8F0]',
    rainbow: 'from-[#DCFCE7] via-[#E0F2FE] to-[#FCE7F3]',
    windy: 'from-[#FEF3C7] via-[#FDE68A] to-[#E0F2FE]',
    starry: 'from-[#E0E7FF] via-[#C7D2FE] to-[#F3E8FF]'
  };

  return (
    <div
      className={`relative w-full h-64 sm:h-72 rounded-3xl bg-gradient-to-b ${skyBg[weather]} border-4 border-white shadow-[0_8px_0_0_#CBD5E1] overflow-hidden flex flex-col justify-between p-4 select-none transition-colors duration-500`}
    >
      {/* Top Weather & Status Row */}
      <div className="relative z-20 flex items-center justify-between">
        <div className="bg-white/90 backdrop-blur-sm px-3.5 py-1.5 rounded-2xl border-2 border-slate-200 shadow-[0_3px_0_0_#CBD5E1] flex items-center gap-2">
          <span className="text-lg">
            {weather === 'sunny' && '☀️'}
            {weather === 'storm' && '⛈️'}
            {weather === 'rainbow' && '🌈'}
            {weather === 'windy' && '🍂'}
            {weather === 'starry' && '✨'}
          </span>
          <span className="text-xs font-bold text-slate-700">
            {weather === 'sunny' && 'ฟ้าใส แดดอบอุ่น · เมืองกำลังโต!'}
            {weather === 'storm' && 'พายุฝนพัดผ่าน · กางร่มใจเย็นๆ นะ'}
            {weather === 'rainbow' && 'ฟ้าหลังฝนสดใส · รุ้งกินน้ำพาดผ่าน!'}
            {weather === 'windy' && 'ลมแรงพัดใบไม้ปลิว · ต้นไม้ใหญ่ยังมั่นคง'}
            {weather === 'starry' && 'เมืองแห่งความมั่งคั่งสมบูรณ์แบบ!'}
          </span>
        </div>

        {yearChangePct !== undefined && yearChangePct !== 0 && (
          <div
            className={`px-3 py-1.5 rounded-2xl border-2 font-mono font-bold text-xs shadow-[0_3px_0_0_rgba(0,0,0,0.1)] ${
              yearChangePct >= 0
                ? 'bg-[#DCFCE7] border-[#4ADE80] text-[#15803D]'
                : 'bg-[#FFE4E6] border-[#FDA4AF] text-[#BE123C]'
            }`}
          >
            {yearChangePct >= 0 ? `🌱 โตขึ้น +${yearChangePct.toFixed(0)}%` : `🌧️ ย่อลง ${yearChangePct.toFixed(0)}%`}
          </div>
        )}
      </div>

      {/* Weather Visual Decorations */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {weather === 'sunny' && (
          <div className="absolute -top-6 -right-6 w-28 h-28 bg-[#FACC15] rounded-2xl rotate-12 border-4 border-white shadow-lg opacity-90" />
        )}
        {weather === 'rainbow' && (
          <svg className="absolute top-6 right-8 w-48 h-28 opacity-75" viewBox="0 0 200 100">
            <path d="M 10 100 A 80 80 0 0 1 190 100" fill="none" stroke="#F87171" strokeWidth="10" strokeLinecap="square" />
            <path d="M 20 100 A 70 70 0 0 1 180 100" fill="none" stroke="#FBBF24" strokeWidth="10" strokeLinecap="square" />
            <path d="M 30 100 A 60 60 0 0 1 170 100" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="square" />
            <path d="M 40 100 A 50 50 0 0 1 160 100" fill="none" stroke="#60A5FA" strokeWidth="10" strokeLinecap="square" />
          </svg>
        )}
        {weather === 'storm' && (
          <div className="absolute inset-0 flex justify-around items-start pt-10 opacity-60">
            <div className="w-1.5 h-8 bg-sky-500 rounded-sm rotate-12 animate-bounce" />
            <div className="w-1.5 h-10 bg-sky-600 rounded-sm rotate-12 animate-pulse" />
            <div className="w-1.5 h-8 bg-sky-500 rounded-sm rotate-12 animate-bounce" />
            <div className="w-1.5 h-9 bg-sky-600 rounded-sm rotate-12 animate-pulse" />
            <div className="w-1.5 h-8 bg-sky-500 rounded-sm rotate-12 animate-bounce" />
          </div>
        )}
      </div>

      {/* Center Stage: Blocky Voxel Island & Character */}
      <div className="relative z-10 flex items-end justify-center gap-3 sm:gap-5 pt-4 pb-2">
        {/* Left Building Blocks (Fortress & Piggy) */}
        <div className="flex items-end gap-2">
          {townBlocks.piggy > 0 && (
            <div className="flex flex-col items-center group">
              <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#F472B6] border-2 border-[#9D174D] rounded-lg shadow-[4px_4px_0_0_#9D174D] flex items-center justify-center text-lg">
                🐷
              </div>
              <div className="w-14 h-3 bg-[#86EFAC] border-2 border-[#166534] rounded-sm -mt-1" />
            </div>
          )}

          {townBlocks.fortress > 0 && (
            <div className="flex flex-col items-center">
              <div className="w-12 h-14 sm:w-14 sm:h-16 bg-[#60A5FA] border-2 border-[#1E3A8A] rounded-lg shadow-[4px_4px_0_0_#1E3A8A] flex items-center justify-center text-xl">
                🏛️
              </div>
              <div className="w-16 h-3 bg-[#86EFAC] border-2 border-[#166534] rounded-sm -mt-1" />
            </div>
          )}
        </div>

        {/* Main Voxel Character ("น้องทรีน" - Nong Trin Blocky Avatar) */}
        <div className="relative flex flex-col items-center">
          {/* Speech Bubble */}
          {speechText && (
            <div className="mb-2 bg-white px-3 py-1.5 rounded-2xl border-2 border-slate-800 shadow-[0_3px_0_0_#1E293B] text-[11px] sm:text-xs font-bold text-slate-800 max-w-[210px] text-center relative">
              {speechText}
              <div className="w-2.5 h-2.5 bg-white border-r-2 border-b-2 border-slate-800 rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2" />
            </div>
          )}

          {/* Umbrella when stormy */}
          {weather === 'storm' && (
            <div className="w-20 h-6 bg-[#FBBF24] border-2 border-[#78350F] rounded-t-2xl -mb-1 z-20 flex items-center justify-center text-[10px] font-bold text-[#78350F]">
              ☂️ ร่มกันฝน
            </div>
          )}

          {/* Voxel Head (3D Block Style) */}
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-[#FDE68A] border-3 border-[#1E293B] rounded-xl shadow-[6px_6px_0_0_#1E293B] flex flex-col items-center justify-center transition-transform duration-300 hover:-translate-y-1">
            {/* Blocky Hair / Hat */}
            <div className="absolute -top-3 inset-x-1 h-4 bg-[#2563EB] border-2 border-[#1E293B] rounded-md flex items-center justify-center">
              <span className="text-[9px] font-extrabold text-white tracking-widest">TRINITY</span>
            </div>

            {/* Expressive Voxel Eyes */}
            <div className="flex items-center gap-4 mt-2">
              {emotion === 'scared' ? (
                <>
                  <div className="w-3 h-3 bg-[#1E293B] rounded-full ring-2 ring-white" />
                  <div className="w-3 h-3 bg-[#1E293B] rounded-full ring-2 ring-white" />
                </>
              ) : emotion === 'excited' || emotion === 'proud' ? (
                <>
                  <div className="text-xs font-black text-[#1E293B]">★</div>
                  <div className="text-xs font-black text-[#1E293B]">★</div>
                </>
              ) : (
                <>
                  <div className="w-2.5 h-3 bg-[#1E293B] rounded-xs" />
                  <div className="w-2.5 h-3 bg-[#1E293B] rounded-xs" />
                </>
              )}
            </div>

            {/* Rosy Cheeks */}
            <div className="w-full flex justify-between px-2.5 -mt-0.5">
              <div className="w-2.5 h-1.5 bg-[#FB7185] rounded-xs opacity-80" />
              <div className="w-2.5 h-1.5 bg-[#FB7185] rounded-xs opacity-80" />
            </div>

            {/* Expressive Voxel Mouth */}
            <div className="mt-1">
              {emotion === 'scared' ? (
                <div className="w-4 h-2.5 bg-[#E11D48] border border-[#1E293B] rounded-sm" />
              ) : emotion === 'excited' || emotion === 'happy' || emotion === 'proud' ? (
                <div className="w-5 h-2.5 bg-[#E11D48] border border-[#1E293B] rounded-b-md" />
              ) : (
                <div className="w-4 h-1 bg-[#1E293B] rounded-full" />
              )}
            </div>
          </div>

          {/* Voxel Body Torso */}
          <div className="w-12 h-7 bg-[#3B82F6] border-2 border-[#1E293B] rounded-b-lg -mt-1 shadow-[4px_4px_0_0_#1E293B] flex items-center justify-center">
            <div className="w-4 h-4 bg-[#FACC15] rounded-xs border border-[#1E293B] text-[9px] font-black text-[#1E293B] flex items-center justify-center">
              ฿
            </div>
          </div>

          {/* Grass Island Base */}
          <div className="w-28 h-4 bg-[#4ADE80] border-2 border-[#14532D] rounded-md -mt-1 shadow-[0_4px_0_0_#15803D]" />
        </div>

        {/* Right Building Blocks (Orchard, Rocket, Gold) */}
        <div className="flex items-end gap-2">
          {townBlocks.orchard > 0 && (
            <div className="flex flex-col items-center">
              <div className="w-12 h-13 sm:w-13 sm:h-15 bg-[#34D399] border-2 border-[#065F46] rounded-lg shadow-[4px_4px_0_0_#065F46] flex items-center justify-center text-xl">
                🌳
              </div>
              <div className="w-15 h-3 bg-[#86EFAC] border-2 border-[#166534] rounded-sm -mt-1" />
            </div>
          )}

          {townBlocks.rocket > 0 && (
            <div className="flex flex-col items-center">
              <div className="w-12 h-16 sm:w-14 sm:h-18 bg-[#A78BFA] border-2 border-[#4C1D95] rounded-lg shadow-[4px_4px_0_0_#4C1D95] flex items-center justify-center text-xl">
                🚀
              </div>
              <div className="w-16 h-3 bg-[#86EFAC] border-2 border-[#166534] rounded-sm -mt-1" />
            </div>
          )}

          {townBlocks.gold > 0 && (
            <div className="flex flex-col items-center hidden sm:flex">
              <div className="w-11 h-11 bg-[#FBBF24] border-2 border-[#78350F] rounded-lg shadow-[4px_4px_0_0_#78350F] flex items-center justify-center text-lg">
                🏆
              </div>
              <div className="w-13 h-3 bg-[#86EFAC] border-2 border-[#166534] rounded-sm -mt-1" />
            </div>
          )}
        </div>
      </div>

      {/* Ground Layer */}
      <div className="absolute bottom-0 inset-x-0 h-5 bg-[#4ADE80] border-t-3 border-[#15803D]" />
    </div>
  );
};
