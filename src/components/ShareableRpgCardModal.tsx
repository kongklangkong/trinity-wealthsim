import React, { useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import { BehavioralProfile } from '../types/wealth';
import { playSound } from '../utils/audio';
import { 
  X, 
  Download, 
  Share2, 
  Copy, 
  Check, 
  Sparkles, 
  Award,
  Shield,
  Zap,
  Heart,
  Flame
} from 'lucide-react';

interface ShareableRpgCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: BehavioralProfile;
  initialCapital: number;
  finalValue: number;
  recommendedPortfolioName: string;
}

export const ShareableRpgCardModal: React.FC<ShareableRpgCardModalProps> = ({
  isOpen,
  onClose,
  profile,
  initialCapital,
  finalValue,
  recommendedPortfolioName
}) => {
  const [playerName, setPlayerName] = useState<string>('PLAYER 1');
  const [cardTheme, setCardTheme] = useState<'gold' | 'cyber' | 'emerald'>('gold');
  const [copied, setCopied] = useState<boolean>(false);
  const [downloading, setDownloading] = useState<boolean>(false);

  if (!isOpen) return null;

  const returnThb = finalValue - initialCapital;
  const returnPct = ((returnThb / Math.max(1, initialCapital)) * 100);

  // Compute 90s RPG stats
  const calmStat = Math.max(15, 100 - profile.panicReactionScore);
  const vitStat = profile.disciplineScore;
  const wisStat = Math.max(20, 100 - profile.lossAversionIndex);
  const lukStat = Math.min(99, Math.max(30, Math.round(50 + returnPct)));
  const heroLevel = Math.min(99, Math.max(12, Math.round((calmStat + vitStat + lukStat) / 3)));

  // Determine 90s Thai RPG Nickname (ฉายายุค 90) & Special Move
  const getRpgPersona = () => {
    if (profile.archetypeId === 'DISCIPLINED_COMPOUNDER') {
      return {
        rpgTitle: 'จอมยุทธ์ถือทนชนพายุ',
        rpgClass: 'GRAND MASTER COMPOUNDER',
        specialMove: 'ท่าไม้ตาย: ช้อนซื้อก้นเหวสะท้านภพ (Buy the Dip EX)',
        weakness: 'จุดอ่อน: เยือกเย็นเกินไปจนเพื่อนร่วมวงการอิจฉา',
        rarity: 'SSR ★ LEGENDARY'
      };
    }
    if (profile.archetypeId === 'PANIC_PRONE_AVID') {
      return {
        rpgTitle: 'นักดาบมือไวใจสั่น',
        rpgClass: 'SPEED CUT-LOSS RANGER',
        specialMove: 'ท่าไม้ตาย: วาร์ปหนีเข้าเงินสดไวเหนือแสง',
        weakness: 'จุดอ่อน: เห็นพอร์ตแดงแล้วใจบาง มักขายหมูก่อนตลาดเด้ง',
        rarity: 'SR ★ EPIC'
      };
    }
    if (profile.archetypeId === 'MOMENTUM_ROLLERCOASTER') {
      return {
        rpgTitle: 'นักซิ่งคลื่นกระทิงสายฟ้า',
        rpgClass: 'FOMO BERSERKER',
        specialMove: 'ท่าไม้ตาย: พุ่งชนยอดดอยด้วยความเร็วสูง',
        weakness: 'จุดอ่อน: แพ้ทางข่าวด่วนและกราฟพุ่งแรง',
        rarity: 'SR ★ EPIC'
      };
    }
    if (profile.archetypeId === 'CAPITAL_PRESERVER') {
      return {
        rpgTitle: 'องครักษ์พิทักษ์เงินล้าน',
        rpgClass: 'IRON SHIELD PALADIN',
        specialMove: 'ท่าไม้ตาย: ปราการพันธบัตรไร้พ่าย',
        weakness: 'จุดอ่อน: เน้นปลอดภัยจนเงินโตช้ากว่าเงินเฟ้อบางปี',
        rarity: 'SSR ★ GUARDIAN'
      };
    }
    return {
      rpgTitle: 'จอมเวทย์สมดุลแห่งทรีนีตี้',
      rpgClass: 'ALL-WEATHER SAGE',
      specialMove: 'ท่าไม้ตาย: ปรับสมดุลหยินหยาง (Auto-Rebalance)',
      weakness: 'จุดอ่อน: ลังเลบ้างในยามพายุใหญ่พัดถล่ม',
      rarity: 'SSR ★ MYTHIC'
    };
  };

  const persona = getRpgPersona();

  const themeStyles = {
    gold: {
      outerBorder: 'border-amber-400',
      bgGradient: 'from-amber-950 via-slate-900 to-slate-950',
      headerBg: 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950',
      accentText: 'text-amber-400',
      statBar: 'bg-amber-400'
    },
    cyber: {
      outerBorder: 'border-cyan-400',
      bgGradient: 'from-blue-950 via-indigo-950 to-slate-950',
      headerBg: 'bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 text-slate-950',
      accentText: 'text-cyan-400',
      statBar: 'bg-cyan-400'
    },
    emerald: {
      outerBorder: 'border-emerald-400',
      bgGradient: 'from-emerald-950 via-slate-900 to-slate-950',
      headerBg: 'bg-gradient-to-r from-emerald-400 via-green-400 to-teal-400 text-slate-950',
      accentText: 'text-emerald-400',
      statBar: 'bg-emerald-400'
    }
  }[cardTheme];

  const shareCaption = `🎮 ฉายานักลงทุนยุค 90 ของฉันคือ "${persona.rpgTitle}" (LV.${heroLevel})!\n💰 ปั้นเงิน ฿${initialCapital.toLocaleString()} สู่ ฿${finalValue.toLocaleString()} (${returnThb >= 0 ? '+' : ''}${returnPct.toFixed(1)}%) ใน 5 ปี!\n⚡ ${persona.specialMove}\n🛡️ คู่หูพอร์ตจริง: ${recommendedPortfolioName}\n#TrinityWealthSim #WealthForEveryone #TrinitySecurities`;

  const handleCopyShareText = async () => {
    playSound('trade');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareCaption);
      } else {
        throw new Error('Clipboard unavailable');
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = shareCaption;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // ignore if clipboard blocked
      }
    }
  };

  const handleNativeShare = async () => {
    playSound('click');
    if (navigator.share) {
      try {
        await navigator.share({
          title: `การ์ดนักลงทุนยุค 90: ${persona.rpgTitle}`,
          text: shareCaption,
          url: window.location.href
        });
      } catch {
        // user cancelled
      }
    } else {
      handleCopyShareText();
    }
  };

  // Generate high-res PNG card using HTML5 Canvas for authentic social sharing
  const handleDownloadCardPng = () => {
    setDownloading(true);
    playSound('celebrate');

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 1040;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Background
      const grad = ctx.createLinearGradient(0, 0, 720, 1040);
      if (cardTheme === 'gold') {
        grad.addColorStop(0, '#451a03');
        grad.addColorStop(0.5, '#0f172a');
        grad.addColorStop(1, '#020617');
      } else if (cardTheme === 'cyber') {
        grad.addColorStop(0, '#172554');
        grad.addColorStop(0.5, '#1e1b4b');
        grad.addColorStop(1, '#020617');
      } else {
        grad.addColorStop(0, '#022c22');
        grad.addColorStop(0.5, '#0f172a');
        grad.addColorStop(1, '#020617');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 1040);

      // 2. Retro Card Outer Border
      const borderColor = cardTheme === 'gold' ? '#facc15' : cardTheme === 'cyber' ? '#22d3ee' : '#34d399';
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 12;
      ctx.strokeRect(24, 24, 672, 992);

      // Inner hairline border
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(40, 40, 640, 960);

      // 3. Top Header Banner
      ctx.fillStyle = borderColor;
      ctx.fillRect(40, 40, 640, 68);

      ctx.fillStyle = '#020617';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(`TRINITY 90s RPG CARD · ${persona.rarity}`, 64, 83);

      // 4. Player Name & Level
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(`${(playerName.trim() || 'PLAYER 1').toUpperCase()}`, 64, 165, 450);

      ctx.fillStyle = borderColor;
      ctx.font = 'bold 32px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`LV.${heroLevel}`, 656, 165);
      ctx.textAlign = 'left';

      // 5. Nickname & Class
      ctx.fillStyle = borderColor;
      ctx.font = 'bold 38px sans-serif';
      ctx.fillText(`“${persona.rpgTitle}”`, 64, 225, 592);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(`CLASS: ${persona.rpgClass}`, 64, 258, 592);

      // 6. Pixel Character Box & Wealth Result Box
      ctx.fillStyle = '#090d16';
      ctx.fillRect(64, 285, 592, 175);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(64, 285, 592, 175);

      // Draw simple pixel face icon inside box
      ctx.fillStyle = '#fcd34d';
      ctx.fillRect(96, 315, 110, 110);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(96, 325, 110, 18); // Red headband
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(116, 355, 22, 22); // Left eye
      ctx.fillRect(162, 355, 22, 22); // Right eye
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(122, 398, 56, 12); // Smile

      // Wealth numbers next to avatar
      ctx.fillStyle = '#94a3b8';
      ctx.font = '20px sans-serif';
      ctx.fillText(`จากเงินตั้งต้น ฿${initialCapital.toLocaleString()} สู่พอร์ตสุทธิ:`, 235, 335);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 46px monospace';
      ctx.fillText(`฿${finalValue.toLocaleString()}`, 235, 390);

      ctx.fillStyle = returnThb >= 0 ? '#4ade80' : '#f87171';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(
        `${returnThb >= 0 ? '+' : ''}${returnPct.toFixed(1)}% (${returnThb >= 0 ? '+' : ''}฿${returnThb.toLocaleString()})`,
        235,
        432
      );

      // 7. 4 RPG Stat Bars
      const stats = [
        { label: 'VIT (พลังความอึดถือทน)', val: vitStat },
        { label: 'CALM (ความนิ่งยามวิกฤติ)', val: calmStat },
        { label: 'WIS (ภูมิคุ้มกันความกลัว)', val: wisStat },
        { label: 'LUK (พลังสร้างผลตอบแทน)', val: lukStat }
      ];

      stats.forEach((st, i) => {
        const y = 505 + i * 62;
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(st.label, 64, y);

        ctx.textAlign = 'right';
        ctx.fillStyle = borderColor;
        ctx.font = 'bold 22px monospace';
        ctx.fillText(`${st.val}/100`, 656, y);
        ctx.textAlign = 'left';

        // Bar bg
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(64, y + 12, 592, 18);
        // Bar fill
        ctx.fillStyle = borderColor;
        ctx.fillRect(64, y + 12, Math.round((st.val / 100) * 592), 18);
      });

      // 8. Special Skill & Equipped Trinity Portfolio (fitted cleanly inside 592px box)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(64, 765, 592, 160);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(64, 765, 592, 160);

      const maxBoxTextWidth = 552;
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`⚡ ${persona.specialMove}`, 84, 805, maxBoxTextWidth);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '18px sans-serif';
      ctx.fillText(`🛡️ ${persona.weakness}`, 84, 845, maxBoxTextWidth);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 19px sans-serif';
      ctx.fillText(`🎁 พอร์ตคู่ใจ: ${recommendedPortfolioName}`, 84, 890, maxBoxTextWidth);

      // 9. Footer Branding
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TRINITY WEALTHSIM · บล. ทรีนีตี้ (Wealth for Everyone)', 360, 970);

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `trinity-90s-card-${playerName.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = dataUrl;
      link.click();

      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-3.5 sm:p-6 space-y-3 sm:space-y-4 shadow-2xl relative my-auto">
        {/* Close button */}
        <button
          onClick={() => {
            playSound('click');
            onClose();
          }}
          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-white rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Customization Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-8">
          <div>
            <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>90s RPG SHAREABLE INVESTOR CARD</span>
            </div>
            <h2 className="text-lg font-extrabold text-white">
              การ์ดฉายานักลงทุนยุค 90 ของคุณ
            </h2>
          </div>

          {/* Theme Switcher */}
          <div className="flex items-center gap-1.5">
            {(['gold', 'cyber', 'emerald'] as const).map(t => (
              <button
                key={t}
                onClick={() => {
                  playSound('click');
                  setCardTheme(t);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold border transition-all ${
                  cardTheme === t
                    ? 'bg-white text-slate-950 border-white'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Player Name Input */}
        <div className="flex items-center gap-2 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 whitespace-nowrap pl-1">ชื่อบนการ์ด:</span>
          <input
            type="text"
            maxLength={18}
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="ใส่ชื่อเท่ๆ ของคุณ..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-amber-400"
          />
        </div>

        {/* =================================================================
            THE 90s RPG COLLECTIBLE CARD
        ================================================================= */}
        <div className={`rounded-2xl bg-gradient-to-br ${themeStyles.bgGradient} border-4 ${themeStyles.outerBorder} p-3.5 sm:p-5 shadow-2xl relative overflow-hidden space-y-3 sm:space-y-4`}>
          {/* Scanline Retro Texture */}
          <div 
            className="pointer-events-none absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, #ffffff 2px, #ffffff 4px)'
            }}
          />

          {/* Card Header Banner */}
          <div className={`${themeStyles.headerBg} -mx-3.5 -mt-3.5 sm:-mx-5 sm:-mt-5 px-4 sm:px-5 py-1.5 sm:py-2 flex items-center justify-between font-mono text-[11px] sm:text-xs font-extrabold tracking-wider`}>
            <span>TRINITY 90s DECK</span>
            <span>{persona.rarity}</span>
          </div>

          {/* Player Name & RPG Title */}
          <div className="relative z-10 flex items-start justify-between gap-2 pt-1">
            <div>
              <div className="text-xs font-mono text-slate-300 font-bold">
                PLAYER: {playerName || 'PLAYER 1'}
              </div>
              <h3 className={`text-xl sm:text-2xl font-extrabold ${themeStyles.accentText} tracking-tight`}>
                “{persona.rpgTitle}”
              </h3>
              <div className="text-[11px] font-mono text-slate-400">
                CLASS: {persona.rpgClass}
              </div>
            </div>

            <div className="bg-slate-950 border-2 border-slate-700 px-3 py-1.5 rounded-xl text-center shrink-0">
              <div className="text-[10px] font-mono text-slate-400">LEVEL</div>
              <div className={`text-xl font-mono font-extrabold ${themeStyles.accentText}`}>
                {heroLevel}
              </div>
            </div>
          </div>

          {/* Pixel Character & 1M Baht Portfolio Outcome */}
          <div className="relative z-10 bg-slate-950/90 border-2 border-slate-800 rounded-xl p-3.5 flex items-center gap-4">
            {/* Mini 90s Pixel Sprite */}
            <div className={`w-20 h-20 rounded-xl bg-slate-900 border-2 ${themeStyles.outerBorder} p-1.5 flex items-center justify-center shrink-0`}>
              <svg viewBox="0 0 16 16" className="w-16 h-16" shapeRendering="crispEdges">
                <rect x="4" y="1" width="8" height="2" fill="#1e293b" />
                <rect x="3" y="2" width="10" height="2" fill="#0f172a" />
                <rect x="3" y="3" width="10" height="1" fill="#ef4444" />
                <rect x="4" y="4" width="8" height="7" fill="#fcd34d" />
                {/* Cool 90s Sunglasses */}
                <rect x="3" y="5" width="10" height="1" fill="#0f172a" />
                <rect x="4" y="6" width="3" height="2" fill="#0f172a" />
                <rect x="9" y="6" width="3" height="2" fill="#0f172a" />
                <rect x="4" y="6" width="1" height="1" fill="#38bdf8" />
                <rect x="9" y="6" width="1" height="1" fill="#38bdf8" />
                <rect x="6" y="9" width="4" height="1" fill="#ffffff" />
                <rect x="3" y="12" width="10" height="4" fill="#1e3a8a" />
                <rect x="7" y="12" width="2" height="4" fill="#ef4444" />
              </svg>
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-[11px] text-slate-400">จากเงินตั้งต้น ฿{initialCapital.toLocaleString()}</div>
              <div className="text-xl sm:text-2xl font-mono font-extrabold text-white tabular-nums truncate">
                ฿{finalValue.toLocaleString()}
              </div>
              <div className={`text-xs font-mono font-bold ${returnThb >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {returnThb >= 0 ? '+' : ''}{returnPct.toFixed(1)}% ({returnThb >= 0 ? '+' : ''}฿{returnThb.toLocaleString()})
              </div>
            </div>
          </div>

          {/* 4 RPG Power Stats */}
          <div className="relative z-10 grid grid-cols-2 gap-2.5 bg-slate-950/70 p-2.5 sm:p-3 rounded-xl border border-slate-800/90">
            {[
              { label: 'VIT (อึดถือทน)', val: vitStat },
              { label: 'CALM (นิ่งยามวิกฤติ)', val: calmStat },
              { label: 'WIS (ต้านความกลัว)', val: wisStat },
              { label: 'LUK (ปั้นพอร์ตโต)', val: lukStat }
            ].map((st, idx) => (
              <div key={idx} className="space-y-1 min-w-0">
                <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px]">
                  <span className="text-slate-300 font-semibold truncate">{st.label}</span>
                  <span className={`font-mono font-bold shrink-0 ${themeStyles.accentText}`}>{st.val}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${st.val}%` }}
                    className={`h-full ${themeStyles.statBar}`}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Special Skill & Trinity Equipped Item */}
          <div className="relative z-10 bg-slate-950/90 rounded-xl p-3 border border-slate-800 space-y-1.5 text-xs">
            <div className="font-bold text-amber-300">
              ⚡ {persona.specialMove}
            </div>
            <div className="text-slate-300 text-[11px]">
              🛡️ {persona.weakness}
            </div>
            <div className="pt-1 border-t border-slate-800 text-blue-300 font-semibold text-[11px]">
              🎁 อาวุธคู่กาย: {recommendedPortfolioName} (บล. ทรีนีตี้)
            </div>
          </div>
        </div>

        {/* Share & Download Action Buttons */}
        <div className="grid grid-cols-3 gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleDownloadCardPng}
            disabled={downloading}
            className="py-2.5 px-2 sm:px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{downloading ? 'สร้างรูป...' : 'บันทึก PNG'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyShareText}
            className="py-2.5 px-2 sm:px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 border border-slate-700 transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
            <span className="truncate">{copied ? 'คัดลอกแล้ว!' : 'คัดลอกข้อความ'}</span>
          </button>

          <button
            type="button"
            onClick={handleNativeShare}
            className="py-2.5 px-2 sm:px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">แชร์โซเชียล</span>
          </button>
        </div>
      </div>
    </div>
  );
};
