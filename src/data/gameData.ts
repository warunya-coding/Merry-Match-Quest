import {
  GameMode,
  MascotId,
  SavedState,
  StageConfig,
  VocabCategory,
  VocabItem,
} from '../types/game';

export const DEFAULT_BACKGROUNDS = {
  welcome: '/src/assets/images/bg_snowy_village_1798039025984.jpg',
  stage1: '/src/assets/images/bg_snowy_village_1798039025984.jpg',
  stage2: '/src/assets/images/bg_candy_workshop_1798039027174.jpg',
  stage3: '/src/assets/images/bg_candy_workshop_1798039027174.jpg',
  stage4: '/src/assets/images/bg_reindeer_forest_1798039026415.jpg',
  stage5: '/src/assets/images/bg_crystal_castle_1798039029377.jpg',
  stage6: '/src/assets/images/bg_snowy_village_1798039025984.jpg',
} as const;

export const ORIGINAL_ATTACHMENTS = {
  main_menu: '/assets/aistudio/34BBAF0D-2F2F-4BF9-A8AD-B5428EEC2355_d3b8496e.png',
  characters_sheet: '/assets/aistudio/BA47BAF1-A148-4B59-AFFA-0F41FC5DB102_74df4c4e.png',
  items_sheet: '/assets/aistudio/16018E34-0B32-4B4D-9675-44F28A3E580F_6c331fc8.png',
} as const;

export const MASCOT_SPRITES: Record<MascotId, { assetId: string; image: string; labelEn: string; labelTh: string }> = {
  elf_wave: {
    assetId: 'mascot_elf_wave',
    image: '/assets/sprites/elf_wave.png',
    labelEn: 'Frosty Elf (Waving)',
    labelTh: 'ฟรอสตี้เอลฟ์ (โบกมือ)',
  },
  elf_star: {
    assetId: 'mascot_elf_star',
    image: '/assets/sprites/elf_star.png',
    labelEn: 'Frosty Elf (Star)',
    labelTh: 'ฟรอสตี้เอลฟ์ (ถือดาว)',
  },
  santa_claus: {
    assetId: 'mascot_santa_claus',
    image: '/assets/sprites/santa_claus.png',
    labelEn: 'Santa Claus',
    labelTh: 'ซานตาคลอส',
  },
  reindeer: {
    assetId: 'mascot_reindeer',
    image: '/assets/sprites/reindeer.png',
    labelEn: 'Reindeer',
    labelTh: 'กวางเรนเดียร์',
  },
  snowman: {
    assetId: 'mascot_snowman',
    image: '/assets/sprites/snowman.png',
    labelEn: 'Snowman',
    labelTh: 'ตุ๊กตาหิมะ',
  },
  gingerbread_man: {
    assetId: 'mascot_gingerbread_man',
    image: '/assets/sprites/gingerbread_man.png',
    labelEn: 'Gingerbread Man',
    labelTh: 'คุกกี้ขนมปังขิง',
  },
  polar_bear: {
    assetId: 'mascot_polar_bear',
    image: '/assets/sprites/polar_bear.png',
    labelEn: 'Polar Bear',
    labelTh: 'หมีขั้วโลก',
  },
  snow_fox: {
    assetId: 'mascot_snow_fox',
    image: '/assets/sprites/snow_fox.png',
    labelEn: 'Snow Fox',
    labelTh: 'จิ้งจอกหิมะ',
  },
  trophy: {
    assetId: 'mascot_trophy',
    image: '/assets/sprites/trophy.png',
    labelEn: 'Champion Trophy',
    labelTh: 'ถ้วยรางวัลแชมป์เปี้ยน',
  },
};

