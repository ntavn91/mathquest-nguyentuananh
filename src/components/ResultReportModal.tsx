/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { CharacterData } from '../types/game';
import { CHAPTERS, STAGES_BY_CHAPTER, getTotalStagesCount } from '../data/chapters';
import { calculateLevelFromExp } from '../data/titles';
import { HERO_PORTRAITS } from '../utils/heroAssets';
import { Printer, Download, X, Award, CheckCircle2, Sparkles } from 'lucide-react';
import { sound } from '../utils/sound';
import { ModalBackdrop, ModalSpringDialog } from './ModalSpringMotion';

interface ResultReportModalProps {
  character: CharacterData;
  onClose: () => void;
}

interface CompletedStageRow {
  key: string;
  chapterId: number;
  stageId: number;
  chapterShort: string;
  title: string;
  exp: number;
  gold: number;
  mode: 'normal' | 'challenge';
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  const str = String(text || '');
  if (ctx.measureText(str).width <= maxWidth) return str;
  let out = str;
  while (out.length > 1 && ctx.measureText(`${out}...`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}...`;
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  return `${mins}m ${secs}s`;
}

function computeGrade(accuracy: number, completedCount: number): string {
  if (completedCount === 0) return 'In Progress';
  if (accuracy >= 95 && completedCount >= 10) return 'A+ (Outstanding)';
  if (accuracy >= 85) return 'A (Excellent)';
  if (accuracy >= 70) return 'B (Good)';
  if (accuracy >= 50) return 'C (Satisfactory)';
  return 'Keep Practicing';
}

function buildResultCertificateDataUrl(
  character: CharacterData,
  rows: CompletedStageRow[],
  generatedAt: Date
): string {
  const { profile, stats, titles, journey } = character;
  const totalStages = getTotalStagesCount();
  const completedCount = journey.completedStages.length;
  const { title: systemTitle } = calculateLevelFromExp(stats.exp);
  const activeTitle = titles.customTitle || systemTitle;
  const heroClassName = HERO_PORTRAITS[profile.heroClass]?.classNameEn || 'Hero';
  const modeLabel =
    character.gameMode === 'challenge'
      ? 'CHALLENGE MODE (2x Rewards)'
      : 'NORMAL MODE (1x Rewards)';

  const totalAnswered = character.records?.totalAnswered ?? completedCount;
  const totalCorrect = character.records?.totalCorrect ?? completedCount;
  const accuracy =
    totalAnswered > 0
      ? Math.round((totalCorrect / totalAnswered) * 100)
      : completedCount > 0
      ? 100
      : 0;
  const bestStreak = character.records?.bestStreak ?? 0;
  const elapsedMs = Math.max(
    0,
    generatedAt.getTime() - (character.records?.sessionStartedAt || profile.createdAt || generatedAt.getTime())
  );
  const grade = computeGrade(accuracy, completedCount);

  const visibleRows = rows.slice(0, 42);
  const rowCount = Math.max(1, visibleRows.length);
  const W = 940;
  const rowH = 34;
  const headerH = 445;
  const tableHeaderH = 42;
  const footerH = 120;
  const H = headerH + tableHeaderH + rowCount * rowH + footerH;
  const scale = 2;

  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.scale(scale, scale);

  // Page Background (Warm Parchment / Clean Print White)
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, W, H);

  // Outer Decorative Border
  drawRoundedRect(ctx, 20, 20, W - 40, H - 40, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#6366F1';
  ctx.stroke();

  // Inner Subtle Gold Frame
  drawRoundedRect(ctx, 30, 30, W - 60, H - 60, 16);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  // Top Header Banner (Dark Royal Indigo Gradient matching the RPG)
  drawRoundedRect(ctx, 44, 44, W - 88, 122, 16);
  const grad = ctx.createLinearGradient(44, 44, W - 44, 166);
  grad.addColorStop(0, '#1E1B4B');
  grad.addColorStop(0.55, '#312E81');
  grad.addColorStop(1, '#4C1D95');
  ctx.fillStyle = grad;
  ctx.fill();

  // Gold Accent Top Strip inside Banner
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(68, 60, 48, 4);

  ctx.fillStyle = '#FCD34D';
  ctx.font = '800 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('OFFICIAL ACHIEVEMENT REPORT · MATH QUEST: ODYSSEY OF KNOWLEDGE', 68, 82);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('STUDENT PROGRESS CERTIFICATE', 68, 118);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Guided by Mr. Nguyen Tuan Anh & Ms. Truong Anh Toan', 68, 144);

  // Mode Badge on Right Side of Banner
  const badgeW = 230;
  const badgeX = W - 44 - badgeW - 22;
  drawRoundedRect(ctx, badgeX, 74, badgeW, 60, 12);
  ctx.fillStyle = character.gameMode === 'challenge' ? 'rgba(245,158,11,0.18)' : 'rgba(45,212,191,0.18)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = character.gameMode === 'challenge' ? '#FBBF24' : '#2DD4BF';
  ctx.stroke();

  ctx.fillStyle = character.gameMode === 'challenge' ? '#FDE68A' : '#99F6E4';
  ctx.font = '800 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ACTIVE GAMEPLAY MODE', badgeX + badgeW / 2, 96);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(modeLabel, badgeX + badgeW / 2, 118);
  ctx.textAlign = 'left';

  // Student Profile Info Box
  const infoY = 184;
  drawRoundedRect(ctx, 44, infoY, W - 88, 116, 14);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#CBD5E1';
  ctx.stroke();

  const leftColX = 66;
  const rightColX = W / 2 + 16;

  const drawInfoRow = (x: number, y: number, label: string, value: string, maxW = 340) => {
    ctx.fillStyle = '#64748B';
    ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(label, x, y);
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(fitText(ctx, value, maxW), x, y + 19);
  };

  drawInfoRow(leftColX, infoY + 26, 'STUDENT / HERO NAME', profile.name, 360);
  drawInfoRow(leftColX, infoY + 76, 'HERO CLASS & TITLE', `${heroClassName} · ${activeTitle}`, 380);

  drawInfoRow(rightColX, infoY + 26, 'CLASS / GROUP', profile.classGroup || 'Grade 6', 340);
  drawInfoRow(
    rightColX,
    infoY + 76,
    'GENERATED ON · JOURNEY TIME',
    `${generatedAt.toLocaleString('en-US')} · ${formatDuration(elapsedMs)}`,
    360
  );

  // 4 KPI Metric Tiles
  const kpiY = 318;
  const kpiGap = 14;
  const kpiW = (W - 88 - kpiGap * 3) / 4;
  const kpis = [
    {
      label: 'LEVEL & EXP',
      value: `Lv.${stats.level}`,
      sub: `${stats.exp.toLocaleString()} Total EXP`,
      bg: '#EEF2FF',
      border: '#C7D2FE',
      valColor: '#4338CA',
    },
    {
      label: 'STAGES CLEARED',
      value: `${completedCount} / ${totalStages}`,
      sub: `${Math.round((completedCount / Math.max(1, totalStages)) * 100)}% Map Progress`,
      bg: '#ECFDF5',
      border: '#A7F3D0',
      valColor: '#047857',
    },
    {
      label: 'ACCURACY RATE',
      value: `${accuracy}%`,
      sub: `${totalCorrect} / ${totalAnswered} Correct · Streak ${bestStreak}`,
      bg: '#FFFBEB',
      border: '#FDE68A',
      valColor: '#B45309',
    },
    {
      label: 'EVALUATION & GOLD',
      value: grade.split(' ')[0],
      sub: `${grade} · ${stats.gold.toLocaleString()} Gold`,
      bg: '#FAF5FF',
      border: '#E9D5FF',
      valColor: '#7E22CE',
    },
  ];

  kpis.forEach((k, i) => {
    const x = 44 + i * (kpiW + kpiGap);
    drawRoundedRect(ctx, x, kpiY, kpiW, 92, 12);
    ctx.fillStyle = k.bg;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = k.border;
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '800 10px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(k.label, x + 14, kpiY + 24);

    ctx.fillStyle = k.valColor;
    ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(fitText(ctx, k.value, kpiW - 28), x + 14, kpiY + 56);

    ctx.fillStyle = '#475569';
    ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(fitText(ctx, k.sub, kpiW - 28), x + 14, kpiY + 78);
  });

  // Table Title & Header
  const tableTopY = 434;
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `COMPLETED STAGES LOG (${completedCount} STAGE${completedCount === 1 ? '' : 'S'} RECORDED)`,
    44,
    tableTopY
  );

  const thY = tableTopY + 12;
  drawRoundedRect(ctx, 44, thY, W - 88, tableHeaderH, 10);
  ctx.fillStyle = '#1E293B';
  ctx.fill();

  const colChapter = 60;
  const colStage = 225;
  const colMode = 595;
  const colReward = 695;
  const colStatus = 810;

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('CHAPTER', colChapter, thY + 26);
  ctx.fillText('STAGE / LESSON TITLE', colStage, thY + 26);
  ctx.fillText('MODE', colMode, thY + 26);
  ctx.fillText('REWARDS', colReward, thY + 26);
  ctx.fillText('STATUS', colStatus, thY + 26);

  // Table Rows
  const bodyStartY = thY + tableHeaderH;
  if (visibleRows.length === 0) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(44, bodyStartY, W - 88, rowH);
    ctx.fillStyle = '#64748B';
    ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      'No stages completed yet. Enter any chapter on the World Map to start earning progress!',
      60,
      bodyStartY + 22
    );
  } else {
    visibleRows.forEach((r, idx) => {
      const ry = bodyStartY + idx * rowH;
      ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
      ctx.fillRect(44, ry, W - 88, rowH);

      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(44, ry + rowH);
      ctx.lineTo(W - 44, ry + rowH);
      ctx.stroke();

      ctx.fillStyle = '#334155';
      ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(fitText(ctx, `Ch.${r.chapterId} · ${r.chapterShort}`, 155), colChapter, ry + 22);

      ctx.fillStyle = '#0F172A';
      ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(fitText(ctx, r.title, 355), colStage, ry + 22);

      ctx.fillStyle = r.mode === 'challenge' ? '#B45309' : '#0F766E';
      ctx.font = '800 11px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(r.mode === 'challenge' ? 'CHALLENGE' : 'NORMAL', colMode, ry + 22);

      ctx.fillStyle = '#4338CA';
      ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`+${r.exp} EXP / +${r.gold}G`, colReward, ry + 22);

      ctx.fillStyle = '#059669';
      ctx.font = '800 11px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('PASSED ✓', colStatus, ry + 22);
    });
  }

  // Footer Signature & Verification Line
  const footY = bodyStartY + rowCount * rowH + 34;
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(44, footY);
  ctx.lineTo(W - 44, footY);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'Submit this official certificate image or printout to your teacher for verification.',
    44,
    footY + 28
  );

  ctx.fillStyle = '#64748B';
  ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `Pending Parallel World Review: ${character.journey.failedQuestions.filter((q) => q.status === 'pending').length} question(s) · Hero HP: ${stats.hp}/${stats.maxHp}`,
    44,
    footY + 50
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E1B4B';
  ctx.font = '800 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Teacher Verification', W - 44, footY + 28);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Mr. Nguyen Tuan Anh & Ms. Truong Anh Toan', W - 44, footY + 50);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

export const ResultReportModal: React.FC<ResultReportModalProps> = ({ character, onClose }) => {
  const [reportImageUrl, setReportImageUrl] = useState<string>('');
  const [downloadedNotice, setDownloadedNotice] = useState<boolean>(false);

  const completedRows = useMemo<CompletedStageRow[]>(() => {
    const history = character.records?.stageHistory || {};
    const rows: CompletedStageRow[] = [];

    for (const key of character.journey.completedStages) {
      const [chStr, stStr] = key.split('-');
      const chapterId = Number(chStr);
      const stageId = Number(stStr);
      const ch = CHAPTERS.find((c) => c.chapterId === chapterId);
      const stage = STAGES_BY_CHAPTER[chapterId]?.find((s) => s.stageId === stageId);
      const rec = history[key];
      rows.push({
        key,
        chapterId: chapterId || 1,
        stageId: stageId || 1,
        chapterShort: ch?.shortName || `Chapter ${chapterId}`,
        title: stage?.title || `Stage ${chapterId}-${stageId}`,
        exp: rec?.exp ?? 100,
        gold: rec?.gold ?? 100,
        mode: rec?.mode ?? (character.gameMode || 'normal'),
      });
    }

    rows.sort((a, b) => (a.chapterId !== b.chapterId ? a.chapterId - b.chapterId : a.stageId - b.stageId));
    return rows;
  }, [character]);

  useEffect(() => {
    const url = buildResultCertificateDataUrl(character, completedRows, new Date());
    setReportImageUrl(url);
  }, [character, completedRows]);

  const handleDownloadPng = () => {
    if (!reportImageUrl) return;
    sound.playBuyItem();
    const safeName = (character.profile.name || 'Student').replace(/[^a-zA-Z0-9_-]+/g, '_');
    const a = document.createElement('a');
    a.href = reportImageUrl;
    a.download = `MathQuest_Result_${safeName}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setDownloadedNotice(true);
    setTimeout(() => setDownloadedNotice(false), 3000);
  };

