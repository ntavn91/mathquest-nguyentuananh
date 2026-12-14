/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { CharacterData } from '../types/game';
import {
  TALENT_BRANCHES,
  TALENT_NODES,
  TALENT_MAP,
  TalentBranchId,
  TalentIconId,
  TalentNodeDefinition,
  canUpgradeTalent,
  computeTalentBonuses,
  getAvailableSkillPoints,
  getEarnedSkillPointsBreakdown,
  getSpentSkillPoints,
  getTalentRank,
  isTalentPrerequisiteMet,
} from '../data/talents';
import {
  Clock,
  Heart,
  Shield,
  Crown,
  Sparkles,
  Coins,
  Flame,
  BookOpen,
  Crosshair,
  Zap,
  Swords,
  Star,
  Lock,
  Check,
  RotateCcw,
  ArrowUpCircle,
  GitBranch,
  AlertTriangle,
} from 'lucide-react';
import { sound } from '../utils/sound';

interface TalentTreePanelProps {
  character: CharacterData;
  onUpgradeTalent: (talentId: string) => void;
  onResetTalents: () => void;
}

const BRANCH_STYLES: Record<
  TalentBranchId,
  {
    headerBorder: string;
    headerBg: string;
    accentText: string;
    conduitActive: string;
    nodeUnlocked: string;
    nodeAvailable: string;
    nodeMaxed: string;
    pipFilled: string;
    buttonBg: string;
    glowShadow: string;
  }
