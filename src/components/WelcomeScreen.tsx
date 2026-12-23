import React from 'react';
import {
  BookOpen,
  HelpCircle,
  Pencil,
  Play,
  Settings,
  Snowflake,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DEFAULT_BACKGROUNDS,
  MASCOT_SPRITES,
} from '../data/gameData';
import { CustomAssetMap, GameMode, SoundSettings } from '../types/game';
import { audioEngine } from '../utils/audioEngine';
import { SpriteImage } from './SpriteImage';

interface WelcomeScreenProps {
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  totalStars: number;
  selectedMode: GameMode;
  canContinue: boolean;
  sound: SoundSettings;
  customAssets: CustomAssetMap;
  onStartAdventure: () => void;
  onContinue: () => void;
  onOpenHowToPlay: () => void;
  onOpenVocabulary: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

const PREVIEW_CARDS = [
  {
    id: 'gingerbread-house',
    word: 'Gingerbread House',
    assetId: 'vocab_gingerbread_house',
    image: '/assets/sprites/gingerbread_house.png',
    rotate: '-rotate-6',
    bg: 'from-[#f4d7ea] to-[#d9c8f6]',
  },
  {
    id: 'candy-cane',
    word: 'Candy Cane',
    assetId: 'vocab_candy_cane',
    image: '/assets/sprites/candy_cane.png',
    rotate: '-rotate-2 -translate-y-2',
    bg: 'from-[#e5dffb] to-[#c7dcfb]',
  },
  {
    id: 'reindeer',
    word: 'Reindeer',
    assetId: 'vocab_reindeer',
    image: '/assets/sprites/reindeer.png',
    rotate: 'rotate-3 -translate-y-2',
    bg: 'from-[#fbe0e9] to-[#e4d3f8]',
  },
  {
    id: 'gift',
    word: 'Gift',
    assetId: 'vocab_gift',
    image: '/assets/sprites/gift.png',
    rotate: 'rotate-6',
    bg: 'from-[#d9effb] to-[#d5c8f6]',
  },
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  playerName,
  onPlayerNameChange,
  totalStars,
  canContinue,
  sound,
  customAssets,
  onStartAdventure,
  onContinue,
  onOpenHowToPlay,
  onOpenVocabulary,
  onToggleMute,
  onOpenSettings,
}) => {
  const bgUrl = customAssets['bg_welcome'] || DEFAULT_BACKGROUNDS.welcome;

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between">
      {/* Scenic 3D Clay Winter Village Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${bgUrl}")` }}
      />
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(23,44,82,0.16) 0%, rgba(16,30,62,0.58) 100%)',
        }}
      />

      {/* Top HUD Bar */}
      <header className="relative z-20 safe-top safe-x flex items-center justify-end gap-2.5 px-4 pt-3 sm:px-6 sm:pt-4">
        <div
          className="flex items-center gap-2 rounded-full bg-[#172C52]/85 px-4 py-2 border-2 border-[#EFCB80] shadow-lg"
          title="จำนวนดาวสะสมในโหมดที่เลือก"
        >
          <Star className="h-5 w-5 fill-[#F8C94C] text-[#F8C94C] drop-shadow" />
          <span className="font-display text-base sm:text-lg font-bold tracking-wide text-[#F8FBFF] tabular-nums">
            {totalStars} / 18
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            onToggleMute();
          }}
          aria-label={sound.masterMuted ? 'เปิดเสียง' : 'ปิดเสียง'}
          className="btn-3d-blue flex h-11 w-11 items-center justify-center rounded-full"
        >
          {sound.masterMuted ? (
            <VolumeX className="h-5 w-5" />
          ) : (
            <Volume2 className="h-5 w-5" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            audioEngine.playClick();
            onOpenSettings();
          }}
          aria-label="ตั้งค่าและโหมดคุณครู"
          className="btn-3d-lavender flex h-11 w-11 items-center justify-center rounded-full"
        >
          <Settings className="h-5 w-5" />
        </button>
      </header>

      {/* Main Content Stage */}
      <main className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-2 sm:px-6">
        {/* 3D Storybook Title Lockup */}
        <div className="relative mb-3 sm:mb-5 flex flex-col items-center text-center select-none">
          {/* Crown bells + holly SVG accent */}
          <svg
            viewBox="0 0 260 64"
            className="h-11 sm:h-14 w-auto -mb-3 sm:-mb-4 drop-shadow-[0_4px_8px_rgba(12,24,52,0.5)]"
            aria-hidden="true"
          >
            {/* Pine leaves */}
            <path d="M58 52 Q95 28 130 42 Q165 28 202 52 Q165 44 130 50 Q95 44 58 52 Z" fill="#4f8b67" />
            <path d="M72 48 Q105 22 130 38 Q155 22 188 48" stroke="#80bd94" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* Gold Bow */}
            <ellipse cx="114" cy="24" rx="16" ry="10" fill="#EFCB80" stroke="#9C6B1E" strokeWidth="2" transform="rotate(-18 114 24)" />
            <ellipse cx="146" cy="24" rx="16" ry="10" fill="#EFCB80" stroke="#9C6B1E" strokeWidth="2" transform="rotate(18 146 24)" />
            {/* Twin Golden Bells */}
            <path d="M110 28 C100 42 98 52 106 56 L124 52 C128 45 124 34 118 28 Z" fill="url(#bellGold)" stroke="#8F5E15" strokeWidth="2" />
            <path d="M150 28 C160 42 162 52 154 56 L136 52 C132 45 136 34 142 28 Z" fill="url(#bellGold)" stroke="#8F5E15" strokeWidth="2" />
            <circle cx="130" cy="25" r="7" fill="#FDE6A1" stroke="#9C6B1E" strokeWidth="2" />
            {/* Red Holly Berries */}
            <circle cx="84" cy="40" r="4.5" fill="#DF4C5B" />
            <circle cx="92" cy="44" r="4" fill="#F06774" />
            <circle cx="176" cy="40" r="4.5" fill="#DF4C5B" />
            <circle cx="168" cy="44" r="4" fill="#F06774" />
            <defs>
              <linearGradient id="bellGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF0B8" />
                <stop offset="55%" stopColor="#EFCB80" />
                <stop offset="100%" stopColor="#C1872D" />
              </linearGradient>
            </defs>
          </svg>

          <h1
            className="font-display text-4xl sm:text-6xl lg:text-[4rem] font-bold leading-[0.98] tracking-tight text-[#FFFDF7]"
            style={{
              WebkitTextStroke: '2px #B47E28',
              textShadow:
                '0 4px 0 #7C5114, 0 8px 18px rgba(10,20,46,0.72), 0 0 28px rgba(239,203,128,0.55)',
            }}
          >
            Merry Match
            <span className="block text-[#FFF9EB]">Quest</span>
          </h1>

          {/* Golden Thai Ribbon Banner */}
          <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E3B463] via-[#FCE7B2] to-[#E3B463] px-5 py-1.5 border-2 border-[#FFF5D6] shadow-[0_6px_16px_rgba(12,24,52,0.45)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D94A5A]" aria-hidden="true" />
            <span className="text-sm sm:text-base font-bold text-[#4D2A0C] tracking-wide">
              มหัศจรรย์ภารกิจจับคู่คริสต์มาส
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-[#D94A5A]" aria-hidden="true" />
          </div>
        </div>

        {/* 3-Zone Main Stage: Frosty Elf Left | Interactive Glass Panel Center | Christmas Cards Right */}
        <div className="grid w-full grid-cols-1 items-end gap-4 lg:grid-cols-[1fr_minmax(340px,430px)_1fr]">
          {/* Left Mascot: Frosty Elf + Magic Snowflake Chest */}
          <div className="order-2 lg:order-1 flex flex-col items-center lg:items-end justify-end">
            <div className="relative flex flex-col items-center">
              <div className="mb-2 max-w-[230px] rounded-2xl bg-[#F8FBFF]/92 px-3.5 py-2 text-center text-xs sm:text-sm font-medium text-[#172C52] border-2 border-[#EFCB80] shadow-lg">
                สวัสดี! ช่วยฟรอสตี้เอลฟ์ตามหาดวงดาวแห่งความทรงจำทั้ง 18 ดวงด้วยนะ!
              </div>
              <div className="relative flex items-end justify-center">
                <div className="animate-sway-mascot relative z-10 h-36 w-36 sm:h-48 sm:w-48 lg:h-60 lg:w-60 drop-shadow-[0_14px_24px_rgba(10,20,48,0.55)]">
                  <SpriteImage
                    assetId={MASCOT_SPRITES.elf_wave.assetId}
                    src={MASCOT_SPRITES.elf_wave.image}
                    alt="Frosty Elf Mascot"
                    customAssets={customAssets}
                  />
                </div>
                {/* Glowing magic card box glow */}
                <div
                  className="pointer-events-none absolute -bottom-2 h-8 w-40 rounded-full bg-[#EFCB80]/35 blur-xl"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Center Frosted Glass Control Panel */}
          <section
            aria-label="เมนูเริ่มเกม"
            className="order-1 lg:order-2 ice-panel relative mx-auto w-full max-w-[430px] rounded-[2rem] p-5 sm:p-6 text-[#172C52]"
          >
            {/* Decorative corner snowflakes */}
            <Snowflake
              aria-hidden="true"
              className="pointer-events-none absolute top-3.5 left-3.5 h-5 w-5 text-[#FFFFFF]/70"
            />
            <Snowflake
              aria-hidden="true"
              className="pointer-events-none absolute top-3.5 right-3.5 h-5 w-5 text-[#FFFFFF]/70"
            />

            {/* Player Name Field */}
            <div className="mb-4 flex flex-col items-center">
              <label
                htmlFor="player-name-input"
                className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#FFF7E2] px-4 py-0.5 text-xs sm:text-sm font-bold text-[#5C3A14] border border-[#EFCB80]"
              >
                Player name · ชื่อผู้เล่น
              </label>
              <div className="relative w-full">
                <Pencil className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7A99]" />
                <input
                  id="player-name-input"
                  type="text"
                  maxLength={28}
                  value={playerName}
                  onChange={(e) => onPlayerNameChange(e.target.value)}
                  placeholder="Enter your name / พิมพ์ชื่อน้องที่นี่"
                  className="h-12 w-full rounded-full bg-[#F8FBFF] pl-10 pr-4 text-center text-sm sm:text-base font-semibold text-[#172C52] placeholder:text-[#7D8BA6] border-2 border-[#B8A6E8]/70 shadow-inner focus:border-[#3AA3E8]"
                />
              </div>
            </div>

            {/* Primary CTA: START ADVENTURE */}
            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.playClick();
                onStartAdventure();
              }}
              className="btn-3d-blue mb-3.5 flex w-full min-h-[60px] items-center justify-center gap-2.5 rounded-full px-5 py-3"
            >
              <Snowflake className="h-5 w-5 shrink-0 opacity-90" />
              <div className="flex flex-col leading-tight">
                <span className="font-display text-xl sm:text-2xl font-bold tracking-wide">
                  START ADVENTURE
                </span>
                <span className="text-xs font-medium text-[#EAF6FF]">
                  เริ่มภารกิจผจญภัย
                </span>
              </div>
              <Snowflake className="h-5 w-5 shrink-0 opacity-90" />
            </button>

            {/* Secondary Row: CONTINUE & HOW TO PLAY */}
            <div className="mb-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!canContinue}
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.playClick();
                  onContinue();
                }}
                title={canContinue ? 'เล่นต่อจากความคืบหน้าล่าสุด' : 'ยังไม่มีประวัติการเล่น'}
                className="btn-3d-blue flex min-h-[48px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs sm:text-sm font-bold whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current shrink-0" />
                <span>CONTINUE</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.playClick();
                  onOpenHowToPlay();
                }}
                className="btn-3d-blue flex min-h-[48px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs sm:text-sm font-bold whitespace-nowrap"
              >
                <HelpCircle className="h-4 w-4 shrink-0" />
                <span>HOW TO PLAY</span>
              </button>
            </div>

            {/* Vocabulary Book Button */}
            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.playClick();
                onOpenVocabulary();
              }}
              className="btn-3d-lavender flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-sm sm:text-base font-bold"
            >
              <BookOpen className="h-5 w-5 shrink-0" />
              <span>VOCABULARY · คลังคำศัพท์</span>
            </button>
          </section>

          {/* Right Decorative Interactive Christmas Preview Cards */}
          <div className="order-3 hidden sm:flex items-end justify-center lg:justify-start pb-2">
            <div className="flex items-end -space-x-3 lg:-space-x-4">
              {PREVIEW_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.playFlip();
                    audioEngine.speakWord(card.word);
                  }}
                  title={`ฟังเสียงคำว่า ${card.word}`}
                  className={`group relative h-28 w-22 lg:h-32 lg:w-24 rounded-2xl bg-gradient-to-b ${card.bg} p-2 border-[3px] border-[#F8FBFF] shadow-[0_10px_22px_rgba(10,22,48,0.5)] transition-transform duration-200 hover:-translate-y-3 hover:z-20 ${card.rotate}`}
                >
                  <SpriteImage
                    assetId={card.assetId}
                    src={card.image}
                    alt={card.word}
                    customAssets={customAssets}
                    className="h-full w-full object-contain drop-shadow"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Tagline */}
      <footer className="relative z-20 safe-bottom px-4 pb-3 pt-1 text-center">
        <p className="inline-flex items-center gap-2 font-display text-sm sm:text-lg font-semibold text-[#FFF7DE] drop-shadow-[0_2px_6px_rgba(10,20,46,0.85)]">
          <Snowflake className="h-4 w-4 text-[#EFCB80]" />
          <span>Flip, Match &amp; Make Christmas Magic!</span>
          <Snowflake className="h-4 w-4 text-[#EFCB80]" />
        </p>
      </footer>
    </div>
  );
};
