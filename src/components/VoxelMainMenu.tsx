import React, { useState } from 'react';
import { 
  Play, 
  BookOpen, 
  User, 
  Settings, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  X,
  Check
} from 'lucide-react';
import { playSound } from '../utils/audio';

interface VoxelMainMenuProps {
  onStartGame: () => void;
}

export const VoxelMainMenu: React.FC<VoxelMainMenuProps> = ({ onStartGame }) => {
  const [activeModal, setActiveModal] = useState<'settings' | 'character' | 'saves' | null>(null);
  const [soundVolume, setSoundVolume] = useState<number>(80);
  const [musicVolume, setMusicVolume] = useState<number>(70);
  const [selectedHat, setSelectedHat] = useState<string>('straw');

  const hats = [
    { id: 'straw', emoji: '👒', name: 'หมวกฟางชาวสวน' },
    { id: 'cap', emoji: '🧢', name: 'หมวกแก๊ปสีน้ำเงิน' },
    { id: 'flower', emoji: '🌸', name: 'มงกุฎดอกไม้' },
    { id: 'beanie', emoji: '🧶', name: 'หมวกไหมพรมอุ่น' }
  ];

  return (
    <div className="relative w-full aspect-[16/10] max-h-[720px] min-h-[500px] rounded-3xl overflow-hidden border-4 border-[#3D352E] shadow-2xl bg-gradient-to-b from-[#87CEEB] via-[#C8E6C9] to-[#7EAA55] flex flex-col justify-between p-6 md:p-8 select-none">
      {/* Animated Voxel Clouds in background */}
      <div className="absolute top-6 left-12 w-28 h-10 bg-white/80 rounded-xl shadow-[0_4px_0_rgba(0,0,0,0.06)] animate-pulse" />
      <div className="absolute top-14 right-16 w-36 h-12 bg-white/80 rounded-xl shadow-[0_4px_0_rgba(0,0,0,0.06)] animate-pulse" style={{ animationDelay: '1s' }} />

      {/* TOP BAR: Quick utilities (Sound & Exit) */}
      <div className="relative z-10 flex items-center justify-between w-full">
        {/* Subtle version indicator (Unboxed text) */}
        <div className="text-xs font-bold text-[#2D2622]/60 tracking-wider">
          v1.0 · VOXEL LIFE ENGINE
        </div>

        {/* Quick Settings & Audio Icon Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              playSound('click');
              setActiveModal('settings');
            }}
            className="w-10 h-10 rounded-2xl bg-[#FAF7F0] hover:bg-white active:translate-y-1 active:shadow-none border-3 border-[#D1C2A5] shadow-[0_4px_0_#B6A489] flex items-center justify-center text-[#2D2622] transition-all"
            title="ตั้งค่า (Settings)"
          >
            <Settings className="w-5 h-5 text-[#654321]" />
          </button>
        </div>
      </div>

      {/* CENTER: Game Logo Title & 3D Voxel Mascot */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto space-y-4">
        {/* Big 3D Voxel Title Banner */}
        <div className="relative group cursor-pointer" onClick={() => playSound('trade')}>
          <div className="px-8 py-3.5 bg-[#FAF7F0] rounded-3xl border-4 border-[#3D352E] shadow-[0_8px_0_#2D2622] flex items-center gap-3 transform -rotate-1 group-hover:scale-105 transition-all">
            <span className="text-3xl md:text-4xl">🏡</span>
            <div className="text-center">
              <h1 className="text-2xl md:text-4xl font-extrabold text-[#2D2622] tracking-wider leading-none">
                VOXEL COZY LIFE
              </h1>
              <div className="text-[11px] font-bold text-[#4E9F3D] tracking-widest mt-1">
                RETRO LIFE SIMULATION
              </div>
            </div>
            <span className="text-3xl md:text-4xl">🌾</span>
          </div>
        </div>

        {/* Mascot Avatar Preview */}
        <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-[#E8DECA] border-4 border-[#B6A489] shadow-[0_5px_0_#9E8B70] flex flex-col items-center justify-center relative animate-bounce">
          <span className="text-3xl md:text-4xl">
            {hats.find(h => h.id === selectedHat)?.emoji || '👒'}
          </span>
          <span className="text-2xl -mt-2">🧑‍🌾</span>
        </div>
      </div>

      {/* BOTTOM: Minimal Ergonomic Menu Buttons (Large Thumb Targets) */}
      <div className="relative z-10 flex flex-col items-center space-y-3 w-full max-w-sm mx-auto">
        {/* Primary Play Button (Maximum contrast, large, chunky 3D press) */}
        <button
          onClick={() => {
            playSound('celebrate');
            onStartGame();
          }}
          className="w-full py-4 px-6 rounded-2xl bg-[#4E9F3D] hover:bg-[#438F33] active:translate-y-1.5 active:shadow-none border-4 border-[#2E6B20] shadow-[0_6px_0_#1E4D15] flex items-center justify-center gap-3 text-white transition-all group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Play className="w-5 h-5 fill-white text-white ml-0.5" />
          </div>
          <span className="text-lg md:text-xl font-extrabold tracking-wider">
            START GAME
          </span>
        </button>

        {/* Secondary Row: 3 Chunky Utility Buttons (Icon + Iconography only) */}
        <div className="grid grid-cols-3 gap-3 w-full">
          {/* Continue / Load Save */}
          <button
            onClick={() => {
              playSound('click');
              setActiveModal('saves');
            }}
            className="py-3 px-2 rounded-2xl bg-[#FAF7F0] hover:bg-white active:translate-y-1 active:shadow-none border-3 border-[#D1C2A5] shadow-[0_4px_0_#B6A489] flex flex-col items-center justify-center gap-1 text-[#2D2622] transition-all"
            title="เล่นต่อจากเซฟ (Continue)"
          >
            <BookOpen className="w-5 h-5 text-[#8B5A2B]" />
            <span className="text-[11px] font-bold text-[#654321]">LOAD</span>
          </button>

          {/* Character Customize */}
          <button
            onClick={() => {
              playSound('click');
              setActiveModal('character');
            }}
            className="py-3 px-2 rounded-2xl bg-[#FAF7F0] hover:bg-white active:translate-y-1 active:shadow-none border-3 border-[#D1C2A5] shadow-[0_4px_0_#B6A489] flex flex-col items-center justify-center gap-1 text-[#2D2622] transition-all"
            title="ปรับแต่งตัวละคร (Character)"
          >
            <User className="w-5 h-5 text-[#4E9F3D]" />
            <span className="text-[11px] font-bold text-[#2D2622]">WARDROBE</span>
          </button>

          {/* Settings */}
          <button
            onClick={() => {
              playSound('click');
              setActiveModal('settings');
            }}
            className="py-3 px-2 rounded-2xl bg-[#FAF7F0] hover:bg-white active:translate-y-1 active:shadow-none border-3 border-[#D1C2A5] shadow-[0_4px_0_#B6A489] flex flex-col items-center justify-center gap-1 text-[#2D2622] transition-all"
            title="ตั้งค่า (Options)"
          >
            <Settings className="w-5 h-5 text-[#F67B50]" />
            <span className="text-[11px] font-bold text-[#2D2622]">OPTIONS</span>
          </button>
        </div>
      </div>

      {/* ================= MODAL DIALOGS ================= */}
      {activeModal && (
        <div className="absolute inset-0 z-50 bg-[#2D2622]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF7F0] border-4 border-[#3D352E] rounded-3xl p-6 max-w-sm w-full shadow-[0_8px_0_#2D2622] space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#D1C2A5] pb-3">
              <h3 className="font-extrabold text-lg text-[#2D2622]">
                {activeModal === 'settings' && '⚙️ ตั้งค่า (Options)'}
                {activeModal === 'character' && '👒 ปรับแต่งตัวละคร'}
                {activeModal === 'saves' && '📖 บันทึกความคืบหน้า (Save)'}
              </h3>
              <button
                onClick={() => {
                  playSound('click');
                  setActiveModal(null);
                }}
                className="w-8 h-8 rounded-xl bg-[#E8DECA] hover:bg-[#D1C2A5] flex items-center justify-center text-[#2D2622]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content for Settings */}
            {activeModal === 'settings' && (
              <div className="space-y-4 py-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-[#2D2622]">
                    <span>🔊 เสียงเอฟเฟกต์ (SFX)</span>
                    <span className="font-mono">{soundVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={soundVolume}
                    onChange={(e) => setSoundVolume(parseInt(e.target.value))}
                    className="w-full accent-[#4E9F3D]"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-[#2D2622]">
                    <span>🎵 ดนตรีประกอบ (BGM)</span>
                    <span className="font-mono">{musicVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={musicVolume}
                    onChange={(e) => setMusicVolume(parseInt(e.target.value))}
                    className="w-full accent-[#4E9F3D]"
                  />
                </div>
              </div>
            )}

            {/* Content for Character */}
            {activeModal === 'character' && (
              <div className="space-y-3 py-1">
                <div className="text-xs font-bold text-[#654321]">เลือกหมวกประจำตัว:</div>
                <div className="grid grid-cols-2 gap-2">
                  {hats.map(hat => (
                    <button
                      key={hat.id}
                      onClick={() => {
                        playSound('click');
                        setSelectedHat(hat.id);
                      }}
                      className={`p-3 rounded-2xl border-3 flex items-center gap-2 transition-all ${
                        selectedHat === hat.id
                          ? 'bg-[#4E9F3D] border-[#2E6B20] text-white shadow-[0_3px_0_#1E4D15]'
                          : 'bg-white border-[#D1C2A5] text-[#2D2622] hover:bg-[#FAF7F0]'
                      }`}
                    >
                      <span className="text-2xl">{hat.emoji}</span>
                      <span className="text-xs font-bold truncate">{hat.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Content for Saves */}
            {activeModal === 'saves' && (
              <div className="space-y-2 py-1">
                <div className="p-3 rounded-2xl bg-white border-3 border-[#4E9F3D] flex items-center justify-between">
                  <div>
                    <div className="font-extrabold text-xs text-[#2D2622]">ฟาร์มแสงตะวัน (Day 14)</div>
                    <div className="text-[10px] text-slate-500 font-mono">เงิน: 240 🪙 · ฤดูใบไม้ผลิ</div>
                  </div>
                  <button
                    onClick={() => {
                      playSound('celebrate');
                      setActiveModal(null);
                      onStartGame();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#4E9F3D] text-white font-bold text-xs shadow-[0_2px_0_#2E6B20]"
                  >
                    โหลด
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={() => {
                playSound('trade');
                setActiveModal(null);
              }}
              className="w-full py-2.5 rounded-2xl bg-[#4E9F3D] text-white font-extrabold text-sm border-2 border-[#2E6B20] shadow-[0_3px_0_#1E4D15]"
            >
              ตกลง (OK)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
