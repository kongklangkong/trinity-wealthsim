import React from 'react';

export type AvatarMood = 
  | 'ready'       // Allocation phase: Determined 90s protagonist with headband/suit
  | 'bull'        // Year 1: Starry-eyed / $$$ eyes, super hyped
  | 'crash'       // Year 2: Shocked, pale, waterfall tears / sweat drops, screaming
  | 'rebound'     // Year 3: Relieved / cheering with fist pump
  | 'inflation'   // Year 4: Sweating, calculating, serious brow
  | 'mature';     // Year 5: Cool sunglasses / golden crown, master investor

interface RetroAvatarProps {
  mood: AvatarMood;
  dialogue: string;
  subtext?: string;
  portfolioChangePct?: number;
  realWorldImpactText?: string;
  theme?: 'cozy-retro' | 'institutional';
}

export const RetroAvatar: React.FC<RetroAvatarProps> = ({
  mood,
  dialogue,
  subtext,
  portfolioChangePct,
  realWorldImpactText,
  theme = 'cozy-retro'
}) => {
  const isInst = theme === 'institutional';

  const getMoodMeta = () => {
    if (isInst) {
      return {
        statusText: mood === 'crash' ? 'RISK ALERT · แนะนำลดความผันผวน' : 'TRINITY WEALTH ADVISOR PROFILE',
        badgeColor: mood === 'crash' ? 'bg-[#C8102E] text-white' : 'bg-[#0F2537] text-white',
        borderColor: 'border-[#CBD5E1]',
        bgGlow: 'from-white via-slate-50 to-slate-100/80'
      };
    }
    switch (mood) {
      case 'ready':
        return {
          statusText: 'LV.1 นักลงทุนมือใหม่',
          badgeColor: 'bg-blue-600 text-white',
          borderColor: 'border-blue-300',
          bgGlow: 'from-[#FFFDF8] via-[#F7F3EA] to-blue-50/70'
        };
      case 'bull':
        return {
          statusText: 'STATUS: ตาลุกวาว! กำไรพุ่ง',
          badgeColor: 'bg-emerald-600 text-white',
          borderColor: 'border-emerald-300',
          bgGlow: 'from-emerald-50/80 via-[#FFFDF8] to-amber-50/50'
        };
      case 'crash':
        return {
          statusText: 'STATUS: ช็อกตาตั้ง! พอร์ตติดลบ',
          badgeColor: 'bg-red-600 text-white',
          borderColor: 'border-red-300',
          bgGlow: 'from-red-50/90 via-[#FFFDF8] to-orange-50/60'
        };
      case 'rebound':
        return {
          statusText: 'STATUS: รอดตาย! ตลาดดีดกลับ',
          badgeColor: 'bg-sky-600 text-white',
          borderColor: 'border-sky-300',
          bgGlow: 'from-sky-50/80 via-[#FFFDF8] to-emerald-50/50'
        };
      case 'inflation':
        return {
          statusText: 'STATUS: เหงื่อตก! ดอกเบี้ยขาขึ้น',
          badgeColor: 'bg-amber-600 text-white',
          borderColor: 'border-amber-300',
          bgGlow: 'from-amber-50/90 via-[#FFFDF8] to-yellow-50/50'
        };
      case 'mature':
        return {
          statusText: 'LV.99 นักลงทุนครบ 5 ปี',
          badgeColor: 'bg-indigo-600 text-white',
          borderColor: 'border-indigo-300',
          bgGlow: 'from-indigo-50/80 via-[#FFFDF8] to-amber-50/50'
        };
    }
  };

  const meta = getMoodMeta();

  return (
    <div className={`rounded-2xl bg-gradient-to-r ${meta.bgGlow} border-2 ${meta.borderColor} p-4 sm:p-5 shadow-sm relative overflow-hidden`}>
      {/* Subtle Cozy Scanline Overlay */}
      <div className="pointer-events-none absolute inset-0 retro-scanlines" />

      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5">
        {/* 90s Pixel Character Frame */}
        <div className="relative shrink-0">
          <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-xl border-2 ${meta.borderColor} p-2 flex items-center justify-center shadow-inner relative overflow-hidden ${
            isInst ? 'bg-slate-100' : 'bg-[#FDF6E7]'
          }`}>
            {/* Corner 8-bit rivets */}
            <div className="absolute top-1 left-1 w-1.5 h-1.5 bg-slate-400/70" />
            <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-slate-400/70" />
            <div className="absolute bottom-1 left-1 w-1.5 h-1.5 bg-slate-400/70" />
            <div className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-slate-400/70" />

            {/* 16x16 Pixel Art SVG Character */}
            <svg
              viewBox="0 0 16 16"
              className={`w-24 h-24 sm:w-28 sm:h-28 ${
                mood === 'crash' ? 'animate-bounce' : ' transition-transform duration-300'
              }`}
              shapeRendering="crispEdges"
            >
              {/* Background aura inside portrait */}
              {mood === 'crash' && (
                <>
                  <rect x="1" y="1" width="1" height="3" fill="#ef4444" />
                  <rect x="14" y="2" width="1" height="4" fill="#ef4444" />
                  <rect x="2" y="12" width="1" height="3" fill="#ef4444" />
                </>
              )}
              {mood === 'bull' && (
                <>
                  <rect x="1" y="2" width="1" height="1" fill="#facc15" />
                  <rect x="14" y="1" width="1" height="1" fill="#facc15" />
                  <rect x="13" y="11" width="1" height="1" fill="#4ade80" />
                </>
              )}

              {/* Hair (Spiky 90s RPG Hero Black/Blue Hair) */}
              <rect x="4" y="1" width="8" height="2" fill="#1e293b" />
              <rect x="3" y="2" width="10" height="2" fill="#0f172a" />
              <rect x="3" y="4" width="2" height="3" fill="#0f172a" />
              <rect x="11" y="4" width="2" height="3" fill="#0f172a" />

              {/* Red 90s Fighter/Investor Headband */}
              <rect x="3" y="3" width="10" height="1" fill="#ef4444" />
              <rect x="13" y="3" width="2" height="1" fill="#dc2626" />
              <rect x="14" y="4" width="1" height="1" fill="#dc2626" />

              {/* Face Base (Skin tone, or Pale Blue/Green when crashing!) */}
              <rect
                x="4"
                y="4"
                width="8"
                height="7"
                fill={mood === 'crash' ? '#bae6fd' : '#fcd34d'}
              />
              <rect
                x="5"
                y="11"
                width="6"
                height="1"
                fill={mood === 'crash' ? '#7dd3fc' : '#f59e0b'}
              />

              {/* EXPRESSION VARIATIONS */}
              {mood === 'ready' && (
                <>
                  {/* Confident eyebrows & eyes */}
                  <rect x="5" y="5" width="2" height="1" fill="#0f172a" />
                  <rect x="9" y="5" width="2" height="1" fill="#0f172a" />
                  <rect x="5" y="6" width="2" height="2" fill="#0f172a" />
                  <rect x="9" y="6" width="2" height="2" fill="#0f172a" />
                  <rect x="5" y="6" width="1" height="1" fill="#ffffff" />
                  <rect x="9" y="6" width="1" height="1" fill="#ffffff" />
                  {/* Determined smirk */}
                  <rect x="6" y="9" width="4" height="1" fill="#0f172a" />
                  <rect x="9" y="8" width="1" height="1" fill="#0f172a" />
                </>
              )}

              {mood === 'bull' && (
                <>
                  {/* Golden Star / Dollar Eyes */}
                  <rect x="4" y="5" width="3" height="3" fill="#16a34a" />
                  <rect x="5" y="4" width="1" height="5" fill="#facc15" />
                  <rect x="4" y="6" width="3" height="1" fill="#facc15" />

                  <rect x="9" y="5" width="3" height="3" fill="#16a34a" />
                  <rect x="10" y="4" width="1" height="5" fill="#facc15" />
                  <rect x="9" y="6" width="3" height="1" fill="#facc15" />

                  {/* Rosy cheeks & Big open happy mouth */}
                  <rect x="4" y="8" width="1" height="1" fill="#f43f5e" />
                  <rect x="11" y="8" width="1" height="1" fill="#f43f5e" />
                  <rect x="6" y="9" width="4" height="2" fill="#991b1b" />
                  <rect x="7" y="10" width="2" height="1" fill="#fb7185" />
                </>
              )}

              {mood === 'crash' && (
                <>
                  {/* Shocked white wide eyes + waterfall tears */}
                  <rect x="4" y="5" width="3" height="3" fill="#ffffff" />
                  <rect x="5" y="6" width="1" height="1" fill="#0f172a" />
                  <rect x="9" y="5" width="3" height="3" fill="#ffffff" />
                  <rect x="10" y="6" width="1" height="1" fill="#0f172a" />
                  {/* Waterfall pixel tears */}
                  <rect x="4" y="8" width="1" height="4" fill="#38bdf8" />
                  <rect x="11" y="8" width="1" height="4" fill="#38bdf8" />
                  {/* Screaming mouth */}
                  <rect x="6" y="8" width="4" height="3" fill="#0f172a" />
                  <rect x="7" y="9" width="2" height="2" fill="#ef4444" />
                </>
              )}

              {mood === 'rebound' && (
                <>
                  {/* Happy winking ^ ^ eyes */}
                  <rect x="5" y="5" width="1" height="1" fill="#0f172a" />
                  <rect x="4" y="6" width="1" height="1" fill="#0f172a" />
                  <rect x="6" y="6" width="1" height="1" fill="#0f172a" />

                  <rect x="10" y="5" width="1" height="1" fill="#0f172a" />
                  <rect x="9" y="6" width="1" height="1" fill="#0f172a" />
                  <rect x="11" y="6" width="1" height="1" fill="#0f172a" />

                  {/* Big smile */}
                  <rect x="6" y="9" width="4" height="1" fill="#ffffff" />
                  <rect x="6" y="10" width="4" height="1" fill="#16a34a" />
                </>
              )}

              {mood === 'inflation' && (
                <>
                  {/* Tense furrowed brow & sweat drop */}
                  <rect x="4" y="5" width="3" height="1" fill="#0f172a" />
                  <rect x="9" y="5" width="3" height="1" fill="#0f172a" />
                  <rect x="5" y="6" width="2" height="2" fill="#0f172a" />
                  <rect x="9" y="6" width="2" height="2" fill="#0f172a" />
                  <rect x="5" y="6" width="1" height="1" fill="#ffffff" />
                  <rect x="9" y="6" width="1" height="1" fill="#ffffff" />
                  {/* Giant Blue Sweat Drop */}
                  <rect x="12" y="4" width="1" height="2" fill="#38bdf8" />
                  <rect x="11" y="5" width="2" height="2" fill="#0284c7" />
                  {/* Gritted teeth */}
                  <rect x="6" y="9" width="4" height="1" fill="#ffffff" />
                  <rect x="5" y="9" width="1" height="1" fill="#0f172a" />
                  <rect x="10" y="9" width="1" height="1" fill="#0f172a" />
                </>
              )}

              {mood === 'mature' && (
                <>
                  {/* Cool 90s Pixel Deal-With-It Sunglasses */}
                  <rect x="3" y="5" width="10" height="1" fill="#0f172a" />
                  <rect x="4" y="6" width="3" height="2" fill="#0f172a" />
                  <rect x="9" y="6" width="3" height="2" fill="#0f172a" />
                  <rect x="4" y="6" width="1" height="1" fill="#38bdf8" />
                  <rect x="9" y="6" width="1" height="1" fill="#38bdf8" />
                  {/* Confident Golden Smile */}
                  <rect x="6" y="9" width="4" height="1" fill="#ffffff" />
                </>
              )}

              {/* Suit & Red Power Tie */}
              <rect x="3" y="12" width="10" height="4" fill="#1e3a8a" />
              <rect x="6" y="12" width="4" height="4" fill="#ffffff" />
              <rect x="7" y="12" width="2" height="4" fill="#ef4444" />
            </svg>
          </div>

          {/* 90s Status Label Tag */}
          <div className={`mt-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold text-center tracking-tight ${meta.badgeColor}`}>
            {meta.statusText}
          </div>
        </div>

        {/* 90s RPG Dialogue Box */}
        <div className="flex-1 space-y-2.5 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-slate-500">
            <span className={`font-bold ${isInst ? 'text-[#0F2537]' : 'text-blue-700'}`}>
              {isInst ? '▶ สรุปผลจากข้อมูลจริงของคุณ:' : '▶ เสียงในหัวของคุณ:'}
            </span>
            {portfolioChangePct !== undefined && (
              <span className={`font-bold ${portfolioChangePct >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                ({portfolioChangePct >= 0 ? '+' : ''}{portfolioChangePct.toFixed(1)}% ในปีนี้)
              </span>
            )}
          </div>

          <p className={`text-base sm:text-lg font-extrabold leading-snug ${isInst ? 'text-[#0F2537]' : 'text-slate-900'}`}>
            “{dialogue}”
          </p>

          {subtext && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {subtext}
            </p>
          )}

          {realWorldImpactText && (
            <div className={`inline-block px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              (portfolioChangePct ?? 0) >= 0
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              💡 เทียบมูลค่าชีวิตจริง: {realWorldImpactText}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
