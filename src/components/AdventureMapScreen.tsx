import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Lock,
  Play,
  SlidersHorizontal,
  Star,
  Trophy,
} from 'lucide-react';
import {
  DEFAULT_BACKGROUNDS,
  getModeTotalStars,
  isModeCompleted,
  MASCOT_SPRITES,
  MODE_INFO,
  STAGES,
} from '../data/gameData';
import { CustomAssetMap, GameMode, SavedState, StageConfig } from '../types/game';
import { audioEngine } from '../utils/audioEngine';
import { SpriteImage } from './SpriteImage';

interface AdventureMapScreenProps {
  savedState: SavedState;
  customAssets: CustomAssetMap;
  onStartStage: (stage: StageConfig) => void;
  onChangeMode: () => void;
  onOpenVocabulary: () => void;
  onOpenFinalReward: () => void;
  onBackHome: () => void;
}

export const AdventureMapScreen: React.FC<AdventureMapScreenProps> = ({
  savedState,
  customAssets,
  onStartStage,
  onChangeMode,
  onOpenVocabulary,
  onOpenFinalReward,
  onBackHome,
}) => {
  const mode: GameMode = savedState.selectedMode;
  const modeInfo = MODE_INFO[mode];
  const modeProg = savedState.progress[mode];
  const totalStars = getModeTotalStars(savedState, mode);
  const allCompleted = isModeCompleted(savedState, mode);
  const unlockAll = savedState.teacher.unlockAllLevels;

  const isStageUnlocked = (stageId: number) =>
    unlockAll || stageId <= (modeProg?.unlockedLevel || 1);

  const bgUrl = customAssets['bg_welcome'] || DEFAULT_BACKGROUNDS.welcome;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col">
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${bgUrl}")` }}
      />
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,32,68,0.74) 0%, rgba(16,28,56,0.82) 100%)',
        }}
      />

      {/* Top Header */}
      <header className="relative z-20 safe-top safe-x mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onBackHome();
            }}
            className="btn-3d-blue flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-bold whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>หน้าแรก</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onChangeMode();
            }}
            className="btn-3d-lavender flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-bold whitespace-nowrap"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>เปลี่ยนโหมด</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onOpenVocabulary();
            }}
            className="btn-3d-mint flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-bold whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">คลังคำศัพท์</span>
          </button>

          <div className="flex items-center gap-2 rounded-full bg-[#172C52]/90 px-4 py-2 border-2 border-[#EFCB80] shadow-lg">
            <Star className="h-5 w-5 fill-[#F8C94C] text-[#F8C94C]" />
            <span className="font-display text-sm sm:text-base font-bold text-[#F8FBFF] tabular-nums">
              {totalStars} / 18
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-10 pt-1 sm:px-6">
        {/* Map Title & Progress Banner */}
        <div className="mb-5 flex flex-col items-center justify-between gap-3 rounded-3xl bg-[#172C52]/80 px-5 py-4 border-2 border-[#EFCB80]/70 shadow-xl md:flex-row">
          <div>
            <p className="text-xs font-semibold text-[#8DD5F5]">
              โหมดที่เลือก: {modeInfo.titleEn} · {modeInfo.titleTh}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FFFDF7]">
              Adventure Map · แผนที่ผจญภัย 6 ดินแดน
            </h1>
          </div>

          <div className="flex w-full flex-col gap-1.5 md:w-72">
            <div className="flex items-center justify-between text-xs text-[#D7EBFF]">
              <span>ความคืบหน้าดวงดาว</span>
              <span className="font-bold text-[#EFCB80] tabular-nums">
                {Math.round((totalStars / 18) * 100)}% ({totalStars}/18 ดวง)
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#0E1E3C] border border-[#EFCB80]/40">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8DD5F5] via-[#EFCB80] to-[#F4BFD1] transition-all duration-500"
                style={{ width: `${(totalStars / 18) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Final Reward Banner when all 6 stages cleared */}
        {allCompleted && (
          <div className="mb-5 flex flex-col items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-[#2D407A]/95 via-[#433A85]/95 to-[#2D407A]/95 p-4 sm:px-6 border-2 border-[#EFCB80] shadow-xl sm:flex-row animate-pop-in">
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 shrink-0">
                <SpriteImage
                  assetId={MASCOT_SPRITES.trophy.assetId}
                  src={MASCOT_SPRITES.trophy.image}
                  alt="Champion Trophy"
                  customAssets={customAssets}
                />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#FFF5CF]">
                  พิชิตครบทั้ง 6 ด่านแล้ว!
                </h2>
                <p className="text-xs sm:text-sm text-[#E0EEFF]">
                  รับถ้วยรางวัลและใบประกาศนียบัตร Christmas Memory Champion ได้เลย!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.playVictory();
                onOpenFinalReward();
              }}
              className="btn-3d-gold flex min-h-[46px] shrink-0 items-center gap-2 rounded-full px-5 py-2 text-sm font-bold"
            >
              <Trophy className="h-4 w-4" />
              <span>รับใบประกาศนียบัตร</span>
            </button>
          </div>
        )}

        {/* Desktop Interactive Winding Map Path */}
        <div className="relative hidden lg:block w-full min-h-[470px] rounded-[2rem] border-2 border-[#EFCB80]/70 bg-[#132448]/70 shadow-2xl overflow-hidden p-4">
          {/* Glowing Winding Magic Path SVG */}
          <svg
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <filter id="pathGlow">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M 140 370 C 210 350, 240 250, 310 250 C 390 250, 400 365, 470 365 C 540 365, 555 220, 620 220 C 695 220, 705 330, 770 330 C 835 330, 845 190, 880 155"
              fill="none"
              stroke="rgba(239, 203, 128, 0.32)"
              strokeWidth="18"
              strokeLinecap="round"
              filter="url(#pathGlow)"
            />
            <path
              d="M 140 370 C 210 350, 240 250, 310 250 C 390 250, 400 365, 470 365 C 540 365, 555 220, 620 220 C 695 220, 705 330, 770 330 C 835 330, 845 190, 880 155"
              fill="none"
              stroke="#FDE6A1"
              strokeWidth="5"
              strokeDasharray="12 10"
              strokeLinecap="round"
            />
          </svg>

          {STAGES.map((stage) => {
            const unlocked = isStageUnlocked(stage.id);
            const record = modeProg?.levels[stage.id];
            const bestStars = record?.bestStars || 0;
            const mascot = MASCOT_SPRITES[stage.mascotId];
            const secondMascot = stage.secondaryMascotId
              ? MASCOT_SPRITES[stage.secondaryMascotId]
              : null;

            return (
              <button
                key={stage.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  audioEngine.playClick();
                  onStartStage(stage);
                }}
                style={{
                  left: `${stage.mapPos.x}%`,
                  top: `${stage.mapPos.y}%`,
                }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex w-44 flex-col items-center rounded-3xl p-2.5 text-center transition-transform duration-200 ${
                  unlocked
                    ? 'cursor-pointer hover:scale-105 hover:z-30'
                    : 'cursor-not-allowed opacity-75'
                }`}
              >
                {/* Mascot + Circular Stage Frame */}
                <div
                  className={`relative mb-1.5 flex h-24 w-24 items-center justify-center rounded-full border-[3px] shadow-xl overflow-hidden ${
                    unlocked
                      ? 'border-[#EFCB80] bg-gradient-to-b from-[#25447B] to-[#172C52]'
                      : 'border-slate-400/60 bg-slate-800/80 grayscale'
                  }`}
                >
                  <img
                    src={customAssets[stage.backgroundAssetId] || stage.defaultBackground}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover opacity-55"
                  />
                  <div className="relative z-10 flex items-center justify-center h-20 w-20">
                    <SpriteImage
                      assetId={mascot.assetId}
                      src={mascot.image}
                      alt={stage.mascotNameEn}
                      customAssets={customAssets}
                      className={
                        secondMascot
                          ? 'h-16 w-14 object-contain drop-shadow'
                          : 'h-20 w-20 object-contain drop-shadow'
                      }
                    />
                    {secondMascot && (
                      <SpriteImage
                        assetId={secondMascot.assetId}
                        src={secondMascot.image}
                        alt="Snow Fox"
                        customAssets={customAssets}
                        className="h-14 w-12 -ml-3 object-contain drop-shadow"
                      />
                    )}
                  </div>
                  {!unlocked && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0D1A34]/65">
                      <Lock className="h-8 w-8 text-[#EFCB80]" />
                    </div>
                  )}
                  <span className="absolute top-1 left-1 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-[#172C52] text-xs font-bold text-[#EFCB80] border border-[#EFCB80]">
                    {stage.id}
                  </span>
                </div>

                {/* Stage Label Card */}
                <div className="w-full rounded-2xl bg-[#172C52]/92 px-2.5 py-2 border border-[#EFCB80]/75 shadow-lg">
                  <div className="mb-1 flex items-center justify-center gap-1">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`h-4 w-4 ${
                          n <= bestStars
                            ? 'fill-[#F8C94C] text-[#F8C94C]'
                            : 'text-slate-500/70'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="font-display text-xs font-bold text-[#FFFDF7] leading-tight truncate">
                    {stage.nameEn}
                  </p>
                  <p className="text-[11px] text-[#8DD5F5] truncate">
                    {stage.nameTh} · {stage.pairs} คู่
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Responsive Card Grid (Mobile & Tablet, plus quick detail cards below desktop map) */}
        <div className="mt-0 lg:mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STAGES.map((stage) => {
            const unlocked = isStageUnlocked(stage.id);
            const record = modeProg?.levels[stage.id];
            const bestStars = record?.bestStars || 0;
            const mascot = MASCOT_SPRITES[stage.mascotId];
            const secondMascot = stage.secondaryMascotId
              ? MASCOT_SPRITES[stage.secondaryMascotId]
              : null;

            return (
              <div
                key={stage.id}
                className={`relative overflow-hidden rounded-3xl border-2 transition-transform duration-200 ${
                  unlocked
                    ? 'border-[#EFCB80]/80 bg-[#172C52]/88 shadow-xl hover:-translate-y-1'
                    : 'border-slate-500/40 bg-[#12203E]/75 opacity-80'
                }`}
              >
                {/* Stage Scene Header */}
                <div className="relative h-32 w-full overflow-hidden">
                  <img
                    src={customAssets[stage.backgroundAssetId] || stage.defaultBackground}
                    alt={stage.nameEn}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover ${unlocked ? '' : 'grayscale opacity-50'}`}
                  />
                  <div
                    className="absolute inset-0"
                    style={{ background: stage.ambientGradient }}
                  />
                  <div className="absolute top-2.5 left-3 rounded-full bg-[#172C52]/90 px-3 py-1 text-xs font-bold text-[#EFCB80] border border-[#EFCB80]/70">
                    ด่านที่ {stage.id} · {stage.pairs} คู่ ({stage.pairs * 2} ใบ)
                  </div>

                  {/* Mascot Avatar */}
                  <div className="absolute right-2 bottom-1 flex items-end">
                    <div className="h-24 w-24 drop-shadow-[0_6px_12px_rgba(0,0,0,0.55)]">
                      <SpriteImage
                        assetId={mascot.assetId}
                        src={mascot.image}
                        alt={stage.mascotNameEn}
                        customAssets={customAssets}
                      />
                    </div>
                    {secondMascot && (
                      <div className="h-18 w-18 -ml-6 drop-shadow-[0_6px_12px_rgba(0,0,0,0.55)]">
                        <SpriteImage
                          assetId={secondMascot.assetId}
                          src={secondMascot.image}
                          alt="Snow Fox"
                          customAssets={customAssets}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Stage Details */}
                <div className="p-4">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#FFFDF7]">
                        {stage.nameEn}
                      </h3>
                      <p className="text-xs font-medium text-[#8DD5F5]">
                        {stage.nameTh} — {stage.sceneDescTh}
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0 pt-0.5">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`h-4 w-4 ${
                            n <= bestStars
                              ? 'fill-[#F8C94C] text-[#F8C94C]'
                              : 'text-slate-500/70'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mb-3 flex items-center justify-between text-xs text-[#C7DDF6]">
                    <span>ผู้ดูแล: {stage.mascotNameTh}</span>
                    {record ? (
                      <span className="tabular-nums text-[#EFCB80]">
                        สูงสุด {record.bestScore} คะแนน
                      </span>
                    ) : (
                      <span>ยังไม่เคยผ่าน</span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      audioEngine.playClick();
                      onStartStage(stage);
                    }}
                    className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${
                      unlocked ? 'btn-3d-blue' : 'bg-slate-700/70 text-slate-300 cursor-not-allowed'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <Play className="h-4 w-4 fill-current" />
                        <span>{bestStars > 0 ? 'เล่นอีกครั้ง' : 'เริ่มด่านนี้'}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        <span>ผ่านด่านที่ {stage.id - 1} เพื่อปลดล็อก</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};
