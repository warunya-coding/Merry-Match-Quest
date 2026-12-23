import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Lightbulb,
  Map,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import {
  formatTime,
  MASCOT_SPRITES,
  VICTORY_MESSAGES,
} from '../data/gameData';
import { CustomAssetMap, LevelRecord, RoundResult } from '../types/game';
import { audioEngine } from '../utils/audioEngine';
import { SpriteImage } from './SpriteImage';

interface VictoryModalProps {
  result: RoundResult;
  playerName: string;
  bestRecord?: LevelRecord;
  customAssets: CustomAssetMap;
  onNextLevel: () => void;
  onClaimReward: () => void;
  onPlayAgain: () => void;
  onReviewWords: () => void;
  onBackToMap: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  result,
  playerName,
  bestRecord,
  customAssets,
  onNextLevel,
  onClaimReward,
  onPlayAgain,
  onReviewWords,
  onBackToMap,
}) => {
  const cheerMessage = useMemo(
    () => VICTORY_MESSAGES[Math.floor(Math.random() * VICTORY_MESSAGES.length)],
    [result]
  );

  const isFinalStage = result.stage.id === 6;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ฉลองผ่านด่าน"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#09152E]/78 p-4 backdrop-blur-sm"
    >
      <div className="ice-panel animate-pop-in relative my-auto w-full max-w-lg rounded-[2.2rem] p-5 sm:p-7 text-center text-[#172C52]">
        {/* Frosty Elf holding glowing star */}
        <div className="relative mx-auto -mt-14 mb-2 h-32 w-32 sm:h-36 sm:w-36 drop-shadow-[0_12px_20px_rgba(12,24,52,0.45)]">
          <SpriteImage
            assetId={MASCOT_SPRITES.elf_star.assetId}
            src={MASCOT_SPRITES.elf_star.image}
            alt="Frosty Elf holding a Golden Star"
            customAssets={customAssets}
            className="animate-float-gentle h-full w-full object-contain"
          />
        </div>

        {/* Animated 1-3 Stars */}
        <div className="mb-2 flex items-center justify-center gap-2.5">
          {[1, 2, 3].map((n) => {
            const earned = n <= result.stars;
            return (
              <Star
                key={n}
                style={{ animationDelay: `${n * 140}ms` }}
                className={`h-11 w-11 sm:h-13 sm:w-13 ${
                  earned
                    ? 'animate-star-pop fill-[#F8C94C] text-[#C88816] drop-shadow-[0_4px_10px_rgba(248,201,76,0.7)]'
                    : 'text-[#B5C4DC]'
                }`}
              />
            );
          })}
        </div>

        <p className="text-xs font-bold uppercase tracking-wider text-[#6248A3]">
          Stage {result.stage.id} Cleared · {result.stage.nameTh}
        </p>
        <h2 className="font-display mt-1 text-2xl sm:text-3xl font-bold text-[#172C52]">
          {cheerMessage}
        </h2>
        <p className="mt-1 text-sm font-medium text-[#465B84]">
          ผู้เล่น:{' '}
          <strong className="text-[#172C52]">
            {playerName.trim() || 'นักผจญภัยตัวน้อย'}
          </strong>
          {result.isNewBestScore && (
            <span className="ml-2 font-bold text-[#C27808]">· สถิติคะแนนใหม่!</span>
          )}
        </p>

        {/* Summary Stats Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
          <div className="rounded-2xl bg-white/85 p-2.5 border border-[#EFCB80]/60">
            <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-[#5C6F94]">
              <Sparkles className="h-3.5 w-3.5 text-[#D8941B]" />
              <span>คะแนน</span>
            </div>
            <p className="font-display mt-0.5 text-xl font-bold text-[#172C52] tabular-nums">
              {result.score}
            </p>
          </div>

          <div className="rounded-2xl bg-white/85 p-2.5 border border-[#EFCB80]/60">
            <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-[#5C6F94]">
              <Clock className="h-3.5 w-3.5 text-[#3B82C4]" />
              <span>เวลา</span>
            </div>
            <p className="font-display mt-0.5 text-xl font-bold text-[#172C52] tabular-nums">
              {formatTime(result.timeSeconds)}
            </p>
          </div>

          <div className="rounded-2xl bg-white/85 p-2.5 border border-[#EFCB80]/60">
            <p className="text-[11px] font-semibold text-[#5C6F94]">จำนวนรอบ</p>
            <p className="font-display mt-0.5 text-xl font-bold text-[#172C52] tabular-nums">
              {result.moves}
            </p>
          </div>

          <div className="rounded-2xl bg-white/85 p-2.5 border border-[#EFCB80]/60">
            <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-[#5C6F94]">
              <Lightbulb className="h-3.5 w-3.5 text-[#8A5BC4]" />
              <span>คำใบ้</span>
            </div>
            <p className="font-display mt-0.5 text-xl font-bold text-[#172C52] tabular-nums">
              {result.hintsUsed}
            </p>
          </div>
        </div>

        {/* Best Record Footer */}
        {bestRecord && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-[#3C517A]">
            <span className="tabular-nums">
              สถิติสูงสุดด่านนี้: <strong>{bestRecord.bestScore}</strong> คะแนน
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              เวลาเร็วสุด:{' '}
              <strong>
                {bestRecord.bestTime !== null ? formatTime(bestRecord.bestTime) : '-'}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              ดาวสูงสุด: <strong>{bestRecord.bestStars}/3</strong>
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-5 flex flex-col gap-2.5">
          {isFinalStage ? (
            <button
              type="button"
              onClick={() => {
                audioEngine.playVictory();
                onClaimReward();
              }}
              className="btn-3d-gold flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base font-bold"
            >
              <Trophy className="h-5 w-5" />
              <span>CLAIM REWARD · รับถ้วยรางวัลและใบประกาศ</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                audioEngine.playUnlock();
                onNextLevel();
              }}
              className="btn-3d-blue flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base font-bold"
            >
              <span>NEXT LEVEL · ไปด่านที่ {result.stage.id + 1}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onPlayAgain();
              }}
              className="btn-3d-lavender flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs sm:text-sm font-bold"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span>PLAY AGAIN</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onReviewWords();
              }}
              className="btn-3d-mint flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs sm:text-sm font-bold"
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>REVIEW WORDS</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onBackToMap();
              }}
              className="btn-3d-blue flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs sm:text-sm font-bold"
            >
              <Map className="h-4 w-4 shrink-0" />
              <span>MAP</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
