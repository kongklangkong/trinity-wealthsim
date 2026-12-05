import React from 'react';
import { playSound } from '../utils/audio';
import { ArrowLeft, Palette, Layout, Sparkles, Smartphone } from 'lucide-react';

interface UxBlueprintViewProps {
  onBackToGame: () => void;
}

export const UxBlueprintView: React.FC<UxBlueprintViewProps> = ({ onBackToGame }) => {
  const palette = [
    {
      name: 'Cloud Cream (พื้นหลังหลักสบายตา)',
      hex: '#FFFBEB',
      usage: 'พื้นหลัง Canvas หลัก ลดความตึงเครียด ให้ความรู้สึกอบอุ่นเหมือนเกมสร้างเมือง',
      previewClass: 'bg-[#FFFBEB] text-[#1E293B]'
    },
    {
      name: 'Trinity Sky Blue (สีหลักความน่าเชื่อถือ)',
      hex: '#2563EB',
      usage: 'ปุ่ม Primary CTA, หมวกคาแรคเตอร์น้องทรีน, สื่อถึงความมั่นคงของ บล. ทรีนีตี้',
      previewClass: 'bg-[#2563EB] text-white'
    },
    {
      name: 'Sprout Mint (พอร์ตเติบโต / แดดออก)',
      hex: '#4ADE80',
      usage: 'สถานะเมืองเติบโต, ปุ่มช้อปเพิ่ม (Buy the Dip), หญ้าบนเกาะ Voxel',
      previewClass: 'bg-[#4ADE80] text-[#1E293B]'
    },
    {
      name: 'Sunshine Coin (เหรียญทอง / เป้าหมาย)',
      hex: '#FACC15',
      usage: 'ไอคอนเหรียญรางวัล, ดวงอาทิตย์, ไฮไลต์ความสำเร็จและเงินปันผล',
      previewClass: 'bg-[#FACC15] text-[#1E293B]'
    },
    {
      name: 'Soft Coral Pink (พายุเข้า / ซอฟต์ความเครียด)',
      hex: '#FDA4AF',
      usage: 'แทนสีแดงสดเวลาพอร์ตติดลบ เปลี่ยนเรื่องน่ากลัวให้ดูซอฟต์ลงและไม่กดดันผู้เล่น',
      previewClass: 'bg-[#FDA4AF] text-[#1E293B]'
    }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 text-slate-100">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div>
          <div className="text-xs font-bold text-blue-400 uppercase tracking-wider">
            PRODUCTION UX/UI & GAMIFICATION BLUEPRINT
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
            พิมพ์เขียวการออกแบบระบบเกม "Trinity Voxel Town" (Cute Blocky Edition)
          </h1>
        </div>

        <button
          onClick={() => {
            playSound('click');
            onBackToGame();
          }}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับไปเล่นโหมด Voxel Game</span>
        </button>
      </div>

      {/* Section 1: Design System & Art Direction */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Palette className="w-5 h-5 text-blue-400" />
          <span>1. Design System & Art Direction (Cute Blocky / Voxel Art)</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {palette.map(c => (
            <div key={c.hex} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
              <div className={`h-14 rounded-lg ${c.previewClass} font-mono font-bold text-xs flex items-center justify-center border border-slate-700`}>
                {c.hex}
              </div>
              <div className="text-xs font-bold text-white">{c.name}</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{c.usage}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="text-sm font-bold text-blue-400">🧱 สไตล์ของ UI Components (Tactile 3D Blocky)</div>
            <ul className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
              <li>• <strong>3D Toy-Button Physics:</strong> ขอบมน `rounded-2xl` (16px–24px) มีเส้นขอบหนา `border-3 border-[#1E293B]` และเงาทึบด้านล่าง `shadow-[0_5px_0_0_#1E293B]` เวลากดปุ่มจะยุบตัวลงเหมือนกดปุ่มของเล่นจริง</li>
              <li>• <strong>Zero Financial Jargon:</strong> แปลงคำศัพท์การเงินทั้งหมดเป็น "บล็อกสิ่งปลูกสร้าง" เช่น กระปุกหมู (เงินสด), ป้อมปราการ (พันธบัตร), สวนผลไม้ (หุ้นปันผล), ตึกจรวด (หุ้นเทค)</li>
            </ul>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="text-sm font-bold text-emerald-400">🌦️ การเล่าเรื่องด้วยภาพ (Visual Storytelling)</div>
            <ul className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
              <li>• <strong>สภาพอากาศแทนกราฟหุ้น:</strong> ตลาดขาขึ้น = แดดออกฟ้าใส ☀️, ตลาดวิกฤติติดลบ = ฝนตกพายุเข้า ⛈️, ตลาดฟื้นตัว = รุ้งกินน้ำพาดผ่าน 🌈</li>
              <li>• <strong>สีหน้าคาแรคเตอร์ "น้องทรีน":</strong> ยิ้มตาเป็นดาวเมื่อเมืองโต และกางร่มสีเหลืองเมื่อพายุเข้า ช่วยลดความตื่นตระหนกของผู้เล่น</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section 2: Screen-by-Screen Wireframe */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Layout className="w-5 h-5 text-blue-400" />
          <span>2. Screen-by-Screen Layout (Thumb-Friendly Wireframe)</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Wireframe 1 */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="text-xs font-bold text-amber-400">SCREEN 1: GOAL & ALLOCATION</div>
            <pre className="text-[10px] font-mono text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto leading-snug">
{`+-----------------------------------+
| [ด่าน 1/3]       🪙 100,000 เหรียญ |
+-----------------------------------+
|      ☀️ [VOXEL ISLAND STAGE]      |
|     🐷  🏛️  [น้องทรีน]  🌳  🚀     |
+-----------------------------------+
| 🎯 1. เลือกเป้าหมายชีวิต (การ์ด 3 ใบ)|
| [🏠 บ้านในฝัน] [✈️ เที่ยว] [🏖️ ชิล] |
+-----------------------------------+
| 🧱 2. จัดบล็อกสร้างเมือง (10 ชิ้น)   |
| 🐷 หมูออมสิน   [ - ]  2  [ + ]     |
| 🚀 ตึกจรวด     [ - ]  3  [ + ]     |
+-----------------------------------+
| [ 🚀 เริ่มออกเดินทางผ่าน 5 ฤดูกาล! ] | <-- นิ้วโป้งกดง่าย
+-----------------------------------+`}
            </pre>
          </div>

          {/* Wireframe 2 */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="text-xs font-bold text-blue-400">SCREEN 2: MARKET SIMULATION LOOP</div>
            <pre className="text-[10px] font-mono text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto leading-snug">
{`+-----------------------------------+
| [ปี 1][ปี 2*]..  🪙 82,000 (-18%) |
+-----------------------------------+
| ⛈️ พายุฝนพัดผ่าน · กางร่มใจเย็นๆ    |
|        ☂️                         |
|      (😱) <-- น้องทรีนกางร่ม       |
|   🏛️ [เกาะ Voxel สั่นไหวนิดๆ] 🌳   |
+-----------------------------------+
| 💬 "พายุลูกใหญ่พัดมา! ตึกจรวดสั่นไหว |
|     แต่ทองคำและป้อมปราการยังแข็งแรง"|
+-----------------------------------+
| [🛡️ กางร่มรอชิลๆ (ถือต่อตามแผน)  ] | <-- Thumb Zone
| [🛒 ช้อปเพิ่มตอนลดราคา (ซื้อถัว)  ] |
| [🏃 เก็บเข้ากระปุกหมู (ขายหนีฝน) ] |
+-----------------------------------+`}
            </pre>
          </div>

          {/* Wireframe 3 */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="text-xs font-bold text-emerald-400">SCREEN 3: IMPACT & PRODUCT MATCH</div>
            <pre className="text-[10px] font-mono text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto leading-snug">
{`+-----------------------------------+
| 🎉 ภารกิจสำเร็จ!   [🔄 เล่นใหม่อีกรอบ]|
+-----------------------------------+
| ✨ คลาสของคุณ: "สถาปนิกผู้ใจเย็น"  |
|    ถือร่มรอพายุผ่านไปอย่างมีสติ!    |
+-----------------------------------+
| 🎁 กล่องสร้างเมืองจริง บล. ทรีนีตี้: |
| "Trinity All-Weather Auto Box"    |
|  ✅ หุ้นโลก 35%   ✅ หุ้นปันผล 30%  |
|  ✅ ตราสารหนี้ 25% ✅ ทองคำ 10%    |
|  💡 เริ่มออมอัตโนมัติ 1,500 บ./เดือน |
+-----------------------------------+
| [ 🚀 เปิดบัญชีทรีนีตี้ & รับกล่องนี้เลย ]|
+-----------------------------------+`}
            </pre>
          </div>
        </div>
      </section>

      {/* Section 3: UX Flow & Gamified Micro-interactions */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-400" />
          <span>3. UX Flow & Gamified Micro-Interactions</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5">
            <div className="font-bold text-white">🛡️ ตอนกด "กางร่มรอชิลๆ (ถือต่อ)"</div>
            <p className="text-slate-400 leading-relaxed">
              ร่มสีเหลืองกางออกคลุมตัวน้องทรีน มีเสียงหยดน้ำกระทบใบไม้เบาๆ พร้อมข้อความให้กำลังใจว่าความอดทนจะทำให้ต้นไม้ออกผลในฤดูถัดไป
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5">
            <div className="font-bold text-white">🛒 ตอนกด "ช้อปเพิ่มตอนลดราคา (ซื้อถัว)"</div>
            <p className="text-slate-400 leading-relaxed">
              บล็อกตึกจรวดชิ้นใหม่หล่นลงมาตั้งบนเกาะแบบเด้งดึ๋ง (Spring bounce) พร้อมเสียงเหรียญ Chime สดใส และป้าย "SALE คุ้มมาก!"
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5">
            <div className="font-bold text-white">🏃 ตอนกด "เก็บเข้ากระปุกหมู (ขายตัดขาดทุน)"</div>
            <p className="text-slate-400 leading-relaxed">
              ไม่ใช้สีแดงขู่ผู้เล่น แต่แสดงแอนิเมชันน้องทรีนอุ้มกระปุกหมูสีชมพูวิ่งเข้าบ้านอย่างปลอดภัย แล้วค่อยเฉลยอย่างอ่อนโยนในภายหลังว่าพลาดรุ้งกินน้ำปีถัดไป
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