export const DEFAULT_VOCABULARY: VocabItem[] = [
  { id: 'santa-claus', english: 'Santa Claus', thai: 'ซานตาคลอส', assetId: 'vocab_santa_claus', image: '/assets/sprites/santa_claus.png', category: 'characters' },
  { id: 'christmas-tree', english: 'Christmas Tree', thai: 'ต้นคริสต์มาส', assetId: 'vocab_christmas_tree', image: '/assets/sprites/christmas_tree.png', category: 'decorations' },
  { id: 'snowman', english: 'Snowman', thai: 'ตุ๊กตาหิมะ', assetId: 'vocab_snowman', image: '/assets/sprites/snowman.png', category: 'characters' },
  { id: 'reindeer', english: 'Reindeer', thai: 'กวางเรนเดียร์', assetId: 'vocab_reindeer', image: '/assets/sprites/reindeer.png', category: 'characters' },
  { id: 'gift', english: 'Gift', thai: 'ของขวัญ', assetId: 'vocab_gift', image: '/assets/sprites/gift.png', category: 'magic' },
  { id: 'star', english: 'Star', thai: 'ดาว', assetId: 'vocab_star', image: '/assets/sprites/star.png', category: 'magic' },
  { id: 'bell', english: 'Bell', thai: 'กระดิ่ง', assetId: 'vocab_bell', image: '/assets/sprites/bell.png', category: 'decorations' },
  { id: 'candy-cane', english: 'Candy Cane', thai: 'ลูกกวาดไม้เท้า', assetId: 'vocab_candy_cane', image: '/assets/sprites/candy_cane.png', category: 'treats' },
  { id: 'stocking', english: 'Stocking', thai: 'ถุงเท้าคริสต์มาส', assetId: 'vocab_stocking', image: '/assets/sprites/stocking.png', category: 'decorations' },
  { id: 'sleigh', english: 'Sleigh', thai: 'รถเลื่อนหิมะ', assetId: 'vocab_sleigh', image: '/assets/sprites/sleigh.png', category: 'magic' },
  { id: 'wreath', english: 'Wreath', thai: 'พวงประดับคริสต์มาส', assetId: 'vocab_wreath', image: '/assets/sprites/wreath.png', category: 'decorations' },
  { id: 'snowflake', english: 'Snowflake', thai: 'เกล็ดหิมะ', assetId: 'vocab_snowflake', image: '/assets/sprites/snowflake.png', category: 'winter' },
  { id: 'gingerbread-man', english: 'Gingerbread Man', thai: 'คุกกี้ขนมปังขิงรูปคน', assetId: 'vocab_gingerbread_man', image: '/assets/sprites/gingerbread_man.png', category: 'characters' },
  { id: 'elf', english: 'Elf', thai: 'เอลฟ์', assetId: 'vocab_elf', image: '/assets/sprites/elf_wave.png', category: 'characters' },
  { id: 'candle', english: 'Candle', thai: 'เทียน', assetId: 'vocab_candle', image: '/assets/sprites/candle.png', category: 'decorations' },
  { id: 'snow-globe', english: 'Snow Globe', thai: 'ลูกแก้วหิมะ', assetId: 'vocab_snow_globe', image: '/assets/sprites/snow_globe.png', category: 'magic' },
  { id: 'christmas-lights', english: 'Christmas Lights', thai: 'ไฟประดับคริสต์มาส', assetId: 'vocab_christmas_lights', image: '/assets/sprites/christmas_lights.png', category: 'decorations' },
  { id: 'ornament', english: 'Ornament', thai: 'ของประดับต้นคริสต์มาส', assetId: 'vocab_ornament', image: '/assets/sprites/ornament.png', category: 'decorations' },
  { id: 'scarf', english: 'Scarf', thai: 'ผ้าพันคอ', assetId: 'vocab_scarf', image: '/assets/sprites/scarf.png', category: 'winter' },
  { id: 'mittens', english: 'Mittens', thai: 'ถุงมือกันหนาว', assetId: 'vocab_mittens', image: '/assets/sprites/mittens.png', category: 'winter' },
  { id: 'hot-chocolate', english: 'Hot Chocolate', thai: 'ช็อกโกแลตร้อน', assetId: 'vocab_hot_chocolate', image: '/assets/sprites/hot_chocolate.png', category: 'treats' },
  { id: 'holly', english: 'Holly', thai: 'ต้นฮอลลี่', assetId: 'vocab_holly', image: '/assets/sprites/holly.png', category: 'decorations' },
  { id: 'christmas-card', english: 'Christmas Card', thai: 'การ์ดคริสต์มาส', assetId: 'vocab_christmas_card', image: '/assets/sprites/christmas_card.png', category: 'magic' },
  { id: 'gingerbread-house', english: 'Gingerbread House', thai: 'บ้านขนมปังขิง', assetId: 'vocab_gingerbread_house', image: '/assets/sprites/gingerbread_house.png', category: 'treats' },
];

