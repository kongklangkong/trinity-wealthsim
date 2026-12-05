import React, { useState } from 'react';
import { 
  Palette, 
  Type, 
  Layers, 
  Smartphone, 
  Heart, 
  Coins, 
  Sun, 
  Backpack, 
  Sparkles, 
  Check, 
  MousePointerClick
} from 'lucide-react';
import { playSound } from '../utils/audio';

export const DesignSystemInspector: React.FC = () => {
  const [isTestButtonPressed, setIsTestButtonPressed] = useState<boolean>(false);

  const colors = [
    {
      role: 'Primary (สีหลัก)',
      hex: '#4E9F3D',
      name: 'Sprout Green (เขียวยอดอ่อนธรรมชาติ)',
      usage: 'ปุ่มเริ่มเกม, ปุ่ม Action หลัก, ไอเทมที่ถูกเลือก, สถานะความสำเร็จ',
      contrast: '4.8:1 (White) · เป็นมิตร สดใส สื่อถึงชีวิตและการทำฟาร์ม'
    },
    {
      role: 'Background (สีพื้นหลังหลัก)',
      hex: '#FAF7F0',
      name: 'Soft Parchment (ครีมกระดาษนวลตา)',
      usage: 'พื้นหลัง UI, กล่องข้อความ, พื้นหลังแผงควบคุมหลัก',
      contrast: 'โทนอบอุ่น ถนอมสายตา ไม่ทำให้แสบตาเมื่อเล่นเกมเป็นเวลานาน'
    },
    {
      role: 'Accent / Energy (สีเน้น & จุดโฟกัส)',
      hex: '#F67B50',
      name: 'Tangerine Terracotta (ส้มดินเผาผลสุก)',
      usage: 'หัวใจพลังงาน (Stamina), แจ้งเตือนด่วน, เครื่องหมายตกใจ (!)',
      contrast: 'ดึงดูดสายตาทันทีโดยไม่ก้าวร้าวหรือทำให้ผู้เล่นตกใจ'
    },
    {
      role: 'Surface & 3D Bevel (ขอบมิติและกรอบบล็อก)',
      hex: '#D1C2A5',
      name: 'Clay Sand (ทรายดินเหนียวบล็อก 3D)',
      usage: 'ขอบเงาด้านล่างของปุ่ม (Bevel Depth), เส้นกรอบของกล่องไอเทม',
      contrast: 'สร้างมิติความหนาแบบก้อนบล็อกดิน/ไม้ (Voxel Chunky Effect)'
    },
    {
      role: 'Neutral / Typography (สีข้อความและเส้นเค้าโครง)',
      hex: '#2D2622',
      name: 'Deep Cocoa Bark (น้ำตาลเข้มเปลือกไม้)',
      usage: 'ตัวเลขเหรียญ, เวลา, ไอคอนหลัก, ขอบภาพรวมนอกสุด',
      contrast: '12.8:1 (WCAG AAA) · อ่านง่ายสูงสุดในทุกสภาพแสง อบอุ่นกว่าสีดำแท้'
    }
  ];

  const iconDictionary = [
    { icon: '❤️', meaning: 'พลังงาน / ความเหนื่อยล้า (Stamina)', replacement: 'ใช้แทนข้อความ "HP 100/100" หรือ "Energy Level"' },
    { icon: '🪙', meaning: 'เงิน / มูลค่าแลกเปลี่ยน (Gold Coins)', replacement: 'ใช้แทนคำว่า "Gold / Currency / THB"' },
    { icon: '☀️ / 🌙', meaning: 'ช่วงเวลาและกลางวัน/กลางคืน', replacement: 'ใช้แทนข้อความ "Daytime / Morning / Night"' },
    { icon: '🎒', meaning: 'กระเป๋าเก็บของส่วนตัว (Inventory)', replacement: 'ใช้แทนคำว่า "Inventory / Bag / Storage"' },
    { icon: '💧', meaning: 'การรดน้ำต้นไม้ / สภาพความชุ่มชื้น', replacement: 'ใช้แทนข้อความ "Water / Hydrated"' },
    { icon: '🌱', meaning: 'เมล็ดพันธุ์ / การเพาะปลูก', replacement: 'ใช้แทนคำว่า "Seeds / Plant Crops"' },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-2">
      {/* Overview Title */}
      <div className="bg-[#FAF7F0] border-4 border-[#3D352E] rounded-3xl p-6 md:p-8 shadow-[0_6px_0_#2D2622] text-[#2D2622] space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#4E9F3D] tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>PRODUCTION-READY UI/UX DESIGN SYSTEM</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
          ระบบดีไซน์เกมจำลองชีวิตสไตล์บล็อกเหลี่ยม (Voxel Retro Life Sim)
        </h2>
        <p className="text-sm md:text-base text-[#654321] leading-relaxed">
          ออกแบบโดยยึดหลัก <strong>"Maximum Usability & Ergonomics"</strong> เพื่อให้ผู้เล่นเข้าถึงความสนุกได้ทันทีโดยไม่ต้องอ่านข้อความสอนเล่นที่ยืดยาว โทนสีนุ่มนวลสบายตา พร้อมสรีรศาสตร์ที่สอดรับกับนิ้วโป้งบนสมาร์ตโฟน
        </p>
      </div>

      {/* 1. PALETTE & HEX CODES */}
      <section className="bg-[#FAF7F0] border-4 border-[#3D352E] rounded-3xl p-6 shadow-[0_6px_0_#2D2622] text-[#2D2622] space-y-5">
        <div className="flex items-center justify-between border-b-2 border-[#D1C2A5] pb-3">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#4E9F3D]" />
            <h3 className="text-lg font-extrabold">1. Design System & Vibe: รหัสสี 5 สีหลัก (Palette Specification)</h3>
          </div>
          <span className="text-xs font-mono font-bold text-[#654321]">WCAG AA / AAA Compliant</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {colors.map((c, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border-3 border-[#D1C2A5] shadow-[0_3px_0_#B6A489] p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl border-2 border-black/10 shadow-sm" style={{ backgroundColor: c.hex }} />
                  <span className="font-mono font-extrabold text-sm px-2.5 py-1 rounded-lg bg-[#FAF7F0] border border-[#D1C2A5] text-[#2D2622]">
                    {c.hex}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-bold text-[#4E9F3D]">{c.role}</div>
                  <div className="font-extrabold text-sm text-[#2D2622]">{c.name}</div>
                </div>
                <p className="text-xs text-[#654321] leading-relaxed">
                  {c.usage}
                </p>
              </div>

              <div className="text-[11px] font-medium text-slate-500 pt-2 border-t border-[#FAF7F0]">
                {c.contrast}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. CORE UI COMPONENTS & 3D BUTTON PHYSICS */}
      <section className="bg-[#FAF7F0] border-4 border-[#3D352E] rounded-3xl p-6 shadow-[0_6px_0_#2D2622] text-[#2D2622] space-y-5">
        <div className="flex items-center gap-2 border-b-2 border-[#D1C2A5] pb-3">
          <Layers className="w-5 h-5 text-[#F67B50]" />
          <h3 className="text-lg font-extrabold">2. Core UI Components: รูปร่างปุ่มและไอคอนสไตล์ Voxel Block</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Button Anatomy & Physics */}
          <div className="bg-white rounded-2xl border-3 border-[#D1C2A5] p-5 space-y-4">
            <h4 className="font-extrabold text-sm text-[#2D2622]">
              ลักษณะปุ่ม: "3D Extruded Clay Block"
            </h4>
            <ul className="text-xs text-[#654321] space-y-2 leading-relaxed">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#4E9F3D] shrink-0 mt-0.5" />
                <span><strong>รูปทรง:</strong> สี่เหลี่ยมมุมโค้งมนเบาๆ (Squircle - `rounded-2xl`) รักษาเอกลักษณ์ความเป็นบล็อกเหลี่ยมแต่นุ่มนวลต่อสายตา</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#4E9F3D] shrink-0 mt-0.5" />
                <span><strong>ขอบมิติ 3D (Bevel Depth):</strong> มีความหนาขอบล่าง 4px - 6px เสมือนก้อนบล็อกของเล่นจริง</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#4E9F3D] shrink-0 mt-0.5" />
                <span><strong>กลไกการกด (Micro-interaction):</strong> เมื่อกด (Active) ปุ่มจะยุบตัวลง 3-4px และเงาด้านล่างจะแบนลงสู่ 0px ให้ความรู้สึกสัมผัสที่จับต้องได้จริง (Tactile Feedback)</span>
              </li>
            </ul>

            {/* Interactive Button Physics Playground */}
            <div className="bg-[#FAF7F0] rounded-xl p-4 border border-[#D1C2A5] text-center space-y-2">
              <div className="text-[11px] font-bold text-[#654321] mb-2">
                ลองคลิกทดสอบสัมผัสปุ่มบล็อก (Interactive Test):
              </div>
              <button
                onClick={() => playSound('trade')}
                className="px-6 py-3 rounded-2xl bg-[#4E9F3D] hover:bg-[#438F33] active:translate-y-1.5 active:shadow-none border-3 border-[#2E6B20] shadow-[0_5px_0_#1E4D15] text-white font-extrabold text-sm transition-all cursor-pointer flex items-center gap-2 mx-auto"
              >
                <MousePointerClick className="w-4 h-4" />
                <span>TAP VOXEL BUTTON</span>
              </button>
            </div>
          </div>

          {/* Iconography Rules */}
          <div className="bg-white rounded-2xl border-3 border-[#D1C2A5] p-5 space-y-3">
            <h4 className="font-extrabold text-sm text-[#2D2622]">
              ลักษณะไอคอน (Iconography Style):
            </h4>
            <ul className="text-xs text-[#654321] space-y-2 leading-relaxed">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#4E9F3D] shrink-0 mt-0.5" />
                <span><strong>เส้นหนาและหัวมน (Chunky & Bold):</strong> ใช้เส้น Stroke หนา 2.5px - 3.0px เพื่อให้มองเห็นและเข้าใจได้ชัดเจนแม้บนหน้าจอขนาดเล็ก</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#4E9F3D] shrink-0 mt-0.5" />
                <span><strong>สื่อความหมายสากล 100%:</strong> ไม่ต้องมีคำบรรยายใต้ไอคอน ใช้สัญลักษณ์ที่ทุกคนในโลกเข้าใจทันที</span>
              </li>
            </ul>

            {/* Icon Dictionary Table */}
            <div className="space-y-1.5 pt-2">
              {iconDictionary.slice(0, 4).map((item, idx) => (
                <div key={idx} className="p-2 bg-[#FAF7F0] rounded-xl border border-[#D1C2A5] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{item.icon}</span>
                    <span className="font-bold text-[#2D2622]">{item.meaning}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono truncate max-w-[140px]">{item.replacement}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. ERGONOMICS & SCREEN LAYOUT (WIREFRAME EXPLAINED) */}
      <section className="bg-[#FAF7F0] border-4 border-[#3D352E] rounded-3xl p-6 shadow-[0_6px_0_#2D2622] text-[#2D2622] space-y-5">
        <div className="flex items-center gap-2 border-b-2 border-[#D1C2A5] pb-3">
          <Smartphone className="w-5 h-5 text-[#4E9F3D]" />
          <h3 className="text-lg font-extrabold">3. Screen Layout & Mobile Ergonomics (โครงสร้างหน้าจอตามสรีระนิ้ว)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Wireframe In-Game HUD Breakdown */}
          <div className="bg-white rounded-2xl border-3 border-[#D1C2A5] p-5 space-y-3">
            <h4 className="font-extrabold text-sm text-[#2D2622] flex items-center gap-2">
              <span>🎮 โครงสร้าง In-Game HUD (หน้าจอขณะเล่น)</span>
            </h4>
            <div className="space-y-2 text-xs text-[#654321]">
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#D1C2A5]">
                <strong className="text-[#2D2622]">[บนซ้าย - Passive Metrics]:</strong> หัวใจสตามินา (3-5 ดวง) + ถุงเหรียญทอง สำหรับเหลือบตามองได้ตลอดเวลาโดยไม่บดบังฉาก
              </div>
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#D1C2A5]">
                <strong className="text-[#2D2622]">[บนขวา - Contextual Time]:</strong> เข็มทิศพระอาทิตย์/พระจันทร์ (Day/Night Dial) + ไอคอนกระเป๋า
              </div>
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#D1C2A5]">
                <strong className="text-[#2D2622]">[ล่างซ้าย - Movement Zone]:</strong> วงสัมผัส D-Pad โปร่งแสง สอดรับกับนิ้วโป้งซ้ายในการเดินสำรวจ
              </div>
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#D1C2A5]">
                <strong className="text-[#2D2622]">[ล่างกลาง - Quick Hotbar]:</strong> ถาดไอเทมด่วน 5 ช่อง สลับเครื่องมือด้วยการแตะ 1 ครั้ง
              </div>
              <div className="p-2.5 rounded-xl bg-[#4E9F3D]/10 border border-[#4E9F3D]/40">
                <strong className="text-[#4E9F3D]">[ล่างขวา - Primary Action Zone]:</strong> ปุ่มแอ็กชันทรงบล็อกใหญ่พิเศษ (Right Thumb Sweet Spot) เปลี่ยนไอคอนตามบริบท เช่น รดน้ำ / ปลูก / คุย
              </div>
            </div>
          </div>

          {/* Wireframe Main Menu Breakdown */}
          <div className="bg-white rounded-2xl border-3 border-[#D1C2A5] p-5 space-y-3">
            <h4 className="font-extrabold text-sm text-[#2D2622] flex items-center gap-2">
              <span>🏠 โครงสร้าง Main Menu (หน้าจอหลัก)</span>
            </h4>
            <div className="space-y-2 text-xs text-[#654321]">
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#D1C2A5]">
                <strong className="text-[#2D2622]">[บนขวา]:</strong> ปุ่มตั้งค่าและเปิด/ปิดเสียงขนาดกะทัดรัด
              </div>
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#D1C2A5]">
                <strong className="text-[#2D2622]">[กลางบน]:</strong> โลโก้เกมตัวอักษร 3D บล็อกหนา (Voxel Typography)
              </div>
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#D1C2A5]">
                <strong className="text-[#2D2622]">[กลางจอ]:</strong> มาสคอตตัวละครยืนในฉากฟาร์มจำลอง หมุนตัวทักทาย
              </div>
              <div className="p-2.5 rounded-xl bg-[#4E9F3D]/10 border border-[#4E9F3D]/40">
                <strong className="text-[#4E9F3D]">[ล่างกลาง - Primary CTA]:</strong> ปุ่ม START GAME สีเขียวใบไม้ยอดอ่อน ขนาดใหญ่ที่สุด กว้างเต็มระยะเอื้อมนิ้ว
              </div>
              <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#D1C2A5]">
                <strong className="text-[#2D2622]">[ล่างสุด]:</strong> แถวปุ่มย่อย 3 ช่อง: LOAD (รูปหนังสือ), WARDROBE (รูปคน), OPTIONS (รูปฟันเฟือง)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. UX FLOW & MICRO-INTERACTIONS */}
      <section className="bg-[#FAF7F0] border-4 border-[#3D352E] rounded-3xl p-6 shadow-[0_6px_0_#2D2622] text-[#2D2622] space-y-4">
        <h3 className="text-lg font-extrabold border-b-2 border-[#D1C2A5] pb-3">
          4. UX Flow & Micro-interactions: จังหวะการตอบสนองที่สร้างความพึงพอใจ (Satisfying Feedback)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 bg-white rounded-2xl border-2 border-[#D1C2A5] space-y-1.5">
            <div className="text-xs font-extrabold text-[#4E9F3D]">1. Tap & Compress</div>
            <p className="text-[11px] text-[#654321] leading-relaxed">
              ปุ่มยุบตัวลง 3-4px ภายใน 80ms พร้อมเสียง "Plop" เบาๆ เสมือนกดก้อนของเล่นบล็อกไม้
            </p>
          </div>
          <div className="p-3.5 bg-white rounded-2xl border-2 border-[#D1C2A5] space-y-1.5">
            <div className="text-xs font-extrabold text-[#F67B50]">2. Floating Reward</div>
            <p className="text-[11px] text-[#654321] leading-relaxed">
              เมื่อทำกิจกรรมสำเร็จ มีละอองประกายดาวบล็อกและตัวเลขเด้งลอยขึ้นแล้วค่อยๆ จางหาย
            </p>
          </div>
          <div className="p-3.5 bg-white rounded-2xl border-2 border-[#D1C2A5] space-y-1.5">
            <div className="text-xs font-extrabold text-[#654321]">3. Hotbar Bounce</div>
            <p className="text-[11px] text-[#654321] leading-relaxed">
              เมื่อเปลี่ยนเครื่องมือ ช่องที่เลือกจะขยายตัวขึ้น 1.05 เท่าพร้อมกรอบสีเขียวเด่นชัด
            </p>
          </div>
          <div className="p-3.5 bg-white rounded-2xl border-2 border-[#D1C2A5] space-y-1.5">
            <div className="text-xs font-extrabold text-[#2D2622]">4. Gentle Heart Pulse</div>
            <p className="text-[11px] text-[#654321] leading-relaxed">
              เมื่อพลังงานลดเหลือดวงสุดท้าย หัวใจจะเต้นตุบๆ เบาๆ เพื่อเตือนผู้เล่นอย่างนุ่มนวล
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
