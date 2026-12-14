/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CharacterData, FailedQuestionRecord } from '../types/game';
import { getQuestionById } from '../data/questionsBank';
import { Play, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { sound } from '../utils/sound';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';

interface ParallelWorldModalProps {
  character: CharacterData;
  onSolveQuestion: (failedRecord: FailedQuestionRecord) => void;
  onClose: () => void;
  bgImage?: string;
}

export const ParallelWorldModal: React.FC<ParallelWorldModalProps> = ({
  character,
  onSolveQuestion,
  onClose,
  bgImage,
}) => {
  const pendingList = character.journey.failedQuestions.filter((q) => q.status === 'pending');

  return (
    <ModalBackdrop className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden">
      {/* Chapter Background with Inverted Realm Glow */}
      {bgImage && (
        <img
          src={bgImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover pointer-events-none scale-105 transition-all"
          style={{
            opacity: 0.85,
            filter: 'contrast(1.2) brightness(0.95) saturate(1.3) hue-rotate(30deg)',
          }}
        />
      )}
      <div className="absolute inset-0 bg-slate-950/60 dawn:bg-stone-900/40 backdrop-blur-xs pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(15,23,42,0.85)_100%)] dawn:bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(68,20,20,0.45)_100%)] pointer-events-none" />

      <ModalSpringDialog className="relative z-10 max-w-2xl w-full bg-[#1C293B]/95 dawn:bg-[#fffaf0]/97 backdrop-blur-md border border-red-500/40 dawn:border-rose-400/80 rounded-3xl p-6 sm:p-8 shadow-2xl dawn:shadow-rose-950/20 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-slate-700/80 dawn:border-amber-200/90 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-red-500/20 dawn:bg-rose-100 border border-red-500/40 dawn:border-rose-400 flex items-center justify-center text-red-400 dawn:text-rose-700 shrink-0">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-xs uppercase font-bold text-red-400 dawn:text-rose-700 tracking-wider">
              INVERTED DIMENSION
            </span>
            <h3 className="text-2xl font-black font-rpg text-white dawn:text-stone-900">PARALLEL WORLD</h3>
          </div>
        </div>

        {/* Introduction */}
        <p className="text-xs sm:text-sm text-slate-300 dawn:text-stone-700 leading-relaxed mb-4 bg-slate-950/60 dawn:bg-[#f3e7d3]/90 p-4 rounded-xl border border-slate-800 dawn:border-amber-300/80">
          Questions you previously missed or timed out on are sealed inside this inverted realm.{' '}
          <strong className="dawn:text-stone-900">Purify every sealed question</strong> to achieve complete mastery of your journey!
          <span className="block mt-1 text-red-300 dawn:text-rose-800 font-semibold text-xs">
            * Note: Solving removes the failed record (no extra EXP/Gold); missing or timing out
            still costs 1 HP!
          </span>
        </p>

        {/* Failed Questions List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 mb-6">
          {pendingList.length === 0 ? (
            <div className="p-8 text-center bg-slate-900/60 dawn:bg-[#faf2e4] rounded-2xl border border-slate-800 dawn:border-amber-300/80 text-slate-400 dawn:text-stone-600">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 dawn:text-emerald-600 mx-auto mb-2" />
              <h4 className="text-lg font-bold text-white dawn:text-stone-900 mb-1">The Dimension Is Completely Pure!</h4>
              <p className="text-xs text-slate-400 dawn:text-stone-600">
                Zero failed questions remain. Your record is spotless!
              </p>
            </div>
          ) : (
            pendingList.map((rec, idx) => {
              const qDef = getQuestionById(rec.questionId);
              return (
                <div
                  key={`${rec.questionId}-${rec.variantId}-${idx}`}
                  className="p-4 rounded-xl bg-slate-900/80 dawn:bg-[#faf2e4] border border-red-500/30 dawn:border-rose-300 flex items-center justify-between gap-4 hover:border-red-400 dawn:hover:border-rose-500 transition-all"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-950 dawn:bg-rose-100 border border-red-500/50 dawn:border-rose-400 text-red-300 dawn:text-rose-800 font-bold">
                        Stage {rec.sourceChapterId}-{rec.sourceStageId}
                      </span>
                      <span className="text-xs font-semibold text-slate-200 dawn:text-stone-900">
                        {qDef?.topic || 'Math Review'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 dawn:text-stone-600 font-mono">ID: {rec.variantId}</p>
                  </div>

                  <button
                    onClick={() => {
                      sound.playClick();
                      onSolveQuestion(rec);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-red-950/50 dawn:shadow-rose-900/20 cursor-pointer active:scale-95 shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Purify</span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-700/60 dawn:border-amber-200/90">
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-5 py-2.5 rounded-xl bg-slate-800 dawn:bg-[#efe2cc] hover:bg-slate-700 dawn:hover:bg-[#e5d2b3] text-slate-300 dawn:text-stone-800 text-sm font-semibold cursor-pointer"
          >
            Back to Map
          </button>
        </div>
      </ModalSpringDialog>
    </ModalBackdrop>
  );
};