export const CATEGORY_LABELS: Record<VocabCategory | 'all', { en: string; th: string }> = {
  all: { en: 'All Words', th: 'ทั้งหมด' },
  characters: { en: 'Characters', th: 'ตัวละคร' },
  decorations: { en: 'Decorations', th: 'ของประดับ' },
  treats: { en: 'Sweet Treats', th: 'ขนมอร่อย' },
  winter: { en: 'Winter Cozy', th: 'ฤดูหนาว' },
  magic: { en: 'Magic & Gifts', th: 'เวทมนตร์และของขวัญ' },
};

export const STAGES: StageConfig[] = [
  {
    id: 1,
    nameEn: 'Snowy Welcome',
    nameTh: 'หมู่บ้านหิมะ',
    pairs: 3,
    mascotId: 'snowman',
    mascotNameEn: 'Snowman',
    mascotNameTh: 'ตุ๊กตาหิมะ',
    sceneDescTh: 'หมู่บ้านหิมะยามเช้าอันอบอุ่น',
    backgroundAssetId: 'bg_stage_1',
    defaultBackground: DEFAULT_BACKGROUNDS.stage1,
    ambientGradient: 'linear-gradient(180deg, rgba(141,213,245,0.28) 0%, rgba(23,44,82,0.52) 100%)',
    accentColor: '#8DD5F5',
    mapPos: { x: 14, y: 74 },
  },
  {
    id: 2,
    nameEn: 'Candy Cane Lane',
    nameTh: 'ถนนลูกกวาด',
    pairs: 4,
    mascotId: 'gingerbread_man',
    mascotNameEn: 'Gingerbread Man',
    mascotNameTh: 'คุกกี้ขนมปังขิง',
    sceneDescTh: 'หมู่บ้านขนมหวานสีพาสเทล',
    backgroundAssetId: 'bg_stage_2',
    defaultBackground: DEFAULT_BACKGROUNDS.stage2,
    ambientGradient: 'linear-gradient(180deg, rgba(244,191,209,0.28) 0%, rgba(44,27,68,0.56) 100%)',
    accentColor: '#F4BFD1',
    mapPos: { x: 31, y: 50 },
  },
  {
    id: 3,
    nameEn: "Santa's Workshop",
    nameTh: 'โรงงานซานต้า',
    pairs: 6,
    mascotId: 'santa_claus',
    mascotNameEn: 'Santa Claus',
    mascotNameTh: 'ซานตาคลอส',
    sceneDescTh: 'โรงงานของขวัญมหัศจรรย์',
    backgroundAssetId: 'bg_stage_3',
    defaultBackground: DEFAULT_BACKGROUNDS.stage3,
    ambientGradient: 'linear-gradient(180deg, rgba(239,203,128,0.25) 0%, rgba(36,24,52,0.62) 100%)',
    accentColor: '#EFCB80',
    mapPos: { x: 47, y: 73 },
  },
  {
    id: 4,
    nameEn: 'Reindeer Forest',
    nameTh: 'ป่ากวางเรนเดียร์',
    pairs: 8,
    mascotId: 'reindeer',
    mascotNameEn: 'Reindeer',
    mascotNameTh: 'กวางเรนเดียร์',
    sceneDescTh: 'ป่าสนใต้แสงดาวและแสงเหนือ',
    backgroundAssetId: 'bg_stage_4',
    defaultBackground: DEFAULT_BACKGROUNDS.stage4,
    ambientGradient: 'linear-gradient(180deg, rgba(165,221,208,0.2) 0%, rgba(16,35,64,0.62) 100%)',
    accentColor: '#A5DDD0',
    mapPos: { x: 62, y: 44 },
  },
  {
    id: 5,
    nameEn: 'Frozen Crystal Castle',
    nameTh: 'ปราสาทน้ำแข็ง',
    pairs: 10,
    mascotId: 'polar_bear',
    mascotNameEn: 'Polar Bear',
    mascotNameTh: 'หมีขั้วโลก',
    sceneDescTh: 'ปราสาทคริสตัลสีฟ้าและม่วง',
    backgroundAssetId: 'bg_stage_5',
    defaultBackground: DEFAULT_BACKGROUNDS.stage5,
    ambientGradient: 'linear-gradient(180deg, rgba(184,166,232,0.24) 0%, rgba(23,36,78,0.64) 100%)',
    accentColor: '#B8A6E8',
    mapPos: { x: 77, y: 66 },
  },
  {
    id: 6,
    nameEn: 'Christmas Miracle',
    nameTh: 'ปาฏิหาริย์คริสต์มาส',
    pairs: 12,
    mascotId: 'elf_star',
    secondaryMascotId: 'snow_fox',
    mascotNameEn: 'Frosty Elf & Snow Fox',
    mascotNameTh: 'ฟรอสตี้เอลฟ์และจิ้งจอกหิมะ',
    sceneDescTh: 'ลานเฉลิมฉลองใต้แสงเหนือ',
    backgroundAssetId: 'bg_stage_6',
    defaultBackground: DEFAULT_BACKGROUNDS.stage6,
    ambientGradient: 'linear-gradient(180deg, rgba(141,213,245,0.22) 0%, rgba(23,32,76,0.58) 100%)',
    accentColor: '#EFCB80',
    mapPos: { x: 88, y: 31 },
  },
];

