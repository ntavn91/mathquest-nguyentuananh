/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  CharacterData,
  GameSaveSchema,
  HeroClass,
  GameMode,
  ItemDefinition,
  QuestionVariant,
  QuestionOption,
  FailedQuestionRecord,
} from './types/game';
import {
  loadGameData,
  saveGameData,
  createNewCharacter,
  exportSaveToFile,
  importSaveFromFile,
} from './utils/storage';
import { sound, AmbientTrackPreset, AMBIENT_TRACK_PRESETS } from './utils/sound';
import { calculateLevelFromExp } from './data/titles';
import { CHAPTERS, STAGES_BY_CHAPTER, getChapterStagesCount } from './data/chapters';
import { BOSS_PORTRAITS_URI, CHAPTER_BG_URI } from './assets/svgArt';
import { getItemPriceForCharacter } from './data/items';
import { getQuestionById } from './data/questionsBank';
import {
  getCharacterVariant,
  prepareOptionsForDisplay,
  generateDynamicQuestionVariant,
} from './utils/questionEngine';
import { triggerRewardParticles } from './utils/particles';
import { appendBattleLog, createBattleLogEntry } from './utils/battleLog';
import {
  canUpgradeTalent,
  computeTalentBonuses,
  getTalentRank,
  TALENT_MAP,
} from './data/talents';

// Components
import { WelcomeScreen } from './components/WelcomeScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { TopHUD } from './components/TopHUD';
import { MapTab } from './components/MapTab';
import { ShopTab } from './components/ShopTab';
import { CharacterTab } from './components/CharacterTab';
import { CardSelectModal } from './components/CardSelectModal';
import { QuestionModal } from './components/QuestionModal';
import { ResultModal, ResultType } from './components/ResultModal';
import { ParallelWorldModal } from './components/ParallelWorldModal';
import { StoryModal } from './components/StoryModal';
import { GameOverModal } from './components/GameOverModal';
import { LevelUpModal } from './components/LevelUpModal';
import { LeaderboardTab } from './components/LeaderboardTab';
import { ResultReportModal } from './components/ResultReportModal';
import { DailyQuestModal } from './components/DailyQuestModal';
import { ChapterGalleryModal } from './components/ChapterGalleryModal';
import { QuickStatsModal } from './components/QuickStatsModal';
import { AestheticThemeMode } from './components/MysticalThemeToggle';
import { Trophy, X } from 'lucide-react';
import {
  applyAnswerToDailyQuests,
  applyDailyRiddleSolved,
  calculateDailyGoldWithStreak,
  DAILY_BONUS_CHEST_GOLD,
  ensureFreshDailyQuests,
  getDailyQuestsForDate,
  getTodayDateKey,
} from './data/dailyQuests';
import {
  evaluateSpeedrunClear,
  SpeedrunEvaluation,
} from './data/speedrun';
import {
  AchievementDefinition,
  syncCharacterAchievements,
} from './data/achievements';

