import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { AdventureMapScreen } from './components/AdventureMapScreen';
import { AssetManagerModal } from './components/AssetManagerModal';
import { FinalRewardScreen } from './components/FinalRewardScreen';
import { GameplayScreen } from './components/GameplayScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { ModeSelectScreen } from './components/ModeSelectScreen';
import { SettingsTeacherModal } from './components/SettingsTeacherModal';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { VictoryModal } from './components/VictoryModal';
import { VocabularyBookScreen } from './components/VocabularyBookScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  createInitialSavedState,
  DEFAULT_VOCABULARY,
  getModeTotalStars,
  hasAnyProgress,
  isModeCompleted,
  STAGES,
} from './data/gameData';
import {
  CustomAssetMap,
  GameMode,
  RoundResult,
  SavedState,
  ScreenId,
  SoundSettings,
  StageConfig,
  TeacherSettings,
  VocabItem,
} from './types/game';
import { audioEngine } from './utils/audioEngine';
import {
  clearAllCustomAssets,
  deleteCustomAsset,
  loadAllCustomAssets,
  loadSavedState,
  loadVocabulary,
  persistSavedState,
  persistVocabulary,
  resetVocabularyStorage,
  saveCustomAsset,
} from './utils/storage';

export default function App() {
  const [initialLoad] = useState(() => loadSavedState());
  const [savedState, setSavedState] = useState<SavedState>(initialLoad.state);
  const [storageWarning, setStorageWarning] = useState(!initialLoad.storageOk);
  const [vocabulary, setVocabulary] = useState<VocabItem[]>(() => loadVocabulary());
  const [customAssets, setCustomAssets] = useState<CustomAssetMap>({});

  const [screen, setScreen] = useState<ScreenId>('welcome');
  const [vocabReturnScreen, setVocabReturnScreen] = useState<ScreenId>('welcome');
  const [vocabStartRecent, setVocabStartRecent] = useState(false);

  const [activeStage, setActiveStage] = useState<StageConfig>(STAGES[0]);
  const [playNonce, setPlayNonce] = useState(0);
  const [victoryResult, setVictoryResult] = useState<RoundResult | null>(null);

  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAssetManager, setShowAssetManager] = useState(false);

  // Hydrate IndexedDB custom assets
  useEffect(() => {
    let active = true;
    loadAllCustomAssets().then((map) => {
      if (active) setCustomAssets(map);
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync audio settings with audioEngine
  useEffect(() => {
    audioEngine.updateSettings(savedState.sound);
  }, [savedState.sound]);

  // Persist savedState to localStorage
  useEffect(() => {
    const ok = persistSavedState(savedState);
    if (!ok) {
      setStorageWarning(true);
    }
  }, [savedState]);

  const handlePlayerNameChange = (name: string) => {
    setSavedState((prev) => ({ ...prev, playerName: name }));
  };

  const handleToggleMute = () => {
    setSavedState((prev) => ({
      ...prev,
      sound: {
        ...prev.sound,
        masterMuted: !prev.sound.masterMuted,
      },
    }));
  };

  const handleUpdateSound = (sound: SoundSettings) => {
    setSavedState((prev) => ({ ...prev, sound }));
  };

  const handleUpdateTeacher = (teacher: TeacherSettings) => {
    setSavedState((prev) => ({
      ...prev,
      teacher,
      selectedMode:
        prev.teacher.defaultMode !== teacher.defaultMode
          ? teacher.defaultMode
          : prev.selectedMode,
    }));
  };

  const handleClearStats = () => {
    const fresh = createInitialSavedState();
    setSavedState((prev) => ({
      ...fresh,
      playerName: prev.playerName,
      sound: prev.sound,
      teacher: prev.teacher,
    }));
  };

  const handleStartAdventure = () => {
    setVictoryResult(null);
    setScreen('modeSelect');
  };

  const handleContinue = () => {
    setVictoryResult(null);
    setScreen('map');
  };

  const handleSelectMode = (mode: GameMode) => {
    setSavedState((prev) => ({ ...prev, selectedMode: mode }));
    setScreen('map');
  };

  const handleStartStage = (stage: StageConfig) => {
    setActiveStage(stage);
    setVictoryResult(null);
    setPlayNonce((n) => n + 1);
    setScreen('play');
  };

  const handleStageComplete = (
    raw: Omit<
      RoundResult,
      'isNewBestScore' | 'isNewBestStars' | 'unlockedNextStage' | 'completedAllSixStages'
    >
  ) => {
    const mode = raw.mode;
    const prevModeProg = savedState.progress[mode];
    const prevRec = prevModeProg.levels[raw.stage.id];

    const isNewBestScore = !prevRec || raw.score > prevRec.bestScore;
    const isNewBestStars = !prevRec || raw.stars > prevRec.bestStars;
    const nextUnlocked = Math.min(
      STAGES.length,
      Math.max(prevModeProg.unlockedLevel, raw.stage.id + 1)
    );
    const unlockedNextStage = nextUnlocked > prevModeProg.unlockedLevel;

    const updatedRec = {
      bestScore: prevRec ? Math.max(prevRec.bestScore, raw.score) : raw.score,
      bestTime:
        prevRec && prevRec.bestTime !== null
          ? Math.min(prevRec.bestTime, raw.timeSeconds)
          : raw.timeSeconds,
      bestStars: prevRec ? Math.max(prevRec.bestStars, raw.stars) : raw.stars,
      plays: (prevRec?.plays || 0) + 1,
      lastPlayedAt: new Date().toISOString(),
    };

    const nextModeProg = {
      unlockedLevel: nextUnlocked,
      levels: {
        ...prevModeProg.levels,
        [raw.stage.id]: updatedRec,
      },
    };

    const nextState: SavedState = {
      ...savedState,
      lastPlayedStageId: raw.stage.id,
      lastStageVocabIds: raw.vocabUsed.map((v) => v.id),
      progress: {
        ...savedState.progress,
        [mode]: nextModeProg,
      },
      history: [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          playerName: savedState.playerName.trim() || 'Guest',
          mode,
          stageId: raw.stage.id,
          stageName: raw.stage.nameEn,
          score: raw.score,
          stars: raw.stars,
          moves: raw.moves,
          timeSeconds: raw.timeSeconds,
          hintsUsed: raw.hintsUsed,
          completedAt: new Date().toISOString(),
        },
        ...savedState.history.slice(0, 149),
      ],
    };

    const completedAllSixStages = isModeCompleted(nextState, mode);
    setSavedState(nextState);
    setVictoryResult({
      ...raw,
      isNewBestScore,
      isNewBestStars,
      unlockedNextStage,
      completedAllSixStages,
    });
  };

  const handleSaveCustomAsset = async (assetId: string, dataUrl: string) => {
    setCustomAssets((prev) => ({ ...prev, [assetId]: dataUrl }));
    const ok = await saveCustomAsset(assetId, dataUrl);
    if (!ok) setStorageWarning(true);
  };

  const handleDeleteCustomAsset = async (assetId: string) => {
    setCustomAssets((prev) => {
      const next = { ...prev };
      delete next[assetId];
      return next;
    });
    await deleteCustomAsset(assetId);
  };

  const handleUpdateVocabulary = (next: VocabItem[]) => {
    setVocabulary(next);
    persistVocabulary(next);
  };

  const handleResetAllAssets = async () => {
    await clearAllCustomAssets();
    setCustomAssets({});
    const resetVocab = resetVocabularyStorage();
    setVocabulary(resetVocab);
  };

  const handleImportBundle = async (vocab: VocabItem[], assets: CustomAssetMap) => {
    const safeVocab = vocab.length >= 12 ? vocab : DEFAULT_VOCABULARY;
    setVocabulary(safeVocab);
    persistVocabulary(safeVocab);
    for (const [k, v] of Object.entries(assets)) {
      await saveCustomAsset(k, v);
    }
    setCustomAssets((prev) => ({ ...prev, ...assets }));
  };

  const selectedModeStars = getModeTotalStars(savedState, savedState.selectedMode);
  const canContinue = hasAnyProgress(savedState);
  const showFireworks = Boolean(victoryResult) || screen === 'finalReward';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#172C52] text-[#F8FBFF]">
      {/* Animated Snowfall, Bokeh & Victory Fireworks Layer */}
      <SnowfallOverlay
        intensity={showFireworks ? 'celebration' : 'normal'}
        fireworks={showFireworks}
      />

      {/* Non-blocking Storage Notice if LocalStorage / IndexedDB unavailable */}
      {storageWarning && (
        <div
          role="status"
          className="fixed bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-xs font-semibold text-amber-900 border border-amber-400 shadow-lg"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>พื้นที่จัดเก็บของเบราว์เซอร์ถูกจำกัด ความคืบหน้าอาจไม่ถูกบันทึกหลังปิดหน้านี้</span>
          <button
            type="button"
            onClick={() => setStorageWarning(false)}
            className="ml-1 font-bold underline"
          >
            รับทราบ
          </button>
        </div>
      )}

      {/* Active Screen */}
      {screen === 'welcome' && (
        <WelcomeScreen
          playerName={savedState.playerName}
          onPlayerNameChange={handlePlayerNameChange}
          totalStars={selectedModeStars}
          selectedMode={savedState.selectedMode}
          canContinue={canContinue}
          sound={savedState.sound}
          customAssets={customAssets}
          onStartAdventure={handleStartAdventure}
          onContinue={handleContinue}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onOpenVocabulary={() => {
            setVocabReturnScreen('welcome');
            setVocabStartRecent(false);
            setScreen('vocab');
          }}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {screen === 'modeSelect' && (
        <ModeSelectScreen
          savedState={savedState}
          customAssets={customAssets}
          onSelectMode={handleSelectMode}
          onBack={() => setScreen('welcome')}
        />
      )}

      {screen === 'map' && (
        <AdventureMapScreen
          savedState={savedState}
          customAssets={customAssets}
          onStartStage={handleStartStage}
          onChangeMode={() => setScreen('modeSelect')}
          onOpenVocabulary={() => {
            setVocabReturnScreen('map');
            setVocabStartRecent(false);
            setScreen('vocab');
          }}
          onOpenFinalReward={() => setScreen('finalReward')}
          onBackHome={() => setScreen('welcome')}
        />
      )}

      {screen === 'play' && (
        <GameplayScreen
          key={`${savedState.selectedMode}-${activeStage.id}-${playNonce}`}
          stage={activeStage}
          mode={savedState.selectedMode}
          vocabulary={vocabulary}
          teacher={savedState.teacher}
          sound={savedState.sound}
          customAssets={customAssets}
          onToggleMute={handleToggleMute}
          onBackToMap={() => {
            setVictoryResult(null);
            setScreen('map');
          }}
          onStageComplete={handleStageComplete}
        />
      )}

      {screen === 'vocab' && (
        <VocabularyBookScreen
          vocabulary={vocabulary}
          lastStageVocabIds={savedState.lastStageVocabIds}
          initialFilterRecent={vocabStartRecent}
          customAssets={customAssets}
          onBack={() => setScreen(vocabReturnScreen)}
        />
      )}

      {screen === 'finalReward' && (
        <FinalRewardScreen
          savedState={savedState}
          customAssets={customAssets}
          onBackToMap={() => setScreen('map')}
          onBackHome={() => setScreen('welcome')}
        />
      )}

      {/* Victory Celebration Modal */}
      {victoryResult && screen === 'play' && (
        <VictoryModal
          result={victoryResult}
          playerName={savedState.playerName}
          bestRecord={
            savedState.progress[victoryResult.mode]?.levels[victoryResult.stage.id]
          }
          customAssets={customAssets}
          onNextLevel={() => {
            const nextStage = STAGES.find((s) => s.id === victoryResult.stage.id + 1);
            if (nextStage) {
              handleStartStage(nextStage);
            } else {
              setVictoryResult(null);
              setScreen('finalReward');
            }
          }}
          onClaimReward={() => {
            setVictoryResult(null);
            setScreen('finalReward');
          }}
          onPlayAgain={() => {
            handleStartStage(victoryResult.stage);
          }}
          onReviewWords={() => {
            setVictoryResult(null);
            setVocabReturnScreen('map');
            setVocabStartRecent(true);
            setScreen('vocab');
          }}
          onBackToMap={() => {
            setVictoryResult(null);
            setScreen('map');
          }}
        />
      )}

      {/* How To Play Modal */}
      {showHowToPlay && (
        <HowToPlayModal
          customAssets={customAssets}
          onClose={() => setShowHowToPlay(false)}
        />
      )}

      {/* Settings & Teacher Mode Modal */}
      {showSettings && (
        <SettingsTeacherModal
          savedState={savedState}
          onUpdateSound={handleUpdateSound}
          onUpdateTeacher={handleUpdateTeacher}
          onClearStats={handleClearStats}
          onOpenAssetManager={() => {
            setShowSettings(false);
            setShowAssetManager(true);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Asset Manager Modal (Hidden from normal gameplay; opened via Teacher Mode) */}
      {showAssetManager && (
        <AssetManagerModal
          vocabulary={vocabulary}
          customAssets={customAssets}
          onSaveCustomAsset={handleSaveCustomAsset}
          onDeleteCustomAsset={handleDeleteCustomAsset}
          onUpdateVocabulary={handleUpdateVocabulary}
          onResetAllAssets={handleResetAllAssets}
          onImportBundle={handleImportBundle}
          onClose={() => setShowAssetManager(false)}
        />
      )}
    </div>
  );
}