export const MODE_INFO: Record<
  GameMode,
  {
    id: GameMode;
    titleEn: string;
    titleTh: string;
    descTh: string;
    descEn: string;
    badge: string;
    gradient: string;
  }
> = {
  picture: {
    id: 'picture',
    titleEn: 'Picture Match',
    titleTh: 'จับคู่ภาพเหมือน',
    descTh: 'เหมาะสำหรับผู้เริ่มต้น จับคู่ภาพคริสต์มาสที่เหมือนกัน พร้อมคำศัพท์ภาษาอังกฤษใต้ภาพ',
    descEn: 'Match identical Christmas illustrations with English vocabulary.',
    badge: 'ระดับเริ่มต้น',
    gradient: 'from-[#8DD5F5] to-[#56A8E8]',
  },
  word: {
    id: 'word',
    titleEn: 'Word Match',
    titleTh: 'จับคู่ภาพกับคำศัพท์',
    descTh: 'ฝึกเชื่อมโยงรูปภาพคริสต์มาสให้ตรงกับคำศัพท์ภาษาอังกฤษอย่างแม่นยำ',
    descEn: 'Pair each Christmas illustration with its matching English word.',
    badge: 'ฝึกคำศัพท์',
    gradient: 'from-[#B8A6E8] to-[#8668D6]',
  },
  bilingual: {
    id: 'bilingual',
    titleEn: 'Bilingual Match',
    titleTh: 'จับคู่อังกฤษ–ไทย',
    descTh: 'ท้าทายความจำด้วยการจับคู่คำศัพท์ภาษาอังกฤษกับคำแปลภาษาไทย',
    descEn: 'Match English Christmas words with their Thai translations.',
    badge: 'ท้าทายสองภาษา',
    gradient: 'from-[#F4BFD1] to-[#D982AA]',
  },
};

