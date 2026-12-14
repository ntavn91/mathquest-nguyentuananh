/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Skull, RotateCcw, UserPlus, Sparkles, Layers, Printer } from 'lucide-react';
import { CharacterData } from '../types/game';
import { sound } from '../utils/sound';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';

interface GameOverModalProps {
  character: CharacterData;
  onGoToProfiles: () => void;
  onCreateNewHero: () => void;
  onOpenResultReport: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  character,
  onGoToProfiles,
  onCreateNewHero,
  onOpenResultReport,
}) => {
  return (
    <ModalBackdrop className="fixed inset-0 z-50 bg-[#101827]/95 dawn:bg-[#f5ede0]/85 backdrop-blur-xl flex items-center justify-center p-4">
      <ModalSpringDialog className="max-w-md w-full bg-[#1C293B] dawn:bg-[#fffaf0] border border-rose-600/50 dawn:border-rose-400 rounded-3xl p-6 sm:p-8 shadow-2xl dawn:shadow-rose-950/15 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-950/80 dawn:bg-rose-100 border-2 border-rose-500 flex items-center justify-center text-rose-500 dawn:text-rose-700 mx-auto mb-4 shadow-xl shadow-rose-950/50 dawn:shadow-rose-900/15">
          <Skull className="w-9 h-9" />
        </div>

        <h3 className="text-3xl font-black font-rpg text-white dawn:text-stone-900 mb-2">JOURNEY PAUSED</h3>
        <p className="text-xs text-rose-300 dawn:text-rose-700 font-semibold mb-6">
          Hero {character.profile.name}&rsquo;s HP has reached 0
        </p>

        {/* Journey Summary */}
        <div className="grid grid-cols-3 gap-2 bg-slate-950/70 dawn:bg-[#f3e7d3] p-4 rounded-2xl border border-slate-800 dawn:border-amber-300/80 text-center mb-6">
          <div>
            <span className="text-[10px] text-slate-400 dawn:text-stone-600 block mb-1">Level</span>
            <div className="font-bold text-white dawn:text-stone-900 text-base">Lv.{character.stats.level}</div>
          </div>

          <div>
            <span className="text-[10px] text-slate-400 dawn:text-stone-600 block mb-1">Total EXP</span>
            <div className="flex items-center justify-center gap-1 font-bold text-teal-300 dawn:text-teal-800 text-sm">
              <Sparkles className="w-3 h-3" />
              <span>{character.stats.exp}</span>
            </div>
          </div>

          <div>
            <span className="text-[10px] text-slate-400 dawn:text-stone-600 block mb-1">Stages Cleared</span>
            <div className="flex items-center justify-center gap-1 font-bold text-purple-300 dawn:text-purple-800 text-sm">
              <Layers className="w-3 h-3" />
              <span>{character.journey.completedStages.length}</span>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 dawn:bg-[#faf2e4] border border-slate-800 dawn:border-amber-300/80 text-xs text-slate-300 dawn:text-stone-700 leading-relaxed mb-6 italic">
          &ldquo;Never lose heart! Every grand sage stumbled before mastering the realms of
          mathematics. Print your progress report or forge a new hero stronger than ever!&rdquo;
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => {
              sound.playClick();
              onOpenResultReport();
            }}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-sm shadow-xl shadow-amber-950/40 dawn:shadow-amber-900/20 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>PRINT / DOWNLOAD RESULT REPORT</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onCreateNewHero();
            }}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-purple-950/40 dawn:shadow-purple-900/20 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>CREATE NEW HERO</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onGoToProfiles();
            }}
            className="w-full py-3.5 rounded-xl bg-slate-800 dawn:bg-[#efe2cc] hover:bg-slate-700 dawn:hover:bg-[#e5d2b3] text-slate-300 dawn:text-stone-800 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>BACK TO PROFILES</span>
          </button>
        </div>
      </ModalSpringDialog>
    </ModalBackdrop>
  );
};
