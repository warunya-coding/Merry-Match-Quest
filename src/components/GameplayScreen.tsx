import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Layers,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Snowflake,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  calculateStars,
  ELF_TIPS,
  formatTime,
  MASCOT_SPRITES,
  MODE_INFO,
} from '../data/gameData';
import {
  CustomAssetMap,
  GameCard,
  GameMode,
  RoundResult,
  SoundSettings,
  StageConfig,
  TeacherSettings,
  VocabItem,
} from '../types/game';
import { audioEngine } from '../utils/audioEngine';
import { SpriteImage } from './SpriteImage';

interface GameplayScreenProps {
  stage: StageConfig;
  mode: GameMode;
  vocabulary: VocabItem[];
  teacher: TeacherSettings;
  sound: SoundSettings;
  customAssets: CustomAssetMap;
  onToggleMute: () => void;
  onBackToMap: () => void;
  onStageComplete: (result: Omit<RoundResult, 'isNewBestScore' | 'isNewBestStars' | 'unlockedNextStage' | 'completedAllSixStages'>) => void;
}

function fisherYates<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildDeck(
  stage: StageConfig,
  mode: GameMode,
  vocabulary: VocabItem[],
  showWordUnderImage: boolean
): { cards: GameCard[]; selectedVocab: VocabItem[] } {
  const uniquePool = fisherYates(vocabulary);
  const selectedVocab = uniquePool.slice(0, Math.min(stage.pairs, uniquePool.length));

  const cards: GameCard[] = [];
  selectedVocab.forEach((vocab) => {
    if (mode === 'picture') {
      const face = showWordUnderImage ? 'image-with-word' : 'image-only';
      cards.push({
        uid: `${vocab.id}-a-${Math.random().toString(36).slice(2, 7)}`,
        pairId: vocab.id,
        vocab,
        faceType: face,
        isFlipped: false,
        isMatched: false,
      });
      cards.push({
        uid: `${vocab.id}-b-${Math.random().toString(36).slice(2, 7)}`,
        pairId: vocab.id,
        vocab,
        faceType: face,
        isFlipped: false,
        isMatched: false,
      });
    } else if (mode === 'word') {
      cards.push({
        uid: `${vocab.id}-img-${Math.random().toString(36).slice(2, 7)}`,
        pairId: vocab.id,
        vocab,
        faceType: 'image-only',
        isFlipped: false,
        isMatched: false,
      });
      cards.push({
        uid: `${vocab.id}-en-${Math.random().toString(36).slice(2, 7)}`,
        pairId: vocab.id,
        vocab,
        faceType: 'english-word',
        isFlipped: false,
        isMatched: false,
      });
    } else {
      cards.push({
        uid: `${vocab.id}-en-${Math.random().toString(36).slice(2, 7)}`,
        pairId: vocab.id,
        vocab,
        faceType: 'english-word',
        isFlipped: false,
        isMatched: false,
      });
      cards.push({
        uid: `${vocab.id}-th-${Math.random().toString(36).slice(2, 7)}`,
        pairId: vocab.id,
        vocab,
        faceType: 'thai-word',
        isFlipped: false,
        isMatched: false,
      });
    }
  });

  return { cards: fisherYates(cards), selectedVocab };
}

