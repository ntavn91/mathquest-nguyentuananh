/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BookOpen, ArrowRight, Crown, Sparkles, Swords } from 'lucide-react';
import { sound } from '../utils/sound';
import { triggerBossDefeatBurst } from '../utils/particles';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';

interface StoryModalProps {
  title: string;
  subtitle: string;
  paragraphs: string[];
  bgImage?: string;
  isBossDefeat?: boolean;
  bossName?: string;
  bossTitle?: string;
  bossImage?: string;
  chapterId?: number;
  onClose: () => void;
}

export const StoryModal: React.FC<StoryModalProps> = ({
  title,
  subtitle,
  paragraphs,
  bgImage,
  isBossDefeat = false,
  bossName,
  bossTitle,
  bossImage,
  chapterId = 1,
  onClose,
}) => {
  const [fxKey, setFxKey] = useState<number>(0);

  useEffect(() => {
    if (!isBossDefeat) return;
    sound.playBossDefeat();
    const cleanupBurst = triggerBossDefeatBurst(chapterId);
    return () => {
      cleanupBurst();
    };
  }, [isBossDefeat, chapterId, fxKey]);

  const handleReplayBurst = () => {
    if (!isBossDefeat) return;
    sound.playBossDefeat();
    setFxKey((k) => k + 1);
  };

  return (
    <ModalBackdrop
      key={`story-overlay-${fxKey}`}
      className={`fixed inset-0 z-50 bg-[#0b1220]/92 dawn:bg-[#f5ede0]/82 backdrop-blur-md flex items-center justify-center p-4 overflow-hidden ${
        isBossDefeat ? 'animate-boss-screen-shake' : ''
      }`}
    >
      {/* Epic Golden Impact Flash & Dual Shockwave Rings on Boss Defeat */}
      {isBossDefeat && (
        <>
          <div className="pointer-events-none fixed inset-0 z-40 bg-gradient-to-br from-amber-200/80 via-yellow-300/45 to-purple-500/50 animate-boss-flash-burst" />
          <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center overflow-hidden">
            <div className="w-48 h-48 sm:w-64 sm:h-64 rounded-full border-4 border-amber-300/90 shadow-[0_0_45px_rgba(251,191,36,0.85)] animate-boss-shockwave-1" />
            <div className="absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border-2 border-cyan-300/80 shadow-[0_0_35px_rgba(34,211,238,0.7)] animate-boss-shockwave-2" />
          </div>
        </>
      )}

      <ModalSpringDialog
        initialScale={isBossDefeat ? 0.84 : 0.88}
        className={`relative z-20 max-w-2xl w-full bg-[#162235]/95 dawn:bg-[#fffaf0]/97 rounded-3xl p-6 sm:p-9 shadow-2xl dawn:shadow-amber-950/20 overflow-hidden ${
          isBossDefeat
            ? 'border-2 border-amber-400/75 dawn:border-amber-500 shadow-[0_0_65px_rgba(245,158,11,0.35)]'
            : 'border border-purple-500/40 dawn:border-amber-400/80'
        }`}
      >
        {bgImage && (
          <img
            src={bgImage}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-40 dawn:opacity-22 pointer-events-none transition-all"
            style={{
              filter: isBossDefeat
                ? 'contrast(1.15) brightness(1.08) saturate(1.2)'
                : 'contrast(1.12) brightness(1.06)',
            }}
          />
        )}
        <div
          className={`absolute inset-0 pointer-events-none ${
            isBossDefeat
              ? 'bg-gradient-to-t from-[#11192b] via-[#162235]/80 to-amber-950/35 dawn:from-[#fffaf0] dawn:via-[#fffaf0]/86 dawn:to-amber-100/45'
              : 'bg-gradient-to-t from-[#1C293B] via-[#1C293B]/72 to-transparent dawn:from-[#fffaf0] dawn:via-[#fffaf0]/85 dawn:to-[#fffaf0]/30'
          }`}
        />

        {/* Ambient floating victory sparks for boss completion */}
        {isBossDefeat && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
            <span className="absolute top-6 right-10 text-amber-300 dawn:text-amber-600 text-sm animate-float-particle-1">
              ✦
            </span>
            <span className="absolute top-16 left-10 text-cyan-300 dawn:text-cyan-700 text-xs animate-float-particle-2">
              ★
            </span>
            <span className="absolute bottom-24 right-14 text-yellow-200 dawn:text-amber-600 text-xs animate-float-particle-3">
              ✧
            </span>
          </div>
        )}

        <div className="relative z-10">
          {/* Header Eyebrow */}
          {isBossDefeat ? (
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/25 via-yellow-500/20 to-amber-500/25 dawn:from-amber-100 dawn:via-yellow-100 dawn:to-amber-100 border border-amber-400/70 dawn:border-amber-500 text-amber-300 dawn:text-amber-900 text-xs font-extrabold uppercase tracking-wider shadow-lg shadow-amber-950/50 dawn:shadow-amber-900/10">
                <Crown className="w-4 h-4 text-amber-300 dawn:text-amber-600" />
                <span>Boss Vanquished · Chapter Victory</span>
              </div>
              <button
                type="button"
                onClick={handleReplayBurst}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 dawn:bg-amber-100 hover:bg-amber-500/25 dawn:hover:bg-amber-200 border border-amber-400/40 dawn:border-amber-400 text-amber-200 dawn:text-amber-900 text-[11px] font-bold transition-all cursor-pointer active:scale-95"
                title="Replay victory particle burst"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300 dawn:text-amber-600" />
                <span>Celebrate Again</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-purple-400 dawn:text-purple-800 text-xs font-bold uppercase tracking-wider mb-2">
              <BookOpen className="w-4 h-4" />
              <span>Chronicle of Discovery</span>
            </div>
          )}

          {/* Vanquished Boss Banner (when defeating a Chapter Boss) */}
          {isBossDefeat && (bossName || bossImage) && (
            <div
              onClick={handleReplayBurst}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleReplayBurst();
              }}
              className="mb-5 p-3.5 rounded-2xl bg-slate-950/70 dawn:bg-[#f3e7d3]/92 border border-amber-400/50 dawn:border-amber-500/80 flex items-center gap-4 shadow-xl dawn:shadow-amber-950/10 relative overflow-hidden cursor-pointer group"
              title="Tap to trigger victory burst"
            >
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-amber-400/80 dawn:border-amber-500 bg-slate-900 shrink-0 shadow-[0_0_24px_rgba(245,158,11,0.45)]">
                {bossImage ? (
                  <img
                    src={bossImage}
                    alt={bossName || 'Defeated Boss'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover grayscale-[45%] brightness-90"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-amber-400">
                    <Crown className="w-8 h-8" />
                  </div>
                )}
                {/* Diagonal golden slash gleam across vanquished portrait */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-[140%] h-1.5 bg-gradient-to-r from-transparent via-amber-200 to-transparent animate-critical-slash" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-amber-400/15 pointer-events-none" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base sm:text-lg font-black font-rpg text-amber-200 dawn:text-amber-900 truncate">
                    {bossName || 'Realm Guardian'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow animate-boss-seal-slam">
                    <Swords className="w-3 h-3" />
                    Vanquished
                  </span>
                </div>
                {bossTitle && (
                  <p className="text-xs text-amber-300/85 dawn:text-purple-900 font-semibold mt-0.5 truncate">
                    {bossTitle}
                  </p>
                )}
                <p className="text-[11px] text-slate-300 dawn:text-stone-700 mt-1">
                  The dark seal shattered in a surge of golden mathematical light!
                </p>
              </div>
            </div>
          )}

          <h3 className="text-2xl sm:text-3xl font-black font-rpg text-white dawn:text-stone-900 mb-1 drop-shadow dawn:drop-shadow-none">
            {title}
          </h3>
          <p className="text-xs text-amber-300 dawn:text-amber-800 font-semibold mb-6">{subtitle}</p>

          <div className="space-y-4 mb-8">
            {paragraphs.map((p, idx) => (
              <p
                key={idx}
                className={`text-slate-200 dawn:text-stone-800 text-sm sm:text-base leading-relaxed italic border-l-2 pl-4 py-1 ${
                  isBossDefeat ? 'border-amber-400/60 dawn:border-amber-500' : 'border-purple-500/40 dawn:border-purple-400'
                }`}
              >
                &ldquo;{p}&rdquo;
              </p>
            ))}
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className={`w-full py-4 rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all ${
              isBossDefeat
                ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black shadow-amber-950/50 dawn:shadow-amber-900/20'
                : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-950/50 dawn:shadow-purple-900/20'
            }`}
          >
            <span>{isBossDefeat ? 'CLAIM VICTORY & CONTINUE' : 'CONTINUE THE ODYSSEY'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </ModalSpringDialog>
    </ModalBackdrop>
  );
};