  const handlePrint = () => {
    sound.playClick();
    window.print();
  };

  return (
    <ModalBackdrop className="fixed inset-0 z-50 bg-[#0B1120]/90 dawn:bg-[#f5ede0]/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:bg-white print:p-0 print:static print:block print:!opacity-100">
      <ModalSpringDialog className="max-w-4xl w-full bg-[#1C293B] dawn:bg-[#fffaf0] border border-amber-400/50 dawn:border-amber-400/90 rounded-3xl p-4 sm:p-6 shadow-2xl dawn:shadow-amber-950/20 my-auto flex flex-col max-h-[94vh] print:max-h-none print:border-0 print:shadow-none print:bg-white print:p-0 print:!transform-none print:!opacity-100">
        {/* Modal Header (Hidden when printing) */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-700/80 dawn:border-amber-200/90 gap-3 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 dawn:bg-amber-100 border border-amber-400/50 dawn:border-amber-400 flex items-center justify-center text-amber-300 dawn:text-amber-700 shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-bold text-amber-300 dawn:text-amber-800 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Teacher Submission Report
              </span>
              <h3 className="text-lg sm:text-xl font-black font-rpg text-white dawn:text-stone-900">
                Print / Download Result Certificate
              </h3>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-800 dawn:bg-[#efe2cc] hover:bg-slate-700 dawn:hover:bg-[#e5d2b3] text-slate-300 dawn:text-stone-700 hover:text-white dawn:hover:text-stone-950 transition-all cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Certificate Preview */}
        <div className="flex-1 overflow-y-auto rounded-2xl bg-slate-950/80 dawn:bg-[#f3e7d3] border border-slate-800 dawn:border-amber-300/80 p-3 sm:p-4 mb-4 print:bg-white print:border-0 print:p-0 print:overflow-visible">
          {reportImageUrl ? (
            <img
              src={reportImageUrl}
              alt="Student Progress Certificate"
              className="w-full h-auto rounded-xl shadow-2xl border border-slate-700/60 dawn:border-amber-300/80 print:border-0 print:shadow-none print:rounded-none"
            />
          ) : (
            <div className="py-16 text-center text-slate-400 dawn:text-stone-600 text-sm">
              Generating your official certificate...
            </div>
          )}
        </div>

        {/* Feedback Toast */}
        {downloadedNotice && (
          <div className="mb-3 px-4 py-2 rounded-xl bg-emerald-500/20 dawn:bg-emerald-100 border border-emerald-400/40 dawn:border-emerald-400 text-emerald-300 dawn:text-emerald-800 text-xs font-bold flex items-center justify-center gap-2 print:hidden">
            <CheckCircle2 className="w-4 h-4" />
            <span>Certificate PNG downloaded! You can now send it to your teacher.</span>
          </div>
        )}

        {/* Footer Actions (Hidden when printing) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 print:hidden">
          <p className="text-xs text-slate-400 dawn:text-stone-600 text-center sm:text-left">
            Download the high-resolution PNG certificate or print it directly to submit to your teacher.
          </p>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={handlePrint}
              className="flex-1 sm:flex-none px-4 py-3 rounded-xl bg-slate-800 dawn:bg-[#efe2cc] hover:bg-slate-700 dawn:hover:bg-[#e5d2b3] border border-slate-600 dawn:border-amber-400/80 text-slate-100 dawn:text-stone-900 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <Printer className="w-4 h-4 text-sky-400 dawn:text-sky-700" />
              <span>Print Result</span>
            </button>

            <button
              onClick={handleDownloadPng}
              className="flex-1 sm:flex-none px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-950/40 dawn:shadow-amber-900/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>Download PNG Certificate</span>
            </button>
          </div>
        </div>
      </ModalSpringDialog>
    </ModalBackdrop>
  );
};
