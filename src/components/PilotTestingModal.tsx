import React, { useState, useEffect } from 'react';
import {
  fetchPilotSessionsAndStats,
  downloadAdminPilotCSV
} from '../behaviorEngine.js';
import { playSound } from '../utils/audio';
import {
  X,
  Database,
  Download,
  RefreshCw,
  AlertTriangle,
  Lock,
  LogOut,
  ShieldCheck
} from 'lucide-react';

interface PilotTestingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ADMIN_SESSION_STORAGE_KEY = 'trinity_pilot_admin_key';

export const PilotTestingModal: React.FC<PilotTestingModalProps> = ({
  isOpen,
  onClose
}) => {
  const [adminKeyInput, setAdminKeyInput] = useState<string>('');
  const [activeAdminKey, setActiveAdminKey] = useState<string>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [sessions, setSessions] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({
    totalTesters: 0,
    riskMismatchCount: 0,
    riskMismatchRatePct: 0,
    criticalMismatchCount: 0,
    avgLossAversion: 0,
    avgDisposition: 0,
    avgPanic: 0,
    avgDiscipline: 0,
    avgMaxDrawdownPct: 0,
    avgDecisionLatencySec: 0
  });

  const authenticateAndLoad = async (keyToTry: string) => {
    if (!keyToTry.trim()) {
      setAuthError('กรุณากรอกรหัส Admin Key (PILOT_ADMIN_KEY ในไฟล์ .env)');
      return;
    }
    setLoading(true);
    setAuthError('');
    const res = await fetchPilotSessionsAndStats(keyToTry.trim());
    setLoading(false);

    if (!res.authorized) {
      setIsUnlocked(false);
      try {
        window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      } catch {
        // ignore
      }
      setAuthError(
        res.status === 503
          ? 'เซิร์ฟเวอร์ยังไม่ได้ตั้งค่า PILOT_ADMIN_KEY ใน .env'
          : 'รหัส Admin Key ไม่ถูกต้อง (401 Unauthorized)'
      );
      return;
    }

    setActiveAdminKey(keyToTry.trim());
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, keyToTry.trim());
    } catch {
      // ignore
    }
    setIsUnlocked(true);
    setSessions(res.sessions);
    setSummary(res.summary);
  };

  useEffect(() => {
    if (isOpen && activeAdminKey) {
      authenticateAndLoad(activeAdminKey);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleLogout = () => {
    playSound('click');
    setIsUnlocked(false);
    setActiveAdminKey('');
    setAdminKeyInput('');
    setSessions([]);
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleDownloadCsv = async () => {
    try {
      playSound('trade');
      await downloadAdminPilotCSV(activeAdminKey);
    } catch {
      setAuthError('ไม่สามารถดาวน์โหลด CSV ได้ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
    }
  };

  const realSessions = sessions.filter((s) => (s.sessionType || 'REAL_USER') === 'REAL_USER');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="retro-modal-enter bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl relative max-h-[92vh] overflow-y-auto text-slate-800">
        <button
          type="button"
          onClick={() => {
            playSound('click');
            onClose();
          }}
          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-[#0F2537] rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#0F2537] bg-slate-100 border border-slate-300 px-2.5 py-0.5 rounded-full">
              <Lock className="w-3.5 h-3.5 text-[#C8102E]" />
              <span>PRIVATE ADMIN · PILOT TESTING TELEMETRY</span>
            </div>
            <h2 className="text-xl font-extrabold text-[#0F2537] mt-1.5">
              {isUnlocked
                ? 'สรุปผลทดสอบจากผู้ใช้งานจริง (เฉพาะเจ้าของระบบ)'
                : 'ยืนยันตัวตนเพื่อดูข้อมูล Pilot Testing'}
            </h2>
          </div>

          {isUnlocked && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => authenticateAndLoad(activeAdminKey)}
                disabled={loading}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0F2537] border border-slate-300"
                title="รีเฟรชข้อมูลล่าสุด"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 border border-slate-300"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>ล็อกหน้าจอ</span>
              </button>
            </div>
          )}
        </div>

        {/* LOCKED STATE: Admin Passkey Gate */}
        {!isUnlocked ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              authenticateAndLoad(adminKeyInput);
            }}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#0F2537] shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600 leading-relaxed">
                ข้อมูลผลทดสอบของผู้ใช้ทั้งหมดถูกป้องกันด้วย <strong className="text-[#0F2537]">Admin Key (`PILOT_ADMIN_KEY`)</strong> บนเซิร์ฟเวอร์ ผู้ทดสอบทั่วไปจะไม่สามารถเปิดดูสถิติหรือดาวน์โหลดข้อมูลของผู้อื่นได้
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0F2537]">รหัสผ่าน Admin Key</label>
              <input
                type="password"
                value={adminKeyInput}
                onChange={(e) => {
                  setAdminKeyInput(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="กรอก PILOT_ADMIN_KEY จากไฟล์ .env"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-xl text-[#0F2537] focus:border-[#0F2537] focus:outline-none"
                autoFocus
              />
            </div>

            {authError && (
              <div className="text-xs text-[#C8102E] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#0F2537] hover:bg-[#173652] text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>{loading ? 'กำลังตรวจสอบ...' : 'ปลดล็อกดูข้อมูล Pilot Testing'}</span>
            </button>
          </form>
        ) : (
          <>
            {/* Aggregate KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-500">ผู้ทดสอบจริงสะสม</div>
                <div className="text-2xl font-mono font-extrabold text-[#0F2537] mt-0.5">
                  {summary.totalTesters} <span className="text-xs font-sans font-medium">คน</span>
                </div>
              </div>

              <div className="bg-red-50/70 border border-red-200 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-600">พบ Risk Mismatch</div>
                <div className="text-2xl font-mono font-extrabold text-[#C8102E] mt-0.5">
                  {summary.riskMismatchRatePct}%
                </div>
                <div className="text-[10px] text-slate-500">
                  ({summary.riskMismatchCount}/{summary.totalTesters} คน · ขั้นสูง {summary.criticalMismatchCount})
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-500">Panic / Loss Aversion เฉลี่ย</div>
                <div className="text-lg font-mono font-extrabold text-amber-700 mt-1">
                  {summary.avgPanic}% / {summary.avgLossAversion}%
                </div>
                <div className="text-[10px] text-slate-500">
                  Discipline เฉลี่ย: {summary.avgDiscipline}%
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <div className="text-[11px] text-slate-500">MDD &amp; เวลาคิดเฉลี่ย</div>
                <div className="text-lg font-mono font-extrabold text-blue-700 mt-1">
                  {summary.avgMaxDrawdownPct}%
                </div>
                <div className="text-[10px] text-slate-500">
                  Latency: {summary.avgDecisionLatencySec} วิ/รอบ
                </div>
              </div>
            </div>

            {/* Export All CSV Button */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0F2537] text-white rounded-xl p-4">
              <div className="flex items-start gap-2.5">
                <Database className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold">ดาวน์โหลดข้อมูลผู้ทดสอบทั้งหมดเป็นไฟล์ CSV</div>
                  <div className="text-[11px] text-slate-300">
                    ดึงข้อมูลจาก Server อย่างปลอดภัยด้วย Admin Key (รองรับเปิดใน Excel ทันที)
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={sessions.length === 0}
                onClick={handleDownloadCsv}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-600 disabled:text-slate-400 text-[#0F2537] text-xs font-extrabold flex items-center justify-center gap-2 shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Export All CSV ({sessions.length} แถว)</span>
              </button>
            </div>

            {/* Recent Real Tester Rows */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#0F2537]">
                บันทึกล่าสุด ({realSessions.length} ผู้ทดสอบจริง)
              </div>
              {realSessions.length === 0 ? (
                <div className="text-center py-6 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500">
                  ยังไม่มีข้อมูลผู้ทดสอบจริงที่เล่นครบ 5 ปี
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-600 text-[11px]">
                      <tr>
                        <th className="px-3 py-2">Session</th>
                        <th className="px-3 py-2">อาชีพ / อายุ</th>
                        <th className="px-3 py-2">Stated → Revealed</th>
                        <th className="px-3 py-2">Mismatch</th>
                        <th className="px-3 py-2">MDD</th>
                        <th className="px-3 py-2">Discipline</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {realSessions.slice(0, 20).map((s) => (
                        <tr key={s.sessionId}>
                          <td className="px-3 py-2 font-mono text-[11px] font-semibold text-[#0F2537]">
                            {s.sessionId}
                          </td>
                          <td className="px-3 py-2 text-slate-700">
                            {s.occupation} ({s.age ?? '-'})
                          </td>
                          <td className="px-3 py-2 font-mono">
                            {s.statedRiskLevel}/5 → <strong className="text-[#C8102E]">{s.revealedRiskLevel}/5</strong>
                          </td>
                          <td className="px-3 py-2">
                            {s.riskMismatchSeverity !== 'NONE' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 text-[#C8102E] font-bold text-[10px]">
                                <AlertTriangle className="w-3 h-3" />
                                {s.riskMismatchSeverity}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                                ALIGNED
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2 font-mono text-slate-700">{s.maxDrawdownPct}%</td>
                          <td className="px-3 py-2 font-mono font-bold text-emerald-700">{s.disciplineScore}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
