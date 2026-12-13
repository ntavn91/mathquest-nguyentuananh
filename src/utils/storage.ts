/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameSaveSchema, CharacterData, HeroClass, GameMode } from '../types/game';
import { assignQuestionVariantsForCharacter } from './questionEngine';
import { createDailyQuestState, ensureFreshDailyQuests } from '../data/dailyQuests';
import { syncCharacterAchievements } from '../data/achievements';

const STORAGE_KEY = 'math_quest_odyssey_save_v2';
const LEGACY_STORAGE_KEY = 'hanh_trinh_tri_thuc_save_v1';
const CURRENT_SCHEMA_VERSION = 2;

function normalizeCharacter(char: CharacterData): CharacterData {
  const baseRecords = char.records || {
    totalAnswered: char.journey?.completedStages?.length || 0,
    totalCorrect: char.journey?.completedStages?.length || 0,
    currentStreak: 0,
    bestStreak: 0,
    sessionStartedAt: char.profile?.createdAt || Date.now(),
    stageHistory: {},
  };

  const normalized: CharacterData = {
    ...char,
    gameMode: char.gameMode === 'challenge' ? 'challenge' : 'normal',
    speedrunMode: Boolean(char.speedrunMode),
    records: {
      ...baseRecords,
      speedrunClears: baseRecords.speedrunClears || 0,
      fastClears: baseRecords.fastClears || 0,
      fastestClearMs: baseRecords.fastestClearMs ?? null,
      totalSpeedrunBonusGold: baseRecords.totalSpeedrunBonusGold || 0,
    },
    dailyQuests: ensureFreshDailyQuests(char.dailyQuests),
    achievements: char.achievements || {},
  };

  const { achievements } = syncCharacterAchievements(normalized);
  return {
    ...normalized,
    achievements,
  };
}

export function loadGameData(): GameSaveSchema {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) {
      return getEmptySaveSchema();
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.schemaVersion && parsed.characters) {
      const normalizedChars: Record<string, CharacterData> = {};
      for (const [id, c] of Object.entries(parsed.characters as Record<string, CharacterData>)) {
        normalizedChars[id] = normalizeCharacter(c);
      }
      return {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        activeCharacterId: parsed.activeCharacterId || null,
        characters: normalizedChars,
        backupCharacter: parsed.backupCharacter ? normalizeCharacter(parsed.backupCharacter) : null,
      };
    }
  } catch (err) {
    console.error('Failed to parse save game from localStorage:', err);
  }
  return getEmptySaveSchema();
}

export function saveGameData(data: GameSaveSchema): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save game to localStorage:', err);
  }
}

export function getEmptySaveSchema(): GameSaveSchema {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    activeCharacterId: null,
    characters: {},
    backupCharacter: null
  };
}

export function createNewCharacter(
  name: string,
  classGroup: string,
  heroClass: HeroClass,
  gameMode: GameMode = 'normal'
): CharacterData {
  const characterId = 'char_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  const now = Date.now();

  const newChar: CharacterData = {
    profile: {
      characterId,
      name: name.trim() || 'Young Knight',
      classGroup: classGroup.trim() || 'Grade 6A1',
      heroClass,
      createdAt: now
    },
    stats: {
      level: 1,
      exp: 0,
      gold: 0,
      hp: 2,
      maxHp: 2
    },
    gameMode,
    speedrunMode: false,
    records: {
      totalAnswered: 0,
      totalCorrect: 0,
      currentStreak: 0,
      bestStreak: 0,
      sessionStartedAt: now,
      stageHistory: {},
      speedrunClears: 0,
      fastClears: 0,
      fastestClearMs: null,
      totalSpeedrunBonusGold: 0,
    },
    dailyQuests: createDailyQuestState(),
    achievements: {},
    titles: {
      systemTitleId: 'Knowledge Recruit',
      customTitle: null
    },
    inventory: {
      activeItems: {},
      passiveItems: {},
      activeEffects: {}
    },
    journey: {
      chapterId: 1,
      stageId: 1,
      completedStages: [],
      unlockedStages: ['1-1', '2-1', '3-1', '4-1'],
      failedQuestions: []
    },
    questionVariantsAssigned: assignQuestionVariantsForCharacter(characterId),
    session: {
      currentChapterId: 1,
      currentStageId: 1,
      selectedCardType: null,
      attemptId: null,
      deadlineTimestamp: null,
      isSecondChance: false,
      isShieldProtected: false,
      isParallelWorld: false,
      parallelIndex: 0
    }
  };

  return newChar;
}

export function exportSaveToFile(data: GameSaveSchema): void {
  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(data, null, 2)
  )}`;
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', jsonString);
  const activeChar = data.activeCharacterId ? data.characters[data.activeCharacterId] : null;
  const charName = activeChar ? activeChar.profile.name.replace(/\s+/g, '_') : 'MathQuest';
  downloadAnchor.setAttribute('download', `${charName}_SaveData.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function importSaveFromFile(file: File): Promise<GameSaveSchema> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (parsed && parsed.schemaVersion && parsed.characters) {
          const normalizedChars: Record<string, CharacterData> = {};
          for (const [id, c] of Object.entries(parsed.characters as Record<string, CharacterData>)) {
            normalizedChars[id] = normalizeCharacter(c);
          }
          resolve({
            schemaVersion: CURRENT_SCHEMA_VERSION,
            activeCharacterId: parsed.activeCharacterId || null,
            characters: normalizedChars,
            backupCharacter: parsed.backupCharacter ? normalizeCharacter(parsed.backupCharacter) : null,
          });
        } else {
          reject(new Error('Invalid save file format!'));
        }
      } catch {
        reject(new Error('Unable to read the JSON save file!'));
      }
    };
    reader.onerror = () => reject(new Error('Error reading save file!'));
    reader.readAsText(file);
  });
}
