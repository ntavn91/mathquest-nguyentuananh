/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CharacterData } from '../types/game';
import { SYSTEM_TITLES, calculateLevelFromExp } from '../data/titles';
import { ACTIVE_ITEMS, PASSIVE_ITEMS } from '../data/items';
import { getTotalStagesCount } from '../data/chapters';
import {
  Shield,
  Sparkles,
  Heart,
  Coins,
  Award,
  Plus,
  Check,
  BookOpen,
  Layers,
  CheckCircle2,
  Crown,
  Flame,
  Star,
  Printer,
  GitBranch,
  User,
  Images,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { HERO_PORTRAITS } from '../utils/heroAssets';
import { AchievementShowcase } from './AchievementShowcase';
import { CustomSoundStudio } from './CustomSoundStudio';
import { TalentTreePanel } from './TalentTreePanel';
import { ChapterCodexPanel } from './ChapterCodexPanel';
import { getAvailableSkillPoints, getSpentSkillPoints } from '../data/talents';

interface CharacterTabProps {
  character: CharacterData;
  onUpdateCustomTitle: (newTitle: string) => void;
  onAddNewCustomTitle: (newTitle: string) => void;
  onSelectCustomTitle: (title: string) => void;
  onOpenResultReport: () => void;
  onOpenRealmGallery?: () => void;
  onUpgradeTalent: (talentId: string) => void;
  onResetTalents: () => void;
}

export const CharacterTab: React.FC<CharacterTabProps> = ({
  character,
  onAddNewCustomTitle,
  onSelectCustomTitle,
  onOpenResultReport,
  onOpenRealmGallery,
  onUpgradeTalent,
  onResetTalents,
}) => {
  const { profile, stats, titles, inventory, journey } = character;
  const { title: systemTitle, nextExp } = calculateLevelFromExp(stats.exp);
  const totalStages = getTotalStagesCount();
  const availableSkillPoints = getAvailableSkillPoints(character);
  const spentSkillPoints = getSpentSkillPoints(character);

  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'talents' | 'codex'>('overview');

  const [newTitleInput, setNewTitleInput] = useState('');
  const [isAddingTitle, setIsAddingTitle] = useState(false);

  const sealCount = inventory.activeItems['freedom_seal'] || 0;
  const customList = titles.customTitlesList || (titles.customTitle ? [titles.customTitle] : []);

  const handleCreateNewTitle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitleInput.trim() || sealCount <= 0) return;
    sound.playUnlockTitle();
    onAddNewCustomTitle(newTitleInput.trim());
    setNewTitleInput('');
    setIsAddingTitle(false);
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-6 pb-28 md:pb-12">
      {/* Top Profile Summary Card */}
      <div className="bg-slate-900/90 dawn:bg-[#fffaf0]/95 border border-purple-500/30 dawn:border-amber-300/80 rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-2xl dawn:shadow-amber-900/10 mb-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left: Avatar & Hero Emblem */}
        <div className="md:col-span-4 flex flex-col items-center text-center">
          <div className="relative mb-5 flex flex-col items-center">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-slate-950 dawn:bg-amber-50 border-4 border-purple-500/50 dawn:border-amber-400 flex items-center justify-center text-purple-300 shadow-2xl shadow-purple-950/60 dawn:shadow-amber-900/15 overflow-hidden relative group">
              <img
                src={HERO_PORTRAITS[profile.heroClass]?.image}
                alt={profile.name}
                className="w-full h-full object-cover animate-idle-breathe"
              />
              <div className="absolute inset-0 animate-shimmer pointer-events-none" />
            </div>

            <div className="stat-badge-hover absolute -bottom-3 px-3.5 py-1 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 text-white font-extrabold text-xs border border-purple-400 shadow-xl shadow-purple-950/80 z-20 whitespace-nowrap hover:scale-105 hover:shadow-[0_0_20px_rgba(168,85,247,0.65)]">
              LEVEL {stats.level}
            </div>
          </div>

          <h3 className="text-2xl font-black font-rpg text-white dawn:text-stone-900">{profile.name}</h3>
          <p className="text-xs text-slate-400 dawn:text-stone-600 mt-1">
            {profile.classGroup} · {HERO_PORTRAITS[profile.heroClass]?.classNameEn}
          </p>

          {/* Title Badges */}
          <div className="mt-4 flex flex-col items-center gap-2.5 w-full">
            <div className="stat-badge-hover inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 via-yellow-500/10 to-amber-500/20 dawn:from-amber-100 dawn:via-yellow-50 dawn:to-amber-100 border-2 border-amber-400/80 dawn:border-amber-500 text-amber-300 dawn:text-amber-900 text-xs font-bold shadow-lg shadow-amber-950/40 dawn:shadow-amber-900/10 relative overflow-hidden hover:scale-[1.035] hover:shadow-[0_0_22px_rgba(251,191,36,0.42)] dawn:hover:shadow-[0_0_18px_rgba(217,119,6,0.26)]">
              <Award className="w-4 h-4 text-amber-400 dawn:text-amber-600 shrink-0" />
              <span className="tracking-wide">
                Rank {stats.level} · {systemTitle}
              </span>
              <div className="absolute inset-0 animate-shimmer pointer-events-none" />
            </div>

            <div className="stat-badge-hover flex flex-col items-center justify-center px-4 py-2.5 rounded-2xl bg-gradient-to-b from-purple-950/80 to-slate-950/90 dawn:from-purple-50 dawn:to-amber-50/70 border border-purple-400/60 dawn:border-purple-300 shadow-lg shadow-purple-950/50 dawn:shadow-purple-900/10 w-full max-w-xs text-center hover:scale-[1.025] hover:border-purple-300/85 hover:shadow-[0_0_22px_rgba(168,85,247,0.34)] dawn:hover:shadow-[0_0_18px_rgba(147,51,234,0.2)]">
              <div className="flex items-center justify-center gap-1.5 text-xs text-purple-300 dawn:text-purple-800 font-medium mb-1">
                <Star className="w-3.5 h-3.5 text-amber-400 dawn:text-amber-600 fill-amber-400 shrink-0" />
                <span>Equipped Title:</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-amber-300 dawn:text-amber-900 tracking-wide px-3 py-1 rounded-xl bg-purple-900/40 dawn:bg-white/80 border border-purple-500/30 dawn:border-amber-300">
                {titles.customTitle || systemTitle}
              </div>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                onOpenResultReport();
              }}
              className="mt-1 w-full max-w-xs py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-950/40 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Print Result Certificate</span>
            </button>

            {onOpenRealmGallery && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenRealmGallery();
                }}
                className="w-full max-w-xs py-2.5 px-4 rounded-xl bg-slate-800/90 dawn:bg-amber-50 hover:bg-slate-700/90 dawn:hover:bg-amber-100 text-teal-200 dawn:text-amber-900 border border-teal-500/40 dawn:border-amber-400/80 font-bold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
              >
                <Images className="w-4 h-4 text-teal-300 dawn:text-amber-700" />
                <span>Realm Artwork Gallery</span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Key Stats Overview */}
        <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="stat-badge-hover group p-4 rounded-2xl bg-slate-950/70 dawn:bg-[#f3e7d3]/85 border border-slate-800 dawn:border-amber-200/80 text-center cursor-default hover:scale-[1.035] hover:-translate-y-0.5 hover:border-rose-400/75 dawn:hover:border-rose-400 hover:bg-slate-900/90 dawn:hover:bg-rose-50/90 hover:shadow-[0_0_24px_rgba(244,63,94,0.34)] dawn:hover:shadow-[0_0_20px_rgba(225,29,72,0.22)]">
            <span className="text-xs text-slate-400 dawn:text-stone-600 block mb-1 transition-colors group-hover:text-rose-200 dawn:group-hover:text-rose-800">
              Hero HP
            </span>
            <div className="flex items-center justify-center gap-1.5 text-xl font-bold text-rose-400 dawn:text-rose-700">
              <Heart className="w-5 h-5 fill-current transition-transform duration-300 group-hover:scale-115 group-hover:drop-shadow-[0_0_8px_rgba(244,63,94,0.7)]" />
              <span>
                {stats.hp} / {stats.maxHp}
              </span>
            </div>
            <span className="text-[10px] text-slate-500 dawn:text-stone-500 block mt-1">
              {profile.heroClass === 'knight' ? '+2 Max HP / level' : '+1 Max HP / level'}
            </span>
          </div>

          <div className="stat-badge-hover group p-4 rounded-2xl bg-slate-950/70 dawn:bg-[#f3e7d3]/85 border border-slate-800 dawn:border-amber-200/80 text-center cursor-default hover:scale-[1.035] hover:-translate-y-0.5 hover:border-teal-400/75 dawn:hover:border-teal-500 hover:bg-slate-900/90 dawn:hover:bg-teal-50/90 hover:shadow-[0_0_24px_rgba(45,212,191,0.34)] dawn:hover:shadow-[0_0_20px_rgba(13,148,136,0.22)]">
            <span className="text-xs text-slate-400 dawn:text-stone-600 block mb-1 transition-colors group-hover:text-teal-200 dawn:group-hover:text-teal-800">
              Total EXP
            </span>
            <div className="flex items-center justify-center gap-1.5 text-xl font-bold text-teal-300 dawn:text-teal-800">
              <Sparkles className="w-5 h-5 transition-transform duration-300 group-hover:scale-115 group-hover:rotate-12 group-hover:drop-shadow-[0_0_8px_rgba(45,212,191,0.75)]" />
              <span>{stats.exp}</span>
            </div>
            <span className="text-[10px] text-slate-500 dawn:text-stone-500 block mt-1">Next rank: {nextExp} EXP</span>
          </div>

          <div className="stat-badge-hover group p-4 rounded-2xl bg-slate-950/70 dawn:bg-[#f3e7d3]/85 border border-slate-800 dawn:border-amber-200/80 text-center cursor-default hover:scale-[1.035] hover:-translate-y-0.5 hover:border-amber-400/80 dawn:hover:border-amber-500 hover:bg-slate-900/90 dawn:hover:bg-amber-50/95 hover:shadow-[0_0_24px_rgba(251,191,36,0.36)] dawn:hover:shadow-[0_0_20px_rgba(217,119,6,0.24)]">
            <span className="text-xs text-slate-400 dawn:text-stone-600 block mb-1 transition-colors group-hover:text-amber-200 dawn:group-hover:text-amber-900">
              Gold Vault
            </span>
            <div className="flex items-center justify-center gap-1.5 text-xl font-bold text-amber-300 dawn:text-amber-800">
              <Coins className="w-5 h-5 transition-transform duration-300 group-hover:scale-115 group-hover:-rotate-12 group-hover:drop-shadow-[0_0_8px_rgba(251,191,36,0.75)]" />
              <span>{stats.gold.toLocaleString()}</span>
            </div>
            <span className="text-[10px] text-slate-500 dawn:text-stone-500 block mt-1">Shop &amp; rewards</span>
          </div>

          <div className="stat-badge-hover group p-4 rounded-2xl bg-slate-950/70 dawn:bg-[#f3e7d3]/85 border border-slate-800 dawn:border-amber-200/80 text-center cursor-default hover:scale-[1.035] hover:-translate-y-0.5 hover:border-purple-400/80 dawn:hover:border-purple-500 hover:bg-slate-900/90 dawn:hover:bg-purple-50/90 hover:shadow-[0_0_24px_rgba(168,85,247,0.36)] dawn:hover:shadow-[0_0_20px_rgba(147,51,234,0.22)]">
            <span className="text-xs text-slate-400 dawn:text-stone-600 block mb-1 transition-colors group-hover:text-purple-200 dawn:group-hover:text-purple-800">
              Stages Cleared
            </span>
            <div className="flex items-center justify-center gap-1.5 text-xl font-bold text-purple-300 dawn:text-purple-800">
              <Layers className="w-5 h-5 transition-transform duration-300 group-hover:scale-115 group-hover:drop-shadow-[0_0_8px_rgba(168,85,247,0.75)]" />
              <span>
                {journey.completedStages.length} / {totalStages}
              </span>
            </div>
            <span className="text-[10px] text-slate-500 dawn:text-stone-500 block mt-1">Across 4 chapters</span>
          </div>
        </div>
      </div>

      {/* Character Sub-Tab Navigation: Hero Overview vs. Talent Tree vs. Chapter Codex */}
      <div
        role="tablist"
        aria-label="Character Sections"
        className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 dawn:bg-[#f3e7d3]/95 border border-slate-700/80 dawn:border-amber-300/85 shadow-xl dawn:shadow-amber-900/10 mb-7 w-full sm:w-fit"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'overview'}
          onClick={() => {
            sound.playClick('tab');
            setActiveSubTab('overview');
          }}
          className={`flex-1 sm:flex-none px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeSubTab === 'overview'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-950/50'
              : 'text-slate-300 dawn:text-stone-700 hover:bg-slate-800/80 dawn:hover:bg-[#fffaf0]/80 hover:text-white dawn:hover:text-stone-950'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Hero Overview</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'talents'}
          onClick={() => {
            sound.playClick('tab');
            setActiveSubTab('talents');
          }}
          className={`flex-1 sm:flex-none px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer relative whitespace-nowrap ${
            activeSubTab === 'talents'
              ? 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500 text-slate-950 shadow-lg shadow-amber-950/40'
              : 'text-slate-300 dawn:text-stone-700 hover:bg-slate-800/80 dawn:hover:bg-[#fffaf0]/80 hover:text-white dawn:hover:text-stone-950'
          }`}
        >
          <GitBranch className="w-4 h-4" />
          <span>Talent Tree</span>
          {availableSkillPoints > 0 ? (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black font-mono tabular-nums ${
                activeSubTab === 'talents'
                  ? 'bg-slate-950 text-amber-300'
                  : 'bg-amber-500 text-slate-950 animate-pulse shadow-[0_0_10px_rgba(251,191,36,0.75)]'
              }`}
            >
              {availableSkillPoints} SP
            </span>
          ) : spentSkillPoints > 0 ? (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono tabular-nums ${
                activeSubTab === 'talents'
                  ? 'bg-slate-950/85 text-amber-200'
                  : 'bg-slate-800 dawn:bg-amber-100 text-slate-300 dawn:text-amber-900'
              }`}
            >
              {spentSkillPoints}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'codex'}
          onClick={() => {
            sound.playClick('tab');
            setActiveSubTab('codex');
          }}
          className={`flex-1 sm:flex-none px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeSubTab === 'codex'
              ? 'bg-gradient-to-r from-teal-500 via-cyan-500 to-indigo-500 text-slate-950 shadow-lg shadow-teal-950/40'
              : 'text-slate-300 dawn:text-stone-700 hover:bg-slate-800/80 dawn:hover:bg-[#fffaf0]/80 hover:text-white dawn:hover:text-stone-950'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Chapter Codex</span>
        </button>
      </div>

      {activeSubTab === 'talents' ? (
        <TalentTreePanel
          character={character}
          onUpgradeTalent={onUpgradeTalent}
          onResetTalents={onResetTalents}
        />
      ) : activeSubTab === 'codex' ? (
        <ChapterCodexPanel
          character={character}
          onOpenRealmGallery={onOpenRealmGallery}
        />
      ) : (
        <>
          {/* Trophy Hall & Unlockable Achievement Badges */}
          <AchievementShowcase character={character} />

          {/* Custom Sound Effects Studio (Button Clicks, Correct Chimes & Modal SFX) */}
          <CustomSoundStudio />

      {/* Custom Titles Management Panel */}
      <div className="bg-slate-900/90 dawn:bg-[#fffaf0]/95 border border-amber-500/30 dawn:border-amber-300/80 rounded-3xl p-6 sm:p-7 backdrop-blur-md shadow-xl dawn:shadow-amber-900/10 mb-8">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800 dawn:border-amber-200/80 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400 dawn:text-amber-600" />
            <h4 className="text-base font-bold font-rpg text-white dawn:text-stone-900 uppercase tracking-wider">
              CUSTOM TITLE COLLECTION (FREEDOM TITLE SEAL)
            </h4>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs px-3 py-1 rounded-full bg-slate-800 dawn:bg-amber-100 border border-slate-700 dawn:border-amber-300 text-amber-300 dawn:text-amber-900 font-semibold">
              Seals Owned: {sealCount}
            </span>
            {sealCount > 0 && !isAddingTitle && (
              <button
                onClick={() => {
                  sound.playClick();
                  setIsAddingTitle(true);
                }}
                className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Forge New Title</span>
              </button>
            )}
          </div>
        </div>

        {isAddingTitle && (
          <form
            onSubmit={handleCreateNewTitle}
            className="mb-4 p-4 rounded-xl bg-slate-950/80 dawn:bg-[#f3e7d3] border border-amber-500/40 dawn:border-amber-400 animate-in fade-in"
          >
            <label className="block text-xs font-semibold text-slate-300 dawn:text-stone-700 mb-2">
              Enter your custom hero title (consumes 1 Freedom Title Seal):
            </label>
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              <input
                type="text"
                required
                maxLength={30}
                value={newTitleInput}
                onChange={(e) => setNewTitleInput(e.target.value)}
                placeholder="e.g. Algebra Knight, Master of Primes..."
                className="flex-1 px-4 py-2 rounded-xl bg-slate-900 dawn:bg-[#fffaf0] border border-slate-700 dawn:border-amber-300 text-sm text-white dawn:text-stone-900 focus:outline-none focus:border-amber-400 dawn:focus:border-amber-600"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Confirm Title
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick('soft');
                  setIsAddingTitle(false);
                }}
                className="px-3 py-2 rounded-xl bg-slate-800 dawn:bg-[#e8dcc8] text-slate-400 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-900 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {customList.length > 0 ? (
          <div>
            <p className="text-xs text-slate-400 dawn:text-stone-600 mb-3">
              Click any custom title below to equip or unequip it on your hero:
            </p>
            <div className="flex flex-wrap gap-2.5">
              {customList.map((t, idx) => {
                const isEquipped = titles.customTitle === t;
                return (
                  <button
                    key={`${t}-${idx}`}
                    onClick={() => {
                      sound.playClick();
                      onSelectCustomTitle(t);
                    }}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                      isEquipped
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-500 border-amber-300 text-slate-950 shadow-md shadow-amber-950/40'
                        : 'bg-slate-950/80 dawn:bg-[#f3e7d3] border-slate-700 dawn:border-amber-300 text-slate-200 dawn:text-stone-800 hover:border-purple-400 dawn:hover:border-amber-500'
                    }`}
                  >
                    <span>{t}</span>
                    {isEquipped && (
                      <CheckCircle2 className="w-4 h-4 fill-slate-950 text-amber-300" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400 dawn:text-stone-600 leading-relaxed">
            You have no custom titles yet. Visit the <strong>Guild of Knowledge Shop</strong> to
            acquire a <strong>Freedom Title Seal (250 Gold)</strong> and forge your own personalized
            titles!
          </p>
        )}
      </div>

      {/* Grid: Inventory Assets & Titles Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Inventory Stash */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/80 dawn:bg-[#fffaf0]/95 border border-slate-800 dawn:border-amber-200/90 rounded-3xl p-6 shadow-xl dawn:shadow-amber-900/10">
            <h4 className="text-sm font-bold font-rpg text-white dawn:text-stone-900 uppercase tracking-wider mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-purple-400 dawn:text-purple-700" />
              <span>Active Item Satchel</span>
            </h4>

            <div className="space-y-3">
              {ACTIVE_ITEMS.map((item) => {
                const count = inventory.activeItems[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-slate-950/60 dawn:bg-[#f3e7d3]/85 border border-slate-800/80 dawn:border-amber-200/80 flex items-center justify-between gap-2"
                  >
                    <div>
                      <h5 className="font-bold text-xs text-slate-200 dawn:text-stone-900">{item.name}</h5>
                      <p className="text-[11px] text-slate-400 dawn:text-stone-600">{item.description}</p>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 dawn:bg-amber-100 border border-slate-700 dawn:border-amber-300 text-amber-300 dawn:text-amber-900 font-mono font-bold shrink-0">
                      {item.id === 'life_stone' ? 'Instant use' : `x${count}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-900/80 dawn:bg-[#fffaf0]/95 border border-slate-800 dawn:border-amber-200/90 rounded-3xl p-6 shadow-xl dawn:shadow-amber-900/10">
            <h4 className="text-sm font-bold font-rpg text-white dawn:text-stone-900 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400 dawn:text-amber-600" />
              <span>Activated Passive Relics</span>
            </h4>

            <div className="space-y-3">
              {PASSIVE_ITEMS.map((item) => {
                const isOwned = Boolean(inventory.passiveItems[item.id]);
                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                      isOwned
                        ? 'bg-slate-950/80 dawn:bg-emerald-50 border-emerald-500/40 dawn:border-emerald-300 text-emerald-300 dawn:text-emerald-800'
                        : 'bg-slate-950/40 dawn:bg-[#f5ebd9]/80 border-slate-800 dawn:border-amber-200/70 text-slate-500 dawn:text-stone-500'
                    }`}
                  >
                    <div>
                      <h5 className="font-bold text-xs text-white dawn:text-stone-900">{item.name}</h5>
                      <p className="text-[11px] text-slate-400 dawn:text-stone-600">{item.effectDescription}</p>
                    </div>
                    {isOwned ? (
                      <span className="text-xs font-bold text-emerald-400 dawn:text-emerald-700 flex items-center gap-1 shrink-0">
                        <Check className="w-3.5 h-3.5" /> Active
                      </span>
                    ) : (
                      <span className="text-xs text-slate-600 dawn:text-stone-400 shrink-0">Locked</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Titles Progression Roadmap */}
        <div className="lg:col-span-7 bg-slate-900/80 dawn:bg-[#fffaf0]/95 border border-slate-800 dawn:border-amber-200/90 rounded-3xl p-6 shadow-xl dawn:shadow-amber-900/10">
          <h4 className="text-sm font-bold font-rpg text-white dawn:text-stone-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400 dawn:text-amber-600" />
            <span>12 Ranks of Knowledge Progression</span>
          </h4>

          <div className="space-y-2.5">
            {SYSTEM_TITLES.map((titleObj) => {
              const isUnlocked = stats.level >= titleObj.level;
              const isCurrent = stats.level === titleObj.level;
              const lvl = titleObj.level;

              let rarityBadge = {
                tierName: 'Common',
                border: 'border border-slate-700 dawn:border-amber-200/90',
                bg: 'bg-slate-950/70 dawn:bg-[#faf2e4]',
                text: 'text-slate-200 dawn:text-stone-900',
                icon: <Shield className="w-4 h-4 text-blue-400 dawn:text-sky-600" />,
                glow: '',
              };

              if (lvl >= 10) {
                rarityBadge = {
                  tierName: 'Legendary',
                  border: 'border-2 border-amber-400 dawn:border-amber-500 shadow-lg shadow-amber-500/30 dawn:shadow-amber-500/15',
                  bg: 'bg-gradient-to-r from-amber-950/80 via-yellow-950/50 to-slate-950 dawn:from-amber-100 dawn:via-yellow-50 dawn:to-[#fffaf0]',
                  text: 'text-amber-200 dawn:text-amber-900 font-bold',
                  icon: <Crown className="w-4 h-4 text-amber-400 dawn:text-amber-600" />,
                  glow: 'animate-shimmer',
                };
              } else if (lvl >= 7) {
                rarityBadge = {
                  tierName: 'Epic',
                  border: 'border-2 border-emerald-400/90 dawn:border-emerald-500/80 shadow-md shadow-emerald-500/20',
                  bg: 'bg-gradient-to-r from-emerald-950/80 via-teal-950/50 to-slate-950 dawn:from-emerald-50 dawn:via-teal-50/70 dawn:to-[#fffaf0]',
                  text: 'text-emerald-200 dawn:text-emerald-900 font-bold',
                  icon: <Sparkles className="w-4 h-4 text-emerald-400 dawn:text-emerald-600" />,
                  glow: 'animate-shimmer',
                };
              } else if (lvl >= 4) {
                rarityBadge = {
                  tierName: 'Rare',
                  border: 'border-2 border-purple-400/90 dawn:border-purple-400 shadow-md shadow-purple-500/20',
                  bg: 'bg-gradient-to-r from-purple-950/80 via-indigo-950/50 to-slate-950 dawn:from-purple-50 dawn:via-indigo-50/70 dawn:to-[#fffaf0]',
                  text: 'text-purple-200 dawn:text-purple-900 font-bold',
                  icon: <Flame className="w-4 h-4 text-purple-400 dawn:text-purple-600" />,
                  glow: '',
                };
              }

              return (
                <div
                  key={titleObj.level}
                  className={`p-3.5 rounded-2xl transition-all flex items-center justify-between relative overflow-hidden ${
                    isCurrent
                      ? `${rarityBadge.border} ${rarityBadge.bg} ring-2 ring-amber-400/80 shadow-xl ${rarityBadge.glow}`
                      : isUnlocked
                      ? `${rarityBadge.border} ${rarityBadge.bg} ${rarityBadge.glow}`
                      : 'border border-slate-900 dawn:border-amber-200/60 bg-slate-950/30 dawn:bg-[#f3e7d3]/55 text-slate-600 dawn:text-stone-500 opacity-65'
                  }`}
                >
                  <div className="flex items-center gap-3.5 z-10">
                    <span
                      className={`w-9 h-9 rounded-xl text-xs font-bold font-mono flex items-center justify-center border ${
                        isCurrent
                          ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-md'
                          : isUnlocked
                          ? 'bg-slate-900 dawn:bg-amber-100 text-amber-300 dawn:text-amber-900 border-slate-700 dawn:border-amber-300'
                          : 'bg-slate-950 dawn:bg-[#efe2cc] text-slate-600 dawn:text-stone-500 border-slate-800 dawn:border-amber-200'
                      }`}
                    >
                      {titleObj.level}
                    </span>

                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-lg bg-slate-900/80 dawn:bg-white/80 border border-slate-800 dawn:border-amber-200/80">
                        {rarityBadge.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h5
                            className={`font-bold text-sm font-rpg tracking-wide ${
                              isUnlocked ? rarityBadge.text : 'text-slate-500 dawn:text-stone-500'
                            }`}
                          >
                            {titleObj.title}
                          </h5>
                          <span className="text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-slate-950/80 dawn:bg-white/90 border border-slate-700 dawn:border-amber-200 text-slate-400 dawn:text-stone-600">
                            {rarityBadge.tierName}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 dawn:text-stone-600">
                          Requires: {titleObj.minExp} EXP
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 z-10">
                    {isCurrent && (
                      <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 font-black shadow-md border border-amber-300">
                        Current
                      </span>
                    )}
                    {isUnlocked && !isCurrent && (
                      <div className="w-6 h-6 rounded-full bg-emerald-500/20 dawn:bg-emerald-100 border border-emerald-500/40 dawn:border-emerald-300 flex items-center justify-center text-emerald-400 dawn:text-emerald-700">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};