export const VICTORY_MESSAGES = [
  'Wonderful! You did it!',
  "You're a Christmas Superstar!",
  'Amazing Memory!',
  'เก่งมาก! ภารกิจสำเร็จแล้ว',
  'อีกหนึ่งดวงดาวแห่งความทรงจำกลับมาแล้ว!',
];

export const ELF_TIPS = {
  preview: [
    'จดจำตำแหน่งการ์ดให้ดีนะ เดี๋ยวจะคว่ำแล้ว!',
    'Look closely and remember each Christmas card!',
  ],
  playing: [
    'ลองเปิดการ์ดทีละ 2 ใบ เพื่อตามหาดวงดาวกันเถอะ!',
    'ค่อย ๆ คิดนะ ไม่ต้องรีบ ฟรอสตี้เอลฟ์เชียร์อยู่!',
  ],
  match: [
    'เย้! จับคู่ถูกต้อง เก่งสุด ๆ ไปเลย!',
    'Awesome match! แสงคริสต์มาสสว่างขึ้นแล้ว!',
    'สุดยอดความจำ! ไปต่อกันเลย!',
  ],
  combo: [
    'ว้าว! Combo ต่อเนื่อง มหัศจรรย์มาก!',
    'Super Combo! ดวงดาวเปล่งประกายแล้ว!',
  ],
  miss: [
    'ไม่เป็นไรนะ ลองจำภาพเมื่อกี้แล้วเปิดใหม่อีกครั้ง!',
    'เกือบถูกแล้ว! สู้ ๆ นะคนเก่ง!',
    'Nice try! ลองอีกครั้งต้องเจอคู่แน่!',
  ],
  hint: [
    'ฟรอสตี้เอลฟ์แอบเปิดดูให้ 2 วินาที รีบจำตำแหน่งเลย!',
  ],
};

export function createInitialSavedState(): SavedState {
  return {
    playerName: '',
    selectedMode: 'picture',
    progress: {
      picture: { unlockedLevel: 1, levels: {} },
      word: { unlockedLevel: 1, levels: {} },
      bilingual: { unlockedLevel: 1, levels: {} },
    },
    sound: {
      bgmEnabled: true,
      sfxEnabled: true,
      speechEnabled: true,
      masterMuted: false,
    },
    teacher: {
      unlockAllLevels: false,
      timerEnabled: true,
      hintsEnabled: true,
      showWordUnderImage: true,
      previewSeconds: 3,
      defaultMode: 'picture',
      autoSpeak: true,
    },
    history: [],
    lastStageVocabIds: [],
    lastPlayedStageId: null,
  };
}

export function getModeTotalStars(state: SavedState, mode: GameMode): number {
  const modeProg = state.progress[mode];
  if (!modeProg) return 0;
  return STAGES.reduce((sum, stage) => {
    const rec = modeProg.levels[stage.id];
    return sum + Math.min(3, rec?.bestStars || 0);
  }, 0);
}

export function isModeCompleted(state: SavedState, mode: GameMode): boolean {
  const modeProg = state.progress[mode];
  if (!modeProg) return false;
  return STAGES.every((s) => (modeProg.levels[s.id]?.bestStars || 0) >= 1);
}

export function hasAnyProgress(state: SavedState): boolean {
  const modes: GameMode[] = ['picture', 'word', 'bilingual'];
  return modes.some((m) => Object.keys(state.progress[m]?.levels || {}).length > 0);
}

export function calculateStars(pairs: number, moves: number, hintsUsed: number): number {
  const threeStarLimit = Math.ceil(pairs * 1.5);
  const twoStarLimit = Math.ceil(pairs * 2.5);
  let stars = 1;
  if (moves <= threeStarLimit) {
    stars = 3;
  } else if (moves <= twoStarLimit) {
    stars = 2;
  }
  if (hintsUsed > 0) {
    stars = Math.min(2, stars);
  }
  return stars;
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
