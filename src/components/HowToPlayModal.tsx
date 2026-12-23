import React from 'react';
import {
  Keyboard,
  Lightbulb,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { MASCOT_SPRITES } from '../data/gameData';
import { CustomAssetMap } from '../types/game';
import { audioEngine } from '../utils/audioEngine';
import { SpriteImage } from './SpriteImage';

interface HowToPlayModalProps {
  customAssets: CustomAssetMap;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  customAssets,
  onClose,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="วิธีเล่นเกม Merry Match Quest"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0A1630]/78 p-4 backdrop-blur-sm"
    >
      <div className="ice-panel animate-pop-in relative my-auto w-full max-w-2xl rounded-[2rem] p-5 sm:p-7 text-[#172C52]">
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onClose();
          }}
          aria-label="ปิดหน้าต่างวิธีเล่น"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-[#172C52] border border-[#EFCB80] hover:bg-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header with Frosty Elf */}
        <div className="mb-5 flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
          <div className="h-24 w-24 shrink-0">
            <SpriteImage
              assetId={MASCOT_SPRITES.elf_wave.assetId}
              src={MASCOT_SPRITES.elf_wave.image}
              alt="Frosty Elf"
              customAssets={customAssets}
            />
          </div>
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#172C52]">
              How to Play · วิธีเล่น
            </h2>
            <p className="mt-1 text-sm text-[#3E537D]">
              ดวงดาวแห่งความทรงจำทั้ง 18 ดวงหายไป! มาช่วย <strong>Frosty Elf</strong> เดินทางผ่านดินแดนทั้ง 6 เพื่อจับคู่การ์ดคริสต์มาสกันเถอะ
            </p>
          </div>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
          <div className="rounded-2xl bg-white/85 p-3.5 border border-[#EFCB80]/60">
            <p className="font-bold text-[#172C52] flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#3AA3E8]" />
              1. จดจำและเปิดการ์ดทีละ 2 ใบ
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#455A82]">
              ก่อนเริ่มเกม การ์ดจะเปิดให้ดู 3 วินาที จากนั้นคว่ำลง แตะเปิดการ์ดทีละ 2 ใบเพื่อจับคู่ให้ถูกต้อง เกมไม่มีการหมดเวลาบังคับ!
            </p>
          </div>

          <div className="rounded-2xl bg-white/85 p-3.5 border border-[#EFCB80]/60">
            <p className="font-bold text-[#172C52] flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-[#F4B93D] text-[#D8941B]" />
              2. คะแนน Combo และดาว 1–3 ดวง
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#455A82]">
              จับคู่ถูก +100 คะแนน ถูกติดกันรับโบนัส +50 ต่อคู่! เปิดน้อยรอบจะได้ครบ 3 ดาว (สูงสุด 18 ดาวต่อโหมด)
            </p>
          </div>

          <div className="rounded-2xl bg-white/85 p-3.5 border border-[#EFCB80]/60">
            <p className="font-bold text-[#172C52] flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-[#8E65D6]" />
              3. ระบบคำใบ้ (Hint) 2 ครั้งต่อด่าน
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#455A82]">
              กดปุ่มคำใบ้เพื่อแอบดูการ์ดที่เหลือ 2 วินาที (ไม่นับรอบเพิ่ม แต่ลดโบนัสจบด่านครั้งละ 25 คะแนน และจำกัดดาวสูงสุดที่ 2 ดาว)
            </p>
          </div>

          <div className="rounded-2xl bg-white/85 p-3.5 border border-[#EFCB80]/60">
            <p className="font-bold text-[#172C52] flex items-center gap-1.5">
              <Volume2 className="h-4 w-4 text-[#399987]" />
              4. ฝึกออกเสียงภาษาอังกฤษ
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#455A82]">
              เมื่อจับคู่ถูก เกมจะอ่านออกเสียงคำศัพท์ภาษาอังกฤษให้ฟัง และกดปุ่มลำโพงบนการ์ดหรือในคลังคำศัพท์เพื่อฟังซ้ำได้ตลอดเวลา
            </p>
          </div>
        </div>

        {/* 3 Modes Quick Summary */}
        <div className="mt-3 rounded-2xl bg-[#EEF5FF] p-3.5 text-xs text-[#2B4068] border border-[#8DD5F5]/60">
          <p className="font-bold text-[#172C52] mb-1">3 โหมดการเล่น:</p>
          <p>
            <strong>Picture Match</strong> (ภาพเหมือน + คำศัพท์) ·{' '}
            <strong>Word Match</strong> (ภาพคู่กับคำอังกฤษ) ·{' '}
            <strong>Bilingual Match</strong> (คำอังกฤษคู่คำแปลไทย)
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 text-[#4A5E8A]">
            <Keyboard className="h-3.5 w-3.5 shrink-0" />
            <span>รองรับคีย์บอร์ด: กด Tab เพื่อเลือกการ์ด · Enter/Space เพื่อเปิด · Esc เพื่อหยุดชั่วคราว</span>
          </p>
        </div>

        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            className="btn-3d-blue min-h-[46px] rounded-full px-8 py-2 text-sm font-bold"
          >
            เข้าใจแล้ว! ไปลุยกันเลย
          </button>
        </div>
      </div>
    </div>
  );
};
