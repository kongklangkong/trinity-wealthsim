import React from 'react';
import { ShieldCheck, Lock, Database, CheckCircle2 } from 'lucide-react';
import { playSound } from '../utils/audio';

interface PdpaConsentModalProps {
  isOpen: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export const PdpaConsentModal: React.FC<PdpaConsentModalProps> = ({
  isOpen,
  onAccept,
  onDecline,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="retro-modal-enter bg-[#FDFBF7] border-2 border-[#C7BBA5] rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 retro-scanlines" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-100 border border-blue-300 text-blue-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-mono font-bold text-blue-700 tracking-wide">
                PDPA COMPLIANCE &amp; PILOT TELEMETRY NOTICE
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
                ขอความยินยอมเก็บข้อมูลพฤติกรรม (PDPA)
              </h2>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            เพื่อยกระดับความแม่นยำในการวิเคราะห์ความเสี่ยงเชิงพฤติกรรมและใช้รวบรวมสถิติทดสอบกับผู้ใช้งานจริง (Pilot Testing) ระบบขออนุญาตบันทึกข้อมูลแบบ <strong className="text-slate-900">ไม่ระบุตัวตน (Anonymized Telemetry)</strong> ดังนี้:
          </p>

          <div className="bg-white border border-[#E0D7C6] rounded-xl p-3.5 space-y-2.5 text-xs text-slate-700">
            <div className="flex items-start gap-2.5">
              <Database className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900">ข้อมูลที่บันทึก:</strong> สัดส่วนพอร์ตเริ่มต้น, เวลาที่ใช้ตัดสินใจในแต่ละรอบ (Decision Latency), คะแนนอคติ 4 มิติ, และ Max Drawdown
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900">การคุ้มครองข้อมูล:</strong> ไม่มีการเก็บเลขบัตรประชาชนหรือข้อมูลบัญชีธนาคารจริง และสามารถตรวจสอบ/ดาวน์โหลดเป็นไฟล์ CSV ได้ทันที
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onDecline();
              }}
              className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-[#F7F2E8] hover:bg-[#EDE4D3] rounded-xl border border-[#D8CEBB] transition-colors"
            >
              เล่นต่อโดยไม่บันทึกข้อมูล
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('trade');
                onAccept();
              }}
              className="w-full sm:flex-1 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>ยินยอมและเริ่มจำลองการลงทุน</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