> = {
  combat: {
    headerBorder: 'border-emerald-500/40 dawn:border-emerald-400/80',
    headerBg:
      'bg-gradient-to-b from-emerald-950/55 via-slate-950/75 to-slate-950/90 dawn:from-emerald-50/95 dawn:via-[#fffaf0] dawn:to-[#f7ecda]',
    accentText: 'text-emerald-300 dawn:text-emerald-800',
    conduitActive:
      'bg-gradient-to-b from-emerald-400 via-teal-400 to-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.75)]',
    nodeUnlocked:
      'bg-emerald-950/85 dawn:bg-emerald-50 border-emerald-400 dawn:border-emerald-500 text-emerald-200 dawn:text-emerald-900 shadow-[0_0_18px_rgba(16,185,129,0.28)]',
    nodeAvailable:
      'bg-slate-900/90 dawn:bg-[#fffaf0] border-emerald-400/60 dawn:border-emerald-400 text-emerald-200 dawn:text-emerald-900 hover:border-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.18)]',
    nodeMaxed:
      'bg-gradient-to-br from-emerald-500/25 via-teal-500/20 to-slate-950 dawn:from-emerald-100 dawn:via-teal-100 dawn:to-[#fffaf0] border-emerald-300 dawn:border-emerald-600 text-emerald-100 dawn:text-emerald-950 shadow-[0_0_24px_rgba(52,211,153,0.42)]',
    pipFilled: 'bg-emerald-400 dawn:bg-emerald-600 shadow-[0_0_6px_rgba(52,211,153,0.85)]',
    buttonBg:
      'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950',
    glowShadow: 'shadow-emerald-500/25',
  },
  wisdom: {
    headerBorder: 'border-cyan-500/40 dawn:border-teal-400/80',
    headerBg:
      'bg-gradient-to-b from-cyan-950/55 via-slate-950/75 to-slate-950/90 dawn:from-cyan-50/95 dawn:via-[#fffaf0] dawn:to-[#f7ecda]',
    accentText: 'text-cyan-300 dawn:text-teal-800',
    conduitActive:
      'bg-gradient-to-b from-cyan-400 via-sky-400 to-amber-300 shadow-[0_0_12px_rgba(34,211,238,0.75)]',
    nodeUnlocked:
      'bg-cyan-950/85 dawn:bg-cyan-50 border-cyan-400 dawn:border-teal-500 text-cyan-200 dawn:text-teal-900 shadow-[0_0_18px_rgba(34,211,238,0.28)]',
    nodeAvailable:
      'bg-slate-900/90 dawn:bg-[#fffaf0] border-cyan-400/60 dawn:border-teal-400 text-cyan-200 dawn:text-teal-900 hover:border-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.18)]',
    nodeMaxed:
      'bg-gradient-to-br from-cyan-500/25 via-sky-500/20 to-slate-950 dawn:from-cyan-100 dawn:via-amber-50 dawn:to-[#fffaf0] border-cyan-300 dawn:border-teal-600 text-cyan-100 dawn:text-teal-950 shadow-[0_0_24px_rgba(34,211,238,0.42)]',
    pipFilled: 'bg-cyan-400 dawn:bg-teal-600 shadow-[0_0_6px_rgba(34,211,238,0.85)]',
    buttonBg:
      'bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-950',
    glowShadow: 'shadow-cyan-500/25',
  },
  precision: {
    headerBorder: 'border-amber-500/40 dawn:border-amber-400/85',
    headerBg:
      'bg-gradient-to-b from-purple-950/55 via-slate-950/75 to-slate-950/90 dawn:from-amber-50/95 dawn:via-[#fffaf0] dawn:to-[#f7ecda]',
    accentText: 'text-amber-300 dawn:text-amber-800',
    conduitActive:
      'bg-gradient-to-b from-amber-400 via-purple-400 to-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.75)]',
    nodeUnlocked:
      'bg-purple-950/85 dawn:bg-amber-50 border-amber-400 dawn:border-amber-500 text-amber-200 dawn:text-amber-950 shadow-[0_0_18px_rgba(245,158,11,0.28)]',
    nodeAvailable:
      'bg-slate-900/90 dawn:bg-[#fffaf0] border-amber-400/60 dawn:border-amber-400 text-amber-200 dawn:text-amber-900 hover:border-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.18)]',
    nodeMaxed:
      'bg-gradient-to-br from-amber-500/25 via-purple-500/25 to-slate-950 dawn:from-amber-100 dawn:via-purple-100 dawn:to-[#fffaf0] border-amber-300 dawn:border-amber-600 text-amber-100 dawn:text-amber-950 shadow-[0_0_24px_rgba(251,191,36,0.45)]',
    pipFilled: 'bg-amber-400 dawn:bg-amber-600 shadow-[0_0_6px_rgba(251,191,36,0.85)]',
    buttonBg:
      'bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950',
    glowShadow: 'shadow-amber-500/25',
  },
};

function renderTalentIcon(icon: TalentIconId, className = 'w-5 h-5') {
  switch (icon) {
    case 'clock':
      return <Clock className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'crown_heart':
      return <Crown className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'coins':
      return <Coins className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'crosshair':
      return <Crosshair className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'swords':
      return <Swords className={className} />;
    case 'star_burst':
      return <Star className={className} />;
  }
}

