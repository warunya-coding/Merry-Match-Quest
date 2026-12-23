import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCw,
  Search,
  Shuffle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  DEFAULT_BACKGROUNDS,
} from '../data/gameData';
import { CustomAssetMap, VocabCategory, VocabItem } from '../types/game';
import { audioEngine } from '../utils/audioEngine';
import { SpriteImage } from './SpriteImage';

interface VocabularyBookScreenProps {
  vocabulary: VocabItem[];
  lastStageVocabIds: string[];
  initialFilterRecent?: boolean;
  customAssets: CustomAssetMap;
  onBack: () => void;
}

const CATEGORIES: Array<VocabCategory | 'all'> = [
  'all',
  'characters',
  'decorations',
  'treats',
  'winter',
  'magic',
];

export const VocabularyBookScreen: React.FC<VocabularyBookScreenProps> = ({
  vocabulary,
  lastStageVocabIds,
  initialFilterRecent = false,
  customAssets,
  onBack,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<VocabCategory | 'all'>('all');
  const [recentOnly, setRecentOnly] = useState(
    initialFilterRecent && lastStageVocabIds.length > 0
  );
  const [viewMode, setViewMode] = useState<'book' | 'flashcards'>('book');

  const [flashIndex, setFlashIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [flashOrder, setFlashOrder] = useState<string[] | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vocabulary.filter((item) => {
      if (recentOnly && !lastStageVocabIds.includes(item.id)) return false;
      if (category !== 'all' && item.category !== category) return false;
      if (q) {
        return (
          item.english.toLowerCase().includes(q) ||
          item.thai.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [vocabulary, recentOnly, lastStageVocabIds, category, search]);

  const flashList = useMemo(() => {
    if (!flashOrder) return filtered;
    const map = new Map(filtered.map((v) => [v.id, v]));
    const ordered = flashOrder
      .map((id) => map.get(id))
      .filter((v): v is VocabItem => Boolean(v));
    const missing = filtered.filter((v) => !flashOrder.includes(v.id));
    return [...ordered, ...missing];
  }, [filtered, flashOrder]);

  const safeIndex = flashList.length > 0 ? flashIndex % flashList.length : 0;
  const activeFlashCard = flashList[safeIndex];

  const handleShuffleFlashcards = () => {
    audioEngine.playFlip();
    const ids = filtered.map((v) => v.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setFlashOrder(ids);
    setFlashIndex(0);
    setIsCardFlipped(false);
  };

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
            'linear-gradient(180deg, rgba(16,32,68,0.78) 0%, rgba(16,28,58,0.88) 100%)',
        }}
      />

      {/* Header */}
      <header className="relative z-20 safe-top safe-x mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onBack();
          }}
          className="btn-3d-blue flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>ย้อนกลับ</span>
        </button>

        {/* View Mode Switcher: Storybook Grid vs Flashcards */}
        <div className="flex items-center gap-1.5 rounded-full bg-[#102042]/90 p-1 border border-[#EFCB80]/60">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setViewMode('book');
            }}
            className={`flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
              viewMode === 'book'
                ? 'bg-[#EFCB80] text-[#3A2305]'
                : 'text-[#D7EBFF] hover:text-white'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>สมุดคำศัพท์</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setViewMode('flashcards');
              setIsCardFlipped(false);
            }}
            className={`flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
              viewMode === 'flashcards'
                ? 'bg-[#EFCB80] text-[#3A2305]'
                : 'text-[#D7EBFF] hover:text-white'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Flashcards</span>
          </button>
        </div>
      </header>

      <main className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-10 sm:px-6">
        <div className="mb-5 text-center">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFDF7]">
            Christmas Vocabulary Book
          </h1>
          <p className="mt-1 text-sm text-[#CBE2FA]">
            สมุดภาพนิทานคำศัพท์คริสต์มาส · กดปุ่มลำโพงเพื่อฝึกฟังและออกเสียงตามได้เลย ({filtered.length} คำ)
          </p>
        </div>

        {/* Search & Filters Panel */}
        <div className="ice-panel-dark mb-6 rounded-3xl p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8DD5F5]" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setFlashIndex(0);
                }}
                placeholder="ค้นหาคำศัพท์ (ภาษาอังกฤษ หรือ ภาษาไทย)..."
                className="h-11 w-full rounded-full bg-[#0E1E3C] pl-10 pr-4 text-sm text-[#F8FBFF] placeholder:text-[#7E97BF] border border-[#8DD5F5]/40 focus:border-[#EFCB80]"
              />
            </div>

            {/* Recent Stage Words Filter */}
            <button
              type="button"
              disabled={lastStageVocabIds.length === 0}
              onClick={() => {
                audioEngine.playClick();
                setRecentOnly((prev) => !prev);
                setFlashIndex(0);
              }}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-colors border ${
                recentOnly
                  ? 'bg-[#EFCB80] text-[#3A2305] border-white'
                  : 'bg-[#172C52] text-[#D7EBFF] border-[#EFCB80]/50 hover:bg-[#1E3A6C]'
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              <Sparkles className="h-4 w-4" />
              <span>
                คำศัพท์จากด่านล่าสุด{' '}
                {lastStageVocabIds.length > 0 ? `(${lastStageVocabIds.length})` : ''}
              </span>
            </button>
          </div>

          {/* Category Buttons */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setCategory(cat);
                    setFlashIndex(0);
                  }}
                  className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#8DD5F5] text-[#102446]'
                      : 'bg-[#0F2040]/80 text-[#CBE2FA] hover:bg-[#1A3564]'
                  }`}
                >
                  {CATEGORY_LABELS[cat].th} ({CATEGORY_LABELS[cat].en})
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty Search State */}
        {filtered.length === 0 && (
          <div className="ice-panel mx-auto max-w-md rounded-3xl p-8 text-center text-[#172C52]">
            <p className="font-display text-xl font-bold">ไม่พบคำศัพท์ที่ค้นหา</p>
            <p className="mt-1 text-sm text-[#4A5E8A]">
              ลองล้างคำค้นหาหรือเปลี่ยนหมวดหมู่ดูนะ
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('all');
                setRecentOnly(false);
              }}
              className="btn-3d-blue mt-4 rounded-full px-5 py-2 text-sm font-bold"
            >
              แสดงคำศัพท์ทั้งหมด
            </button>
          </div>
        )}

        {/* VIEW 1: Storybook Grid */}
        {viewMode === 'book' && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="ice-panel group flex flex-col items-center justify-between rounded-[1.8rem] p-4 text-center text-[#172C52] transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex w-full items-center justify-between text-[11px] font-semibold text-[#5A6D94] mb-1">
                  <span>{CATEGORY_LABELS[item.category]?.th || item.category}</span>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.unlock();
                      audioEngine.speakWord(item.english, true);
                    }}
                    aria-label={`ฟังเสียงคำว่า ${item.english}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3AA3E8] text-white shadow hover:bg-[#52B5F4] transition-transform active:scale-95"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>

                <div className="my-2 flex h-32 w-32 items-center justify-center rounded-2xl bg-white/90 p-2.5 border border-[#EFCB80]/60 shadow-inner">
                  <SpriteImage
                    assetId={item.assetId}
                    src={item.image}
                    alt={item.english}
                    customAssets={customAssets}
                    className="h-full w-full object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-105"
                  />
                </div>

                <div className="mt-1">
                  <h2 className="font-display text-xl font-bold text-[#172C52]">
                    {item.english}
                  </h2>
                  <p className="mt-0.5 text-sm font-semibold text-[#4E638D]">
                    {item.thai}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* VIEW 2: Interactive Flashcards Mode */}
        {viewMode === 'flashcards' && activeFlashCard && (
          <div className="mx-auto flex w-full max-w-lg flex-col items-center">
            <div className="mb-3 flex w-full items-center justify-between text-sm text-[#D7EBFF]">
              <span className="tabular-nums font-semibold">
                การ์ดที่ {safeIndex + 1} / {flashList.length}
              </span>
              <button
                type="button"
                onClick={handleShuffleFlashcards}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#172C52]/90 px-3.5 py-1.5 text-xs font-bold text-[#EFCB80] border border-[#EFCB80]/60 hover:bg-[#223E70]"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>สลับการ์ด</span>
              </button>
            </div>

            {/* 3D Flip Flashcard */}
            <div className="card-scene h-[340px] sm:h-[370px] w-full">
              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.playFlip();
                  setIsCardFlipped((f) => !f);
                }}
                className="h-full w-full rounded-[2rem] text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#EFCB80]"
                aria-label="แตะเพื่อพลิกดูความหมาย"
              >
                <div className={`card-inner ${isCardFlipped ? 'is-flipped' : ''}`}>
                  {/* Front: Large Picture + English */}
                  <div className="card-face card-front-snow flex flex-col items-center justify-between p-6 text-center rounded-[2rem]">
                    <span className="text-xs font-semibold text-[#5E739B]">
                      แตะการ์ดเพื่อพลิกดูคำแปลภาษาไทย
                    </span>

                    <div className="flex h-44 w-44 items-center justify-center">
                      <SpriteImage
                        assetId={activeFlashCard.assetId}
                        src={activeFlashCard.image}
                        alt={activeFlashCard.english}
                        customAssets={customAssets}
                      />
                    </div>

                    <div>
                      <h2 className="font-display text-3xl font-bold text-[#172C52]">
                        {activeFlashCard.english}
                      </h2>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#6E52B5]">
                        <RotateCw className="h-3.5 w-3.5" />
                        <span>คลิกเพื่อพลิกการ์ด</span>
                      </p>
                    </div>
                  </div>

                  {/* Back: Thai Meaning + Picture Mini + Category */}
                  <div className="card-face card-face-front flex flex-col items-center justify-between rounded-[2rem] bg-gradient-to-b from-[#FFF5F9] via-[#F4F0FF] to-[#EBF6FF] p-6 text-center border-[3px] border-[#EFCB80] shadow-xl">
                    <span className="text-xs font-bold text-[#7558C7]">
                      คำแปลภาษาไทย · {CATEGORY_LABELS[activeFlashCard.category]?.th}
                    </span>

                    <div className="flex flex-col items-center">
                      <div className="mb-3 h-28 w-28">
                        <SpriteImage
                          assetId={activeFlashCard.assetId}
                          src={activeFlashCard.image}
                          alt={activeFlashCard.english}
                          customAssets={customAssets}
                        />
                      </div>
                      <p className="text-3xl font-bold text-[#172C52]">
                        {activeFlashCard.thai}
                      </p>
                      <p className="font-display mt-1 text-lg font-semibold text-[#4A6290]">
                        {activeFlashCard.english}
                      </p>
                    </div>

                    <span className="text-xs font-semibold text-[#6E52B5]">
                      แตะอีกครั้งเพื่อพลิกกลับ
                    </span>
                  </div>
                </div>
              </button>
            </div>

            {/* Flashcard Controls */}
            <div className="mt-5 flex w-full items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setIsCardFlipped(false);
                  setFlashIndex((i) => (i - 1 + flashList.length) % flashList.length);
                }}
                className="btn-3d-blue flex min-h-[48px] items-center gap-1 rounded-full px-4 py-2 text-sm font-bold"
              >
                <ChevronLeft className="h-5 w-5" />
                <span>ก่อนหน้า</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.speakWord(activeFlashCard.english, true);
                }}
                className="btn-3d-gold flex min-h-[48px] items-center gap-2 rounded-full px-5 py-2 text-sm font-bold"
              >
                <Volume2 className="h-5 w-5" />
                <span>ฟังเสียง</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setIsCardFlipped(false);
                  setFlashIndex((i) => (i + 1) % flashList.length);
                }}
                className="btn-3d-blue flex min-h-[48px] items-center gap-1 rounded-full px-4 py-2 text-sm font-bold"
              >
                <span>ถัดไป</span>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
