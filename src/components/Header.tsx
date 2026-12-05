import React from 'react';
import { Volume2, VolumeX, Shield, Lock, Sparkles, Building2, Gamepad2 } from 'lucide-react';
import { isAudioEnabled, toggleAudio, playSound } from '../utils/audio';

interface HeaderProps {
  currentPhase: 'allocation' | 'simulation' | 'diagnostic' | 'trinity_bridge';
  activeTheme: 'cozy-retro' | 'institutional';
  isSimulationComplete: boolean;
  canStartSimulation: boolean;
  onNavigate: (phase: 'allocation' | 'simulation' | 'diagnostic' | 'trinity_bridge') => void;
  onLoadJudgeDemo: () => void;
  onReset: () => void;
  onOpenBrokerModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPhase,
  activeTheme,
  isSimulationComplete,
  canStartSimulation,
  onNavigate,
  onLoadJudgeDemo,
  onOpenBrokerModal
}) => {
  const [audioOn, setAudioOn] = React.useState(isAudioEnabled());
  const isInst = activeTheme === 'institutional';

  const handleAudioToggle = () => {
    const next = toggleAudio();
    setAudioOn(next);
    if (next) playSound('click');
  };

  const navItems: {
    id: 'allocation' | 'simulation' | 'diagnostic' | 'trinity_bridge';
    label: string;
    mobileLabel: string;
    disabled: boolean;
    locked: boolean;
    title?: string;
  }[] = [
    {
      id: 'allocation',
      label: '1. ข้อมูล & จัดพอร์ตเริ่มต้น',
      mobileLabel: '1. จัดพอร์ต',
      disabled: false,
      locked: false
    },
    {
      id: 'simulation',
      label: '2. ตะลุยด่านตลาด 5 ปี',
      mobileLabel: '2. ตลาด 5 ปี',
      disabled: isSimulationComplete || !canStartSimulation,
      locked: isSimulationComplete,
      title: isSimulationComplete
        ? 'จำลองครบ 5 ปีแล้ว (กดเล่นใหม่เพื่อเริ่มรอบใหม่)'
        : !canStartSimulation
          ? 'กรุณาจัดสัดส่วนพอร์ตให้ครบ 100% ก่อนเริ่ม'
          : 'เข้าสู่ด่านจำลองตลาด 5 ปี'
    },
    {
      id: 'diagnostic',
      label: '3. สรุปนิสัยการลงทุน',
      mobileLabel: '3. นิสัยลงทุน',
      disabled: !isSimulationComplete,
      locked: !isSimulationComplete,
      title: isSimulationComplete ? 'ดูสรุปนิสัยการลงทุน' : 'กรุณาเล่นจำลองตลาดให้ครบ 5 ปีก่อนเพื่อปลดล็อก'
    },
    {
      id: 'trinity_bridge',
      label: '4. พอร์ตต้นแบบ บล. ทรีนีตี้',
      mobileLabel: '4. พอร์ตต้นแบบ',
      disabled: !isSimulationComplete,
      locked: !isSimulationComplete,
      title: isSimulationComplete ? 'ดูพอร์ตต้นแบบ บล. ทรีนีตี้' : 'กรุณาเล่นจำลองตลาดให้ครบ 5 ปีก่อนเพื่อปลดล็อก'
    }
  ];

  return (
    <header className="theme-header sticky top-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-4 h-14 sm:h-16">
          {/* Zone 1: Adaptive Brand Wordmark + Live Mode Pill */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onNavigate('allocation');
              }}
              className={`text-sm sm:text-base font-extrabold tracking-tight whitespace-nowrap focus:outline-none truncate ${
                isInst ? 'text-[#0F2537]' : 'text-slate-900'
              }`}
            >
              TRINITY WEALTHSIM
            </button>
            <span
              className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                isInst
                  ? 'bg-[#0F2537] text-white border-[#0F2537]'
                  : 'bg-amber-100 text-amber-900 border-amber-300'
              }`}
            >
              {isInst ? <Building2 className="w-3 h-3" /> : <Gamepad2 className="w-3 h-3" />}
              <span>{isInst ? 'INSTITUTIONAL MODE' : 'COZY RETRO'}</span>
            </span>
          </div>

          {/* Zone 2: 4 Clean Nav Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold">
            {navItems.map(item => {
              const active = currentPhase === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.disabled) return;
                    playSound('click');
                    onNavigate(item.id);
                  }}
                  disabled={item.disabled}
                  title={item.title}
                  className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 flex items-center gap-1 ${
                    item.disabled
                      ? 'border-transparent text-slate-400 cursor-not-allowed'
                      : active
                        ? isInst
                          ? 'text-[#0F2537] border-[#C8102E]'
                          : 'text-blue-700 border-blue-600'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {item.locked && <Lock className="w-3 h-3 text-slate-400" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Judge Quick-Demo + Audio Control + Prototype CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {!isSimulationComplete && (
              <button
                type="button"
                onClick={() => {
                  playSound('trade');
                  onLoadJudgeDemo();
                }}
                title="จำลองผล 5 ปีอัตโนมัติสำหรับกรรมการทดสอบหน้าสรุปทันที"
                className="hidden sm:flex px-2.5 py-1.5 text-[11px] font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors items-center gap-1 whitespace-nowrap"
              >
                <Sparkles className="w-3 h-3 text-amber-700" />
                <span>Demo 5 ปี (กรรมการ)</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleAudioToggle}
              title={audioOn ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
              className="p-1.5 sm:p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors focus:outline-none"
              aria-label="Toggle Sound"
            >
              {audioOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('click');
                onOpenBrokerModal();
              }}
              className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white rounded-lg shadow-sm transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                isInst ? 'bg-[#C8102E] hover:bg-[#A60D26]' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">เปิดบัญชี Demo</span>
              <span className="hidden sm:inline">ตัวอย่างเปิดบัญชี (Demo)</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Compact Phase Nav Strip (< lg) */}
        <nav
          aria-label="Phase navigation"
          className="lg:hidden border-t border-black/5 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {navItems.map(item => {
            const active = currentPhase === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.disabled) return;
                  playSound('click');
                  onNavigate(item.id);
                }}
                disabled={item.disabled}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 flex items-center gap-1 border transition-colors ${
                  item.disabled
                    ? 'bg-transparent border-transparent text-slate-400 cursor-not-allowed'
                    : active
                      ? isInst
                        ? 'bg-[#0F2537] border-[#0F2537] text-white'
                        : 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white/70 border-slate-200 text-slate-600'
                }`}
              >
                {item.locked && <Lock className="w-2.5 h-2.5" />}
                <span>{item.mobileLabel}</span>
              </button>
            );
          })}
          {!isSimulationComplete && (
            <button
              type="button"
              onClick={() => {
                playSound('trade');
                onLoadJudgeDemo();
              }}
              className="sm:hidden px-2.5 py-1 rounded-lg text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3 text-amber-700" />
              <span>Demo 5 ปี</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};