export const TalentTreePanel: React.FC<TalentTreePanelProps> = ({
  character,
  onUpgradeTalent,
  onResetTalents,
}) => {
  const [selectedId, setSelectedId] = useState<string>('chrono_focus');
  const [recentUnlockId, setRecentUnlockId] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState<boolean>(false);

  const earnedBreakdown = useMemo(
    () => getEarnedSkillPointsBreakdown(character),
    [character]
  );
  const spentPoints = useMemo(() => getSpentSkillPoints(character), [character]);
  const availablePoints = useMemo(() => getAvailableSkillPoints(character), [character]);
  const bonuses = useMemo(() => computeTalentBonuses(character), [character]);

  const selectedNode: TalentNodeDefinition = TALENT_MAP[selectedId] || TALENT_NODES[0];
  const selectedRank = getTalentRank(character, selectedNode.id);
  const selectedPrereqMet = isTalentPrerequisiteMet(character, selectedNode);
  const selectedCanUpgrade = canUpgradeTalent(character, selectedNode.id);
  const selectedIsMaxed = selectedRank >= selectedNode.maxRank;
  const selectedBranchStyle = BRANCH_STYLES[selectedNode.branch];

  const handleTriggerUpgrade = (node: TalentNodeDefinition) => {
    if (!canUpgradeTalent(character, node.id)) return;
    if (node.isKeystone) {
      sound.playUnlockTitle();
      confetti({
        particleCount: 45,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#2dd4bf', '#a855f7', '#ffffff'],
        scalar: 0.95,
      });
    } else {
      sound.playBuyItem('passive', {
        price: node.tier * 180,
        rarity: node.tier >= 3 ? 'relic' : 'rare',
      });
    }
    onUpgradeTalent(node.id);
    setSelectedId(node.id);
    setRecentUnlockId(node.id);
    setConfirmingReset(false);
    window.setTimeout(() => {
      setRecentUnlockId((cur) => (cur === node.id ? null : cur));
    }, 650);
  };

  const handleNodeClick = (node: TalentNodeDefinition) => {
    if (selectedId === node.id && canUpgradeTalent(character, node.id)) {
      handleTriggerUpgrade(node);
      return;
    }
    sound.playClick('soft');
    setSelectedId(node.id);
  };

  const handleConfirmReset = () => {
    sound.playClick();
    onResetTalents();
    setConfirmingReset(false);
  };

  const totalBranchSpent = (branchId: TalentBranchId) =>
    TALENT_NODES.filter((n) => n.branch === branchId).reduce(
      (sum, n) => sum + getTalentRank(character, n.id),
      0
    );

  const totalBranchMax = (branchId: TalentBranchId) =>
    TALENT_NODES.filter((n) => n.branch === branchId).reduce((sum, n) => sum + n.maxRank, 0);

  return (
    <div className="space-y-6">
      {/* Top Skill Points Vault & Reset Bar */}
      <div className="bg-slate-900/92 dawn:bg-[#fffaf0]/96 border border-purple-500/35 dawn:border-amber-300/85 rounded-3xl p-5 sm:p-6 backdrop-blur-md shadow-2xl dawn:shadow-amber-900/10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800 dawn:border-amber-200/80">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600/30 via-indigo-500/20 to-amber-500/25 dawn:from-amber-100 dawn:via-purple-100 dawn:to-amber-200 border border-purple-400/50 dawn:border-amber-400 flex items-center justify-center text-amber-300 dawn:text-amber-800 shadow-lg shrink-0">
              <GitBranch className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg sm:text-xl font-black font-rpg text-white dawn:text-stone-900 tracking-wide uppercase">
                  HERO TALENT TREE
                </h3>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-purple-500/20 dawn:bg-purple-100 border border-purple-400/40 dawn:border-purple-300 text-purple-200 dawn:text-purple-900 font-bold uppercase tracking-wider">
                  Passive Mastery
                </span>
              </div>
              <p className="text-xs text-slate-400 dawn:text-stone-600 mt-1">
                Earn <strong className="text-amber-300 dawn:text-amber-800">+1 Skill Point</strong> every Hero Level and every{' '}
                <strong className="text-cyan-300 dawn:text-teal-800">4 stages cleared</strong> ({earnedBreakdown.nextStageMilestoneIn} more{' '}
                {earnedBreakdown.nextStageMilestoneIn === 1 ? 'stage' : 'stages'} for your next milestone SP).
              </p>
            </div>
          </div>

          {/* Available SP Display + Respec Controls */}
          <div className="flex items-center gap-3 flex-wrap">
            <div
              className={`px-4 py-2.5 rounded-2xl border flex items-center gap-3 transition-all ${
                availablePoints > 0
                  ? 'bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-purple-500/20 dawn:from-amber-100 dawn:via-yellow-50 dawn:to-purple-100 border-amber-400/80 dawn:border-amber-500 shadow-[0_0_20px_rgba(251,191,36,0.28)]'
                  : 'bg-slate-950/80 dawn:bg-[#f3e7d3] border-slate-700 dawn:border-amber-300/80'
              }`}
            >
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dawn:text-stone-600 block">
                  Available Skill Points
                </span>
                <div className="flex items-baseline gap-2">
                  <span
                    className={`text-2xl font-black font-mono tabular-nums ${
                      availablePoints > 0
                        ? 'text-amber-300 dawn:text-amber-800'
                        : 'text-slate-400 dawn:text-stone-600'
                    }`}
                  >
                    {availablePoints}
                  </span>
                  <span className="text-[11px] text-slate-400 dawn:text-stone-600 font-medium">
                    SP · {spentPoints}/{earnedBreakdown.total} spent
                  </span>
                </div>
              </div>
            </div>

            {spentPoints > 0 && !confirmingReset && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick('soft');
                  setConfirmingReset(true);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800/90 dawn:bg-[#efe2cc] hover:bg-rose-950/60 dawn:hover:bg-rose-100 border border-slate-700 dawn:border-amber-300 hover:border-rose-400/60 text-slate-300 dawn:text-stone-800 hover:text-rose-200 dawn:hover:text-rose-800 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Refund all spent Skill Points for free"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Tree</span>
              </button>
            )}

            {confirmingReset && (
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/75 dawn:bg-rose-50 border border-rose-500/60 dawn:border-rose-400">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 dawn:text-rose-600 shrink-0" />
                <span className="text-[11px] font-semibold text-rose-200 dawn:text-rose-900 mr-1">
                  Refund all {spentPoints} SP?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-[11px] font-bold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick('soft');
                    setConfirmingReset(false);
                  }}
                  className="px-2 py-1 rounded-lg bg-slate-800 dawn:bg-[#e8dcc8] text-slate-300 dawn:text-stone-700 text-[11px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Live Computed Active Talent Bonuses Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-5">
          <div className="stat-badge-hover p-3.5 rounded-2xl bg-slate-950/75 dawn:bg-[#f3e7d3]/85 border border-emerald-500/25 dawn:border-emerald-300/80">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 dawn:text-emerald-800 uppercase tracking-wider mb-1">
              <Shield className="w-3.5 h-3.5" />
              <span>Combat Buffs</span>
            </div>
            <div className="text-sm font-black text-white dawn:text-stone-900 tabular-nums">
              +{bonuses.bonusTimerSeconds}s Timer · +{bonuses.bonusMaxHp} HP
            </div>
            <div className="text-[11px] text-slate-400 dawn:text-stone-600 mt-0.5">
              {Math.round(bonuses.aegisWardChance * 100)}% Ward Deflect
              {bonuses.streakHealEnabled ? ' · Streak Heal' : ''}
            </div>
          </div>

          <div className="stat-badge-hover p-3.5 rounded-2xl bg-slate-950/75 dawn:bg-[#f3e7d3]/85 border border-cyan-500/25 dawn:border-teal-300/80">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-300 dawn:text-teal-800 uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>EXP Multiplier</span>
            </div>
            <div className="text-sm font-black text-white dawn:text-stone-900 tabular-nums">
              +{Math.round(bonuses.expMultiplierBonus * 100)}% Base EXP
            </div>
            <div className="text-[11px] text-slate-400 dawn:text-stone-600 mt-0.5">
              {bonuses.streakExpPerWin > 0
                ? `+${Math.round(bonuses.streakExpPerWin * 100)}% EXP per streak win`
                : 'Unlock Streak Savant for streak EXP'}
            </div>
          </div>

          <div className="stat-badge-hover p-3.5 rounded-2xl bg-slate-950/75 dawn:bg-[#f3e7d3]/85 border border-amber-500/25 dawn:border-amber-300/80">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 dawn:text-amber-800 uppercase tracking-wider mb-1">
              <Coins className="w-3.5 h-3.5" />
              <span>Gold Vault Boost</span>
            </div>
            <div className="text-sm font-black text-white dawn:text-stone-900 tabular-nums">
              +{Math.round(bonuses.goldMultiplierBonus * 100)}% Stage Gold
            </div>
            <div className="text-[11px] text-slate-400 dawn:text-stone-600 mt-0.5">
              Stacks with Lucky Pouch &amp; Crits
            </div>
          </div>

          <div className="stat-badge-hover p-3.5 rounded-2xl bg-slate-950/75 dawn:bg-[#f3e7d3]/85 border border-purple-500/25 dawn:border-purple-300/80">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-purple-300 dawn:text-purple-800 uppercase tracking-wider mb-1">
              <Zap className="w-3.5 h-3.5" />
              <span>Critical Strike</span>
            </div>
            <div className="text-sm font-black text-white dawn:text-stone-900 tabular-nums">
              {Math.round(bonuses.critChance * 100)}% Chance · {bonuses.critRewardMultiplier.toFixed(2)}x
            </div>
            <div className="text-[11px] text-slate-400 dawn:text-stone-600 mt-0.5">
              {bonuses.bossDarkExtraCritChance > 0
                ? `+${Math.round(bonuses.bossDarkExtraCritChance * 100)}% vs Boss & Dark Cards`
                : 'Triggers bonus EXP & Gold surges'}
            </div>
          </div>
        </div>
      </div>

      {/* Selected Talent Inspector & Action Bar */}
      <div className="bg-slate-900/92 dawn:bg-[#fffaf0]/96 border border-slate-700/80 dawn:border-amber-300/90 rounded-3xl p-5 sm:p-6 shadow-xl dawn:shadow-amber-900/10 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4 min-w-0">
          <div
            className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center shrink-0 ${
              selectedIsMaxed
                ? selectedBranchStyle.nodeMaxed
                : selectedRank > 0
                ? selectedBranchStyle.nodeUnlocked
                : selectedPrereqMet
                ? selectedBranchStyle.nodeAvailable
                : 'bg-slate-950/80 dawn:bg-[#f3e7d3] border-slate-700 dawn:border-amber-300 text-slate-500 dawn:text-stone-500'
            }`}
          >
            {renderTalentIcon(selectedNode.icon, 'w-7 h-7')}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h4 className="text-base sm:text-lg font-black font-rpg text-white dawn:text-stone-900">
                {selectedNode.name}
              </h4>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${
                  selectedNode.isKeystone
                    ? 'bg-amber-500/20 dawn:bg-amber-100 border-amber-400 text-amber-300 dawn:text-amber-900'
                    : 'bg-slate-800 dawn:bg-[#f3e7d3] border-slate-700 dawn:border-amber-300 text-slate-300 dawn:text-stone-700'
                }`}
              >
                {selectedNode.isKeystone ? 'Tier 4 Keystone' : `Tier ${selectedNode.tier}`}
              </span>
              <span className="text-xs font-mono font-bold text-slate-300 dawn:text-stone-700">
                Rank {selectedRank} / {selectedNode.maxRank}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 dawn:text-stone-700 leading-relaxed mb-2">
              {selectedNode.description}
            </p>

            <div className="flex items-center gap-3 flex-wrap text-xs">
              {selectedRank > 0 && (
                <span className={`font-bold ${selectedBranchStyle.accentText}`}>
                  Current: {selectedNode.perRankSummary(selectedRank)}
                </span>
              )}
              {!selectedIsMaxed && (
                <span className="text-slate-400 dawn:text-stone-600">
                  Next Rank: <strong className="text-white dawn:text-stone-900">{selectedNode.nextRankPreview(selectedRank + 1)}</strong>
                </span>
              )}
              {!selectedPrereqMet && selectedNode.prerequisite && (
                <span className="inline-flex items-center gap-1 text-rose-300 dawn:text-rose-700 font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  Requires {TALENT_MAP[selectedNode.prerequisite.talentId]?.name} Rank{' '}
                  {selectedNode.prerequisite.minRank}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          {selectedIsMaxed ? (
            <div className="px-5 py-3 rounded-xl bg-emerald-500/20 dawn:bg-emerald-100 border border-emerald-400/60 dawn:border-emerald-500 text-emerald-300 dawn:text-emerald-900 text-xs font-black uppercase tracking-wider flex items-center gap-2">
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Max Rank Mastered</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={!selectedCanUpgrade}
              onClick={() => handleTriggerUpgrade(selectedNode)}
              className={`px-5 py-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg ${
                selectedCanUpgrade
                  ? `${selectedBranchStyle.buttonBg} cursor-pointer active:scale-95 ${selectedBranchStyle.glowShadow}`
                  : 'bg-slate-800 dawn:bg-[#e8dcc8] text-slate-500 dawn:text-stone-500 border border-slate-700 dawn:border-amber-300/70 cursor-not-allowed'
              }`}
            >
              <ArrowUpCircle className="w-4 h-4" />
              <span>
                {!selectedPrereqMet
                  ? 'Prerequisite Locked'
                  : availablePoints < selectedNode.costPerRank
                  ? 'Need 1 Skill Point'
                  : selectedRank === 0
                  ? `Unlock Talent (${selectedNode.costPerRank} SP)`
                  : `Upgrade to Rank ${selectedRank + 1} (${selectedNode.costPerRank} SP)`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive 3-Branch Connected Talent Tree Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {TALENT_BRANCHES.map((branch) => {
          const style = BRANCH_STYLES[branch.id];
          const branchNodes = TALENT_NODES.filter((n) => n.branch === branch.id).sort(
            (a, b) => a.tier - b.tier
          );
          const branchInvested = totalBranchSpent(branch.id);
          const branchMax = totalBranchMax(branch.id);

          return (
            <div
              key={branch.id}
              className={`rounded-3xl border ${style.headerBorder} ${style.headerBg} p-5 sm:p-6 shadow-xl dawn:shadow-amber-900/10 flex flex-col`}
            >
              {/* Branch Header */}
              <div className="text-center pb-4 mb-5 border-b border-slate-800/80 dawn:border-amber-200/80">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <h4 className={`text-base font-black font-rpg uppercase tracking-wider ${style.accentText}`}>
                    {branch.name}
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900/90 dawn:bg-white/90 border border-slate-700 dawn:border-amber-300 text-slate-300 dawn:text-stone-700 font-mono font-bold">
                    {branchInvested}/{branchMax}
                  </span>
                </div>
                <p className="text-xs font-bold text-white dawn:text-stone-900">{branch.subtitle}</p>
                <p className="text-[11px] text-slate-400 dawn:text-stone-600 mt-1 leading-snug">
                  {branch.tagline}
                </p>
              </div>

              {/* Connected Tier Nodes */}
              <div className="flex flex-col items-center flex-1">
                {branchNodes.map((node, index) => {
                  const rank = getTalentRank(character, node.id);
                  const prereqMet = isTalentPrerequisiteMet(character, node);
                  const upgradeable = canUpgradeTalent(character, node.id);
                  const isMaxed = rank >= node.maxRank;
                  const isSelected = selectedId === node.id;
                  const isJustUnlocked = recentUnlockId === node.id;

                  return (
                    <React.Fragment key={node.id}>
                      {/* Energy Conduit Connector Between Tiers */}
                      {index > 0 && (
                        <div className="relative h-8 w-full flex items-center justify-center my-0.5">
                          <div
                            className={`w-1 h-full rounded-full transition-all duration-500 ${
                              prereqMet
                                ? style.conduitActive
                                : 'bg-slate-800 dawn:bg-amber-200/80'
                            }`}
                          />
                          {prereqMet && (
                            <span
                              aria-hidden="true"
                              className="absolute w-2.5 h-2.5 rounded-full bg-white/80 dawn:bg-amber-500/80 blur-[1px] animate-pulse"
                            />
                          )}
                        </div>
                      )}

                      {/* Talent Node Card */}
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        animate={
                          isJustUnlocked
                            ? { scale: [1, 1.07, 1] }
                            : { scale: 1 }
                        }
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                        onClick={() => handleNodeClick(node)}
                        className={`w-full p-3.5 rounded-2xl border-2 text-left transition-all relative overflow-hidden cursor-pointer ${
                          isMaxed
                            ? style.nodeMaxed
                            : rank > 0
                            ? style.nodeUnlocked
                            : prereqMet
                            ? style.nodeAvailable
                            : 'bg-slate-950/60 dawn:bg-[#f2e6d3]/75 border-slate-800 dawn:border-amber-200/80 text-slate-500 dawn:text-stone-500 opacity-75'
                        } ${
                          isSelected
                            ? 'ring-2 ring-white/80 dawn:ring-stone-800/70 ring-offset-2 ring-offset-slate-950 dawn:ring-offset-[#fffaf0]'
                            : ''
                        }`}
                      >
                        {node.isKeystone && (rank > 0 || prereqMet) && (
                          <div className="absolute inset-0 animate-shimmer pointer-events-none opacity-60" />
                        )}

                        <div className="relative z-10 flex items-center gap-3">
                          {/* Medallion Icon */}
                          <div
                            className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0 relative ${
                              node.isKeystone ? 'rounded-full' : 'rounded-2xl'
                            } ${
                              isMaxed
                                ? 'bg-slate-950/75 dawn:bg-white/90 border-current'
                                : rank > 0
                                ? 'bg-slate-950/80 dawn:bg-white/90 border-current'
                                : prereqMet
                                ? 'bg-slate-950/70 dawn:bg-[#f7ecda] border-current/70'
                                : 'bg-slate-950/80 dawn:bg-[#e9dcc6] border-slate-700 dawn:border-amber-300/70'
                            }`}
                          >
                            {!prereqMet ? (
                              <Lock className="w-5 h-5 opacity-70" />
                            ) : (
                              renderTalentIcon(node.icon, 'w-5 h-5')
                            )}

                            {upgradeable && (
                              <span
                                aria-hidden="true"
                                className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center justify-center shadow animate-bounce"
                              >
                                +
                              </span>
                            )}
                          </div>

                          {/* Node Label & Rank Pips */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-sm font-black font-rpg truncate ${
                                  prereqMet || rank > 0
                                    ? 'text-white dawn:text-stone-900'
                                    : 'text-slate-400 dawn:text-stone-500'
                                }`}
                              >
                                {node.name}
                              </span>
                              <span className="text-[11px] font-mono font-bold shrink-0 opacity-90">
                                {rank}/{node.maxRank}
                              </span>
                            </div>

                            <div className="text-[11px] font-semibold opacity-85 truncate mt-0.5">
                              {rank > 0 ? node.perRankSummary(rank) : node.shortTag}
                            </div>

                            {/* Rank Progress Pips */}
                            <div className="flex items-center gap-1.5 mt-2">
                              {Array.from({ length: node.maxRank }).map((_, pipIdx) => {
                                const filled = pipIdx < rank;
                                return (
                                  <span
                                    key={pipIdx}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${
                                      node.maxRank === 1 ? 'w-12' : 'w-6'
                                    } ${
                                      filled
                                        ? style.pipFilled
                                        : 'bg-slate-800 dawn:bg-amber-200/90'
                                    }`}
                                  />
                                );
                              })}
                              {isSelected && upgradeable && (
                                <span className="ml-auto text-[10px] font-bold uppercase tracking-wider text-amber-300 dawn:text-amber-800">
                                  Tap again to unlock
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.button>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
