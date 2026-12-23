import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Map,
  Printer,
  Snowflake,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  DEFAULT_BACKGROUNDS,
  getModeTotalStars,
  MASCOT_SPRITES,
  MODE_INFO,
  STAGES,
} from '../data/gameData';
import { CustomAssetMap, GameMode, SavedState } from '../types/game';
import { audioEngine } from '../utils/audioEngine';
import { SpriteImage } from './SpriteImage';

interface FinalRewardScreenProps {
  savedState: SavedState;
  customAssets: CustomAssetMap;
  onBackToMap: () => void;
  onBackHome: () => void;
}

const CELEBRATION_CAST: Array<keyof typeof MASCOT_SPRITES> = [
  'snowman',
  'gingerbread_man',
  'santa_claus',
  'elf_star',
  'reindeer',
  'polar_bear',
  'snow_fox',
];

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export const FinalRewardScreen: React.FC<FinalRewardScreenProps> = ({
  savedState,
  customAssets,
  onBackToMap,
  onBackHome,
}) => {
  const [exporting, setExporting] = useState(false);

  const mode: GameMode = savedState.selectedMode;
  const modeInfo = MODE_INFO[mode];
  const totalStars = getModeTotalStars(savedState, mode);
  const totalScore = STAGES.reduce(
    (sum, s) => sum + (savedState.progress[mode]?.levels[s.id]?.bestScore || 0),
    0
  );
  const displayName = savedState.playerName.trim() || 'Christmas Adventurer';
  const awardDateTh = new Date().toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const awardDateEn = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleDownloadPng = async () => {
    setExporting(true);
    audioEngine.playClick();
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1130;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background rich winter royal cream-blue gradient
      const bg = ctx.createLinearGradient(0, 0, 1600, 1130);
      bg.addColorStop(0, '#FFFDF7');
      bg.addColorStop(0.5, '#F2F7FF');
      bg.addColorStop(1, '#F6F0FF');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1600, 1130);

      // Decorative Midnight Header Band
      const headerGrad = ctx.createLinearGradient(0, 0, 1600, 0);
      headerGrad.addColorStop(0, '#172C52');
      headerGrad.addColorStop(0.5, '#25427A');
      headerGrad.addColorStop(1, '#172C52');
      ctx.fillStyle = headerGrad;
      ctx.fillRect(48, 48, 1504, 178);

      // Outer Golden Snowflake Border
      ctx.strokeStyle = '#D9A243';
      ctx.lineWidth = 14;
      ctx.strokeRect(32, 32, 1536, 1066);

      ctx.strokeStyle = '#EFCB80';
      ctx.lineWidth = 4;
      ctx.strokeRect(52, 52, 1496, 1026);

      // Corner snowflakes drawn procedurally
      const drawSnowflake = (cx: number, cy: number, radius: number, color: string) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -radius);
          ctx.moveTo(0, -radius * 0.55);
          ctx.lineTo(-radius * 0.25, -radius * 0.78);
          ctx.moveTo(0, -radius * 0.55);
          ctx.lineTo(radius * 0.25, -radius * 0.78);
          ctx.stroke();
        }
        ctx.restore();
      };

      drawSnowflake(108, 110, 26, '#EFCB80');
      drawSnowflake(1492, 110, 26, '#EFCB80');
      drawSnowflake(108, 1018, 28, '#D9A243');
      drawSnowflake(1492, 1018, 28, '#D9A243');

      // Header Typography
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FDE7A8';
      ctx.font = '700 54px "Fredoka", "Prompt", sans-serif';
      ctx.fillText('Certificate of Achievement', 800, 128);

      ctx.fillStyle = '#8DD5F5';
      ctx.font = '600 30px "Prompt", sans-serif';
      ctx.fillText('Merry Match Quest · มหัศจรรย์ภารกิจจับคู่คริสต์มาส', 800, 182);

      // Subtitle
      ctx.fillStyle = '#6A4BA8';
      ctx.font = '700 34px "Fredoka", "Prompt", sans-serif';
      ctx.fillText('★  Christmas Memory Champion  ★', 800, 298);

      ctx.fillStyle = '#475C85';
      ctx.font = '500 28px "Prompt", sans-serif';
      ctx.fillText('ใบประกาศนียบัตรฉบับนี้ขอมอบให้แก่ / Proudly Presented To', 800, 360);

      // Player Name
      ctx.fillStyle = '#172C52';
      ctx.font = '700 66px "Prompt", "Fredoka", sans-serif';
      ctx.fillText(displayName, 800, 452);

      // Golden Underline
      ctx.strokeStyle = '#EFCB80';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(430, 480);
      ctx.lineTo(1170, 480);
      ctx.stroke();

      // Achievement Body Copy
      ctx.fillStyle = '#2B3F66';
      ctx.font = '500 28px "Prompt", sans-serif';
      ctx.fillText(
        'สำหรับการพิชิตภารกิจ Merry Match Quest ครบทั้ง 6 ด่านด้วยความตั้งใจและความจำอันยอดเยี่ยม',
        800,
        548
      );
      ctx.fillStyle = '#53678E';
      ctx.font = '500 24px "Prompt", sans-serif';
      ctx.fillText(
        `Mode Completed: ${modeInfo.titleEn} (${modeInfo.titleTh})`,
        800,
        598
      );

      // Stats Boxes
      const drawStatCard = (x: number, label: string, value: string) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#EFCB80';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(x, 650, 290, 130, 24);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#5B6F96';
        ctx.font = '600 22px "Prompt", sans-serif';
        ctx.fillText(label, x + 145, 700);

        ctx.fillStyle = '#172C52';
        ctx.font = '700 38px "Fredoka", "Prompt", sans-serif';
        ctx.fillText(value, x + 145, 754);
      };

      drawStatCard(340, 'จำนวนดาวที่ได้รับ', `${totalStars} / 18 ★`);
      drawStatCard(655, 'คะแนนรวมสูงสุด', `${totalScore.toLocaleString()}`);
      drawStatCard(970, 'โหมดที่พิชิต', modeInfo.titleEn);

      // Load and draw Mascot & Trophy images
      const [elfImg, trophyImg] = await Promise.all([
        loadImage(customAssets[MASCOT_SPRITES.elf_star.assetId] || MASCOT_SPRITES.elf_star.image),
        loadImage(customAssets[MASCOT_SPRITES.trophy.assetId] || MASCOT_SPRITES.trophy.image),
      ]);

      if (elfImg) {
        const ratio = Math.min(250 / elfImg.width, 280 / elfImg.height);
        const w = elfImg.width * ratio;
        const h = elfImg.height * ratio;
        ctx.drawImage(elfImg, 135, 730 - h / 2, w, h);
      }
      if (trophyImg) {
        const ratio = Math.min(240 / trophyImg.width, 260 / trophyImg.height);
        const w = trophyImg.width * ratio;
        const h = trophyImg.height * ratio;
        ctx.drawImage(trophyImg, 1465 - w, 730 - h / 2, w, h);
      }

      // Footer Date & Merry Christmas
      ctx.fillStyle = '#4A5E8A';
      ctx.font = '500 24px "Prompt", sans-serif';
      ctx.fillText(`วันที่ได้รับรางวัล: ${awardDateTh} (${awardDateEn})`, 800, 885);

      ctx.fillStyle = '#B87C1D';
      ctx.font = '700 34px "Fredoka", "Prompt", sans-serif';
      ctx.fillText('Merry Christmas! Flip, Match & Make Christmas Magic!', 800, 968);

      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `Merry-Match-Quest-Certificate-${displayName.replace(/\s+/g, '_')}.png`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setExporting(false);
    }
  };

  const bgUrl = customAssets['bg_stage_6'] || DEFAULT_BACKGROUNDS.stage6;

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
            'linear-gradient(180deg, rgba(16,30,66,0.72) 0%, rgba(20,32,74,0.86) 100%)',
        }}
      />

      {/* Top Navigation */}
      <header className="relative z-20 safe-top safe-x mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onBackToMap();
          }}
          className="btn-3d-blue flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold"
        >
          <Map className="h-4 w-4" />
          <span>กลับแผนที่</span>
        </button>

        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onBackHome();
          }}
          className="btn-3d-lavender flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>หน้าแรก</span>
        </button>
      </header>

      <main className="relative z-20 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 pb-12 sm:px-6">
        {/* Grand Celebration Header */}
        <div className="mb-5 text-center">
          <p className="inline-flex items-center gap-2 text-sm font-bold text-[#EFCB80]">
            <Sparkles className="h-4 w-4" />
            <span>ดวงดาวแห่งความทรงจำกลับมาครบแล้ว!</span>
            <Sparkles className="h-4 w-4" />
          </p>
          <h1 className="font-display mt-1 text-4xl sm:text-5xl font-bold text-[#FFFDF7] drop-shadow-[0_4px_12px_rgba(9,20,44,0.65)]">
            Merry Christmas!
          </h1>
          <p className="mt-1 text-sm sm:text-base text-[#D7EBFF]">
            ตัวละครทั้งหมดจากหมู่บ้านคริสต์มาสมาร่วมแสดงความยินดีกับ {displayName}!
          </p>
        </div>

        {/* All Characters + Golden Trophy Celebration Parade */}
        <div className="mb-6 flex flex-wrap items-end justify-center gap-1 sm:gap-2">
          {CELEBRATION_CAST.map((id, index) => {
            const sp = MASCOT_SPRITES[id];
            const isCenter = id === 'elf_star';
            return (
              <div
                key={id}
                style={{ animationDelay: `${index * 120}ms` }}
                className={`animate-float-gentle drop-shadow-[0_10px_18px_rgba(8,18,40,0.55)] ${
                  isCenter
                    ? 'h-24 w-24 sm:h-32 sm:w-32 z-10'
                    : 'h-16 w-16 sm:h-24 sm:w-24'
                }`}
              >
                <SpriteImage
                  assetId={sp.assetId}
                  src={sp.image}
                  alt={sp.labelEn}
                  customAssets={customAssets}
                />
              </div>
            );
          })}
        </div>

        {/* Bilingual Certificate of Achievement Card */}
        <section
          id="printable-certificate"
          aria-label="ใบประกาศนียบัตร"
          className="relative w-full max-w-3xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#FFFDF7] via-[#F2F7FF] to-[#F7F1FF] p-3 sm:p-5 text-[#172C52] border-[6px] border-[#D9A243] shadow-[0_22px_55px_rgba(6,14,34,0.65)]"
        >
          <div className="relative rounded-[1.5rem] border-2 border-[#EFCB80] p-5 sm:p-8 text-center">
            {/* Corner Snowflakes */}
            <Snowflake
              aria-hidden="true"
              className="absolute top-3 left-3 h-6 w-6 text-[#D9A243]"
            />
            <Snowflake
              aria-hidden="true"
              className="absolute top-3 right-3 h-6 w-6 text-[#D9A243]"
            />
            <Snowflake
              aria-hidden="true"
              className="absolute bottom-3 left-3 h-6 w-6 text-[#D9A243]"
            />
            <Snowflake
              aria-hidden="true"
              className="absolute bottom-3 right-3 h-6 w-6 text-[#D9A243]"
            />

            {/* Header Banner */}
            <div className="rounded-2xl bg-gradient-to-r from-[#172C52] via-[#26447D] to-[#172C52] px-4 py-4 text-center shadow">
              <p className="font-display text-2xl sm:text-4xl font-bold text-[#FDE7A8]">
                Certificate of Achievement
              </p>
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#8DD5F5]">
                Merry Match Quest · มหัศจรรย์ภารกิจจับคู่คริสต์มาส
              </p>
            </div>

            <p className="font-display mt-5 text-lg sm:text-2xl font-bold text-[#6A4BA8]">
              ★ Christmas Memory Champion ★
            </p>
            <p className="mt-2 text-xs sm:text-sm text-[#4A5E8A]">
              ขอมอบให้แก่ · Proudly Presented To
            </p>

            <h2 className="mt-2 border-b-2 border-[#EFCB80] pb-2 font-display text-3xl sm:text-5xl font-bold text-[#172C52] break-words">
              {displayName}
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-xs sm:text-sm leading-relaxed text-[#2C4068]">
              สำหรับการพิชิตภารกิจ <strong>Merry Match Quest</strong> ครบทั้ง 6 ด่าน
              ในโหมด <strong>{modeInfo.titleEn} ({modeInfo.titleTh})</strong>
            </p>

            {/* Mascot + Stats + Trophy Row */}
            <div className="mt-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-[110px_1fr_110px]">
              <div className="mx-auto h-24 w-24 sm:h-28 sm:w-28">
                <SpriteImage
                  assetId={MASCOT_SPRITES.elf_star.assetId}
                  src={MASCOT_SPRITES.elf_star.image}
                  alt="Frosty Elf"
                  customAssets={customAssets}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-2xl bg-white p-3 border border-[#EFCB80]">
                  <p className="text-[11px] font-semibold text-[#5C6F94]">
                    จำนวนดาวที่ได้รับ
                  </p>
                  <p className="font-display mt-1 inline-flex items-center gap-1 text-2xl font-bold text-[#172C52] tabular-nums">
                    <Star className="h-5 w-5 fill-[#F8C94C] text-[#D8941B]" />
                    {totalStars} / 18
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-3 border border-[#EFCB80]">
                  <p className="text-[11px] font-semibold text-[#5C6F94]">
                    คะแนนรวมสูงสุด
                  </p>
                  <p className="font-display mt-1 text-2xl font-bold text-[#172C52] tabular-nums">
                    {totalScore.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mx-auto h-24 w-24 sm:h-28 sm:w-28">
                <SpriteImage
                  assetId={MASCOT_SPRITES.trophy.assetId}
                  src={MASCOT_SPRITES.trophy.image}
                  alt="Golden Trophy"
                  customAssets={customAssets}
                />
              </div>
            </div>

            <p className="mt-5 text-xs sm:text-sm text-[#4A5E8A]">
              วันที่ได้รับรางวัล: <strong>{awardDateTh}</strong> ({awardDateEn})
            </p>
          </div>
        </section>

        {/* Download PNG & Print Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={exporting}
            onClick={handleDownloadPng}
            className="btn-3d-gold flex min-h-[50px] items-center gap-2 rounded-full px-6 py-2.5 text-sm sm:text-base font-bold"
          >
            <Download className="h-5 w-5" />
            <span>{exporting ? 'กำลังสร้างไฟล์ PNG...' : 'บันทึกใบประกาศเป็น PNG'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              window.print();
            }}
            className="btn-3d-blue flex min-h-[50px] items-center gap-2 rounded-full px-6 py-2.5 text-sm sm:text-base font-bold"
          >
            <Printer className="h-5 w-5" />
            <span>พิมพ์ใบประกาศนียบัตร</span>
          </button>
        </div>
      </main>
    </div>
  );
};