function getGridClasses(totalCards: number): string {
  if (totalCards <= 6) {
    return 'grid-cols-2 sm:grid-cols-3 max-w-[680px]';
  }
  if (totalCards <= 8) {
    return 'grid-cols-2 sm:grid-cols-4 max-w-[820px]';
  }
  if (totalCards <= 12) {
    return 'grid-cols-3 sm:grid-cols-4 max-w-[820px]';
  }
  if (totalCards <= 16) {
    return 'grid-cols-4 max-w-[820px]';
  }
  if (totalCards <= 20) {
    return 'grid-cols-4 sm:grid-cols-5 max-w-[940px]';
  }
  return 'grid-cols-4 sm:grid-cols-6 max-w-[1040px]';
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  stage,
  mode,
  vocabulary,
  teacher,
  sound,
  customAssets,
  onToggleMute,
  onBackToMap,
  onStageComplete,
}) => {
  const [cards, setCards] = useState<GameCard[]>([]);
  const [usedVocab, setUsedVocab] = useState<VocabItem[]>([]);
  const [phase, setPhase] = useState<'preview' | 'playing' | 'won'>('preview');
  const [previewLeft, setPreviewLeft] = useState<number>(teacher.previewSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const [isHiddenPause, setIsHiddenPause] = useState(false);

  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [isHintShowing, setIsHintShowing] = useState(false);

  const [elfMessage, setElfMessage] = useState(ELF_TIPS.preview[0]);
  const [elfPose, setElfPose] = useState<'wave' | 'star'>('wave');
  const [comboToast, setComboToast] = useState<{ id: number; text: string; sub?: string } | null>(
    null
  );
  const [justMatchedWord, setJustMatchedWord] = useState<VocabItem | null>(null);

  const openUidsRef = useRef<string[]>([]);
  const isCheckingRef = useRef(false);
  const timeoutsRef = useRef<number[]>([]);
  const hasCompletedRef = useRef(false);

  const clearAllTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const initializeRound = useCallback(() => {
    clearAllTimeouts();
    hasCompletedRef.current = false;
    openUidsRef.current = [];
    isCheckingRef.current = false;

    const { cards: newCards, selectedVocab } = buildDeck(
      stage,
      mode,
      vocabulary,
      teacher.showWordUnderImage
    );
    setCards(newCards);
    setUsedVocab(selectedVocab);
    setScore(0);
    setMoves(0);
    setMatchedPairs(0);
    setCombo(0);
    setMaxCombo(0);
    setElapsedSeconds(0);
    setHintsUsed(0);
    setIsHintShowing(false);
    setIsPaused(false);
    setComboToast(null);
    setJustMatchedWord(null);
    setElfPose('wave');

    const previewSecs = Math.max(0, Math.min(10, teacher.previewSeconds));
    if (previewSecs > 0) {
      setPhase('preview');
      setPreviewLeft(previewSecs);
      setElfMessage(pickRandom(ELF_TIPS.preview));
    } else {
      setPhase('playing');
      setPreviewLeft(0);
      setElfMessage(pickRandom(ELF_TIPS.playing));
    }
  }, [clearAllTimeouts, mode, stage, teacher.previewSeconds, teacher.showWordUnderImage, vocabulary]);

  // Initialize whenever stage or mode changes
  useEffect(() => {
    initializeRound();
    return () => clearAllTimeouts();
  }, [initializeRound, clearAllTimeouts]);

  // Preview countdown interval
  useEffect(() => {
    if (phase !== 'preview' || isPaused || isHiddenPause) return;
    if (previewLeft <= 0) {
      setPhase('playing');
      setElfMessage(pickRandom(ELF_TIPS.playing));
      return;
    }
    const timer = window.setTimeout(() => {
      setPreviewLeft((prev) => {
        if (prev <= 1) {
          setPhase('playing');
          setElfMessage(pickRandom(ELF_TIPS.playing));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [phase, previewLeft, isPaused, isHiddenPause]);

  // Active gameplay elapsed timer (pauses on Pause modal OR page hidden)
  useEffect(() => {
    if (phase !== 'playing' || isPaused || isHiddenPause) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, isPaused, isHiddenPause]);

  // Pause automatically when browser tab is hidden
  useEffect(() => {
    const onVisChange = () => {
      setIsHiddenPause(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  // Keyboard Escape toggles pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase !== 'won') {
        setIsPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase]);

  const totalPairs = usedVocab.length || stage.pairs;
  const threeStarLimit = Math.ceil(totalPairs * 1.5);
  const twoStarLimit = Math.ceil(totalPairs * 2.5);
  const projectedStars = useMemo(
    () => calculateStars(totalPairs, Math.max(moves, totalPairs), hintsUsed),
    [totalPairs, moves, hintsUsed]
  );

  const hintsLeft = Math.max(0, 2 - hintsUsed);

  const handleUseHint = () => {
    if (
      !teacher.hintsEnabled ||
      phase !== 'playing' ||
      isPaused ||
      isCheckingRef.current ||
      isHintShowing ||
      hintsLeft <= 0
    ) {
      return;
    }
    audioEngine.unlock();
    audioEngine.playHint();
    setHintsUsed((prev) => prev + 1);
    setIsHintShowing(true);
    setElfMessage(ELF_TIPS.hint[0]);

    scheduleTimeout(() => {
      setIsHintShowing(false);
    }, 2000);
  };

  const handleCardClick = (clickedCard: GameCard) => {
    if (phase !== 'playing' || isPaused || isCheckingRef.current || isHintShowing) {
      return;
    }
    if (clickedCard.isMatched || clickedCard.isFlipped) {
      return;
    }
    if (openUidsRef.current.includes(clickedCard.uid)) {
      return;
    }
    if (openUidsRef.current.length >= 2) {
      return;
    }

    audioEngine.unlock();
    audioEngine.playFlip();

    const nextOpen = [...openUidsRef.current, clickedCard.uid];
    openUidsRef.current = nextOpen;

    setCards((prev) =>
      prev.map((c) => (c.uid === clickedCard.uid ? { ...c, isFlipped: true } : c))
    );

    if (nextOpen.length === 2) {
      isCheckingRef.current = true;
      const [firstUid, secondUid] = nextOpen;
      const firstCard = cards.find((c) => c.uid === firstUid);
      const secondCard = clickedCard;

      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (firstCard && firstCard.pairId === secondCard.pairId) {
        // MATCH!
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);
        const comboBonus = nextCombo >= 2 ? 50 : 0;
        const gained = 100 + comboBonus;
        const nextScore = score + gained;
        const nextMatchedPairs = matchedPairs + 1;

        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);
        setScore(nextScore);
        setMatchedPairs(nextMatchedPairs);
        setJustMatchedWord(secondCard.vocab);
        setElfPose('star');

        if (nextCombo >= 2) {
          audioEngine.playCombo(nextCombo);
          setElfMessage(pickRandom(ELF_TIPS.combo));
          setComboToast({
            id: Date.now(),
            text: `COMBO x${nextCombo}!`,
            sub: `+${gained} คะแนน`,
          });
        } else {
          audioEngine.playMatch(1);
          setElfMessage(pickRandom(ELF_TIPS.match));
          setComboToast({
            id: Date.now(),
            text: '+100 คะแนน!',
            sub: secondCard.vocab.english,
          });
        }

        if (teacher.autoSpeak) {
          audioEngine.speakWord(secondCard.vocab.english);
        }

        setCards((prev) =>
          prev.map((c) =>
            c.uid === firstUid || c.uid === secondUid
              ? { ...c, isFlipped: true, isMatched: true }
              : c
          )
        );

        openUidsRef.current = [];
        isCheckingRef.current = false;

        if (nextMatchedPairs >= totalPairs && !hasCompletedRef.current) {
          hasCompletedRef.current = true;
          setPhase('won');
          const finalScore = Math.max(0, nextScore - hintsUsed * 25);
          const earnedStars = calculateStars(totalPairs, nextMoves, hintsUsed);

          scheduleTimeout(() => {
            audioEngine.playVictory();
            onStageComplete({
              stage,
              mode,
              score: finalScore,
              stars: earnedStars,
              moves: nextMoves,
              timeSeconds: elapsedSeconds,
              hintsUsed,
              maxCombo: nextMaxCombo,
              vocabUsed: usedVocab,
            });
          }, 550);
        }
      } else {
        // MISMATCH — keep visible for 800ms then flip back
        setCombo(0);
        setElfPose('wave');
        setElfMessage(pickRandom(ELF_TIPS.miss));
        audioEngine.playMismatch();

        scheduleTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstUid || c.uid === secondUid
                ? { ...c, isFlipped: false }
                : c
            )
          );
          openUidsRef.current = [];
          isCheckingRef.current = false;
        }, 800);
      }
    }
  };

  const bgUrl = customAssets[stage.backgroundAssetId] || stage.defaultBackground;
  const stageMascot = MASCOT_SPRITES[stage.mascotId];
  const elfSprite = elfPose === 'star' ? MASCOT_SPRITES.elf_star : MASCOT_SPRITES.elf_wave;
  const isCompactCard = cards.length >= 16;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col">
      {/* Stage-specific Background Scene */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center transition-all duration-500"
        style={{ backgroundImage: `url("${bgUrl}")` }}
      />
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: stage.ambientGradient }}
      />

      {/* Compact Top Gameplay HUD */}
      <header className="relative z-20 safe-top safe-x mx-auto w-full max-w-7xl px-3 pt-2.5 sm:px-5 sm:pt-3">
        <div className="ice-panel-dark flex flex-wrap items-center justify-between gap-2 rounded-3xl px-3 py-2 sm:px-4 sm:py-2.5">
          {/* Left: Back + Stage Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onBackToMap();
              }}
              aria-label="กลับแผนที่ผจญภัย"
              className="btn-3d-blue flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8DD5F5]">
                <span>ด่าน {stage.id}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{MODE_INFO[mode].titleEn}</span>
              </div>
              <h1 className="font-display text-sm sm:text-lg font-bold text-[#FFFDF7] truncate">
                {stage.nameEn}{' '}
                <span className="hidden md:inline text-sm font-medium text-[#EFCB80]">
                  ({stage.nameTh})
                </span>
              </h1>
            </div>
          </div>

          {/* Center: Clean Tabular Metrics Strip */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs sm:text-sm font-semibold text-[#F8FBFF]">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#EFCB80]" />
              <span className="text-[#B8D4F5] hidden sm:inline">คะแนน</span>
              <span className="font-display text-base sm:text-lg font-bold text-[#FFE396] tabular-nums">
                {score}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-[#8DD5F5]" />
              <span className="text-[#B8D4F5] hidden sm:inline">คู่</span>
              <span className="font-display text-base font-bold tabular-nums">
                {matchedPairs}/{totalPairs}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[#B8D4F5]">รอบ</span>
              <span className="font-display text-base font-bold tabular-nums">
                {moves}
              </span>
            </div>

            {teacher.timerEnabled && (
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-[#A5DDD0]" />
                <span className="font-display text-base font-bold tabular-nums">
                  {formatTime(elapsedSeconds)}
                </span>
              </div>
            )}
          </div>

          {/* Right: Hint, Pause, Sound */}
          <div className="flex items-center gap-2">
            {teacher.hintsEnabled && (
              <button
                type="button"
                disabled={phase !== 'playing' || isPaused || hintsLeft <= 0 || isHintShowing}
                onClick={handleUseHint}
                title="เปิดดูการ์ดทั้งหมดชั่วคราว 2 วินาที (ใช้ได้ 2 ครั้งต่อด่าน)"
                className="btn-3d-gold flex min-h-[44px] items-center gap-1.5 rounded-full px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Lightbulb className="h-4 w-4 shrink-0" />
                <span>คำใบ้ ({hintsLeft})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setIsPaused(true);
              }}
              aria-label="หยุดเกมชั่วคราว"
              className="btn-3d-lavender flex h-11 w-11 items-center justify-center rounded-full"
            >
              <Pause className="h-5 w-5" />
            </button>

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
          </div>
        </div>

        {/* Progress Bar + Star Indicator Strip */}
        <div className="mt-2 flex items-center gap-3 px-1">
          <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-[#0E1E3C]/85 border border-[#EFCB80]/50 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8DD5F5] via-[#EFCB80] to-[#A5DDD0] transition-all duration-300"
              style={{ width: `${(matchedPairs / Math.max(1, totalPairs)) * 100}%` }}
            />
          </div>
          <div
            className="flex items-center gap-1 rounded-full bg-[#172C52]/85 px-2.5 py-1 border border-[#EFCB80]/60"
            title={`3 ดาว: ≤${threeStarLimit} รอบ · 2 ดาว: ≤${twoStarLimit} รอบ`}
          >
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`h-4 w-4 ${
                  n <= projectedStars
                    ? 'fill-[#F8C94C] text-[#F8C94C]'
                    : 'text-slate-500/70'
                }`}
              />
            ))}
          </div>
        </div>
      </header>

      {/* Main Playfield: Side Mascot on Desktop + Large Unobstructed Card Grid */}
      <main className="relative z-20 mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row items-center lg:items-start justify-center gap-4 px-3 py-3 sm:px-5 safe-bottom">
        {/* Frosty Elf Companion (Compact horizontal bar on mobile, charming side companion on desktop) */}
        <aside className="flex w-full lg:w-56 xl:w-64 shrink-0 flex-row lg:flex-col items-center gap-3 rounded-3xl bg-[#172C52]/78 p-3 sm:p-4 border-2 border-[#EFCB80]/60 shadow-xl">
          <div className="relative flex items-center justify-center shrink-0">
            <div className="animate-sway-mascot h-16 w-16 sm:h-20 sm:w-20 lg:h-36 lg:w-36 drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]">
              <SpriteImage
                assetId={elfSprite.assetId}
                src={elfSprite.image}
                alt="Frosty Elf"
                customAssets={customAssets}
              />
            </div>
            {/* Mini Stage Guardian badge */}
            <div className="hidden lg:block absolute -bottom-1 -right-2 h-14 w-14 rounded-full bg-[#1F3A6E] p-1 border-2 border-[#EFCB80] shadow-lg">
              <SpriteImage
                assetId={stageMascot.assetId}
                src={stageMascot.image}
                alt={stage.mascotNameEn}
                customAssets={customAssets}
              />
            </div>
          </div>

          <div className="flex-1 text-left lg:text-center">
            <p className="text-[11px] font-bold text-[#EFCB80]">
              Frosty Elf · ผู้ช่วยเวทมนตร์
            </p>
            <p className="mt-0.5 text-xs sm:text-sm leading-snug text-[#F8FBFF]">
              {elfMessage}
            </p>

            {/* Last matched word quick listen card */}
            {justMatchedWord && (
              <div className="mt-2.5 flex items-center justify-between lg:justify-center gap-2 rounded-2xl bg-[#0F2040]/85 px-3 py-1.5 border border-[#8DD5F5]/40">
                <div className="min-w-0 text-left">
                  <p className="font-display text-xs sm:text-sm font-bold text-[#8DD5F5] truncate">
                    {justMatchedWord.english}
                  </p>
                  <p className="text-[11px] text-[#E6F1FF] truncate">
                    {justMatchedWord.thai}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.speakWord(justMatchedWord.english, true);
                  }}
                  aria-label={`ฟังเสียงคำว่า ${justMatchedWord.english}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3AA3E8] text-white hover:bg-[#57B5F2] transition-colors"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Star Target Reminder (Desktop) */}
            <div className="mt-3 hidden lg:block rounded-2xl bg-[#0F2040]/60 px-3 py-2 text-[11px] text-[#CBE2FA] space-y-0.5">
              <p className="font-semibold text-[#EFCB80]">เกณฑ์ดาวด่านนี้</p>
              <p className="tabular-nums">3 ดาว: ไม่เกิน {threeStarLimit} รอบ</p>
              <p className="tabular-nums">2 ดาว: ไม่เกิน {twoStarLimit} รอบ</p>
              {hintsUsed > 0 && (
                <p className="text-[#F4BFD1]">ใช้คำใบ้แล้ว: สูงสุด 2 ดาว (-{hintsUsed * 25})</p>
              )}
            </div>
          </div>
        </aside>

        {/* Center Card Board Area */}
        <section
          aria-label="กระดานจับคู่การ์ดคริสต์มาส"
          className="relative flex w-full flex-1 flex-col items-center justify-center"
        >
          {/* Preview / Hint Status Banner */}
          {phase === 'preview' && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#EFCB80] px-5 py-1.5 text-sm sm:text-base font-bold text-[#3A2305] shadow-lg animate-pop-in">
              <Sparkles className="h-4 w-4" />
              <span>จดจำการ์ดให้ดี! เริ่มในอีก {previewLeft} วินาที</span>
            </div>
          )}

          {isHintShowing && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#B8A6E8] px-5 py-1.5 text-sm sm:text-base font-bold text-[#1B123B] shadow-lg animate-pop-in">
              <Lightbulb className="h-4 w-4" />
              <span>กำลังแสดงคำใบ้ 2 วินาที!</span>
            </div>
          )}

          {/* Floating Combo / Score Burst Toast */}
          {comboToast && (
            <div
              key={comboToast.id}
              className="pointer-events-none fixed left-1/2 top-28 z-40 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#FCE6A2] via-[#EFCB80] to-[#FCE6A2] px-6 py-2 text-center shadow-2xl border-2 border-white animate-combo-float"
            >
              <span className="font-display text-lg sm:text-xl font-bold text-[#472906]">
                {comboToast.text}
              </span>
              {comboToast.sub && (
                <span className="ml-2 text-sm font-bold text-[#6E3F0A]">
                  {comboToast.sub}
                </span>
              )}
            </div>
          )}

          {/* Responsive Card Grid */}
          <div className={`grid w-full gap-2.5 sm:gap-3.5 ${getGridClasses(cards.length)}`}>
            {cards.map((card, idx) => {
              const showFace =
                phase === 'preview' ||
                isHintShowing ||
                card.isFlipped ||
                card.isMatched;

              return (
                <div
                  key={card.uid}
                  className={`card-scene relative w-full ${
                    isCompactCard
                      ? 'aspect-[4/4.6] min-h-[96px] sm:min-h-[124px]'
                      : 'aspect-[4/4.8] min-h-[118px] sm:min-h-[150px]'
                  }`}
                >
                  <button
                    type="button"
                    disabled={phase !== 'playing' || isPaused || isHintShowing || card.isMatched}
                    onClick={() => handleCardClick(card)}
                    aria-label={
                      showFace
                        ? `การ์ด ${card.vocab.english} (${card.vocab.thai})${card.isMatched ? ' จับคู่สำเร็จแล้ว' : ''}`
                        : `การ์ดคริสต์มาสใบที่ ${idx + 1} คว่ำอยู่ กดเพื่อเปิด`
                    }
                    className="h-full w-full rounded-[1.1rem] text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#EFCB80] disabled:cursor-default"
                  >
                    <div className={`card-inner ${showFace ? 'is-flipped' : ''}`}>
                      {/* CARD BACK: Pearl Blue/Lavender Magic Envelope with Gold Snowflake Seal */}
                      <div className="card-face card-back-magic flex flex-col items-center justify-center p-2 transition-transform hover:scale-[1.02]">
                        {/* Subtle envelope flap lines */}
                        <svg
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
                        >
                          <path
                            d="M 4 8 L 50 48 L 96 8"
                            fill="none"
                            stroke="#FFF7DE"
                            strokeWidth="2.5"
                          />
                          <rect
                            x="6"
                            y="6"
                            width="88"
                            height="88"
                            rx="10"
                            fill="none"
                            stroke="#FFF7DE"
                            strokeWidth="1.5"
                            strokeDasharray="4 4"
                          />
                        </svg>
                        <div className="relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-gradient-to-b from-[#FFF1BD] to-[#D9A243] border-2 border-[#FFF9E5] shadow-md">
                          <Snowflake className="h-7 w-7 sm:h-8 sm:w-8 text-[#633E0B]" />
                        </div>
                      </div>

                      {/* CARD FRONT: Snow White with Gold Border & Isolated 3D Clay Sprite / Word */}
                      <div
                        className={`card-face card-face-front card-front-snow flex flex-col items-center justify-center p-2 sm:p-2.5 text-center ${
                          card.isMatched ? 'card-matched-glow' : ''
                        }`}
                      >
                        {/* Matched Checkmark Badge */}
                        {card.isMatched && (
                          <span
                            aria-hidden="true"
                            className="absolute top-1.5 right-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow"
                          >
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </span>
                        )}

                        {card.faceType === 'image-with-word' && (
                          <>
                            <div className="flex-1 w-full min-h-0 flex items-center justify-center p-1">
                              <SpriteImage
                                assetId={card.vocab.assetId}
                                src={card.vocab.image}
                                alt={card.vocab.english}
                                customAssets={customAssets}
                                className="max-h-full max-w-full object-contain drop-shadow-sm"
                              />
                            </div>
                            <p
                              className={`mt-1 w-full font-display font-bold text-[#172C52] leading-tight line-clamp-2 ${
                                isCompactCard ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm'
                              }`}
                            >
                              {card.vocab.english}
                            </p>
                          </>
                        )}

                        {card.faceType === 'image-only' && (
                          <div className="flex h-full w-full items-center justify-center p-1.5">
                            <SpriteImage
                              assetId={card.vocab.assetId}
                              src={card.vocab.image}
                              alt={card.vocab.english}
                              customAssets={customAssets}
                              className="max-h-full max-w-full object-contain drop-shadow-sm"
                            />
                          </div>
                        )}

                        {card.faceType === 'english-word' && (
                          <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-gradient-to-b from-[#EFF7FF] to-[#E0ECFF] px-2 py-2 border border-[#8DD5F5]/60">
                            <span className="text-[10px] font-bold tracking-wide text-[#3B74B5] mb-1">
                              ENGLISH
                            </span>
                            <span
                              className={`font-display font-bold text-[#172C52] leading-tight break-words ${
                                isCompactCard ? 'text-xs sm:text-sm' : 'text-sm sm:text-lg'
                              }`}
                            >
                              {card.vocab.english}
                            </span>
                          </div>
                        )}

                        {card.faceType === 'thai-word' && (
                          <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-gradient-to-b from-[#FFF2F7] to-[#F8E2EE] px-2 py-2 border border-[#F4BFD1]/80">
                            <span className="text-[10px] font-bold tracking-wide text-[#A64470] mb-1">
                              ภาษาไทย
                            </span>
                            <span
                              className={`font-bold text-[#172C52] leading-snug break-words ${
                                isCompactCard ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
                              }`}
                            >
                              {card.vocab.thai}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Non-move-counting Replay Audio Button on Matched Cards */}
                  {card.isMatched && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        audioEngine.unlock();
                        audioEngine.speakWord(card.vocab.english, true);
                      }}
                      title={`ฟังเสียงคำว่า ${card.vocab.english}`}
                      aria-label={`ฟังเสียงคำว่า ${card.vocab.english}`}
                      className="absolute bottom-1.5 right-1.5 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-[#3AA3E8] text-white border border-white shadow hover:bg-[#54B4F2] transition-transform hover:scale-105"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Pause Modal */}
      {isPaused && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="พักเกมชั่วคราว"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1630]/75 p-4 backdrop-blur-sm"
        >
          <div className="ice-panel animate-pop-in w-full max-w-sm rounded-[2rem] p-6 text-center text-[#172C52]">
            <div className="mx-auto mb-3 h-24 w-24">
              <SpriteImage
                assetId={MASCOT_SPRITES.elf_wave.assetId}
                src={MASCOT_SPRITES.elf_wave.image}
                alt="Frosty Elf"
                customAssets={customAssets}
              />
            </div>
            <h2 className="font-display text-3xl font-bold text-[#172C52]">
              Paused
            </h2>
            <p className="mt-1 text-sm text-[#4A5E8A]">
              พักเหนื่อยสักครู่ เวลาหยุดเดินให้แล้วนะ!
            </p>

            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setIsPaused(false);
                }}
                className="btn-3d-blue flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base font-bold"
              >
                <Play className="h-5 w-5 fill-current" />
                <span>เล่นต่อ (Resume)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  initializeRound();
                }}
                className="btn-3d-lavender flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base font-bold"
              >
                <RotateCcw className="h-5 w-5" />
                <span>เริ่มด่านนี้ใหม่ (Restart)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onBackToMap();
                }}
                className="btn-3d-gold flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base font-bold"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>กลับแผนที่ผจญภัย</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
