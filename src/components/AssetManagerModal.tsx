import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Crop,
  Download,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  DEFAULT_BACKGROUNDS,
  MASCOT_SPRITES,
  ORIGINAL_ATTACHMENTS,
  STAGES,
} from '../data/gameData';
import {
  CustomAssetMap,
  MascotId,
  SheetSlotId,
  VocabCategory,
  VocabItem,
} from '../types/game';
import { audioEngine } from '../utils/audioEngine';
import { downloadTextFile } from '../utils/storage';
import { SpriteImage } from './SpriteImage';

interface AssetManagerModalProps {
  vocabulary: VocabItem[];
  customAssets: CustomAssetMap;
  onSaveCustomAsset: (assetId: string, dataUrl: string) => Promise<void>;
  onDeleteCustomAsset: (assetId: string) => Promise<void>;
  onUpdateVocabulary: (next: VocabItem[]) => void;
  onResetAllAssets: () => Promise<void>;
  onImportBundle: (vocab: VocabItem[], assets: CustomAssetMap) => Promise<void>;
  onClose: () => void;
}

const SHEET_SLOTS: Array<{ id: SheetSlotId; assetId: string; title: string; subtitle: string; defaultUrl: string }> = [
  {
    id: 'main_menu',
    assetId: 'sheet_main_menu',
    title: '1. Main Menu Artwork',
    subtitle: 'ภาพต้นแบบหน้าหลัก (ใช้ครอปเฉพาะส่วนที่ไม่ปน UI เดิม)',
    defaultUrl: ORIGINAL_ATTACHMENTS.main_menu,
  },
  {
    id: 'characters_sheet',
    assetId: 'sheet_characters',
    title: '2. Character Sprite Sheet',
    subtitle: 'แผ่นสไปรท์มาสคอตและตัวละคร 8 ท่าทาง',
    defaultUrl: ORIGINAL_ATTACHMENTS.characters_sheet,
  },
  {
    id: 'items_sheet',
    assetId: 'sheet_items',
    title: '3. Christmas Item Sprite Sheet',
    subtitle: 'แผ่นสไปรท์ไอเทมคริสต์มาส 12 ชิ้น',
    defaultUrl: ORIGINAL_ATTACHMENTS.items_sheet,
  },
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

// Flood-fill near-white exterior pixels to transparent for clean sprite cutouts
function removeWhiteBackgroundFromCanvas(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isNearWhite = (idx: number) => {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const a = data[idx + 3];
    return a > 0 && r > 236 && g > 236 && b > 236;
  };

  const pushIfWhite = (x: number, y: number) => {
    const pos = y * w + x;
    if (visited[pos]) return;
    if (isNearWhite(pos * 4)) {
      visited[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfWhite(x, 0);
    pushIfWhite(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfWhite(0, y);
    pushIfWhite(w - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    data[pos * 4 + 3] = 0;
    const x = pos % w;
    const y = (pos - x) / w;
    if (x > 0) pushIfWhite(x - 1, y);
    if (x < w - 1) pushIfWhite(x + 1, y);
    if (y > 0) pushIfWhite(x, y - 1);
    if (y < h - 1) pushIfWhite(x, y + 1);
  }

  ctx.putImageData(imgData, 0, 0);
}

export const AssetManagerModal: React.FC<AssetManagerModalProps> = ({
  vocabulary,
  customAssets,
  onSaveCustomAsset,
  onDeleteCustomAsset,
  onUpdateVocabulary,
  onResetAllAssets,
  onImportBundle,
  onClose,
}) => {
  const [tab, setTab] = useState<'cropper' | 'vocab' | 'scenes' | 'backup'>('cropper');
  const [activeSlot, setActiveSlot] = useState<SheetSlotId>('items_sheet');

  // Crop region in percentages (0..100)
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(25);
  const [cropH, setCropH] = useState(33);
  const [removeWhiteBg, setRemoveWhiteBg] = useState(true);
  const [targetAssetId, setTargetAssetId] = useState<string>(vocabulary[0]?.assetId || 'vocab_santa_claus');
  const [previewDataUrl, setPreviewDataUrl] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');

  // New word form state
  const [newEn, setNewEn] = useState('');
  const [newTh, setNewTh] = useState('');
  const [newCat, setNewCat] = useState<VocabCategory>('magic');
  const [confirmReset, setConfirmReset] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const sheetContainerRef = useRef<HTMLDivElement | null>(null);

  const currentSlotConfig = SHEET_SLOTS.find((s) => s.id === activeSlot) || SHEET_SLOTS[0];
  const currentSheetSrc = customAssets[currentSlotConfig.assetId] || currentSlotConfig.defaultUrl;

  // Render live cropped preview whenever sheet or crop box changes
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const sx = Math.round((cropX / 100) * img.naturalWidth);
      const sy = Math.round((cropY / 100) * img.naturalHeight);
      const sw = Math.max(8, Math.round((cropW / 100) * img.naturalWidth));
      const sh = Math.max(8, Math.round((cropH / 100) * img.naturalHeight));

      const maxDim = 420;
      const scale = Math.min(1, maxDim / Math.max(sw, sh));
      const outW = Math.max(16, Math.round(sw * scale));
      const outH = Math.max(16, Math.round(sh * scale));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
      if (removeWhiteBg && activeSlot !== 'main_menu') {
        try {
          removeWhiteBackgroundFromCanvas(ctx, outW, outH);
        } catch {
          // ignore security error if ever tainted
        }
      }
      setPreviewDataUrl(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      if (!cancelled) setPreviewDataUrl('');
    };
    img.src = currentSheetSrc;
    return () => {
      cancelled = true;
    };
  }, [currentSheetSrc, cropX, cropY, cropW, cropH, removeWhiteBg, activeSlot]);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleUploadSheet = async (slot: SheetSlotId, file: File | undefined) => {
    if (!file) return;
    const slotCfg = SHEET_SLOTS.find((s) => s.id === slot);
    if (!slotCfg) return;
    const dataUrl = await readFileAsDataUrl(file);
    await onSaveCustomAsset(slotCfg.assetId, dataUrl);
    setActiveSlot(slot);
    showToast(`อัปโหลด ${slotCfg.title} สำเร็จแล้ว!`);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = sheetContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    dragStartRef.current = { x: px, y: py };
    setCropX(Math.round(px));
    setCropY(Math.round(py));
    setCropW(5);
    setCropH(5);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const rect = sheetContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    const x1 = Math.min(dragStartRef.current.x, px);
    const y1 = Math.min(dragStartRef.current.y, py);
    const w = Math.max(4, Math.abs(px - dragStartRef.current.x));
    const h = Math.max(4, Math.abs(py - dragStartRef.current.y));
    setCropX(Math.round(x1));
    setCropY(Math.round(y1));
    setCropW(Math.round(Math.min(100 - x1, w)));
    setCropH(Math.round(Math.min(100 - y1, h)));
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const handleApplyCrop = async () => {
    if (!previewDataUrl || !targetAssetId) return;
    audioEngine.playMatch(1);
    await onSaveCustomAsset(targetAssetId, previewDataUrl);
    showToast('บันทึกภาพที่ครอปลงในเกมเรียบร้อยแล้ว!');
  };

  const handleAddVocab = () => {
    const en = newEn.trim();
    const th = newTh.trim();
    if (!en || !th) return;
    audioEngine.playClick();
    const slug = `${en.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const newItem: VocabItem = {
      id: slug,
      english: en,
      thai: th,
      assetId: `vocab_custom_${slug}`,
      image: '/assets/sprites/star.png',
      category: newCat,
      isCustom: true,
    };
    onUpdateVocabulary([...vocabulary, newItem]);
    setNewEn('');
    setNewTh('');
    showToast(`เพิ่มคำศัพท์ "${en}" เรียบร้อยแล้ว!`);
  };

  const handleExportPack = () => {
    audioEngine.playClick();
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      vocabulary,
      customAssets,
    };
    downloadTextFile(
      `merry-match-quest-assets-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    showToast('ส่งออกชุดคำศัพท์และภาพเป็น JSON สำเร็จ!');
  };

  const handleImportPack = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        vocabulary?: VocabItem[];
        customAssets?: CustomAssetMap;
      };
      if (!Array.isArray(parsed.vocabulary)) {
        showToast('รูปแบบไฟล์ JSON ไม่ถูกต้อง');
        return;
      }
      await onImportBundle(parsed.vocabulary, parsed.customAssets || {});
      showToast('นำเข้าชุดคำศัพท์และรูปภาพสำเร็จ!');
    } catch {
      showToast('ไม่สามารถอ่านไฟล์ JSON ได้');
    }
  };

  const allTargets: Array<{ assetId: string; label: string }> = [
    ...vocabulary.map((v) => ({
      assetId: v.assetId,
      label: `คำศัพท์: ${v.english} (${v.thai})`,
    })),
    ...(Object.keys(MASCOT_SPRITES) as MascotId[]).map((m) => ({
      assetId: MASCOT_SPRITES[m].assetId,
      label: `มาสคอต: ${MASCOT_SPRITES[m].labelEn} (${MASCOT_SPRITES[m].labelTh})`,
    })),
    { assetId: 'bg_welcome', label: 'ฉากหลัง: หน้าแรก (Welcome Screen)' },
    ...STAGES.map((s) => ({
      assetId: s.backgroundAssetId,
      label: `ฉากหลังด่าน ${s.id}: ${s.nameEn} (${s.nameTh})`,
    })),
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Asset Manager ระบบจัดการรูปภาพและคำศัพท์"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08132A]/85 p-2.5 sm:p-4 backdrop-blur-sm"
    >
      <div className="ice-panel animate-pop-in flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[2rem] text-[#172C52]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#172C52]/10 bg-white/75 px-5 py-3.5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#172C52]">
              Asset Manager · จัดการภาพ สไปรท์ และคำศัพท์
            </h2>
            <p className="text-xs text-[#4A5E8A]">
              ภาพที่อัปโหลดหรือครอปจะถูกจัดเก็บใน IndexedDB ของเบราว์เซอร์เพื่อใช้เล่นในครั้งถัดไป
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            aria-label="ปิด Asset Manager"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#172C52] border border-[#EFCB80]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between gap-2 border-b border-[#172C52]/10 bg-white/45 px-4 py-2 overflow-x-auto">
          <div className="flex gap-1.5">
            {[
              { id: 'cropper' as const, icon: <Crop className="h-4 w-4" />, label: 'ครอป Sprite Sheet' },
              { id: 'vocab' as const, icon: <ImageIcon className="h-4 w-4" />, label: `คำศัพท์ (${vocabulary.length})` },
              { id: 'scenes' as const, icon: <Upload className="h-4 w-4" />, label: 'มาสคอตและฉากด่าน' },
              { id: 'backup' as const, icon: <Save className="h-4 w-4" />, label: 'นำเข้า/ส่งออก & คืนค่า' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
                  tab === t.id
                    ? 'bg-[#172C52] text-white'
                    : 'bg-white/80 text-[#34476E] hover:bg-white'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {statusMsg && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-300">
              <Check className="h-3.5 w-3.5" />
              {statusMsg}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* TAB 1: SPRITE SHEET UPLOAD & INTERACTIVE CROPPER */}
          {tab === 'cropper' && (
            <div className="space-y-4">
              {/* 3 Main Upload Slots */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {SHEET_SLOTS.map((slot) => {
                  const isActive = activeSlot === slot.id;
                  return (
                    <div
                      key={slot.id}
                      className={`rounded-2xl p-3 border-2 transition-colors ${
                        isActive
                          ? 'bg-white border-[#3AA3E8] shadow-md'
                          : 'bg-white/70 border-[#EFCB80]/50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveSlot(slot.id)}
                        className="w-full text-left"
                      >
                        <p className="text-xs font-bold text-[#172C52]">{slot.title}</p>
                        <p className="text-[11px] text-[#556A91] line-clamp-1">{slot.subtitle}</p>
                      </button>
                      <div className="mt-2 flex items-center gap-2">
                        <label className="flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#EEF5FF] px-3 py-1 text-xs font-bold text-[#172C52] border border-[#8DD5F5] hover:bg-[#DDEEFF]">
                          <Upload className="h-3.5 w-3.5" />
                          <span>อัปโหลดใหม่</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/jpg,image/webp"
                            className="hidden"
                            onChange={(e) => handleUploadSheet(slot.id, e.target.files?.[0])}
                          />
                        </label>
                        {customAssets[slot.assetId] && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomAsset(slot.assetId)}
                            title="คืนค่าภาพต้นฉบับ"
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 text-rose-700 border border-rose-200"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Cropper + Live Preview */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_1fr]">
                {/* Sheet Canvas Area */}
                <div className="rounded-2xl bg-white/90 p-3 border border-[#EFCB80]/60">
                  <div className="mb-2 flex items-center justify-between text-xs text-[#4A5E8A]">
                    <span className="font-bold text-[#172C52]">
                      ลากเมาส์บนภาพเพื่อเลือกกรอบครอป (Drag to Crop)
                    </span>
                    <span className="tabular-nums">
                      X:{cropX}% Y:{cropY}% · {cropW}%×{cropH}%
                    </span>
                  </div>

                  <div
                    ref={sheetContainerRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                    className="relative w-full cursor-crosshair select-none overflow-hidden rounded-xl bg-slate-100 border border-slate-300 touch-none"
                  >
                    <img
                      src={currentSheetSrc}
                      alt={currentSlotConfig.title}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="block w-full h-auto pointer-events-none"
                    />
                    {/* Crop Selection Overlay */}
                    <div
                      style={{
                        left: `${cropX}%`,
                        top: `${cropY}%`,
                        width: `${cropW}%`,
                        height: `${cropH}%`,
                      }}
                      className="pointer-events-none absolute border-2 border-[#3AA3E8] bg-[#8DD5F5]/20 shadow-[0_0_0_9999px_rgba(12,24,52,0.42)]"
                    />
                  </div>

                  {/* Quick Grid Presets */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="font-semibold text-[#5B6F96] self-center mr-1">
                      ขนาดช่องด่วน:
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCropW(25);
                        setCropH(33);
                      }}
                      className="rounded-full bg-[#EEF5FF] px-2.5 py-1 font-bold text-[#172C52]"
                    >
                      ช่อง 4×3 (ไอเทม)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCropW(25);
                        setCropH(50);
                      }}
                      className="rounded-full bg-[#EEF5FF] px-2.5 py-1 font-bold text-[#172C52]"
                    >
                      ช่อง 4×2 (ตัวละคร)
                    </button>
                  </div>
                </div>

                {/* Live Preview & Assign Controls */}
                <div className="flex flex-col justify-between rounded-2xl bg-white/90 p-4 border border-[#EFCB80]/60">
                  <div>
                    <p className="text-sm font-bold text-[#172C52] mb-2">
                      ตัวอย่างภาพหลังครอป (Preview)
                    </p>
                    <div
                      className="mx-auto flex h-44 w-44 items-center justify-center rounded-2xl border-2 border-[#EFCB80] p-2"
                      style={{
                        backgroundImage:
                          'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
                        backgroundSize: '16px 16px',
                        backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                      }}
                    >
                      {previewDataUrl ? (
                        <img
                          src={previewDataUrl}
                          alt="Cropped preview"
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-xs text-slate-500">กำลังโหลดตัวอย่าง...</span>
                      )}
                    </div>

                    {/* Fine Tune Sliders */}
                    <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-semibold text-[#4A5E8A]">
                      <label>
                        X: {cropX}%
                        <input
                          type="range"
                          min={0}
                          max={95}
                          value={cropX}
                          onChange={(e) => setCropX(Number(e.target.value))}
                          className="w-full accent-[#3AA3E8]"
                        />
                      </label>
                      <label>
                        Y: {cropY}%
                        <input
                          type="range"
                          min={0}
                          max={95}
                          value={cropY}
                          onChange={(e) => setCropY(Number(e.target.value))}
                          className="w-full accent-[#3AA3E8]"
                        />
                      </label>
                      <label>
                        กว้าง: {cropW}%
                        <input
                          type="range"
                          min={5}
                          max={100 - cropX}
                          value={cropW}
                          onChange={(e) => setCropW(Number(e.target.value))}
                          className="w-full accent-[#8A68D6]"
                        />
                      </label>
                      <label>
                        สูง: {cropH}%
                        <input
                          type="range"
                          min={5}
                          max={100 - cropY}
                          value={cropH}
                          onChange={(e) => setCropH(Number(e.target.value))}
                          className="w-full accent-[#8A68D6]"
                        />
                      </label>
                    </div>

                    {activeSlot !== 'main_menu' && (
                      <label className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-[#172C52] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={removeWhiteBg}
                          onChange={(e) => setRemoveWhiteBg(e.target.checked)}
                          className="h-4 w-4 accent-[#3AA3E8]"
                        />
                        <span>ลบพื้นหลังสีขาวให้โปร่งใสอัตโนมัติ</span>
                      </label>
                    )}

                    <div className="mt-3">
                      <label className="block text-xs font-bold text-[#172C52] mb-1">
                        กำหนดภาพนี้ให้กับ:
                      </label>
                      <select
                        value={targetAssetId}
                        onChange={(e) => setTargetAssetId(e.target.value)}
                        className="h-10 w-full rounded-xl bg-[#F4F8FF] px-3 text-xs font-semibold text-[#172C52] border border-[#B8A6E8]"
                      >
                        {allTargets.map((t) => (
                          <option key={t.assetId} value={t.assetId}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleApplyCrop}
                    className="btn-3d-blue mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold"
                  >
                    <Save className="h-4 w-4" />
                    <span>บันทึกภาพที่ครอปไปใช้งาน</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VOCABULARY EDITOR & SINGLE IMAGE UPLOAD */}
          {tab === 'vocab' && (
            <div className="space-y-4">
              {/* Add New Word Form */}
              <div className="rounded-2xl bg-white/90 p-4 border border-[#EFCB80]/60">
                <p className="text-sm font-bold text-[#172C52] mb-2.5">
                  เพิ่มคำศัพท์คริสต์มาสใหม่
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
                  <input
                    type="text"
                    value={newEn}
                    onChange={(e) => setNewEn(e.target.value)}
                    placeholder="คำศัพท์ภาษาอังกฤษ (เช่น Angel)"
                    className="h-10 rounded-xl bg-[#F5F9FF] px-3 text-xs font-semibold text-[#172C52] border border-[#CBD8EC]"
                  />
                  <input
                    type="text"
                    value={newTh}
                    onChange={(e) => setNewTh(e.target.value)}
                    placeholder="คำแปลภาษาไทย (เช่น นางฟ้า)"
                    className="h-10 rounded-xl bg-[#F5F9FF] px-3 text-xs font-semibold text-[#172C52] border border-[#CBD8EC]"
                  />
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as VocabCategory)}
                    className="h-10 rounded-xl bg-[#F5F9FF] px-3 text-xs font-semibold text-[#172C52] border border-[#CBD8EC]"
                  >
                    {(['characters', 'decorations', 'treats', 'winter', 'magic'] as VocabCategory[]).map(
                      (c) => (
                        <option key={c} value={c}>
                          {CATEGORY_LABELS[c].th}
                        </option>
                      )
                    )}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddVocab}
                    className="btn-3d-blue flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold"
                  >
                    <Plus className="h-4 w-4" />
                    <span>เพิ่มคำศัพท์</span>
                  </button>
                </div>
              </div>

              {/* Word List */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {vocabulary.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl bg-white/90 p-3 border border-[#EFCB80]/60"
                  >
                    <div className="h-16 w-16 shrink-0 rounded-xl bg-[#F4F8FF] p-1.5 border border-[#CBD8EC]">
                      <SpriteImage
                        assetId={item.assetId}
                        src={item.image}
                        alt={item.english}
                        customAssets={customAssets}
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <input
                        type="text"
                        value={item.english}
                        onChange={(e) =>
                          onUpdateVocabulary(
                            vocabulary.map((v) =>
                              v.id === item.id ? { ...v, english: e.target.value } : v
                            )
                          )
                        }
                        aria-label="คำศัพท์ภาษาอังกฤษ"
                        className="w-full rounded-lg bg-[#F7FAFF] px-2 py-1 text-xs font-bold text-[#172C52] border border-slate-200"
                      />
                      <input
                        type="text"
                        value={item.thai}
                        onChange={(e) =>
                          onUpdateVocabulary(
                            vocabulary.map((v) =>
                              v.id === item.id ? { ...v, thai: e.target.value } : v
                            )
                          )
                        }
                        aria-label="คำแปลภาษาไทย"
                        className="w-full rounded-lg bg-[#F7FAFF] px-2 py-1 text-xs text-[#445982] border border-slate-200"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <label className="flex h-8 cursor-pointer items-center justify-center gap-1 rounded-full bg-[#EEF5FF] px-2.5 text-[11px] font-bold text-[#172C52] border border-[#8DD5F5]">
                        <Upload className="h-3 w-3" />
                        <span>เปลี่ยนรูป</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/jpg,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await readFileAsDataUrl(f);
                            await onSaveCustomAsset(item.assetId, url);
                            showToast(`อัปเดตรูปภาพ ${item.english} แล้ว!`);
                          }}
                        />
                      </label>

                      {customAssets[item.assetId] && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomAsset(item.assetId)}
                          className="flex h-7 items-center justify-center gap-1 rounded-full bg-amber-50 px-2 text-[10px] font-bold text-amber-800 border border-amber-200"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>คืนค่า</span>
                        </button>
                      )}

                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateVocabulary(vocabulary.filter((v) => v.id !== item.id))
                          }
                          className="flex h-7 items-center justify-center gap-1 rounded-full bg-rose-50 px-2 text-[10px] font-bold text-rose-700 border border-rose-200"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>ลบคำ</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: MASCOTS & STAGE BACKDROPS */}
          {tab === 'scenes' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-base font-bold text-[#172C52] mb-2.5">
                  ภาพมาสคอตและตัวละคร (Mascots)
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(Object.keys(MASCOT_SPRITES) as MascotId[]).map((mId) => {
                    const sp = MASCOT_SPRITES[mId];
                    return (
                      <div
                        key={mId}
                        className="flex items-center gap-3 rounded-2xl bg-white/90 p-3 border border-[#EFCB80]/60"
                      >
                        <div className="h-14 w-14 shrink-0 rounded-xl bg-[#F4F8FF] p-1">
                          <SpriteImage
                            assetId={sp.assetId}
                            src={sp.image}
                            alt={sp.labelEn}
                            customAssets={customAssets}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#172C52] truncate">{sp.labelEn}</p>
                          <p className="text-[11px] text-[#556A91] truncate">{sp.labelTh}</p>
                          <div className="mt-1.5 flex gap-1.5">
                            <label className="cursor-pointer rounded-full bg-[#EEF5FF] px-2.5 py-0.5 text-[11px] font-bold text-[#172C52] border border-[#8DD5F5]">
                              อัปโหลด
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/jpg,image/webp"
                                className="hidden"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  const url = await readFileAsDataUrl(f);
                                  await onSaveCustomAsset(sp.assetId, url);
                                  showToast(`เปลี่ยนภาพ ${sp.labelEn} แล้ว!`);
                                }}
                              />
                            </label>
                            {customAssets[sp.assetId] && (
                              <button
                                type="button"
                                onClick={() => onDeleteCustomAsset(sp.assetId)}
                                className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200"
                              >
                                คืนค่า
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#172C52] mb-2.5">
                  ภาพฉากหลังหน้าแรกและทั้ง 6 ด่าน (Stage Backdrops)
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    {
                      assetId: 'bg_welcome',
                      title: 'หน้าแรก (Welcome Scene)',
                      defaultUrl: DEFAULT_BACKGROUNDS.welcome,
                    },
                    ...STAGES.map((s) => ({
                      assetId: s.backgroundAssetId,
                      title: `ด่าน ${s.id}: ${s.nameEn} (${s.nameTh})`,
                      defaultUrl: s.defaultBackground,
                    })),
                  ].map((scene) => (
                    <div
                      key={scene.assetId}
                      className="flex items-center gap-3 rounded-2xl bg-white/90 p-3 border border-[#EFCB80]/60"
                    >
                      <img
                        src={customAssets[scene.assetId] || scene.defaultUrl}
                        alt={scene.title}
                        referrerPolicy="no-referrer"
                        className="h-14 w-24 shrink-0 rounded-xl object-cover border border-slate-300"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#172C52] truncate">{scene.title}</p>
                        <div className="mt-1.5 flex gap-1.5">
                          <label className="cursor-pointer rounded-full bg-[#EEF5FF] px-3 py-1 text-[11px] font-bold text-[#172C52] border border-[#8DD5F5]">
                            เปลี่ยนฉากหลัง
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/jpg,image/webp"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const url = await readFileAsDataUrl(f);
                                await onSaveCustomAsset(scene.assetId, url);
                                showToast(`เปลี่ยนภาพฉากหลัง ${scene.title} แล้ว!`);
                              }}
                            />
                          </label>
                          {customAssets[scene.assetId] && (
                            <button
                              type="button"
                              onClick={() => onDeleteCustomAsset(scene.assetId)}
                              className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 border border-amber-200"
                            >
                              คืนค่า
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: EXPORT / IMPORT / RESTORE DEFAULTS */}
          {tab === 'backup' && (
            <div className="mx-auto max-w-xl space-y-4">
              <div className="rounded-2xl bg-white/90 p-5 border border-[#EFCB80]/60">
                <h3 className="font-display text-lg font-bold text-[#172C52]">
                  ส่งออกและนำเข้าชุดข้อมูลคำศัพท์พร้อมรูปภาพ
                </h3>
                <p className="mt-1 text-xs text-[#4F648D]">
                  สำรองไฟล์ JSON เพื่อนำไปเปิดใช้งานต่อบนเครื่องคอมพิวเตอร์ แท็บเล็ต หรือกระดานอัจฉริยะในห้องเรียนอื่น
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportPack}
                    className="btn-3d-blue flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-bold"
                  >
                    <Download className="h-4 w-4" />
                    <span>ส่งออกชุดคำศัพท์ + ภาพ (JSON)</span>
                  </button>

                  <label className="btn-3d-lavender flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-bold">
                    <Upload className="h-4 w-4" />
                    <span>นำเข้าชุดข้อมูล (JSON)</span>
                    <input
                      type="file"
                      accept="application/json,.json"
                      className="hidden"
                      onChange={(e) => handleImportPack(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-2xl bg-rose-50/90 p-5 border border-rose-200">
                <h3 className="font-display text-lg font-bold text-rose-900">
                  คืนค่ารูปภาพและคำศัพท์เริ่มต้นทั้งหมด
                </h3>
                <p className="mt-1 text-xs text-rose-700">
                  การคืนค่าจะลบรูปภาพที่อัปโหลดเองใน IndexedDB และรีเซ็ตคำศัพท์กลับเป็นชุดคริสต์มาสต้นฉบับ 24 คำ
                </p>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="mt-3 flex min-h-[44px] items-center gap-2 rounded-full bg-rose-600 px-5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-rose-700"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>คืนค่าภาพและคำศัพท์เริ่มต้น</span>
                  </button>
                ) : (
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await onResetAllAssets();
                        setConfirmReset(false);
                        showToast('คืนค่าภาพและคำศัพท์เริ่มต้นเรียบร้อยแล้ว!');
                      }}
                      className="rounded-full bg-rose-700 px-4 py-2 text-xs font-bold text-white"
                    >
                      ยืนยันการคืนค่า
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#172C52] border border-slate-300"
                    >
                      ยกเลิก
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