export default function App() {
  const [saveData, setSaveData] = useState<GameSaveSchema>(() => loadGameData());
  const [currentScreen, setCurrentScreen] = useState<
    'WELCOME' | 'PROFILE' | 'HUB' | 'CARD_SELECT' | 'QUESTION' | 'RESULT' | 'PARALLEL' | 'STORY' | 'GAME_OVER'
  >('WELCOME');
  const [activeHubTab, setActiveHubTab] = useState<'map' | 'shop' | 'character' | 'leaderboard'>('map');
  const [isMuted, setIsMuted] = useState<boolean>(sound.getIsMuted());
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => sound.getSfxEnabled());
  const [volume, setVolume] = useState<number>(() => sound.getVolume());
  const [ambientPreset, setAmbientPreset] = useState<AmbientTrackPreset>(() =>
    sound.getAmbientPreset()
  );
  const [themeMode, setThemeMode] = useState<AestheticThemeMode>(() => {
    try {
      return localStorage.getItem('mq_theme_mode') === 'dawn' ? 'dawn' : 'eclipse';
    } catch {
      return 'eclipse';
    }
  });
  const [showResultReport, setShowResultReport] = useState<boolean>(false);
  const [showQuickStats, setShowQuickStats] = useState<boolean>(false);
  const [showDailyQuests, setShowDailyQuests] = useState<boolean>(false);
  const [showRealmGallery, setShowRealmGallery] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);
  const [achievementToast, setAchievementToast] = useState<AchievementDefinition | null>(null);
  const [isAchievementToastPaused, setIsAchievementToastPaused] = useState<boolean>(false);

  const showToast = (text: string, tone: 'success' | 'error' = 'success') => {
    setToastMessage({ text, tone });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  };

  const handleVolumeChange = (newVol: number) => {
    const clamped = Math.max(0, Math.min(1, Math.round(newVol * 100) / 100));
    if (isMuted && clamped > 0) {
      sound.setMuted(false);
      setIsMuted(false);
    }
    sound.setVolume(clamped);
    setVolume(clamped);
    if (clamped > 0) {
      sound.playVolumePreview();
    }
  };

  // Level Up Celebration state
  const [levelUpData, setLevelUpData] = useState<{
    level: number;
    title: string;
    currentHp: number;
    maxHp: number;
    hpGain: number;
  } | null>(null);

  // Active question runtime state
  const [activeStageId, setActiveStageId] = useState<number>(1);
  const [activeChapterId, setActiveChapterId] = useState<number>(1);
  const [activeCardType, setActiveCardType] = useState<'light' | 'dark'>('light');
  const [activeVariant, setActiveVariant] = useState<QuestionVariant | null>(null);
  const [activeOptions, setActiveOptions] = useState<QuestionOption[]>([]);
  const [activeCorrectOptionId, setActiveCorrectOptionId] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [isSecondChanceAttempt, setIsSecondChanceAttempt] = useState<boolean>(false);
  const [isParallelActive, setIsParallelActive] = useState<boolean>(false);
  const [currentFailedRecord, setCurrentFailedRecord] = useState<FailedQuestionRecord | null>(null);

  // Result state
  const [resultType, setResultType] = useState<ResultType>('correct');
  const [expGained, setExpGained] = useState<number>(0);
  const [goldGained, setGoldGained] = useState<number>(0);
  const [hpLost, setHpLost] = useState<number>(0);
  const [speedrunResult, setSpeedrunResult] = useState<SpeedrunEvaluation | null>(null);
  const [talentHighlights, setTalentHighlights] = useState<{
    critMultiplier?: number;
    expBonusPct?: number;
    goldBonusPct?: number;
    aegisBlocked?: boolean;
    streakHealed?: boolean;
  } | null>(null);

  // Story Modal state
  const [storyContent, setStoryContent] = useState<{
    title: string;
    subtitle: string;
    paragraphs: string[];
    bgImage?: string;
    nextChapterToUnlock?: number;
    isBossDefeat?: boolean;
    bossName?: string;
    bossTitle?: string;
    bossImage?: string;
    chapterId?: number;
  } | null>(null);

  // File input ref for importing JSON save file
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active character helper
  const activeChar: CharacterData | null =
    saveData.activeCharacterId && saveData.characters[saveData.activeCharacterId]
      ? saveData.characters[saveData.activeCharacterId]
      : null;

  // Persist save data on state changes
  useEffect(() => {
    saveGameData(saveData);
  }, [saveData]);

  // Handle ambient chapter music
  useEffect(() => {
    const screensWithBgm = ['HUB', 'CARD_SELECT', 'QUESTION', 'RESULT', 'STORY', 'PARALLEL'];
    if (screensWithBgm.includes(currentScreen)) {
      sound.startChapterBGM(activeChapterId);
    } else if (currentScreen === 'WELCOME' || currentScreen === 'PROFILE' || currentScreen === 'GAME_OVER') {
      sound.stopBGM();
    }
  }, [currentScreen, activeChapterId]);

  // Unlock Web Audio on first user interaction & guarantee tactile click SFX on every button
  useEffect(() => {
    const handleFirstGesture = () => {
      sound.unlock();
    };
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const btn = target.closest('button, [role="button"]') as HTMLButtonElement | null;
      if (!btn || btn.disabled) return;
      sound.playGlobalButtonClick();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    document.addEventListener('click', handleGlobalClick);
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
      document.removeEventListener('click', handleGlobalClick);
    };
  }, []);

  // Sync Eclipse / Dawn theme classes on root <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('theme-dawn', themeMode === 'dawn');
    root.classList.toggle('dark', themeMode === 'eclipse');
    root.dataset.theme = themeMode;
    try {
      localStorage.setItem('mq_theme_mode', themeMode);
    } catch {
      // Ignore storage restrictions
    }
  }, [themeMode]);

  const handleToggleTheme = () => {
    setThemeMode((prev) => (prev === 'eclipse' ? 'dawn' : 'eclipse'));
  };

  // Toggle Mute
  const handleToggleMute = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
    if (!muted) {
      sound.playClick('primary');
    }
  };

  // Toggle Sound Effects (independent of BGM)
  const handleToggleSfx = () => {
    const enabled = sound.toggleSfx();
    setSfxEnabled(enabled);
    if (enabled && !isMuted) {
      sound.playClick('primary');
    }
    showToast(enabled ? 'Sound Effects: ON' : 'Sound Effects: OFF (Music unaffected)', 'success');
  };

  // Switch Ambient Background Track Preset
  const handleChangeAmbientPreset = (preset: AmbientTrackPreset) => {
    sound.setAmbientPreset(preset);
    setAmbientPreset(preset);
    const meta = AMBIENT_TRACK_PRESETS.find((p) => p.id === preset);
    if (meta) {
      showToast(`Ambient Track: ${meta.label}`, 'success');
    }
  };

  // Switch Game Mode (Normal 1x vs Challenge 2x)
  const handleChangeGameMode = (newMode: GameMode) => {
    if (!activeChar) return;
    setSaveData((prev) => {
      const char = prev.characters[prev.activeCharacterId!];
      if (!char) return prev;
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            gameMode: newMode,
          },
        },
      };
    });
  };

  // Toggle Speedrun Timer Mode
  const handleToggleSpeedrunMode = () => {
    if (!activeChar) return;
    const nextEnabled = !activeChar.speedrunMode;
    setSaveData((prev) => {
      const char = prev.characters[prev.activeCharacterId!];
      if (!char) return prev;
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            speedrunMode: nextEnabled,
          },
        },
      };
    });
    showToast(
      nextEnabled
        ? 'Speedrun Timer ON: Clear stages quickly to earn bonus Gold!'
        : 'Speedrun Timer turned off.',
      'success'
    );
  };

  // Automatically unlock & persist newly earned Achievements whenever hero state changes
  useEffect(() => {
    if (!activeChar) return;
    const { achievements, newlyUnlocked } = syncCharacterAchievements(activeChar);
    if (newlyUnlocked.length === 0) return;

    setSaveData((prev) => {
      const char = prev.characters[activeChar.profile.characterId];
      if (!char) return prev;
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            achievements,
          },
        },
      };
    });

    const featured = newlyUnlocked[0];
    sound.playUnlockTitle();
    setIsAchievementToastPaused(false);
    setAchievementToast(featured);
  }, [activeChar]);

  // Auto-dismiss Achievement Unlocked toast after 4.5s of no interaction (pauses while hovered/focused)
  useEffect(() => {
    if (!achievementToast || isAchievementToastPaused) return;
    const toastId = achievementToast.id;
    const timer = window.setTimeout(() => {
      setAchievementToast((cur) => (cur?.id === toastId ? null : cur));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [achievementToast, isAchievementToastPaused]);

  // Switch Character Profile
  const handleSelectCharacter = (charId: string) => {
    setSaveData((prev) => ({
      ...prev,
      activeCharacterId: charId,
    }));
    const char = saveData.characters[charId];
    if (char) {
      setActiveChapterId(char.journey.chapterId || 1);
    }
    setCurrentScreen('HUB');
  };

  // Create new character
  const handleCreateNewCharacter = (
    name: string,
    classGroup: string,
    heroClass: HeroClass,
    gameMode: GameMode
  ) => {
    const newChar = createNewCharacter(name, classGroup, heroClass, gameMode);
    setSaveData((prev) => ({
      ...prev,
      backupCharacter: activeChar ? { ...activeChar } : prev.backupCharacter,
      activeCharacterId: newChar.profile.characterId,
      characters: {
        ...prev.characters,
        [newChar.profile.characterId]: newChar,
      },
    }));
    setActiveChapterId(1);
    // Open Chapter 1 intro story
    const ch1 = CHAPTERS[0];
    setStoryContent({
      title: ch1.name,
      subtitle: 'The Adventure Begins',
      paragraphs: ch1.storyIntro,
      bgImage: ch1.bgImage,
    });
    setCurrentScreen('STORY');
  };

  // Restore backup character
  const handleRestoreBackup = () => {
    if (!saveData.backupCharacter) return;
    const backup = saveData.backupCharacter;
    setSaveData((prev) => ({
      ...prev,
      activeCharacterId: backup.profile.characterId,
      characters: {
        ...prev.characters,
        [backup.profile.characterId]: backup,
      },
    }));
    setActiveChapterId(backup.journey.chapterId || 1);
    setCurrentScreen('HUB');
  };

  // File Export
  const handleExportSave = () => {
    exportSaveToFile(saveData);
  };

  // File Import trigger
  const handleImportFileClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importSaveFromFile(file);
      setSaveData(imported);
      sound.playLevelUp();
      showToast('Save file loaded successfully!', 'success');
      if (imported.activeCharacterId && imported.characters[imported.activeCharacterId]) {
        setActiveChapterId(imported.characters[imported.activeCharacterId].journey.chapterId || 1);
        setCurrentScreen('HUB');
      } else {
        setCurrentScreen('PROFILE');
      }
    } catch (err: unknown) {
      showToast((err as Error).message || 'Failed to import save file.', 'error');
    }
  };

  // Enter a Stage from Map
  const handleEnterStage = (chapterId: number, stageId: number) => {
    if (!activeChar) return;
    setActiveChapterId(chapterId);
    setActiveStageId(stageId);
    setIsParallelActive(false);
    setCurrentFailedRecord(null);
    setIsSecondChanceAttempt(false);
    setCurrentScreen('CARD_SELECT');
  };

  // Card confirmed -> start question
  const handleConfirmCardChoice = (cardType: 'light' | 'dark') => {
    if (!activeChar) return;
    setActiveCardType(cardType);

    const stages = STAGES_BY_CHAPTER[activeChapterId] || [];
    const stage = stages.find((s) => s.stageId === activeStageId) || stages[0];
    const qDef = getQuestionById(stage.questionId);

    if (!qDef) return;

    const dynamicVariant = generateDynamicQuestionVariant(qDef.questionId);
    const assignedVariantId = activeChar.questionVariantsAssigned[qDef.questionId];
    const variant = dynamicVariant || getCharacterVariant(qDef, assignedVariantId);
    const { options, correctId } = prepareOptionsForDisplay(variant, cardType);

    setActiveVariant(variant);
    setActiveOptions(options);
    setActiveCorrectOptionId(correctId);
    setCurrentScreen('QUESTION');
  };

  // Start question from Parallel World
  const handleSolveParallelQuestion = (rec: FailedQuestionRecord) => {
    if (!activeChar) return;
    const qDef = getQuestionById(rec.questionId);
    if (!qDef) return;

    const variant = getCharacterVariant(qDef, rec.variantId);
    const { options, correctId } = prepareOptionsForDisplay(variant, 'dark');

    setActiveChapterId(rec.sourceChapterId);
    setActiveStageId(rec.sourceStageId);
    setActiveVariant(variant);
    setActiveOptions(options);
    setActiveCorrectOptionId(correctId);
    setIsParallelActive(true);
    setCurrentFailedRecord(rec);
    setIsSecondChanceAttempt(false);
    setCurrentScreen('QUESTION');
  };

  // Activate Item during question or card
  const handleUseItemDuringQuestion = (itemId: string) => {
    if (!activeChar) return;
    const currentCount = activeChar.inventory.activeItems[itemId] || 0;
    if (currentCount <= 0) return;

    setSaveData((prev) => {
      const char = prev.characters[prev.activeCharacterId!];
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            inventory: {
              ...char.inventory,
              activeItems: {
                ...char.inventory.activeItems,
                [itemId]: currentCount - 1,
              },
              activeEffects:
                itemId === 'heart_shield'
                  ? { ...char.inventory.activeEffects, heart_shield: true }
                  : char.inventory.activeEffects,
            },
          },
        },
      };
    });
  };

  // Use Fate Card in CardSelectModal
  const handleUseFateCard = () => {
    if (!activeChar) return;
    const currentCount = activeChar.inventory.activeItems['fate_card'] || 0;
    if (currentCount <= 0) return;

    setSaveData((prev) => {
      const char = prev.characters[prev.activeCharacterId!];
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            inventory: {
              ...char.inventory,
              activeItems: {
                ...char.inventory.activeItems,
                fate_card: currentCount - 1,
              },
            },
          },
        },
      };
    });
  };

  // Skip Question via Pass Token
  const handleSkipQuestion = () => {
    if (!activeChar) return;
    handleUseItemDuringQuestion('pass_token');

    const stageKey = `${activeChapterId}-${activeStageId}`;
    const stagesForSkip = STAGES_BY_CHAPTER[activeChapterId] || [];
    const skipStageDef = stagesForSkip.find((s) => s.stageId === activeStageId);
    const skipMode: GameMode = activeChar.gameMode === 'challenge' ? 'challenge' : 'normal';
    const skipEntry = activeVariant
      ? createBattleLogEntry({
          stageKey,
          stageTitle: `Stage ${activeChapterId}-${activeStageId}`,
          variant: activeVariant,
          options: activeOptions,
          selectedOptionId: null,
          correctOptionId: activeCorrectOptionId,
          outcome: 'skipped',
          cardType: activeCardType,
          gameMode: skipMode,
          isBoss: Boolean(skipStageDef?.isBoss),
          isParallelWorld: isParallelActive,
          isReplay: activeChar.journey.completedStages.includes(stageKey),
          hasAncientTome: Boolean(activeChar.inventory.passiveItems['ancient_tome']),
          hasLuckyPouch: Boolean(activeChar.inventory.passiveItems['lucky_pouch']),
          speedBonusGold: 0,
          streakAfter: activeChar.records?.currentStreak || 0,
          expDelta: 0,
          goldDelta: 0,
          hpDelta: 0,
        })
      : null;

    setSaveData((prev) => {
      const char = prev.characters[prev.activeCharacterId!];
      const completed = char.journey.completedStages.includes(stageKey)
        ? char.journey.completedStages
        : [...char.journey.completedStages, stageKey];
      const prevRecs = char.records || {
        totalAnswered: 0,
        totalCorrect: 0,
        currentStreak: 0,
        bestStreak: 0,
        sessionStartedAt: char.profile.createdAt,
        stageHistory: {},
      };
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            records: skipEntry
              ? {
                  ...prevRecs,
                  battleLog: appendBattleLog(prevRecs.battleLog, skipEntry),
                }
              : prevRecs,
            journey: {
              ...char.journey,
              completedStages: completed,
            },
          },
        },
      };
    });

    setResultType('skipped');
    setExpGained(0);
    setGoldGained(0);
    setHpLost(0);
    setSpeedrunResult(null);
    setCurrentScreen('RESULT');
  };

  // Process Quiz Answer
  const handleAnswerQuestion = (
    selectedOptionId: 'A' | 'B' | 'C' | 'D',
    isTimeout: boolean,
    elapsedMs?: number
  ) => {
    if (!activeChar || !activeVariant) return;

    const isCorrect = !isTimeout && selectedOptionId === activeCorrectOptionId;
    const hasShield = Boolean(activeChar.inventory.activeEffects['heart_shield']);
    const currentMode: GameMode = activeChar.gameMode === 'challenge' ? 'challenge' : 'normal';
    const modeMultiplier = currentMode === 'challenge' ? 2 : 1;
    const stagesForLog = STAGES_BY_CHAPTER[activeChapterId] || [];
    const currentStageMeta = stagesForLog.find((s) => s.stageId === activeStageId);
    const currentStageTitle = `Stage ${activeChapterId}-${activeStageId}`;
    const currentIsBoss = Boolean(currentStageMeta?.isBoss);

    if (isParallelActive && currentFailedRecord) {
      setSpeedrunResult(null);
      const parallelStageKey = `${currentFailedRecord.sourceChapterId}-${currentFailedRecord.sourceStageId}`;
      // Parallel World Resolution
      if (isCorrect) {
        sound.playCorrect(undefined, {
          streak: (activeChar.records?.currentStreak || 0) + 1,
          isChallenge: currentMode === 'challenge',
        });
        setSaveData((prev) => {
          const char = prev.characters[prev.activeCharacterId!];
          const prevRecs = char.records || {
            totalAnswered: 0,
            totalCorrect: 0,
            currentStreak: 0,
            bestStreak: 0,
            sessionStartedAt: char.profile.createdAt,
            stageHistory: {},
          };
          const nextStreak = prevRecs.currentStreak + 1;
          const updatedFailed = char.journey.failedQuestions.filter(
            (q) =>
              !(
                q.questionId === currentFailedRecord.questionId &&
                q.variantId === currentFailedRecord.variantId
              )
          );
          const logEntry = createBattleLogEntry({
            stageKey: parallelStageKey,
            stageTitle: `Parallel ${parallelStageKey}`,
            variant: activeVariant,
            options: activeOptions,
            selectedOptionId,
            correctOptionId: activeCorrectOptionId,
            outcome: 'parallel_correct',
            cardType: activeCardType,
            gameMode: currentMode,
            isBoss: false,
            isParallelWorld: true,
            isReplay: false,
            hasAncientTome: Boolean(char.inventory.passiveItems['ancient_tome']),
            hasLuckyPouch: Boolean(char.inventory.passiveItems['lucky_pouch']),
            speedBonusGold: 0,
            streakAfter: nextStreak,
            expDelta: 0,
            goldDelta: 0,
            hpDelta: 0,
            elapsedMs,
          });
          return {
            ...prev,
            characters: {
              ...prev.characters,
              [char.profile.characterId]: {
                ...char,
                records: {
                  ...prevRecs,
                  totalAnswered: prevRecs.totalAnswered + 1,
                  totalCorrect: prevRecs.totalCorrect + 1,
                  currentStreak: nextStreak,
                  bestStreak: Math.max(prevRecs.bestStreak, nextStreak),
                  battleLog: appendBattleLog(prevRecs.battleLog, logEntry),
                },
                journey: {
                  ...char.journey,
                  failedQuestions: updatedFailed,
                },
                dailyQuests: applyAnswerToDailyQuests(char.dailyQuests, {
                  isCorrect: true,
                  chapterId: activeChapterId,
                  mode: currentMode,
                  isParallel: true,
                }),
              },
            },
          };
        });
        setResultType('parallel_correct');
        setExpGained(0);
        setGoldGained(0);
        setHpLost(0);
      } else {
        sound.playWrong();
        const newHp = Math.max(0, activeChar.stats.hp - 1);
        setSaveData((prev) => {
          const char = prev.characters[prev.activeCharacterId!];
          const prevRecs = char.records || {
            totalAnswered: 0,
            totalCorrect: 0,
            currentStreak: 0,
            bestStreak: 0,
            sessionStartedAt: char.profile.createdAt,
            stageHistory: {},
          };
          const logEntry = createBattleLogEntry({
            stageKey: parallelStageKey,
            stageTitle: `Parallel ${parallelStageKey}`,
            variant: activeVariant,
            options: activeOptions,
            selectedOptionId: isTimeout ? null : selectedOptionId,
            correctOptionId: activeCorrectOptionId,
            outcome: 'parallel_wrong',
            cardType: activeCardType,
            gameMode: currentMode,
            isBoss: false,
            isParallelWorld: true,
            isReplay: false,
            hasAncientTome: Boolean(char.inventory.passiveItems['ancient_tome']),
            hasLuckyPouch: Boolean(char.inventory.passiveItems['lucky_pouch']),
            speedBonusGold: 0,
            streakAfter: 0,
            expDelta: 0,
            goldDelta: 0,
            hpDelta: -1,
            elapsedMs,
          });
          return {
            ...prev,
            characters: {
              ...prev.characters,
              [char.profile.characterId]: {
                ...char,
                stats: { ...char.stats, hp: newHp },
                records: {
                  ...prevRecs,
                  totalAnswered: prevRecs.totalAnswered + 1,
                  currentStreak: 0,
                  battleLog: appendBattleLog(prevRecs.battleLog, logEntry),
                },
                dailyQuests: applyAnswerToDailyQuests(char.dailyQuests, {
                  isCorrect: false,
                  chapterId: activeChapterId,
                  mode: currentMode,
                  isParallel: true,
                }),
              },
            },
          };
        });
        setResultType('parallel_wrong');
        setExpGained(0);
        setGoldGained(0);
        setHpLost(1);
      }
      setCurrentScreen('RESULT');
      return;
    }

    // Main Journey Resolution
    const talentBonuses = computeTalentBonuses(activeChar);

    if (isCorrect) {
      const stageKey = `${activeChapterId}-${activeStageId}`;
      const isReplay = activeChar.journey.completedStages.includes(stageKey);

      const hasAncientTome = Boolean(activeChar.inventory.passiveItems['ancient_tome']);
      const hasLuckyPouch = Boolean(activeChar.inventory.passiveItems['lucky_pouch']);

      // Normal Mode: First clear = 100 EXP / 100 Gold; Replay = 10 EXP / 10 Gold
      // Challenge Mode: Double rewards (2x EXP & 2x Gold)
      const rawBaseExp =
        (isReplay ? (hasAncientTome ? 12 : 10) : hasAncientTome ? 115 : 100) * modeMultiplier;
      const rawBaseGoldCore =
        (isReplay ? (hasLuckyPouch ? 11 : 10) : hasLuckyPouch ? 110 : 100) * modeMultiplier;

      // Apply Talent Tree passive EXP/Gold multipliers & Critical Strike chance roll
      const previewNextStreak = (activeChar.records?.currentStreak || 0) + 1;
      const streakExpBonus = Math.min(
        talentBonuses.maxStreakExpBonus,
        talentBonuses.streakExpPerWin * previewNextStreak
      );
      const totalTalentExpBonus = talentBonuses.expMultiplierBonus + streakExpBonus;
      const totalTalentGoldBonus = talentBonuses.goldMultiplierBonus;

      const effectiveCritChance = Math.min(
        0.95,
        talentBonuses.critChance +
          (currentIsBoss || activeCardType === 'dark' ? talentBonuses.bossDarkExtraCritChance : 0)
      );
      const didTalentCrit = effectiveCritChance > 0 && Math.random() < effectiveCritChance;
      const critFactor = didTalentCrit ? talentBonuses.critRewardMultiplier : 1;

      sound.playCorrect(undefined, {
        streak: previewNextStreak,
        isCrit: didTalentCrit,
        isBoss: currentIsBoss,
        isChallenge: currentMode === 'challenge',
      });

      const baseExp = Math.round(rawBaseExp * (1 + totalTalentExpBonus) * critFactor);
      const baseGoldCore = Math.round(rawBaseGoldCore * (1 + totalTalentGoldBonus) * critFactor);

      // Speedrun Timer evaluation & bonus gold calculation
      const isSpeedrunActive = Boolean(activeChar.speedrunMode) && typeof elapsedMs === 'number';
      const prevStageBest = activeChar.records?.stageHistory?.[stageKey]?.bestTimeMs;
      const speedEval = isSpeedrunActive
        ? evaluateSpeedrunClear({
            elapsedMs: elapsedMs!,
            isReplay,
            modeMultiplier,
            previousBestMs: prevStageBest,
          })
        : null;
      const speedBonusGold = speedEval ? speedEval.bonusGold : 0;
      const baseGold = baseGoldCore + speedBonusGold;

      triggerRewardParticles(baseExp, baseGold);

      const newExp = activeChar.stats.exp + baseExp;
      const newGold = activeChar.stats.gold + baseGold;
      const { level: newLevel, title: newTitle } = calculateLevelFromExp(newExp);
      const levelGained = newLevel > activeChar.stats.level;
      const levelsDiff = newLevel - activeChar.stats.level;
      const hpPerLevel = activeChar.profile.heroClass === 'knight' ? 2 : 1;
      const hpGain = levelsDiff > 0 ? levelsDiff * hpPerLevel : 0;

      const newMaxHp = activeChar.stats.maxHp + hpGain;
      const preHealHp = Math.min(newMaxHp, activeChar.stats.hp + hpGain);
      const streakHealed =
        talentBonuses.streakHealEnabled &&
        previewNextStreak % 3 === 0 &&
        preHealHp < newMaxHp;
      const newHp = streakHealed ? Math.min(newMaxHp, preHealHp + 1) : preHealHp;

      if (levelGained) {
        setLevelUpData({
          level: newLevel,
          title: newTitle,
          currentHp: newHp,
          maxHp: newMaxHp,
          hpGain,
        });
      }

      setSaveData((prev) => {
        const char = prev.characters[prev.activeCharacterId!];
        const completed = char.journey.completedStages.includes(stageKey)
          ? char.journey.completedStages
          : [...char.journey.completedStages, stageKey];

        const prevRecs = char.records || {
          totalAnswered: 0,
          totalCorrect: 0,
          currentStreak: 0,
          bestStreak: 0,
          sessionStartedAt: char.profile.createdAt,
          stageHistory: {},
          speedrunClears: 0,
          fastClears: 0,
          fastestClearMs: null,
          totalSpeedrunBonusGold: 0,
        };
        const nextStreak = prevRecs.currentStreak + 1;
        const existingEntry = prevRecs.stageHistory[stageKey];
        const nextStageBest =
          speedEval
            ? existingEntry?.bestTimeMs
              ? Math.min(existingEntry.bestTimeMs, speedEval.elapsedMs)
              : speedEval.elapsedMs
            : existingEntry?.bestTimeMs;
        const nextOverallFastest =
          speedEval
            ? prevRecs.fastestClearMs
              ? Math.min(prevRecs.fastestClearMs, speedEval.elapsedMs)
              : speedEval.elapsedMs
            : prevRecs.fastestClearMs ?? null;

        const logEntry = createBattleLogEntry({
          stageKey,
          stageTitle: currentStageTitle,
          variant: activeVariant,
          options: activeOptions,
          selectedOptionId,
          correctOptionId: activeCorrectOptionId,
          outcome: 'correct',
          cardType: activeCardType,
          gameMode: currentMode,
          isBoss: currentIsBoss,
          isParallelWorld: false,
          isReplay,
          hasAncientTome,
          hasLuckyPouch,
          speedBonusGold,
          streakAfter: nextStreak,
          expDelta: baseExp,
          goldDelta: baseGold,
          hpDelta: streakHealed ? 1 : 0,
          elapsedMs,
        });

        return {
          ...prev,
          characters: {
            ...prev.characters,
            [char.profile.characterId]: {
              ...char,
              stats: {
                ...char.stats,
                exp: newExp,
                gold: newGold,
                level: newLevel,
                maxHp: newMaxHp,
                hp: newHp,
              },
              records: {
                ...prevRecs,
                totalAnswered: prevRecs.totalAnswered + 1,
                totalCorrect: prevRecs.totalCorrect + 1,
                currentStreak: nextStreak,
                bestStreak: Math.max(prevRecs.bestStreak, nextStreak),
                speedrunClears: (prevRecs.speedrunClears || 0) + (speedEval ? 1 : 0),
                fastClears: (prevRecs.fastClears || 0) + (speedBonusGold > 0 ? 1 : 0),
                fastestClearMs: nextOverallFastest,
                totalSpeedrunBonusGold: (prevRecs.totalSpeedrunBonusGold || 0) + speedBonusGold,
                battleLog: appendBattleLog(prevRecs.battleLog, logEntry),
                stageHistory: {
                  ...prevRecs.stageHistory,
                  [stageKey]: {
                    exp: existingEntry ? Math.max(existingEntry.exp, baseExp) : baseExp,
                    gold: existingEntry ? Math.max(existingEntry.gold, baseGold) : baseGold,
                    mode: currentMode,
                    completedAt: Date.now(),
                    bestTimeMs: nextStageBest,
                    lastTimeMs: speedEval ? speedEval.elapsedMs : existingEntry?.lastTimeMs,
                  },
                },
              },
              journey: {
                ...char.journey,
                completedStages: completed,
              },
              inventory: {
                ...char.inventory,
                activeEffects: {},
              },
              dailyQuests: applyAnswerToDailyQuests(char.dailyQuests, {
                isCorrect: true,
                chapterId: activeChapterId,
                mode: currentMode,
                isParallel: false,
              }),
            },
          },
        };
      });

      setResultType('correct');
      setExpGained(baseExp);
      setGoldGained(baseGold);
      setHpLost(0);
      setSpeedrunResult(speedEval);
      setTalentHighlights(
        didTalentCrit || totalTalentExpBonus > 0 || totalTalentGoldBonus > 0 || streakHealed
          ? {
              critMultiplier: didTalentCrit ? talentBonuses.critRewardMultiplier : undefined,
              expBonusPct: totalTalentExpBonus > 0 ? Math.round(totalTalentExpBonus * 100) : undefined,
              goldBonusPct: totalTalentGoldBonus > 0 ? Math.round(totalTalentGoldBonus * 100) : undefined,
              streakHealed,
            }
          : null
      );
    } else {
      // Wrong or timeout
      setSpeedrunResult(null);
      sound.playWrong();

      const stageKey = `${activeChapterId}-${activeStageId}`;
      const aegisBlocked =
        !hasShield &&
        talentBonuses.aegisWardChance > 0 &&
        Math.random() < talentBonuses.aegisWardChance;

      if (hasShield || aegisBlocked) {
        setSaveData((prev) => {
          const char = prev.characters[prev.activeCharacterId!];
          const completed = char.journey.completedStages.includes(stageKey)
            ? char.journey.completedStages
            : [...char.journey.completedStages, stageKey];
          const prevRecs = char.records || {
            totalAnswered: 0,
            totalCorrect: 0,
            currentStreak: 0,
            bestStreak: 0,
            sessionStartedAt: char.profile.createdAt,
            stageHistory: {},
          };
          const logEntry = createBattleLogEntry({
            stageKey,
            stageTitle: currentStageTitle,
            variant: activeVariant,
            options: activeOptions,
            selectedOptionId: isTimeout ? null : selectedOptionId,
            correctOptionId: activeCorrectOptionId,
            outcome: 'shield_saved',
            cardType: activeCardType,
            gameMode: currentMode,
            isBoss: currentIsBoss,
            isParallelWorld: false,
            isReplay: char.journey.completedStages.includes(stageKey),
            hasAncientTome: Boolean(char.inventory.passiveItems['ancient_tome']),
            hasLuckyPouch: Boolean(char.inventory.passiveItems['lucky_pouch']),
            speedBonusGold: 0,
            streakAfter: 0,
            expDelta: 0,
            goldDelta: 0,
            hpDelta: 0,
            elapsedMs,
          });

          return {
            ...prev,
            characters: {
              ...prev.characters,
              [char.profile.characterId]: {
                ...char,
                records: {
                  ...prevRecs,
                  totalAnswered: prevRecs.totalAnswered + 1,
                  currentStreak: 0,
                  battleLog: appendBattleLog(prevRecs.battleLog, logEntry),
                },
                journey: {
                  ...char.journey,
                  completedStages: completed,
                },
                inventory: {
                  ...char.inventory,
                  activeEffects: {},
                },
                dailyQuests: applyAnswerToDailyQuests(char.dailyQuests, {
                  isCorrect: false,
                  chapterId: activeChapterId,
                  mode: currentMode,
                  isParallel: false,
                }),
              },
            },
          };
        });
        setResultType('shield_saved');
        setExpGained(0);
        setGoldGained(0);
        setHpLost(0);
        setTalentHighlights(aegisBlocked ? { aegisBlocked: true } : null);
      } else {
        setTalentHighlights(null);
        const newHp = Math.max(0, activeChar.stats.hp - 1);
        const stages = STAGES_BY_CHAPTER[activeChapterId] || [];
        const currentStage = stages.find((s) => s.stageId === activeStageId) || stages[0];

        setSaveData((prev) => {
          const char = prev.characters[prev.activeCharacterId!];
          const completed = char.journey.completedStages.includes(stageKey)
            ? char.journey.completedStages
            : [...char.journey.completedStages, stageKey];

          const prevRecs = char.records || {
            totalAnswered: 0,
            totalCorrect: 0,
            currentStreak: 0,
            bestStreak: 0,
            sessionStartedAt: char.profile.createdAt,
            stageHistory: {},
          };

          const alreadyInFailed = char.journey.failedQuestions.some(
            (q) =>
              q.questionId === currentStage.questionId &&
              q.variantId === activeVariant.variantId &&
              q.status === 'pending'
          );

          const updatedFailed: FailedQuestionRecord[] = alreadyInFailed
            ? char.journey.failedQuestions
            : [
                ...char.journey.failedQuestions,
                {
                  questionId: currentStage.questionId,
                  variantId: activeVariant.variantId,
                  sourceChapterId: activeChapterId,
                  sourceStageId: activeStageId,
                  status: 'pending',
                  firstFailedAt: Date.now(),
                },
              ];

          const logEntry = createBattleLogEntry({
            stageKey,
            stageTitle: currentStageTitle,
            variant: activeVariant,
            options: activeOptions,
            selectedOptionId: isTimeout ? null : selectedOptionId,
            correctOptionId: activeCorrectOptionId,
            outcome: isTimeout ? 'timeout' : 'wrong',
            cardType: activeCardType,
            gameMode: currentMode,
            isBoss: currentIsBoss,
            isParallelWorld: false,
            isReplay: char.journey.completedStages.includes(stageKey),
            hasAncientTome: Boolean(char.inventory.passiveItems['ancient_tome']),
            hasLuckyPouch: Boolean(char.inventory.passiveItems['lucky_pouch']),
            speedBonusGold: 0,
            streakAfter: 0,
            expDelta: 0,
            goldDelta: 0,
            hpDelta: -1,
            elapsedMs,
          });

          return {
            ...prev,
            characters: {
              ...prev.characters,
              [char.profile.characterId]: {
                ...char,
                stats: {
                  ...char.stats,
                  hp: newHp,
                },
                records: {
                  ...prevRecs,
                  totalAnswered: prevRecs.totalAnswered + 1,
                  currentStreak: 0,
                  battleLog: appendBattleLog(prevRecs.battleLog, logEntry),
                },
                journey: {
                  ...char.journey,
                  completedStages: completed,
                  failedQuestions: updatedFailed,
                },
                inventory: {
                  ...char.inventory,
                  activeEffects: {},
                },
                dailyQuests: applyAnswerToDailyQuests(char.dailyQuests, {
                  isCorrect: false,
                  chapterId: activeChapterId,
                  mode: currentMode,
                  isParallel: false,
                }),
              },
            },
          };
        });

        setResultType(isTimeout ? 'timeout' : 'wrong');
        setExpGained(0);
        setGoldGained(0);
        setHpLost(1);
      }
    }

    setCurrentScreen('RESULT');
  };

  // Daily Quests: Grant reward helper (handles EXP level-ups cleanly)
  const applyDailyRewardGrant = (
    rewardGold: number,
    rewardExp: number,
    updater: (fresh: ReturnType<typeof ensureFreshDailyQuests>) => ReturnType<typeof ensureFreshDailyQuests>,
    toastLabel: string
  ) => {
    if (!activeChar) return;

    const newExp = activeChar.stats.exp + rewardExp;
    const newGold = activeChar.stats.gold + rewardGold;
    const { level: newLevel, title: newTitle } = calculateLevelFromExp(newExp);
    const levelsDiff = newLevel - activeChar.stats.level;
    const hpPerLevel = activeChar.profile.heroClass === 'knight' ? 2 : 1;
    const hpGain = levelsDiff > 0 ? levelsDiff * hpPerLevel : 0;
    const newMaxHp = activeChar.stats.maxHp + hpGain;
    const newHp = Math.min(newMaxHp, activeChar.stats.hp + hpGain);

    setSaveData((prev) => {
      if (!prev.activeCharacterId) return prev;
      const char = prev.characters[prev.activeCharacterId];
      if (!char) return prev;
      const fresh = ensureFreshDailyQuests(char.dailyQuests);
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            stats: {
              ...char.stats,
              exp: newExp,
              gold: newGold,
              level: newLevel,
              maxHp: newMaxHp,
              hp: newHp,
            },
            dailyQuests: updater(fresh),
          },
        },
      };
    });

    if (levelsDiff > 0) {
      setLevelUpData({
        level: newLevel,
        title: newTitle,
        currentHp: newHp,
        maxHp: newMaxHp,
        hpGain,
      });
    }
    showToast(toastLabel, 'success');
  };

  const handleCompleteDailyRiddle = () => {
    setSaveData((prev) => {
      if (!prev.activeCharacterId) return prev;
      const char = prev.characters[prev.activeCharacterId];
      if (!char) return prev;
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            dailyQuests: applyDailyRiddleSolved(char.dailyQuests),
          },
        },
      };
    });
    showToast('Daily Math Riddle solved! Claim your bonus Gold reward.', 'success');
  };

  const handleClaimDailyQuestReward = (questId: string, gold: number, exp: number) => {
    if (!activeChar) return;
    const fresh = ensureFreshDailyQuests(activeChar.dailyQuests);
    const targetProgress = fresh.quests[questId];
    if (!targetProgress || targetProgress.claimed || targetProgress.progress < targetProgress.target) {
      return;
    }
    const questDef = getDailyQuestsForDate(fresh.dateKey).find((q) => q.id === questId);
    const boosted = calculateDailyGoldWithStreak(questDef ? questDef.goldReward : gold, fresh);
    const streakNote =
      boosted.bonusGold > 0 ? ` (${boosted.multiplier.toFixed(2).replace(/\.?0+$/, '')}x Streak!)` : '';

    applyDailyRewardGrant(
      boosted.totalGold,
      exp,
      (cur) => ({
        ...cur,
        quests: {
          ...cur.quests,
          [questId]: {
            ...cur.quests[questId],
            claimed: true,
          },
        },
      }),
      `Daily Quest claimed: +${boosted.totalGold} Gold${streakNote} & +${exp} EXP!`
    );
  };

  const handleClaimDailyBonusChest = (gold: number, exp: number) => {
    if (!activeChar) return;
    const fresh = ensureFreshDailyQuests(activeChar.dailyQuests);
    if (fresh.bonusChestClaimed) return;
    const allCompleted = Object.values(fresh.quests).every((q) => q.progress >= q.target);
    if (!allCompleted) return;
    const boosted = calculateDailyGoldWithStreak(DAILY_BONUS_CHEST_GOLD || gold, fresh);
    const streakNote =
      boosted.bonusGold > 0 ? ` (${boosted.multiplier.toFixed(2).replace(/\.?0+$/, '')}x Streak!)` : '';

    applyDailyRewardGrant(
      boosted.totalGold,
      exp,
      (cur) => ({
        ...cur,
        bonusChestClaimed: true,
      }),
      `Daily Bonus Chest opened: +${boosted.totalGold} Gold${streakNote} & +${exp} EXP!`
    );
  };

  // Phoenix Feather: Retry the question immediately
  const handleUseSecondChance = () => {
    if (!activeChar || !activeVariant) return;
    handleUseItemDuringQuestion('phoenix_feather');
    setIsSecondChanceAttempt(true);
    const { options, correctId } = prepareOptionsForDisplay(activeVariant, activeCardType);
    setActiveOptions(options);
    setActiveCorrectOptionId(correctId);
    setCurrentScreen('QUESTION');
  };

  // Continue after result modal
  const handleContinueAfterResult = () => {
    if (!activeChar) return;

    if (activeChar.stats.hp <= 0) {
      sound.playGameOver();
      setCurrentScreen('GAME_OVER');
      return;
    }

    const stages = STAGES_BY_CHAPTER[activeChapterId] || [];
    const currentStage = stages.find((s) => s.stageId === activeStageId);

    if (currentStage?.isBoss && resultType === 'correct') {
      sound.playVictory();

      const currentCh = CHAPTERS.find((c) => c.chapterId === activeChapterId);
      const bossPortrait =
        currentStage.bossImage || BOSS_PORTRAITS_URI[activeChapterId] || BOSS_PORTRAITS_URI[1];
      const pendingFromCurrentCh = activeChar.journey.failedQuestions.filter(
        (q) => q.status === 'pending' && q.sourceChapterId === activeChapterId
      );

      if (pendingFromCurrentCh.length > 0) {
        setStoryContent({
          title: `DEFEATED ${currentStage.bossName?.toUpperCase() || 'BOSS'}!`,
          subtitle: 'Residual echoes from past mistakes linger in the Parallel World!',
          paragraphs: [
            `You have bravely defeated ${currentStage.bossName}!`,
            `However, unresolved questions from this realm still echo inside the Parallel World.`,
            `Visit the Parallel World to purify those remaining challenges and achieve 100% mastery!`,
          ],
          bgImage: currentCh?.bgImage,
          isBossDefeat: true,
          bossName: currentStage.bossName,
          bossTitle: currentStage.bossTitle,
          bossImage: bossPortrait,
          chapterId: activeChapterId,
        });
        setCurrentScreen('STORY');
        return;
      } else {
        const nextChapterId = activeChapterId < 4 ? activeChapterId + 1 : activeChapterId;
        setStoryContent({
          title: `CONQUERED ${currentCh?.name.toUpperCase()}!`,
          subtitle:
            activeChapterId < 4
              ? `Ready to explore Chapter ${nextChapterId}: ${CHAPTERS[nextChapterId - 1]?.shortName}!`
              : 'Eternal Glory Achieved!',
          paragraphs: currentCh?.storyCompletion || [
            'You have brilliantly conquered every challenge in this realm!',
          ],
          bgImage: currentCh?.bgImage,
          nextChapterToUnlock: activeChapterId < 4 ? nextChapterId : undefined,
          isBossDefeat: true,
          bossName: currentStage.bossName,
          bossTitle: currentStage.bossTitle,
          bossImage: bossPortrait,
          chapterId: activeChapterId,
        });
        setCurrentScreen('STORY');
        return;
      }
    }

    if (isParallelActive) {
      if (currentFailedRecord && resultType === 'parallel_correct') {
        const sourceCh = currentFailedRecord.sourceChapterId;
        const bossStageNum = getChapterStagesCount(sourceCh);
        const bossKey = `${sourceCh}-${bossStageNum}`;
        const bossBeaten = activeChar.journey.completedStages.includes(bossKey);
        const remainingForCh = activeChar.journey.failedQuestions.filter(
          (q) =>
            q.status === 'pending' &&
            q.sourceChapterId === sourceCh &&
            !(
              q.questionId === currentFailedRecord.questionId &&
              q.variantId === currentFailedRecord.variantId
            )
        );
        if (bossBeaten && remainingForCh.length === 0 && sourceCh < 4) {
          const nextCh = sourceCh + 1;
          setActiveChapterId(nextCh);
          setSaveData((prev) => {
            if (!prev.activeCharacterId) return prev;
            const char = prev.characters[prev.activeCharacterId];
            if (!char) return prev;
            return {
              ...prev,
              characters: {
                ...prev.characters,
                [char.profile.characterId]: {
                  ...char,
                  journey: {
                    ...char.journey,
                    chapterId: nextCh,
                  },
                },
              },
            };
          });
          sound.startChapterBGM(nextCh, true);
        }
      }
      setCurrentScreen('PARALLEL');
      return;
    }

    setCurrentScreen('HUB');
  };

  // Buy Item in Shop
  const handleBuyItem = (item: ItemDefinition) => {
    if (!activeChar) return;

    setSaveData((prev) => {
      const char = prev.characters[prev.activeCharacterId!];
      const effectivePrice = getItemPriceForCharacter(item, char.profile.heroClass);
      const newGold = char.stats.gold - effectivePrice;

      if (item.id === 'life_stone') {
        if (char.stats.hp >= char.stats.maxHp) {
          return prev;
        }
        const newHp = Math.min(char.stats.maxHp, char.stats.hp + 1);
        return {
          ...prev,
          characters: {
            ...prev.characters,
            [char.profile.characterId]: {
              ...char,
              stats: {
                ...char.stats,
                gold: newGold,
                hp: newHp,
              },
            },
          },
        };
      }

      if (item.category === 'passive') {
        return {
          ...prev,
          characters: {
            ...prev.characters,
            [char.profile.characterId]: {
              ...char,
              stats: { ...char.stats, gold: newGold },
              inventory: {
                ...char.inventory,
                passiveItems: {
                  ...char.inventory.passiveItems,
                  [item.id]: true,
                },
              },
            },
          },
        };
      } else {
        const prevCount = char.inventory.activeItems[item.id] || 0;
        return {
          ...prev,
          characters: {
            ...prev.characters,
            [char.profile.characterId]: {
              ...char,
              stats: { ...char.stats, gold: newGold },
              inventory: {
                ...char.inventory,
                activeItems: {
                  ...char.inventory.activeItems,
                  [item.id]: prevCount + 1,
                },
              },
            },
          },
        };
      }
    });
  };

  // Update Custom Title
  const handleUpdateCustomTitle = (newTitle: string) => {
    if (!activeChar) return;
    setSaveData((prev) => {
      const char = prev.characters[prev.activeCharacterId!];
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            titles: {
              ...char.titles,
              customTitle: newTitle || null,
            },
          },
        },
      };
    });
  };

  // Unlock or upgrade a node in the Hero Talent Tree
  const handleUpgradeTalent = (talentId: string) => {
    if (!activeChar || !canUpgradeTalent(activeChar, talentId)) return;
    const nodeDef = TALENT_MAP[talentId];
    if (!nodeDef) return;

    setSaveData((prev) => {
      if (!prev.activeCharacterId) return prev;
      const char = prev.characters[prev.activeCharacterId];
      if (!char || !canUpgradeTalent(char, talentId)) return prev;

      const currentRank = getTalentRank(char, talentId);
      const nextRanks = {
        ...(char.talents?.ranks || {}),
        [talentId]: currentRank + 1,
      };

      const isVitality = talentId === 'vital_bastion';
      const nextMaxHp = isVitality ? char.stats.maxHp + 1 : char.stats.maxHp;
      const nextHp = isVitality ? Math.min(nextMaxHp, char.stats.hp + 1) : char.stats.hp;

      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            stats: {
              ...char.stats,
              maxHp: nextMaxHp,
              hp: nextHp,
            },
            talents: {
              ...char.talents,
              ranks: nextRanks,
            },
          },
        },
      };
    });

    showToast(`Unlocked ${nodeDef.name}! Passive talent buff is now active.`, 'success');
  };

  // Reset all spent Skill Points in the Hero Talent Tree
  const handleResetTalents = () => {
    if (!activeChar) return;
    setSaveData((prev) => {
      if (!prev.activeCharacterId) return prev;
      const char = prev.characters[prev.activeCharacterId];
      if (!char) return prev;

      const prevVitalityRanks = getTalentRank(char, 'vital_bastion');
      const nextMaxHp = Math.max(3, char.stats.maxHp - prevVitalityRanks);
      const nextHp = Math.min(nextMaxHp, Math.max(1, char.stats.hp));

      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            stats: {
              ...char.stats,
              maxHp: nextMaxHp,
              hp: nextHp,
            },
            talents: {
              ranks: {},
              respecCount: (char.talents?.respecCount || 0) + 1,
            },
          },
        },
      };
    });

    showToast('Talent Tree reset! All Skill Points have been refunded.', 'success');
  };

  // Add new custom title (consumes 1 freedom_seal)
  const handleAddNewCustomTitle = (newTitle: string) => {
    if (!activeChar) return;
    const currentSeals = activeChar.inventory.activeItems['freedom_seal'] || 0;
    if (currentSeals <= 0) return;

    setSaveData((prev) => {
      const char = prev.characters[prev.activeCharacterId!];
      const existingList =
        char.titles.customTitlesList || (char.titles.customTitle ? [char.titles.customTitle] : []);
      const updatedList = existingList.includes(newTitle) ? existingList : [...existingList, newTitle];

      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            inventory: {
              ...char.inventory,
              activeItems: {
                ...char.inventory.activeItems,
                freedom_seal: Math.max(0, currentSeals - 1),
              },
            },
            titles: {
              ...char.titles,
              customTitlesList: updatedList,
              customTitle: newTitle,
            },
          },
        },
      };
    });
  };

  // Select / equip a custom title
  const handleSelectCustomTitle = (title: string) => {
    if (!activeChar) return;
    setSaveData((prev) => {
      const char = prev.characters[prev.activeCharacterId!];
      return {
        ...prev,
        characters: {
          ...prev.characters,
          [char.profile.characterId]: {
            ...char,
            titles: {
              ...char.titles,
              customTitle: char.titles.customTitle === title ? null : title,
            },
          },
        },
      };
    });
  };

  const activeStageDef = STAGES_BY_CHAPTER[activeChapterId]?.find(
    (s) => s.stageId === activeStageId
  );

  return (
    <div className="min-h-screen bg-[#101827] dawn:bg-[#f5ede0] text-slate-100 dawn:text-stone-900 flex flex-col font-sans selection:bg-purple-600 selection:text-white relative transition-colors duration-500">
      {/* In-app Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-[60] max-w-sm animate-in fade-in slide-in-from-top-3 print:hidden">
          <div
            className={`px-4 py-3 rounded-xl border text-xs font-bold shadow-2xl backdrop-blur-md ${
              toastMessage.tone === 'success'
                ? 'bg-emerald-950/95 dawn:bg-emerald-50/95 border-emerald-400/60 dawn:border-emerald-400 text-emerald-200 dawn:text-emerald-900'
                : 'bg-rose-950/95 dawn:bg-rose-50/95 border-rose-400/60 dawn:border-rose-400 text-rose-200 dawn:text-rose-900'
            }`}
          >
            {toastMessage.text}
          </div>
        </div>
      )}

      {/* Achievement Unlocked Banner (auto-dismisses after 4.5s without interaction) */}
      {achievementToast && (
        <div
          key={achievementToast.id}
          onMouseEnter={() => setIsAchievementToastPaused(true)}
          onMouseLeave={() => setIsAchievementToastPaused(false)}
          onFocus={() => setIsAchievementToastPaused(true)}
          onBlur={() => setIsAchievementToastPaused(false)}
          className="fixed bottom-20 md:bottom-6 right-5 z-[65] max-w-sm animate-in fade-in slide-in-from-bottom-4 print:hidden"
        >
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-950/95 via-slate-900/95 to-purple-950/95 dawn:from-amber-50/98 dawn:via-[#fffaf0]/98 dawn:to-purple-50/98 border-2 border-amber-400/80 dawn:border-amber-500/80 shadow-[0_14px_40px_rgba(245,158,11,0.35)] backdrop-blur-xl hover:border-amber-300 transition">
            <div className="flex items-center gap-2 pr-2.5">
              <button
                type="button"
                onClick={() => {
                  setAchievementToast(null);
                  setIsAchievementToastPaused(false);
                  if (currentScreen === 'HUB') {
                    setActiveHubTab('character');
                  }
                }}
                className="flex-1 min-w-0 text-left flex items-center gap-3 px-4 py-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 flex items-center justify-center shrink-0 shadow-md">
                  <Trophy className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 dawn:text-amber-800">
                    {achievementToast.kind === 'trophy' ? 'Trophy Unlocked!' : 'Achievement Unlocked!'}
                  </div>
                  <div className="text-sm font-black font-rpg text-white dawn:text-stone-900 truncate">
                    {achievementToast.title}
                  </div>
                  <div className="text-[11px] text-slate-300 dawn:text-stone-600 truncate">
                    {achievementToast.description}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAchievementToast(null);
                  setIsAchievementToastPaused(false);
                }}
                aria-label="Dismiss achievement notification"
                className="p-1.5 rounded-lg text-slate-400 dawn:text-stone-500 hover:text-white dawn:hover:text-stone-900 hover:bg-white/10 dawn:hover:bg-amber-200/60 transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Subtle Auto-Dismiss Countdown Bar */}
            <div className="h-1 w-full bg-amber-950/60 dawn:bg-amber-200/70 overflow-hidden">
              <div
                className="h-full w-full bg-gradient-to-r from-amber-400 via-yellow-300 to-teal-300 dawn:from-amber-500 dawn:via-orange-400 dawn:to-amber-600 achievement-toast-bar"
                style={{
                  animationPlayState: isAchievementToastPaused ? 'paused' : 'running',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Critical Danger Vignette Heartbeat warning when HP = 1 */}
      {activeChar &&
        activeChar.stats.hp === 1 &&
        currentScreen !== 'WELCOME' &&
        currentScreen !== 'PROFILE' &&
        currentScreen !== 'GAME_OVER' && (
          <div className="fixed inset-0 pointer-events-none z-30 animate-danger-heartbeat border-4 border-red-600/50 print:hidden" />
        )}

      {/* Hidden file input for import */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json"
        className="hidden"
      />

      {/* Screen 1: Welcome Screen */}
      {currentScreen === 'WELCOME' && (
        <WelcomeScreen
          onStart={() => {
            if (activeChar && activeChar.stats.hp > 0) {
              setCurrentScreen('HUB');
            } else {
              setCurrentScreen('PROFILE');
            }
          }}
          hasExistingSave={Boolean(activeChar && activeChar.stats.hp > 0)}
          onContinue={() => setCurrentScreen('HUB')}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onImportFile={handleImportFileClick}
          themeMode={themeMode}
          onToggleTheme={handleToggleTheme}
        />
      )}

      {/* Screen 2: Profile Selection & Creation */}
      {currentScreen === 'PROFILE' && (
        <ProfileScreen
          activeCharacter={activeChar}
          backupCharacter={saveData.backupCharacter || null}
          onSelectContinue={() => setCurrentScreen('HUB')}
          onCreateNew={handleCreateNewCharacter}
          onRestoreBackup={handleRestoreBackup}
          onBackToTitle={() => setCurrentScreen('WELCOME')}
          onExportSave={handleExportSave}
          onImportFile={handleImportFileClick}
          themeMode={themeMode}
          onToggleTheme={handleToggleTheme}
        />
      )}

      {/* Screen 3: Journey Hub with TopHUD and Tabs */}
      {currentScreen === 'HUB' && activeChar && (
        <div className={`flex-1 flex flex-col ${showResultReport ? 'print:hidden' : ''}`}>
          <TopHUD
            character={activeChar}
            activeTab={activeHubTab}
            onSelectTab={setActiveHubTab}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            sfxEnabled={sfxEnabled}
            onToggleSfx={handleToggleSfx}
            volume={volume}
            onVolumeChange={handleVolumeChange}
            ambientPreset={ambientPreset}
            onChangeAmbientPreset={handleChangeAmbientPreset}
            themeMode={themeMode}
            onToggleTheme={handleToggleTheme}
            onExportSave={handleExportSave}
            onOpenResultReport={() => setShowResultReport(true)}
            onOpenQuickStats={() => setShowQuickStats(true)}
            onOpenRealmGallery={() => setShowRealmGallery(true)}
            onSwitchProfile={() => setCurrentScreen('PROFILE')}
          />

          <main className="flex-1">
            {activeHubTab === 'map' && (
              <MapTab
                character={activeChar}
                activeChapterId={activeChapterId}
                onSelectChapter={(chId) => {
                  setActiveChapterId(chId);
                  sound.startChapterBGM(chId);
                  setSaveData((prev) => {
                    if (!prev.activeCharacterId) return prev;
                    const char = prev.characters[prev.activeCharacterId];
                    if (!char) return prev;
                    return {
                      ...prev,
                      characters: {
                        ...prev.characters,
                        [char.profile.characterId]: {
                          ...char,
                          journey: {
                            ...char.journey,
                            chapterId: chId,
                          },
                        },
                      },
                    };
                  });
                }}
                onChangeGameMode={handleChangeGameMode}
                onToggleSpeedrunMode={handleToggleSpeedrunMode}
                onOpenResultReport={() => setShowResultReport(true)}
                onEnterStage={handleEnterStage}
                onOpenStoryIntro={(chId) => {
                  const ch = CHAPTERS.find((c) => c.chapterId === chId) || CHAPTERS[0];
                  setStoryContent({
                    title: ch.name,
                    subtitle: ch.description,
                    paragraphs: ch.storyIntro,
                    bgImage: ch.bgImage,
                  });
                  setCurrentScreen('STORY');
                }}
                onOpenParallelWorld={() => setCurrentScreen('PARALLEL')}
                onOpenDailyQuests={() => {
                  const today = getTodayDateKey();
                  if (activeChar && activeChar.dailyQuests?.dateKey !== today) {
                    setSaveData((prev) => {
                      if (!prev.activeCharacterId) return prev;
                      const char = prev.characters[prev.activeCharacterId];
                      if (!char) return prev;
                      return {
                        ...prev,
                        characters: {
                          ...prev.characters,
                          [char.profile.characterId]: {
                            ...char,
                            dailyQuests: ensureFreshDailyQuests(char.dailyQuests, today),
                          },
                        },
                      };
                    });
                  }
                  setShowDailyQuests(true);
                }}
              />
            )}

            {activeHubTab === 'shop' && (
              <ShopTab character={activeChar} onBuyItem={handleBuyItem} />
            )}

            {activeHubTab === 'character' && (
              <CharacterTab
                character={activeChar}
                onUpdateCustomTitle={handleUpdateCustomTitle}
                onAddNewCustomTitle={handleAddNewCustomTitle}
                onSelectCustomTitle={handleSelectCustomTitle}
                onOpenResultReport={() => setShowResultReport(true)}
                onOpenRealmGallery={() => setShowRealmGallery(true)}
                onUpgradeTalent={handleUpgradeTalent}
                onResetTalents={handleResetTalents}
              />
            )}

            {activeHubTab === 'leaderboard' && (
              <LeaderboardTab
                characters={saveData.characters}
                activeCharacterId={saveData.activeCharacterId}
                onSelectCharacter={handleSelectCharacter}
                onExportSave={handleExportSave}
                onImportFile={handleImportFileClick}
                onOpenResultReport={() => setShowResultReport(true)}
              />
            )}
          </main>
        </div>
      )}

      {/* Modals with Immersive Chapter Background */}
      {(() => {
        const currentChapterBg = CHAPTER_BG_URI[activeChapterId] || CHAPTERS[0].bgImage;
        return (
          <>
            {/* Modal: Card Selection */}
            {currentScreen === 'CARD_SELECT' && activeChar && (
              <CardSelectModal
                heroClass={activeChar.profile.heroClass}
                hasFateCard={(activeChar.inventory.activeItems['fate_card'] || 0) > 0}
                onUseFateCard={handleUseFateCard}
                onConfirmCardChoice={handleConfirmCardChoice}
                stageTitle={activeStageDef?.title || `Stage ${activeChapterId}-${activeStageId}`}
                gameMode={activeChar.gameMode || 'normal'}
                bgImage={currentChapterBg}
              />
            )}

            {/* Modal: Active Question */}
            {currentScreen === 'QUESTION' && activeChar && activeVariant && (
              <QuestionModal
                variant={activeVariant}
                options={activeOptions}
                correctOptionId={activeCorrectOptionId}
                cardType={activeCardType}
                gameMode={activeChar.gameMode || 'normal'}
                speedrunMode={Boolean(activeChar.speedrunMode)}
                isReplayStage={activeChar.journey.completedStages.includes(
                  `${activeChapterId}-${activeStageId}`
                )}
                stageTitle={`Stage ${activeChapterId}-${activeStageId}`}
                isBoss={Boolean(activeStageDef?.isBoss)}
                bossName={activeStageDef?.bossName}
                bossTitle={activeStageDef?.bossTitle}
                bossImage={
                  activeStageDef?.bossImage ||
                  BOSS_PORTRAITS_URI[activeChapterId] ||
                  BOSS_PORTRAITS_URI[1]
                }
                character={activeChar}
                battleLog={activeChar.records?.battleLog || []}
                isParallelWorld={isParallelActive}
                bgImage={currentChapterBg}
                onAnswer={handleAnswerQuestion}
                onUseItem={handleUseItemDuringQuestion}
                onSkipQuestion={handleSkipQuestion}
              />
            )}

            {/* Modal: Result Feedback */}
            {currentScreen === 'RESULT' && activeChar && (
              <ResultModal
                type={resultType}
                expGained={expGained}
                goldGained={goldGained}
                hpLost={hpLost}
                gameMode={activeChar.gameMode || 'normal'}
                speedrunResult={speedrunResult}
                talentHighlights={talentHighlights}
                canUseSecondChance={
                  !isSecondChanceAttempt &&
                  (resultType === 'wrong' || resultType === 'timeout') &&
                  (activeChar.inventory.activeItems['phoenix_feather'] || 0) > 0 &&
                  !isParallelActive
                }
                onUseSecondChance={handleUseSecondChance}
                onContinue={handleContinueAfterResult}
                isGameOver={activeChar.stats.hp <= 0}
                bgImage={currentChapterBg}
              />
            )}

            {/* Modal: Parallel World */}
            {currentScreen === 'PARALLEL' && activeChar && (
              <ParallelWorldModal
                character={activeChar}
                onSolveQuestion={handleSolveParallelQuestion}
                onClose={() => setCurrentScreen('HUB')}
                bgImage={currentChapterBg}
              />
            )}
          </>
        );
      })()}

      {/* Modal: Atmospheric Story & Boss Victory Frame */}
      {currentScreen === 'STORY' && storyContent && (
        <StoryModal
          title={storyContent.title}
          subtitle={storyContent.subtitle}
          paragraphs={storyContent.paragraphs}
          bgImage={storyContent.bgImage}
          isBossDefeat={storyContent.isBossDefeat}
          bossName={storyContent.bossName}
          bossTitle={storyContent.bossTitle}
          bossImage={storyContent.bossImage}
          chapterId={storyContent.chapterId}
          onClose={() => {
            const nextCh = storyContent.nextChapterToUnlock;
            setStoryContent(null);
            if (nextCh && nextCh !== activeChapterId) {
              setActiveChapterId(nextCh);
              setSaveData((prev) => {
                if (!prev.activeCharacterId) return prev;
                const char = prev.characters[prev.activeCharacterId];
                if (!char) return prev;
                return {
                  ...prev,
                  characters: {
                    ...prev.characters,
                    [char.profile.characterId]: {
                      ...char,
                      journey: {
                        ...char.journey,
                        chapterId: nextCh,
                      },
                    },
                  },
                };
              });
              sound.startChapterBGM(nextCh, true);
            }
            setCurrentScreen('HUB');
          }}
        />
      )}

      {/* Modal: Game Over */}
      {currentScreen === 'GAME_OVER' && activeChar && (
        <GameOverModal
          character={activeChar}
          onGoToProfiles={() => setCurrentScreen('PROFILE')}
          onCreateNewHero={() => setCurrentScreen('PROFILE')}
          onOpenResultReport={() => setShowResultReport(true)}
        />
      )}

      {/* Modal: Level Up Celebration */}
      {levelUpData && (
        <LevelUpModal
          level={levelUpData.level}
          title={levelUpData.title}
          currentHp={levelUpData.currentHp}
          maxHp={levelUpData.maxHp}
          hpGain={levelUpData.hpGain}
          onClose={() => setLevelUpData(null)}
        />
      )}

      {/* Modal: Printable / Downloadable Result Certificate */}
      {showResultReport && activeChar && (
        <ResultReportModal
          character={activeChar}
          onClose={() => setShowResultReport(false)}
        />
      )}

      {/* Modal: Rotating Daily Quests & Math Riddle Board */}
      {showDailyQuests && activeChar && (
        <DailyQuestModal
          character={activeChar}
          onClose={() => setShowDailyQuests(false)}
          onClaimQuestReward={handleClaimDailyQuestReward}
          onClaimBonusChest={handleClaimDailyBonusChest}
          onCompleteDailyRiddle={handleCompleteDailyRiddle}
          onJumpToChapter={(chId) => {
            setActiveChapterId(chId);
            setActiveHubTab('map');
            sound.startChapterBGM(chId, true);
            setSaveData((prev) => {
              if (!prev.activeCharacterId) return prev;
              const char = prev.characters[prev.activeCharacterId];
              if (!char) return prev;
              return {
                ...prev,
                characters: {
                  ...prev.characters,
                  [char.profile.characterId]: {
                    ...char,
                    journey: {
                      ...char.journey,
                      chapterId: chId,
                    },
                  },
                },
              };
            });
            setShowDailyQuests(false);
          }}
        />
      )}

      {/* Modal: Chapter Background Gallery */}
      {showRealmGallery && activeChar && (
        <ChapterGalleryModal
          character={activeChar}
          initialChapterId={activeChapterId}
          onClose={() => setShowRealmGallery(false)}
          onJumpToChapter={(chId) => {
            setActiveChapterId(chId);
            setActiveHubTab('map');
            sound.startChapterBGM(chId, true);
            setSaveData((prev) => {
              if (!prev.activeCharacterId) return prev;
              const char = prev.characters[prev.activeCharacterId];
              if (!char) return prev;
              return {
                ...prev,
                characters: {
                  ...prev.characters,
                  [char.profile.characterId]: {
                    ...char,
                    journey: {
                      ...char.journey,
                      chapterId: chId,
                    },
                  },
                },
              };
            });
            setShowRealmGallery(false);
          }}
        />
      )}

      {/* Modal: Quick Stats Overview (Accuracy, Total Questions & Speedrun Statistics) */}
      {showQuickStats && activeChar && (
        <QuickStatsModal
          character={activeChar}
          onClose={() => setShowQuickStats(false)}
          onOpenResultReport={() => setShowResultReport(true)}
        />
      )}
    </div>
  );
}
