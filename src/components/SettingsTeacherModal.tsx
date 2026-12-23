import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  GraduationCap,
  Image as ImageIcon,
  Music,
  Sliders,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { formatTime, getModeTotalStars, MODE_INFO } from '../data/gameData';
import {
  GameMode,
  SavedState,
  SoundSettings,
  TeacherSettings,
} from '../types/game';
import { audioEngine } from '../utils/audioEngine';
import { downloadTextFile, exportHistoryToCsv } from '../utils/storage';

interface SettingsTeacherModalProps {
  savedState: SavedState;
  onUpdateSound: (sound: SoundSettings) => void;
  onUpdateTeacher: (teacher: TeacherSettings) => void;
  onClearStats: () => void;
  onOpenAssetManager: () => void;
  onClose: () => void;
}

export const SettingsTeacherModal: React.FC<SettingsTeacherModalProps> = ({
  savedState,
  onUpdateSound,
  onUpdateTeacher,
  onClearStats,
  onOpenAssetManager,
  onClose,
}) => {
  const [tab, setTab] = useState<'sound' | 'teacher' | 'stats'>('sound');
  const [confirmClear, setConfirmClear] = useState(false);

  const { sound, teacher, history } = savedState;

  const toggleSound = (key: keyof SoundSettings) => {
    audioEngine.unlock();
    const next = { ...sound, [key]: !sound[key] };
    onUpdateSound(next);
    audioEngine.playClick();
  };

  const toggleTeacher = (key: keyof TeacherSettings) => {
    audioEngine.playClick();
    onUpdateTeacher({
      ...teacher,
      [key]: !teacher[key],
    });
  };

  const handleExportCsv = () => {
    audioEngine.playClick();
    const csv = exportHistoryToCsv(history);
    downloadTextFile(
      `merry-match-quest-history-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ตั้งค่าและโหมดคุณครู"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#09152E]/80 p-3 sm:p-4 backdrop-blur-sm"
    >
      <div className="ice-panel animate-pop-in relative my-auto flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] text-[#172C52]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#172C52]/10 bg-white/60 px-5 py-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#172C52]">
              Settings &amp; Teacher Mode
            </h2>
            <p className="text-xs text-[#4A5E8A]">
              ตั้งค่าเสียง การสอนในห้องเรียน และสถิติบนอุปกรณ์นี้
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            aria-label="ปิดหน้าต่างตั้งค่า"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#172C52] border border-[#EFCB80] hover:bg-[#FFF9E8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1.5 border-b border-[#172C52]/10 bg-white/40 px-4 py-2.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setTab('sound');
            }}
            className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
              tab === 'sound'
                ? 'bg-[#172C52] text-[#FFFDF7]'
                : 'bg-white/75 text-[#34476E] hover:bg-white'
            }`}
          >
            <Volume2 className="h-4 w-4" />
            <span>ตั้งค่าเสียง</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setTab('teacher');
            }}
            className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
              tab === 'teacher'
                ? 'bg-[#172C52] text-[#FFFDF7]'
                : 'bg-white/75 text-[#34476E] hover:bg-white'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            <span>โหมดคุณครู</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setTab('stats');
            }}
            className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
              tab === 'stats'
                ? 'bg-[#172C52] text-[#FFFDF7]'
                : 'bg-white/75 text-[#34476E] hover:bg-white'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>สถิติและประวัติ ({history.length})</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* TAB 1: SOUND CONTROLS */}
          {tab === 'sound' && (
            <div className="space-y-3">
              {[
                {
                  key: 'masterMuted' as const,
                  invert: true,
                  icon: <Volume2 className="h-5 w-5 text-[#3AA3E8]" />,
                  title: 'เปิดเสียงทั้งหมด (Master Audio)',
                  desc: 'ควบคุมเสียงเพลง เอฟเฟกต์ และเสียงอ่านคำศัพท์ทั้งหมด',
                },
                {
                  key: 'bgmEnabled' as const,
                  invert: false,
                  icon: <Music className="h-5 w-5 text-[#8A68D6]" />,
                  title: 'เพลงพื้นหลัง (Christmas Magical Bells)',
                  desc: 'ทำนองบรรเลงกระดิ่งคริสต์มาสฟังสบายระหว่างเล่น',
                },
                {
                  key: 'sfxEnabled' as const,
                  invert: false,
                  icon: <Sparkles className="h-5 w-5 text-[#D8941B]" />,
                  title: 'เสียงเอฟเฟกต์ (Sound Effects)',
                  desc: 'เสียงเปิดการ์ด เสียงกระดิ่งจับคู่ถูก Combo และฉลองชัยชนะ',
                },
                {
                  key: 'speechEnabled' as const,
                  invert: false,
                  icon: <Sliders className="h-5 w-5 text-[#3B9A88]" />,
                  title: 'เสียงอ่านคำศัพท์ภาษาอังกฤษ (Pronunciation)',
                  desc: 'อ่านออกเสียงคำศัพท์ภาษาอังกฤษชัดเจนเหมาะสำหรับเด็ก',
                },
              ].map((item) => {
                const isOn = item.invert ? !sound[item.key] : sound[item.key];
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 rounded-2xl bg-white/85 p-4 border border-[#EFCB80]/60"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 rounded-xl bg-[#F0F6FF] p-2">
                        {item.icon}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#172C52]">{item.title}</p>
                        <p className="text-xs text-[#4F648D]">{item.desc}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isOn}
                      onClick={() => toggleSound(item.key)}
                      className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${
                        isOn ? 'bg-[#3AA3E8]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`block h-6 w-6 translate-y-0 rounded-full bg-white shadow transition-transform ${
                          isOn ? 'translate-x-7' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.speakWord('Merry Christmas! Let us learn English words!', true);
                  }}
                  className="btn-3d-mint flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-bold"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>ทดสอบเสียงอ่านภาษาอังกฤษ</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: TEACHER MODE */}
          {tab === 'teacher' && (
            <div className="space-y-3">
              {[
                {
                  key: 'unlockAllLevels' as const,
                  title: 'ปลดล็อกให้เล่นได้ทุกด่านทันที',
                  desc: 'ปิดไว้เพื่อให้นักเรียนเล่นปลดล็อกตามลำดับด่าน 1 → 6',
                },
                {
                  key: 'timerEnabled' as const,
                  title: 'แสดงตัวจับเวลาขณะเล่น',
                  desc: 'ปิดได้หากต้องการให้ห้องเรียนเล่นแบบผ่อนคลายไม่เห็นเวลา',
                },
                {
                  key: 'hintsEnabled' as const,
                  title: 'เปิดใช้งานระบบคำใบ้ (Hint)',
                  desc: 'อนุญาตให้กดเปิดดูการ์ดชั่วคราวได้ 2 ครั้งต่อด่าน',
                },
                {
                  key: 'showWordUnderImage' as const,
                  title: 'แสดงคำศัพท์ภาษาอังกฤษใต้ภาพ (โหมด Picture Match)',
                  desc: 'ปิดได้หากต้องการฝึกจำภาพล้วนโดยไม่แสดงตัวอักษรใต้ภาพ',
                },
                {
                  key: 'autoSpeak' as const,
                  title: 'อ่านออกเสียงคำศัพท์อัตโนมัติเมื่อจับคู่สำเร็จ',
                  desc: 'ออกเสียงคำภาษาอังกฤษทุกครั้งที่นักเรียนจับคู่ถูกต้อง',
                },
              ].map((item) => {
                const isOn = Boolean(teacher[item.key]);
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 rounded-2xl bg-white/85 p-3.5 border border-[#EFCB80]/60"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#172C52]">{item.title}</p>
                      <p className="text-xs text-[#4F648D]">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isOn}
                      onClick={() => toggleTeacher(item.key)}
                      className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${
                        isOn ? 'bg-[#7A5CD1]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`block h-6 w-6 rounded-full bg-white shadow transition-transform ${
                          isOn ? 'translate-x-7' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}

              {/* Preview Seconds Slider (0-10s) */}
              <div className="rounded-2xl bg-white/85 p-4 border border-[#EFCB80]/60">
                <div className="flex items-center justify-between text-sm font-bold text-[#172C52]">
                  <label htmlFor="preview-seconds-range">
                    เวลาแสดงการ์ดให้จดจำก่อนเริ่มเกม
                  </label>
                  <span className="font-display text-lg text-[#3AA3E8] tabular-nums">
                    {teacher.previewSeconds} วินาที
                  </span>
                </div>
                <input
                  id="preview-seconds-range"
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={teacher.previewSeconds}
                  onChange={(e) =>
                    onUpdateTeacher({
                      ...teacher,
                      previewSeconds: Number(e.target.value),
                    })
                  }
                  className="mt-2 w-full accent-[#3AA3E8]"
                />
                <div className="flex justify-between text-[11px] text-[#5B6F96]">
                  <span>0 วินาที (ไม่แสดง)</span>
                  <span>3 วินาที (ค่าเริ่มต้น)</span>
                  <span>10 วินาที</span>
                </div>
              </div>

              {/* Default Mode Selector */}
              <div className="rounded-2xl bg-white/85 p-4 border border-[#EFCB80]/60">
                <p className="mb-2 text-sm font-bold text-[#172C52]">
                  โหมดการเล่นเริ่มต้นสำหรับห้องเรียน
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(['picture', 'word', 'bilingual'] as GameMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        onUpdateTeacher({ ...teacher, defaultMode: m });
                      }}
                      className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-bold border transition-colors ${
                        teacher.defaultMode === m
                          ? 'bg-[#172C52] text-white border-[#EFCB80]'
                          : 'bg-[#F5F9FF] text-[#2D4168] border-[#CBD8EC] hover:bg-white'
                      }`}
                    >
                      {MODE_INFO[m].titleEn}
                      <span className="block text-[11px] font-normal opacity-80">
                        {MODE_INFO[m].titleTh}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Asset Manager Launcher (Hidden from normal gameplay!) */}
              <div className="flex flex-col items-start justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#EEF4FF] to-[#F3EEFF] p-4 border-2 border-[#B8A6E8] sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-bold text-[#172C52]">
                    Asset Manager · ระบบจัดการรูปภาพและคำศัพท์
                  </p>
                  <p className="text-xs text-[#4A5E8A]">
                    อัปโหลดภาพ ครอปจาก Sprite Sheet เปลี่ยนฉากหลัง มาสคอต หรือเพิ่มคำศัพท์ใหม่
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    onOpenAssetManager();
                  }}
                  className="btn-3d-lavender flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-bold"
                >
                  <ImageIcon className="h-4 w-4" />
                  <span>เปิด Asset Manager</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: STATISTICS & HISTORY */}
          {tab === 'stats' && (
            <div className="space-y-4">
              {/* Per-mode Star Summary */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                {(['picture', 'word', 'bilingual'] as GameMode[]).map((m) => (
                  <div
                    key={m}
                    className="rounded-2xl bg-white/85 p-3 border border-[#EFCB80]/60"
                  >
                    <p className="text-xs font-bold text-[#4A5E8A]">
                      {MODE_INFO[m].titleEn}
                    </p>
                    <p className="font-display mt-1 text-2xl font-bold text-[#172C52] tabular-nums">
                      {getModeTotalStars(savedState, m)} / 18 ★
                    </p>
                  </div>
                ))}
              </div>

              {/* Action Row: Export CSV + Clear Stats */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={history.length === 0}
                  onClick={handleExportCsv}
                  className="btn-3d-blue flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-bold disabled:opacity-45"
                >
                  <Download className="h-4 w-4" />
                  <span>ส่งออกประวัติเป็น CSV</span>
                </button>

                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-full bg-rose-50 px-4 py-2 text-xs sm:text-sm font-bold text-rose-700 border border-rose-300 hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>ล้างสถิติทั้งหมด</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 rounded-2xl bg-rose-100 px-3 py-2 border border-rose-300">
                    <span className="text-xs font-bold text-rose-800">
                      ยืนยันการล้างข้อมูล?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        onClearStats();
                        setConfirmClear(false);
                      }}
                      className="rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      ลบเลย
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#172C52]"
                    >
                      ยกเลิก
                    </button>
                  </div>
                )}
              </div>

              {/* Recent History Table */}
              {history.length === 0 ? (
                <div className="rounded-2xl bg-white/75 p-6 text-center text-sm text-[#4F648D]">
                  ยังไม่มีประวัติการเล่นบนอุปกรณ์นี้
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl bg-white/90 border border-[#EFCB80]/60">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#EEF5FF] text-[#172C52]">
                      <tr>
                        <th className="px-3 py-2.5 font-bold">ผู้เล่น</th>
                        <th className="px-3 py-2.5 font-bold">โหมด / ด่าน</th>
                        <th className="px-3 py-2.5 font-bold text-right">คะแนน</th>
                        <th className="px-3 py-2.5 font-bold text-center">ดาว</th>
                        <th className="px-3 py-2.5 font-bold text-right">รอบ / เวลา</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80">
                      {history.slice(0, 30).map((row) => (
                        <tr key={row.id} className="hover:bg-[#F7FAFF]">
                          <td className="px-3 py-2 font-semibold text-[#172C52]">
                            {row.playerName || 'Guest'}
                          </td>
                          <td className="px-3 py-2 text-[#445982]">
                            {MODE_INFO[row.mode]?.titleEn} · ด่าน {row.stageId}
                          </td>
                          <td className="px-3 py-2 text-right font-bold tabular-nums text-[#172C52]">
                            {row.score}
                          </td>
                          <td className="px-3 py-2 text-center font-bold text-amber-600 tabular-nums">
                            {'★'.repeat(row.stars)}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums text-[#4F648D]">
                            {row.moves} รอบ · {formatTime(row.timeSeconds)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
