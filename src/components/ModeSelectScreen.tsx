import React from 'react';
import { ArrowLeft, CheckCircle2, Play, Sparkles, Star } from 'lucide-react';
import {
  DEFAULT_BACKGROUNDS,
  getModeTotalStars,
  MODE_INFO,
  STAGES,
} from '../data/gameData';
import { CustomAssetMap, GameMode, SavedState } from '../types/game';
import { audioEngine } from '../utils/audioEngine';
import { SpriteImage } from './SpriteImage';

interface ModeSelectScreenProps {
  savedState: SavedState;
  customAssets: CustomAssetMap;
  onSelectMode: (mode: GameMode) => void;
  onBack: () => void;
}

const MODES: GameMode[] = ['picture', 'word', 'bilingual'];

export const ModeSelectScreen: React.FC<ModeSelectScreenProps> = ({
  savedState,
  customAssets,
  onSelectMode,
  onBack,
}) => {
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
            'linear-gradient(180deg, rgba(16,32,68,0.72) 0%, rgba(16,30,60,0.84) 100%)',
        }}
      />

      {/* Top Bar */}
      <header className="relative z-20 safe-top safe-x mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onBack();
          }}
          className="btn-3d-blue flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-bold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>หน้าแรก</span>
        </button>

        <div className="text-right">
          <p className="text-xs text-[#8DD5F5]">ผู้เล่น</p>
          <p className="font-display text-base font-bold text-[#F8FBFF]">
            {savedState.playerName.trim() || 'นักผจญภัยตัวน้อย'}
          </p>
        </div>
      </header>

      <main className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 pb-10 pt-2 sm:px-6">
        <div className="mb-7 text-center">
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FFFDF7] drop-shadow-[0_4px_12px_rgba(9,20,44,0.65)]">
            Select Game Mode
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#D7EBFF]">
            เลือกโหมดการเรียนรู้ที่ต้องการ แต่ละโหมดมีครบทั้ง 6 ด่าน และเก็บดาวแยกกัน!
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-3">
          {MODES.map((modeKey) => {
            const info = MODE_INFO[modeKey];
            const stars = getModeTotalStars(savedState, modeKey);
            const clearedCount = STAGES.filter(
              (s) => (savedState.progress[modeKey]?.levels[s.id]?.bestStars || 0) >= 1
            ).length;
            const isSelected = savedState.selectedMode === modeKey;

            return (
              <div
                key={modeKey}
                className={`ice-panel flex flex-col justify-between rounded-[2rem] p-5 sm:p-6 text-[#172C52] transition-transform duration-200 hover:-translate-y-1.5 ${
                  isSelected ? 'ring-4 ring-[#EFCB80]' : ''
                }`}
              >
                <div>
                  {/* Mode Header */}
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#5C4596]">
                      {info.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-[#8A5A0F] tabular-nums">
                      <Star className="h-4 w-4 fill-[#F4B93D] text-[#D8941B]" />
                      {stars} / 18
                    </span>
                  </div>

                  {/* Interactive-style Visual Preview of Mode Card Pair */}
                  <div
                    className={`mb-5 flex h-36 items-center justify-center gap-3 rounded-2xl bg-gradient-to-br ${info.gradient} p-3 shadow-inner border border-white/60`}
                  >
                    {modeKey === 'picture' && (
                      <>
                        <div className="flex h-28 w-24 flex-col items-center justify-center rounded-xl bg-white p-2 border-2 border-[#EFCB80] shadow-md -rotate-3">
                          <div className="h-16 w-16">
                            <SpriteImage
                              assetId="vocab_santa_claus"
                              src="/assets/sprites/santa_claus.png"
                              alt="Santa Claus"
                              customAssets={customAssets}
                            />
                          </div>
                          <span className="mt-1 text-[10px] font-bold text-[#172C52]">
                            Santa Claus
                          </span>
                        </div>
                        <div className="flex h-28 w-24 flex-col items-center justify-center rounded-xl bg-white p-2 border-2 border-[#EFCB80] shadow-md rotate-3">
                          <div className="h-16 w-16">
                            <SpriteImage
                              assetId="vocab_santa_claus"
                              src="/assets/sprites/santa_claus.png"
                              alt="Santa Claus"
                              customAssets={customAssets}
                            />
                          </div>
                          <span className="mt-1 text-[10px] font-bold text-[#172C52]">
                            Santa Claus
                          </span>
                        </div>
                      </>
                    )}

                    {modeKey === 'word' && (
                      <>
                        <div className="flex h-28 w-24 items-center justify-center rounded-xl bg-white p-2 border-2 border-[#EFCB80] shadow-md -rotate-3">
                          <div className="h-20 w-20">
                            <SpriteImage
                              assetId="vocab_christmas_tree"
                              src="/assets/sprites/christmas_tree.png"
                              alt="Christmas Tree"
                              customAssets={customAssets}
                            />
                          </div>
                        </div>
                        <div className="flex h-28 w-24 flex-col items-center justify-center rounded-xl bg-[#FFFDF7] p-2 text-center border-2 border-[#EFCB80] shadow-md rotate-3">
                          <Sparkles className="h-4 w-4 text-[#B8A6E8] mb-1" />
                          <span className="font-display text-xs font-bold leading-tight text-[#172C52]">
                            Christmas Tree
                          </span>
                        </div>
                      </>
                    )}

                    {modeKey === 'bilingual' && (
                      <>
                        <div className="flex h-28 w-24 flex-col items-center justify-center rounded-xl bg-[#F0F7FF] p-2 text-center border-2 border-[#EFCB80] shadow-md -rotate-3">
                          <span className="text-[10px] font-semibold text-[#3C76B8] mb-1">
                            EN
                          </span>
                          <span className="font-display text-sm font-bold text-[#172C52]">
                            Snowman
                          </span>
                        </div>
                        <div className="flex h-28 w-24 flex-col items-center justify-center rounded-xl bg-[#FFF3F7] p-2 text-center border-2 border-[#EFCB80] shadow-md rotate-3">
                          <span className="text-[10px] font-semibold text-[#B44B76] mb-1">
                            TH
                          </span>
                          <span className="text-sm font-bold text-[#172C52]">
                            ตุ๊กตาหิมะ
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  <h2 className="font-display text-2xl font-bold text-[#172C52]">
                    {info.titleEn}
                  </h2>
                  <p className="text-sm font-semibold text-[#4A5E8A] mb-2">
                    {info.titleTh}
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#34476E]">
                    {info.descTh}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#172C52]/10">
                  <div className="mb-3 flex items-center justify-between text-xs font-medium text-[#475C85]">
                    <span>ความคืบหน้าด่าน</span>
                    <span className="inline-flex items-center gap-1 font-bold tabular-nums">
                      {clearedCount === 6 && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      )}
                      {clearedCount} / 6 ด่าน
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      onSelectMode(modeKey);
                    }}
                    className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold ${
                      modeKey === 'picture'
                        ? 'btn-3d-blue'
                        : modeKey === 'word'
                        ? 'btn-3d-lavender'
                        : 'btn-3d-gold'
                    }`}
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>เข้าสู่แผนที่ผจญภัย</span>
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
