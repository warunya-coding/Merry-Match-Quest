export type GameMode = 'picture' | 'word' | 'bilingual';

export type ScreenId =
  | 'welcome'
  | 'modeSelect'
  | 'map'
  | 'play'
  | 'vocab'
  | 'finalReward';

export type VocabCategory =
  | 'characters'
  | 'decorations'
  | 'treats'
  | 'winter'
  | 'magic';

export interface VocabItem {
  id: string;
  english: string;
  thai: string;
  assetId: string;
  image: string;
  category: VocabCategory;
  isCustom?: boolean;
}

export type MascotId =
  | 'elf_wave'
  | 'elf_star'
  | 'santa_claus'
  | 'reindeer'
  | 'snowman'
  | 'gingerbread_man'
  | 'polar_bear'
  | 'snow_fox'
  | 'trophy';

export interface StageConfig {
  id: number;
  nameEn: string;
  nameTh: string;
  pairs: number;
  mascotId: MascotId;
  secondaryMascotId?: MascotId;
  mascotNameEn: string;
  mascotNameTh: string;
  sceneDescTh: string;
  backgroundAssetId: string;
  defaultBackground: string;
  ambientGradient: string;
  accentColor: string;
  mapPos: { x: number; y: number };
}

export interface LevelRecord {
  bestScore: number;
  bestTime: number | null;
  bestStars: number;
  plays: number;
  lastPlayedAt: string;
}

export interface ModeProgress {
  unlockedLevel: number;
  levels: Record<number, LevelRecord>;
}

export interface SoundSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  speechEnabled: boolean;
  masterMuted: boolean;
}

export interface TeacherSettings {
  unlockAllLevels: boolean;
  timerEnabled: boolean;
  hintsEnabled: boolean;
  showWordUnderImage: boolean;
  previewSeconds: number;
  defaultMode: GameMode;
  autoSpeak: boolean;
}

export interface GameHistoryEntry {
  id: string;
  playerName: string;
  mode: GameMode;
  stageId: number;
  stageName: string;
  score: number;
  stars: number;
  moves: number;
  timeSeconds: number;
  hintsUsed: number;
  completedAt: string;
}

export interface SavedState {
  playerName: string;
  selectedMode: GameMode;
  progress: Record<GameMode, ModeProgress>;
  sound: SoundSettings;
  teacher: TeacherSettings;
  history: GameHistoryEntry[];
  lastStageVocabIds: string[];
  lastPlayedStageId: number | null;
}

export interface GameCard {
  uid: string;
  pairId: string;
  vocab: VocabItem;
  faceType: 'image-with-word' | 'image-only' | 'english-word' | 'thai-word';
  isFlipped: boolean;
  isMatched: boolean;
}

export interface RoundResult {
  stage: StageConfig;
  mode: GameMode;
  score: number;
  stars: number;
  moves: number;
  timeSeconds: number;
  hintsUsed: number;
  maxCombo: number;
  isNewBestScore: boolean;
  isNewBestStars: boolean;
  unlockedNextStage: boolean;
  completedAllSixStages: boolean;
  vocabUsed: VocabItem[];
}

export type SheetSlotId = 'main_menu' | 'characters_sheet' | 'items_sheet';

export interface CustomAssetMap {
  [assetId: string]: string; // DataURL stored in IndexedDB
}
