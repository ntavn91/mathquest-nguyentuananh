/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CharacterData, HeroClass, GameMode } from '../types/game';
import {
  Shield,
  Sparkles,
  Sun,
  ArrowLeft,
  UserPlus,
  Play,
  AlertTriangle,
  RotateCcw,
  Download,
  Upload,
  CheckCircle2,
  Flame,
  Compass,
  Images,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { HERO_PORTRAITS } from '../utils/heroAssets';
import { AestheticThemeMode, MysticalThemeToggle } from './MysticalThemeToggle';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';
import { ChapterGalleryModal } from './ChapterGalleryModal';

interface ProfileScreenProps {
  activeCharacter: CharacterData | null;
  backupCharacter: CharacterData | null;
  onSelectContinue: () => void;
  onCreateNew: (name: string, classGroup: string, heroClass: HeroClass, gameMode: GameMode) => void;
  onRestoreBackup: () => void;
  onBackToTitle: () => void;
  onExportSave: () => void;
  onImportFile: () => void;
  themeMode: AestheticThemeMode;
  onToggleTheme: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  activeCharacter,
  backupCharacter,
  onSelectContinue,
  onCreateNew,
  onRestoreBackup,
  onBackToTitle,
  onExportSave,
  onImportFile,
  themeMode,
  onToggleTheme,
}) => {
  const [mode, setMode] = useState<'SELECT' | 'FORM'>('SELECT');
  const [name, setName] = useState('');
  const [classGroup, setClassGroup] = useState('Grade 6A1');
  const [selectedClass, setSelectedClass] = useState<HeroClass>('knight');
  const [selectedGameMode, setSelectedGameMode] = useState<GameMode>('normal');
  const [showReplaceWarning, setShowReplaceWarning] = useState(false);
  const [showGallery, setShowGallery] = useState(false);

  const canContinue = activeCharacter && activeCharacter.stats.hp > 0;
  const isDead = activeCharacter && activeCharacter.stats.hp <= 0;

  const handleStartCreateForm = () => {
    sound.playClick();
    if (activeCharacter) {
      setShowReplaceWarning(true);
    } else {
      setMode('FORM');
    }
  };

  const handleConfirmReplace = () => {
    sound.playClick();
    setShowReplaceWarning(false);
    setMode('FORM');
  };

  const handleSubmitNewCharacter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    sound.playLevelUp();
    onCreateNew(name.trim(), classGroup.trim(), selectedClass, selectedGameMode);
  };

  return (
    <div className="min-h-screen w-full bg-[#101827] dawn:bg-[#f5ede0] text-slate-100 dawn:text-stone-900 flex flex-col justify-between py-6 px-4 sm:px-8 transition-colors duration-500">
      {/* Header */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between gap-2 border-b border-slate-800 dawn:border-amber-200/90 pb-4 mb-6 flex-wrap">
        <button
          onClick={() => {
            sound.playClick();
            if (mode === 'FORM') setMode('SELECT');
            else onBackToTitle();
          }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-[#f3e6cf] text-slate-300 dawn:text-stone-700 border border-transparent dawn:border-amber-200/90 text-sm font-medium transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{mode === 'FORM' ? 'Back' : 'Title Screen'}</span>
        </button>

        <h2 className="text-xl font-bold font-rpg tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-amber-200 dawn:from-purple-800 dawn:to-amber-700">
          JOURNEY PROFILES
        </h2>

        <div className="flex items-center gap-2">
          <MysticalThemeToggle theme={themeMode} onToggle={onToggleTheme} compact />

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setShowGallery(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 dawn:bg-teal-50 hover:bg-slate-700 dawn:hover:bg-teal-100 text-teal-300 dawn:text-teal-800 border border-teal-500/35 dawn:border-teal-300 text-xs font-medium transition-all cursor-pointer whitespace-nowrap"
            title="Preview unlocked mystical realm artworks"
          >
            <Images className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Realm Gallery</span>
          </button>

          {activeCharacter && (
            <button
              onClick={() => {
                sound.playClick();
                onExportSave();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 dawn:bg-amber-50 hover:bg-slate-700 dawn:hover:bg-amber-100 text-amber-300 dawn:text-amber-800 border border-amber-500/30 dawn:border-amber-300 text-xs font-medium transition-all cursor-pointer"
              title="Export save file (.json) to device"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export Save</span>
            </button>
          )}

          <button
            onClick={() => {
              sound.playClick();
              onImportFile();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 dawn:bg-purple-50 hover:bg-slate-700 dawn:hover:bg-purple-100 text-purple-300 dawn:text-purple-800 border border-purple-500/30 dawn:border-purple-300 text-xs font-medium transition-all cursor-pointer"
            title="Import save file (.json) from device"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Import Save</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto w-full my-auto">
        {mode === 'SELECT' ? (
          <div>
            <div className="text-center mb-8">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white dawn:text-stone-900 font-rpg mb-2">
                CHOOSE YOUR ADVENTURE
              </h3>
              <p className="text-slate-400 dawn:text-stone-600 text-sm">
                Continue your saved hero or forge a new champion across the four mathematical realms
              </p>
            </div>

            {/* Replacement Warning Modal */}
            {showReplaceWarning && (
              <ModalBackdrop className="fixed inset-0 z-50 bg-black/80 dawn:bg-stone-900/55 backdrop-blur-sm flex items-center justify-center p-4">
                <ModalSpringDialog className="max-w-md w-full bg-[#1C293B] dawn:bg-[#fffaf0] border border-amber-500/40 dawn:border-amber-400 rounded-2xl p-6 shadow-2xl">
                  <div className="flex items-center gap-3 text-amber-400 dawn:text-amber-700 mb-3">
                    <AlertTriangle className="w-6 h-6 shrink-0" />
                    <h4 className="font-bold text-lg text-white dawn:text-stone-900">CREATE NEW HERO?</h4>
                  </div>
                  <p className="text-slate-300 dawn:text-stone-700 text-sm leading-relaxed mb-4">
                    This device currently has an active hero profile for{' '}
                    <strong className="text-amber-300 dawn:text-amber-800">{activeCharacter?.profile.name}</strong> (
                    {activeCharacter?.profile.classGroup}).
                  </p>
                  <p className="text-slate-400 dawn:text-stone-600 text-xs mb-6 bg-slate-900/60 dawn:bg-[#f3e7d3] p-3 rounded-lg border border-slate-800 dawn:border-amber-200/80">
                    When you create a new hero, your previous profile will automatically be preserved
                    as a <strong>backup save</strong>. You can restore it anytime or export it as a
                    JSON file.
                  </p>
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => {
                        sound.playClick('soft');
                        setShowReplaceWarning(false);
                      }}
                      className="px-4 py-2 rounded-lg bg-slate-800 dawn:bg-[#efe2cc] hover:bg-slate-700 dawn:hover:bg-[#e5d2b3] text-slate-300 dawn:text-stone-800 text-sm font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmReplace}
                      className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-bold shadow-lg cursor-pointer"
                    >
                      Continue Creating
                    </button>
                  </div>
                </ModalSpringDialog>
              </ModalBackdrop>
            )}

            {/* Profile Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Card 1: Continue Existing Profile */}
              <div
                className={`rounded-2xl p-6 border transition-all flex flex-col justify-between ${
                  canContinue
                    ? 'bg-slate-900/90 dawn:bg-[#fffaf0]/95 border-purple-500/40 dawn:border-purple-300/80 shadow-xl shadow-purple-950/20 dawn:shadow-amber-900/10'
                    : isDead
                    ? 'bg-slate-900/60 dawn:bg-[#faf0e6] border-red-900/40 dawn:border-rose-300 opacity-85'
                    : 'bg-slate-900/40 dawn:bg-[#faf2e4]/80 border-slate-800 dawn:border-amber-200/70 opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs uppercase tracking-wider font-semibold text-purple-400 dawn:text-purple-700">
                      CURRENT PROFILE
                    </span>
                    {canContinue && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 dawn:bg-emerald-100 border border-emerald-500/30 dawn:border-emerald-300 text-emerald-300 dawn:text-emerald-800 font-medium">
                        Active
                      </span>
                    )}
                    {isDead && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 dawn:bg-rose-100 border border-red-500/30 dawn:border-rose-300 text-red-400 dawn:text-rose-700 font-medium">
                        Out of HP
                      </span>
                    )}
                  </div>

                  {activeCharacter ? (
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-2xl bg-slate-950 dawn:bg-amber-50 border-2 border-purple-500/60 dawn:border-amber-400 overflow-hidden shadow-lg relative group">
                          <img
                            src={HERO_PORTRAITS[activeCharacter.profile.heroClass]?.image}
                            alt={activeCharacter.profile.name}
                            className="w-full h-full object-cover animate-idle-breathe"
                          />
                          <div className="absolute inset-0 animate-shimmer pointer-events-none" />
                        </div>
                        <div>
                          <h4 className="text-xl font-bold text-white dawn:text-stone-900">
                            {activeCharacter.profile.name}
                          </h4>
                          <p className="text-xs text-slate-400 dawn:text-stone-600">
                            {activeCharacter.profile.classGroup} ·{' '}
                            {HERO_PORTRAITS[activeCharacter.profile.heroClass]?.classNameEn}
                          </p>
                          <span
                            className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                              activeCharacter.gameMode === 'challenge'
                                ? 'bg-amber-500/20 dawn:bg-amber-100 border-amber-400/50 dawn:border-amber-400 text-amber-300 dawn:text-amber-800'
                                : 'bg-teal-500/20 dawn:bg-teal-100 border-teal-400/40 dawn:border-teal-300 text-teal-300 dawn:text-teal-800'
                            }`}
                          >
                            {activeCharacter.gameMode === 'challenge'
                              ? 'Challenge Mode (2x Rewards)'
                              : 'Normal Mode (1x Rewards)'}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="stat-badge-hover rounded-xl p-2.5 bg-slate-950/60 dawn:bg-[#f3e7d3]/90 border border-slate-800 dawn:border-amber-200/80 cursor-default hover:scale-[1.045] hover:-translate-y-0.5 hover:border-purple-400/75 dawn:hover:border-purple-500 hover:shadow-[0_0_18px_rgba(168,85,247,0.34)] dawn:hover:shadow-[0_0_16px_rgba(147,51,234,0.2)]">
                          <span className="text-slate-400 dawn:text-stone-600 block">Level</span>
                          <span className="text-white dawn:text-stone-900 font-bold text-sm">
                            {activeCharacter.stats.level}
                          </span>
                        </div>
                        <div
                          className={`stat-badge-hover rounded-xl p-2.5 bg-slate-950/60 dawn:bg-[#f3e7d3]/90 border border-slate-800 dawn:border-amber-200/80 cursor-default hover:scale-[1.045] hover:-translate-y-0.5 ${
                            isDead
                              ? 'hover:border-rose-400/75 hover:shadow-[0_0_18px_rgba(244,63,94,0.34)]'
                              : 'hover:border-emerald-400/75 dawn:hover:border-emerald-500 hover:shadow-[0_0_18px_rgba(52,211,153,0.34)] dawn:hover:shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                          }`}
                        >
                          <span className="text-slate-400 dawn:text-stone-600 block">HP</span>
                          <span
                            className={`font-bold text-sm ${
                              isDead
                                ? 'text-red-400 dawn:text-rose-700'
                                : 'text-emerald-400 dawn:text-emerald-700'
                            }`}
                          >
                            {activeCharacter.stats.hp} / {activeCharacter.stats.maxHp}
                          </span>
                        </div>
                        <div className="stat-badge-hover rounded-xl p-2.5 bg-slate-950/60 dawn:bg-[#f3e7d3]/90 border border-slate-800 dawn:border-amber-200/80 cursor-default hover:scale-[1.045] hover:-translate-y-0.5 hover:border-amber-400/80 dawn:hover:border-amber-500 hover:shadow-[0_0_18px_rgba(251,191,36,0.36)] dawn:hover:shadow-[0_0_16px_rgba(217,119,6,0.22)]">
                          <span className="text-slate-400 dawn:text-stone-600 block">Gold</span>
                          <span className="text-amber-300 dawn:text-amber-800 font-bold text-sm">
                            {activeCharacter.stats.gold}
                          </span>
                        </div>
                      </div>

                      {isDead && (
                        <p className="text-xs text-red-400 dawn:text-rose-700 italic">
                          This hero has fallen in battle (0 HP). Please create a new hero to begin a
                          fresh expedition!
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="py-8 text-center text-slate-500 dawn:text-stone-500">
                      <p className="text-sm">No saved journey found on this device yet.</p>
                    </div>
                  )}
                </div>

                <button
                  disabled={!canContinue}
                  onClick={() => {
                    sound.playClick();
                    onSelectContinue();
                  }}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                    canContinue
                      ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/40 cursor-pointer active:scale-98'
                      : 'bg-slate-800 dawn:bg-[#e8dcc8] text-slate-500 dawn:text-stone-500 cursor-not-allowed'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>CONTINUE JOURNEY</span>
                </button>
              </div>

              {/* Card 2: Create New Character */}
              <div className="rounded-2xl p-6 bg-slate-900/90 dawn:bg-[#fffaf0]/95 border border-slate-700/80 dawn:border-amber-300/80 shadow-xl dawn:shadow-amber-900/10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs uppercase tracking-wider font-semibold text-teal-400 dawn:text-teal-700">
                      NEW EXPEDITION
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-teal-500/20 dawn:bg-teal-100 border border-teal-500/30 dawn:border-teal-300 text-teal-300 dawn:text-teal-800 font-medium">
                      Create Hero
                    </span>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-teal-600/20 dawn:bg-teal-100 border border-teal-500/30 dawn:border-teal-300 flex items-center justify-center text-teal-300 dawn:text-teal-700">
                        <UserPlus className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-white dawn:text-stone-900">Create New Hero</h4>
                        <p className="text-xs text-slate-400 dawn:text-stone-600">
                          Explore any chapter freely in Normal or Challenge Mode
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 dawn:text-stone-700 leading-relaxed bg-slate-950/60 dawn:bg-[#f3e7d3]/90 p-3 rounded-xl border border-slate-800 dawn:border-amber-200/80">
                      Choose from three iconic classes: the resilient{' '}
                      <strong>Rogue Knight</strong>, the time-bending{' '}
                      <strong>Arcane Wizard</strong>, or the fortune-blessed{' '}
                      <strong>High Priest</strong>!
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleStartCreateForm}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold text-sm shadow-lg shadow-teal-900/30 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>CREATE NEW HERO</span>
                </button>
              </div>
            </div>

            {/* Backup Character restore option if exists */}
            {backupCharacter && (
              <div className="bg-slate-900/70 dawn:bg-[#fffaf0]/95 border border-slate-800 dawn:border-amber-300/80 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <RotateCcw className="w-5 h-5 text-amber-400 dawn:text-amber-700" />
                  <div>
                    <p className="text-xs text-slate-400 dawn:text-stone-600">Previous Backup Save:</p>
                    <p className="text-sm font-semibold text-slate-200 dawn:text-stone-900">
                      {backupCharacter.profile.name} ({backupCharacter.profile.classGroup}) · Lv.
                      {backupCharacter.stats.level}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    sound.playClick();
                    onRestoreBackup();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-600/30 dawn:bg-amber-100 hover:bg-amber-600/50 dawn:hover:bg-amber-200 border border-amber-500/40 dawn:border-amber-400 text-amber-300 dawn:text-amber-900 text-xs font-medium transition-all cursor-pointer"
                >
                  Restore Backup
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Create Character Form */
          <div className="max-w-2xl mx-auto bg-slate-900/90 dawn:bg-[#fffaf0]/95 border border-purple-500/30 dawn:border-amber-300/80 rounded-2xl p-6 sm:p-8 backdrop-blur-md shadow-2xl dawn:shadow-amber-900/10">
            <h3 className="text-2xl font-bold font-rpg text-white dawn:text-stone-900 mb-2 text-center">
              FORGE YOUR NEW HERO
            </h3>
            <p className="text-xs text-slate-400 dawn:text-stone-600 mb-6 text-center">
              Enter your student details, choose your gameplay mode, and select your hero class
            </p>

            <form onSubmit={handleSubmitNewCharacter} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 dawn:text-stone-700 mb-1.5 uppercase tracking-wider">
                    Hero / Student Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Nguyen"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 dawn:bg-[#faf2e4] border border-slate-700 dawn:border-amber-300 text-white dawn:text-stone-900 placeholder-slate-500 dawn:placeholder-stone-400 text-sm focus:outline-none focus:border-purple-500 dawn:focus:border-amber-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 dawn:text-stone-700 mb-1.5 uppercase tracking-wider">
                    Class / Group
                  </label>
                  <input
                    type="text"
                    required
                    value={classGroup}
                    onChange={(e) => setClassGroup(e.target.value)}
                    placeholder="e.g. Grade 6A1"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 dawn:bg-[#faf2e4] border border-slate-700 dawn:border-amber-300 text-white dawn:text-stone-900 placeholder-slate-500 dawn:placeholder-stone-400 text-sm focus:outline-none focus:border-purple-500 dawn:focus:border-amber-600"
                  />
                </div>
              </div>

              {/* 2-Mode Selector: Normal vs Challenge */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 dawn:text-stone-700 mb-2 uppercase tracking-wider">
                  Select Gameplay Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setSelectedGameMode('normal');
                    }}
                    className={`rounded-2xl p-4 border-2 text-left transition-all cursor-pointer relative ${
                      selectedGameMode === 'normal'
                        ? 'bg-teal-950/60 dawn:bg-teal-50 border-teal-400 dawn:border-teal-600 shadow-lg shadow-teal-950/50 dawn:shadow-teal-900/10'
                        : 'bg-slate-950/60 dawn:bg-[#faf2e4] border-slate-800 dawn:border-amber-200 hover:border-slate-700 dawn:hover:border-amber-300'
                    }`}
                  >
                    {selectedGameMode === 'normal' && (
                      <CheckCircle2 className="w-5 h-5 text-teal-300 dawn:text-teal-700 absolute top-3 right-3" />
                    )}
                    <div className="flex items-center gap-2 mb-1">
                      <Compass className="w-4 h-4 text-teal-400 dawn:text-teal-700" />
                      <span className="font-bold text-sm text-white dawn:text-stone-900">NORMAL MODE</span>
                    </div>
                    <p className="text-[11px] text-teal-300 dawn:text-teal-800 font-semibold mb-1.5">
                      1x Standard Rewards · Full Clues
                    </p>
                    <p className="text-[11px] text-slate-400 dawn:text-stone-600 leading-relaxed">
                      Full timer and clear English clue text. Ideal for steady learning and review.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setSelectedGameMode('challenge');
                    }}
                    className={`rounded-2xl p-4 border-2 text-left transition-all cursor-pointer relative ${
                      selectedGameMode === 'challenge'
                        ? 'bg-amber-950/60 dawn:bg-amber-50 border-amber-400 dawn:border-amber-600 shadow-lg shadow-amber-950/50 dawn:shadow-amber-900/10'
                        : 'bg-slate-950/60 dawn:bg-[#faf2e4] border-slate-800 dawn:border-amber-200 hover:border-slate-700 dawn:hover:border-amber-300'
                    }`}
                  >
                    {selectedGameMode === 'challenge' && (
                      <CheckCircle2 className="w-5 h-5 text-amber-300 dawn:text-amber-700 absolute top-3 right-3" />
                    )}
                    <div className="flex items-center gap-2 mb-1">
                      <Flame className="w-4 h-4 text-amber-400 dawn:text-amber-700" />
                      <span className="font-bold text-sm text-white dawn:text-stone-900">CHALLENGE MODE</span>
                    </div>
                    <p className="text-[11px] text-amber-300 dawn:text-amber-800 font-semibold mb-1.5">
                      2x EXP &amp; 2x Gold Rewards!
                    </p>
                    <p className="text-[11px] text-slate-400 dawn:text-stone-600 leading-relaxed">
                      Faster countdown and audio listening clues in Crystal Valley for double rewards!
                    </p>
                  </button>
                </div>
              </div>

              {/* Class Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 dawn:text-stone-700 mb-2 uppercase tracking-wider">
                  Choose Hero Class
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Knight */}
                  <div
                    onClick={() => {
                      sound.playCardFlip();
                      setSelectedClass('knight');
                    }}
                    className={`cursor-pointer rounded-2xl p-4 border-2 transition-all text-left relative overflow-hidden group ${
                      selectedClass === 'knight'
                        ? 'bg-blue-950/60 dawn:bg-sky-50 border-cyan-400 dawn:border-sky-600 shadow-xl shadow-cyan-950/60 dawn:shadow-sky-900/10'
                        : 'bg-slate-950/60 dawn:bg-[#faf2e4] border-slate-800 dawn:border-amber-200 hover:border-slate-700 dawn:hover:border-amber-300'
                    }`}
                  >
                    {selectedClass === 'knight' && (
                      <CheckCircle2 className="w-5 h-5 text-cyan-300 dawn:text-sky-700 absolute top-3 right-3 z-20" />
                    )}
                    <div className="w-full h-32 rounded-xl overflow-hidden mb-3 border border-cyan-500/30 bg-slate-900 relative">
                      <img
                        src={HERO_PORTRAITS.knight.image}
                        alt="Rogue Knight"
                        className="w-full h-full object-cover animate-idle-breathe"
                      />
                      <div className="absolute inset-0 animate-shimmer pointer-events-none" />
                    </div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <Shield className="w-4 h-4 text-cyan-400 dawn:text-sky-700" />
                      <h5 className="font-bold text-sm text-white dawn:text-stone-900">Rogue Knight</h5>
                    </div>
                    <p className="text-xs text-cyan-300/80 dawn:text-sky-800 mb-2">Endurance &amp; Defense</p>
                    <ul className="text-[11px] text-slate-400 dawn:text-stone-600 space-y-1">
                      <li>• Starting HP: 2/2</li>
                      <li>
                        • <strong>+2 Max HP</strong> per level
                      </li>
                      <li>• 20s base timer</li>
                      <li className="text-amber-300 dawn:text-amber-800 font-semibold">
                        • <strong>50% off</strong> Gold Bag
                      </li>
                    </ul>
                  </div>

                  {/* Mage */}
                  <div
                    onClick={() => {
                      sound.playCardFlip();
                      setSelectedClass('mage');
                    }}
                    className={`cursor-pointer rounded-2xl p-4 border-2 transition-all text-left relative overflow-hidden group ${
                      selectedClass === 'mage'
                        ? 'bg-purple-950/60 dawn:bg-purple-50 border-purple-400 dawn:border-purple-600 shadow-xl shadow-purple-950/60 dawn:shadow-purple-900/10'
                        : 'bg-slate-950/60 dawn:bg-[#faf2e4] border-slate-800 dawn:border-amber-200 hover:border-slate-700 dawn:hover:border-amber-300'
                    }`}
                  >
                    {selectedClass === 'mage' && (
                      <CheckCircle2 className="w-5 h-5 text-purple-300 dawn:text-purple-700 absolute top-3 right-3 z-20" />
                    )}
                    <div className="w-full h-32 rounded-xl overflow-hidden mb-3 border border-purple-500/30 bg-slate-900 relative">
                      <img
                        src={HERO_PORTRAITS.mage.image}
                        alt="Arcane Wizard"
                        className="w-full h-full object-cover animate-idle-breathe"
                      />
                      <div className="absolute inset-0 animate-shimmer pointer-events-none" />
                    </div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <Sparkles className="w-4 h-4 text-purple-400 dawn:text-purple-700" />
                      <h5 className="font-bold text-sm text-white dawn:text-stone-900">Arcane Wizard</h5>
                    </div>
                    <p className="text-xs text-purple-300/80 dawn:text-purple-800 mb-2">Time &amp; Intellect</p>
                    <ul className="text-[11px] text-slate-400 dawn:text-stone-600 space-y-1">
                      <li>• Starting HP: 2/2</li>
                      <li>• +1 Max HP per level</li>
                      <li>
                        • <strong>30s base timer</strong> (Longest)
                      </li>
                      <li className="text-cyan-300 dawn:text-teal-800 font-semibold">
                        • <strong>50% off</strong> Time Dilation
                      </li>
                    </ul>
                  </div>

                  {/* Light Monk */}
                  <div
                    onClick={() => {
                      sound.playCardFlip();
                      setSelectedClass('light_monk');
                    }}
                    className={`cursor-pointer rounded-2xl p-4 border-2 transition-all text-left relative overflow-hidden group ${
                      selectedClass === 'light_monk'
                        ? 'bg-amber-950/60 dawn:bg-amber-50 border-amber-400 dawn:border-amber-600 shadow-xl shadow-amber-950/60 dawn:shadow-amber-900/10'
                        : 'bg-slate-950/60 dawn:bg-[#faf2e4] border-slate-800 dawn:border-amber-200 hover:border-slate-700 dawn:hover:border-amber-300'
                    }`}
                  >
                    {selectedClass === 'light_monk' && (
                      <CheckCircle2 className="w-5 h-5 text-amber-300 dawn:text-amber-700 absolute top-3 right-3 z-20" />
                    )}
                    <div className="w-full h-32 rounded-xl overflow-hidden mb-3 border border-amber-500/30 bg-slate-900 relative">
                      <img
                        src={HERO_PORTRAITS.light_monk.image}
                        alt="High Priest"
                        className="w-full h-full object-cover animate-idle-breathe"
                      />
                      <div className="absolute inset-0 animate-shimmer pointer-events-none" />
                    </div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <Sun className="w-4 h-4 text-amber-400 dawn:text-amber-700" />
                      <h5 className="font-bold text-sm text-white dawn:text-stone-900">High Priest</h5>
                    </div>
                    <p className="text-xs text-amber-300/80 dawn:text-amber-800 mb-2">Solar &amp; Fortune</p>
                    <ul className="text-[11px] text-slate-400 dawn:text-stone-600 space-y-1">
                      <li>• Starting HP: 2/2</li>
                      <li>• +1 Max HP per level</li>
                      <li>
                        • <strong>3 destiny cards</strong> (2 Light)
                      </li>
                      <li className="text-amber-300 dawn:text-amber-800 font-semibold">
                        • <strong>50% off</strong> Tome of Wisdom
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800 dawn:border-amber-200/80">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick('soft');
                    setMode('SELECT');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 dawn:bg-[#efe2cc] hover:bg-slate-700 dawn:hover:bg-[#e5d2b3] text-slate-300 dawn:text-stone-800 text-sm font-medium cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-purple-900/40 cursor-pointer active:scale-95"
                >
                  Confirm &amp; Depart →
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-600 dawn:text-stone-500 pt-6">
        Math Quest: Odyssey of Knowledge · Progress is automatically saved on your device
      </footer>

      {/* Modal: Chapter Background Gallery */}
      {showGallery && (
        <ChapterGalleryModal
          character={activeCharacter || backupCharacter}
          onClose={() => setShowGallery(false)}
        />
      )}
    </div>
  );
};
