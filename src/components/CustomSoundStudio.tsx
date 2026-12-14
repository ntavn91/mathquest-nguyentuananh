/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import {
  CLICK_SFX_PRESETS,
  CORRECT_SFX_PRESETS,
  MODAL_SFX_PRESETS,
  ClickSfxPreset,
  CorrectSfxPreset,
  ModalSfxPreset,
  sound,
} from '../utils/sound';
import {
  Volume2,
  MousePointerClick,
  CheckCircle2,
  Play,
  Upload,
  RotateCcw,
  Sparkles,
  Check,
  Music2,
  Layers,
  LogIn,
  LogOut,
} from 'lucide-react';

const MAX_PERSIST_AUDIO_BYTES = 260 * 1024; // 260 KB safe localStorage ceiling
const MAX_UPLOAD_AUDIO_BYTES = 2 * 1024 * 1024; // 2 MB max clip size

type CustomAudioKind = 'click' | 'correct' | 'modal_open' | 'modal_close';

export const CustomSoundStudio: React.FC = () => {
  const [clickPreset, setClickPreset] = useState<ClickSfxPreset>(() => sound.getClickSfxPreset());
  const [correctPreset, setCorrectPreset] = useState<CorrectSfxPreset>(() =>
    sound.getCorrectSfxPreset()
  );
  const [modalPreset, setModalPreset] = useState<ModalSfxPreset>(() => sound.getModalSfxPreset());
  const [customClickName, setCustomClickName] = useState<string | null>(() =>
    sound.getCustomClickAudioName()
  );
  const [customCorrectName, setCustomCorrectName] = useState<string | null>(() =>
    sound.getCustomCorrectAudioName()
  );
  const [customModalOpenName, setCustomModalOpenName] = useState<string | null>(() =>
    sound.getCustomModalOpenAudioName()
  );
  const [customModalCloseName, setCustomModalCloseName] = useState<string | null>(() =>
    sound.getCustomModalCloseAudioName()
  );
  const [clickPulse, setClickPulse] = useState<boolean>(false);
  const [correctPulse, setCorrectPulse] = useState<boolean>(false);
  const [modalOpenPulse, setModalOpenPulse] = useState<boolean>(false);
  const [modalClosePulse, setModalClosePulse] = useState<boolean>(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const clickFileInputRef = useRef<HTMLInputElement | null>(null);
  const correctFileInputRef = useRef<HTMLInputElement | null>(null);
  const modalOpenFileInputRef = useRef<HTMLInputElement | null>(null);
  const modalCloseFileInputRef = useRef<HTMLInputElement | null>(null);

  const triggerClickPulse = () => {
    setClickPulse(false);
    window.setTimeout(() => setClickPulse(true), 10);
    window.setTimeout(() => setClickPulse(false), 420);
  };

  const triggerCorrectPulse = () => {
    setCorrectPulse(false);
    window.setTimeout(() => setCorrectPulse(true), 10);
    window.setTimeout(() => setCorrectPulse(false), 520);
  };

  const triggerModalOpenPulse = () => {
    setModalOpenPulse(false);
    window.setTimeout(() => setModalOpenPulse(true), 10);
    window.setTimeout(() => setModalOpenPulse(false), 480);
  };

  const triggerModalClosePulse = () => {
    setModalClosePulse(false);
    window.setTimeout(() => setModalClosePulse(true), 10);
    window.setTimeout(() => setModalClosePulse(false), 480);
  };

  const handleSelectClickPreset = (preset: ClickSfxPreset) => {
    sound.setClickSfxPreset(preset);
    setClickPreset(preset);
    setUploadNotice(null);
    sound.previewClickSfx(preset);
    triggerClickPulse();
  };

  const handleSelectCorrectPreset = (preset: CorrectSfxPreset) => {
    sound.setCorrectSfxPreset(preset);
    setCorrectPreset(preset);
    setUploadNotice(null);
    sound.previewCorrectSfx(preset);
    triggerCorrectPulse();
  };

  const handleSelectModalPreset = (preset: ModalSfxPreset) => {
    sound.setModalSfxPreset(preset);
    setModalPreset(preset);
    setUploadNotice(null);
    sound.previewModalOpenSfx(preset);
    triggerModalOpenPulse();
  };

  const handleUploadCustomSfx = (
    kind: CustomAudioKind,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('audio/')) {
      setUploadNotice('Please choose a valid audio file (.mp3, .wav, .ogg, .m4a).');
      return;
    }

    if (file.size > MAX_UPLOAD_AUDIO_BYTES) {
      setUploadNotice('Audio clip is too large (max 2 MB for responsive sound effects).');
      return;
    }

    const cleanName = file.name.length > 26 ? `${file.name.slice(0, 23)}...` : file.name;
    const labelMap: Record<CustomAudioKind, string> = {
      click: 'button click',
      correct: 'correct answer',
      modal_open: 'modal open',
      modal_close: 'modal close',
    };

    const applyUpload = (url: string, persisted: boolean) => {
      sound.setCustomSfxAudio(kind, url, cleanName, persisted);
      if (kind === 'click') {
        setCustomClickName(cleanName);
        setClickPreset('custom');
        sound.previewClickSfx('custom');
        triggerClickPulse();
      } else if (kind === 'correct') {
        setCustomCorrectName(cleanName);
        setCorrectPreset('custom');
        sound.previewCorrectSfx('custom');
        triggerCorrectPulse();
      } else if (kind === 'modal_open') {
        setCustomModalOpenName(cleanName);
        setModalPreset('custom');
        sound.previewModalOpenSfx('custom');
        triggerModalOpenPulse();
      } else {
        setCustomModalCloseName(cleanName);
        setModalPreset('custom');
        sound.previewModalCloseSfx('custom');
        triggerModalClosePulse();
      }

      if (persisted) {
        setUploadNotice(`Saved custom ${labelMap[kind]} audio: ${cleanName}`);
      } else {
        setUploadNotice(
          `Loaded custom ${labelMap[kind]} audio for this session (${cleanName}). Clips under 250 KB persist across reloads.`
        );
      }
    };

    if (file.size <= MAX_PERSIST_AUDIO_BYTES) {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (!dataUrl) return;
        applyUpload(dataUrl, true);
      };
      reader.readAsDataURL(file);
    } else {
      const objectUrl = URL.createObjectURL(file);
      applyUpload(objectUrl, false);
    }
  };

  const handleClearCustom = (kind: CustomAudioKind) => {
    sound.clearCustomSfxAudio(kind);
    if (kind === 'click') {
      setCustomClickName(null);
      setClickPreset(sound.getClickSfxPreset());
      sound.previewClickSfx();
      triggerClickPulse();
    } else if (kind === 'correct') {
      setCustomCorrectName(null);
      setCorrectPreset(sound.getCorrectSfxPreset());
      sound.previewCorrectSfx();
      triggerCorrectPulse();
    } else if (kind === 'modal_open') {
      setCustomModalOpenName(null);
      setModalPreset(sound.getModalSfxPreset());
      sound.previewModalOpenSfx();
      triggerModalOpenPulse();
    } else {
      setCustomModalCloseName(null);
      setModalPreset(sound.getModalSfxPreset());
      sound.previewModalCloseSfx();
      triggerModalClosePulse();
    }
    setUploadNotice(null);
  };

  const hasCustomModalAudio = Boolean(customModalOpenName || customModalCloseName);

  return (
    <div className="bg-slate-900/90 dawn:bg-[#fffaf0]/95 border border-cyan-500/30 dawn:border-amber-300/85 rounded-3xl p-6 sm:p-7 backdrop-blur-md shadow-xl dawn:shadow-amber-900/10 mb-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-slate-800 dawn:border-amber-200/80 flex-wrap gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/15 dawn:bg-teal-100 border border-cyan-400/40 dawn:border-teal-400/70 flex items-center justify-center text-cyan-300 dawn:text-teal-800">
            <Volume2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-bold font-rpg text-white dawn:text-stone-900 uppercase tracking-wider">
              CUSTOM SOUND EFFECTS STUDIO
            </h4>
            <p className="text-xs text-slate-400 dawn:text-stone-600">
              Personalize button clicks, correct-answer chimes, and modal open/close transitions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              sound.previewClickSfx();
              triggerClickPulse();
            }}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
              clickPulse
                ? 'bg-cyan-500/30 dawn:bg-teal-200 border-cyan-300 dawn:border-teal-500 text-cyan-100 dawn:text-teal-950 shadow-[0_0_16px_rgba(34,211,238,0.45)]'
                : 'bg-slate-950/80 dawn:bg-[#f3e7d3] hover:bg-slate-800 dawn:hover:bg-teal-50 border-cyan-500/40 dawn:border-teal-400/70 text-cyan-300 dawn:text-teal-900'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Test Click</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.previewCorrectSfx();
              triggerCorrectPulse();
            }}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
              correctPulse
                ? 'bg-emerald-500/30 dawn:bg-emerald-200 border-emerald-300 dawn:border-emerald-500 text-emerald-100 dawn:text-emerald-950 shadow-[0_0_18px_rgba(52,211,153,0.5)]'
                : 'bg-slate-950/80 dawn:bg-[#f3e7d3] hover:bg-slate-800 dawn:hover:bg-emerald-50 border-emerald-500/40 dawn:border-emerald-400/70 text-emerald-300 dawn:text-emerald-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Test Correct</span>
          </button>
        </div>
      </div>

      {uploadNotice && (
        <div className="mb-4 px-3.5 py-2 rounded-xl bg-cyan-950/60 dawn:bg-teal-50 border border-cyan-500/40 dawn:border-teal-300 text-xs text-cyan-200 dawn:text-teal-900 flex items-center gap-2">
          <Music2 className="w-4 h-4 shrink-0 text-cyan-400 dawn:text-teal-700" />
          <span>{uploadNotice}</span>
        </div>
      )}

      {/* Hidden File Inputs */}
      <input
        ref={clickFileInputRef}
        type="file"
        accept="audio/*"
        onChange={(e) => handleUploadCustomSfx('click', e)}
        className="hidden"
      />
      <input
        ref={correctFileInputRef}
        type="file"
        accept="audio/*"
        onChange={(e) => handleUploadCustomSfx('correct', e)}
        className="hidden"
      />
      <input
        ref={modalOpenFileInputRef}
        type="file"
        accept="audio/*"
        onChange={(e) => handleUploadCustomSfx('modal_open', e)}
        className="hidden"
      />
      <input
        ref={modalCloseFileInputRef}
        type="file"
        accept="audio/*"
        onChange={(e) => handleUploadCustomSfx('modal_close', e)}
        className="hidden"
      />

      {/* Two-Column Customizer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Column 1: Button Click Sound Effects */}
        <div
          className={`p-4 sm:p-5 rounded-2xl bg-slate-950/65 dawn:bg-[#f7ecda]/85 border transition-all duration-300 ${
            clickPulse
              ? 'border-cyan-400/80 shadow-[0_0_24px_rgba(34,211,238,0.22)]'
              : 'border-slate-800 dawn:border-amber-200/90'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <MousePointerClick className="w-4 h-4 text-cyan-400 dawn:text-teal-700" />
              <h5 className="text-sm font-bold text-white dawn:text-stone-900">
                Button Click Sound
              </h5>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playClick('soft');
                clickFileInputRef.current?.click();
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-800/90 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-teal-50 border border-slate-700 dawn:border-amber-300 text-[11px] font-semibold text-cyan-300 dawn:text-teal-800 flex items-center gap-1.5 transition-all cursor-pointer"
              title="Upload custom audio clip for button clicks"
            >
              <Upload className="w-3 h-3" />
              <span>Upload Audio</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CLICK_SFX_PRESETS.map((preset) => {
              const isSelected = clickPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectClickPreset(preset.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 group ${
                    isSelected
                      ? 'bg-cyan-500/18 dawn:bg-teal-100 border-cyan-400 dawn:border-teal-500 text-white dawn:text-teal-950 shadow-[0_0_16px_rgba(34,211,238,0.22)]'
                      : 'bg-slate-900/80 dawn:bg-[#fffaf0] border-slate-800 dawn:border-amber-200/90 text-slate-300 dawn:text-stone-800 hover:border-cyan-400/50 dawn:hover:border-teal-400 hover:bg-slate-800/90 dawn:hover:bg-teal-50/70'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{preset.label}</div>
                    <div className="text-[10px] text-slate-400 dawn:text-stone-600 truncate">
                      {preset.subtitle}
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${
                      isSelected
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-slate-800 dawn:bg-amber-100 text-slate-400 dawn:text-stone-600'
                    }`}
                  >
                    {isSelected ? <Check className="w-3 h-3 stroke-[3]" /> : <Play className="w-2.5 h-2.5 fill-current" />}
                  </span>
                </button>
              );
            })}

            {customClickName && (
              <div
                className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                  clickPreset === 'custom'
                    ? 'bg-cyan-500/18 dawn:bg-teal-100 border-cyan-400 dawn:border-teal-500 text-white dawn:text-teal-950 shadow-[0_0_16px_rgba(34,211,238,0.22)]'
                    : 'bg-slate-900/80 dawn:bg-[#fffaf0] border-slate-800 dawn:border-amber-200/90 text-slate-300 dawn:text-stone-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectClickPreset('custom')}
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <div className="text-xs font-bold truncate">{customClickName}</div>
                  <div className="text-[10px] text-cyan-300 dawn:text-teal-700">Custom upload</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleClearCustom('click')}
                  className="p-1.5 rounded-lg bg-slate-800/90 dawn:bg-amber-100 hover:bg-rose-500/30 dawn:hover:bg-rose-100 text-slate-400 hover:text-rose-300 dawn:text-stone-600 dawn:hover:text-rose-700 cursor-pointer"
                  title="Remove custom click sound"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Column 2: Correct Answer Sound Effects */}
        <div
          className={`p-4 sm:p-5 rounded-2xl bg-slate-950/65 dawn:bg-[#f7ecda]/85 border transition-all duration-300 ${
            correctPulse
              ? 'border-emerald-400/80 shadow-[0_0_24px_rgba(52,211,153,0.24)]'
              : 'border-slate-800 dawn:border-amber-200/90'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 dawn:text-emerald-700" />
              <h5 className="text-sm font-bold text-white dawn:text-stone-900">
                Correct Answer Chime
              </h5>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playClick('soft');
                correctFileInputRef.current?.click();
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-800/90 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-emerald-50 border border-slate-700 dawn:border-amber-300 text-[11px] font-semibold text-emerald-300 dawn:text-emerald-800 flex items-center gap-1.5 transition-all cursor-pointer"
              title="Upload custom audio clip for correct answers"
            >
              <Upload className="w-3 h-3" />
              <span>Upload Audio</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CORRECT_SFX_PRESETS.map((preset) => {
              const isSelected = correctPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectCorrectPreset(preset.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 group ${
                    isSelected
                      ? 'bg-emerald-500/18 dawn:bg-emerald-100 border-emerald-400 dawn:border-emerald-500 text-white dawn:text-emerald-950 shadow-[0_0_16px_rgba(52,211,153,0.22)]'
                      : 'bg-slate-900/80 dawn:bg-[#fffaf0] border-slate-800 dawn:border-amber-200/90 text-slate-300 dawn:text-stone-800 hover:border-emerald-400/50 dawn:hover:border-emerald-400 hover:bg-slate-800/90 dawn:hover:bg-emerald-50/70'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{preset.label}</div>
                    <div className="text-[10px] text-slate-400 dawn:text-stone-600 truncate">
                      {preset.subtitle}
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${
                      isSelected
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-slate-800 dawn:bg-amber-100 text-slate-400 dawn:text-stone-600'
                    }`}
                  >
                    {isSelected ? <Check className="w-3 h-3 stroke-[3]" /> : <Play className="w-2.5 h-2.5 fill-current" />}
                  </span>
                </button>
              );
            })}

            {customCorrectName && (
              <div
                className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                  correctPreset === 'custom'
                    ? 'bg-emerald-500/18 dawn:bg-emerald-100 border-emerald-400 dawn:border-emerald-500 text-white dawn:text-emerald-950 shadow-[0_0_16px_rgba(52,211,153,0.22)]'
                    : 'bg-slate-900/80 dawn:bg-[#fffaf0] border-slate-800 dawn:border-amber-200/90 text-slate-300 dawn:text-stone-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectCorrectPreset('custom')}
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <div className="text-xs font-bold truncate">{customCorrectName}</div>
                  <div className="text-[10px] text-emerald-300 dawn:text-emerald-700">Custom upload</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleClearCustom('correct')}
                  className="p-1.5 rounded-lg bg-slate-800/90 dawn:bg-amber-100 hover:bg-rose-500/30 dawn:hover:bg-rose-100 text-slate-400 hover:text-rose-300 dawn:text-stone-600 dawn:hover:text-rose-700 cursor-pointer"
                  title="Remove custom correct answer sound"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width Section 3: Modal Open & Close Sound Effects */}
        <div
          className={`lg:col-span-2 p-4 sm:p-5 rounded-2xl bg-slate-950/65 dawn:bg-[#f7ecda]/85 border transition-all duration-300 ${
            modalOpenPulse || modalClosePulse
              ? 'border-purple-400/80 dawn:border-purple-500 shadow-[0_0_24px_rgba(168,85,247,0.24)]'
              : 'border-slate-800 dawn:border-amber-200/90'
          }`}
        >
          <div className="flex items-center justify-between gap-2.5 mb-3.5 flex-wrap">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400 dawn:text-purple-700" />
              <h5 className="text-sm font-bold text-white dawn:text-stone-900">
                Modal Open &amp; Close Sounds
              </h5>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  sound.previewModalOpenSfx();
                  triggerModalOpenPulse();
                }}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                  modalOpenPulse
                    ? 'bg-purple-500/30 dawn:bg-purple-200 border-purple-300 dawn:border-purple-500 text-purple-100 dawn:text-purple-950 shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                    : 'bg-slate-900/90 dawn:bg-[#fffaf0] hover:bg-slate-800 dawn:hover:bg-purple-50 border-purple-500/40 dawn:border-purple-300 text-purple-300 dawn:text-purple-800'
                }`}
              >
                <LogIn className="w-3 h-3" />
                <span>Test Open</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.previewModalCloseSfx();
                  triggerModalClosePulse();
                }}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                  modalClosePulse
                    ? 'bg-indigo-500/30 dawn:bg-indigo-200 border-indigo-300 dawn:border-indigo-500 text-indigo-100 dawn:text-indigo-950 shadow-[0_0_14px_rgba(129,140,248,0.45)]'
                    : 'bg-slate-900/90 dawn:bg-[#fffaf0] hover:bg-slate-800 dawn:hover:bg-indigo-50 border-indigo-500/40 dawn:border-indigo-300 text-indigo-300 dawn:text-indigo-800'
                }`}
              >
                <LogOut className="w-3 h-3" />
                <span>Test Close</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick('soft');
                  modalOpenFileInputRef.current?.click();
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-800/90 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-purple-50 border border-slate-700 dawn:border-amber-300 text-[11px] font-semibold text-purple-300 dawn:text-purple-800 flex items-center gap-1.5 transition-all cursor-pointer"
                title="Upload custom audio clip for modal opening"
              >
                <Upload className="w-3 h-3" />
                <span>Upload Open</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick('soft');
                  modalCloseFileInputRef.current?.click();
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-800/90 dawn:bg-[#fffaf0] hover:bg-slate-700 dawn:hover:bg-indigo-50 border border-slate-700 dawn:border-amber-300 text-[11px] font-semibold text-indigo-300 dawn:text-indigo-800 flex items-center gap-1.5 transition-all cursor-pointer"
                title="Upload custom audio clip for modal closing"
              >
                <Upload className="w-3 h-3" />
                <span>Upload Close</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {MODAL_SFX_PRESETS.map((preset) => {
              const isSelected = modalPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectModalPreset(preset.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 group ${
                    isSelected
                      ? 'bg-purple-500/18 dawn:bg-purple-100 border-purple-400 dawn:border-purple-500 text-white dawn:text-purple-950 shadow-[0_0_16px_rgba(168,85,247,0.22)]'
                      : 'bg-slate-900/80 dawn:bg-[#fffaf0] border-slate-800 dawn:border-amber-200/90 text-slate-300 dawn:text-stone-800 hover:border-purple-400/50 dawn:hover:border-purple-400 hover:bg-slate-800/90 dawn:hover:bg-purple-50/70'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{preset.label}</div>
                    <div className="text-[10px] text-slate-400 dawn:text-stone-600 truncate">
                      {preset.subtitle}
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${
                      isSelected
                        ? 'bg-purple-400 text-slate-950'
                        : 'bg-slate-800 dawn:bg-amber-100 text-slate-400 dawn:text-stone-600'
                    }`}
                  >
                    {isSelected ? <Check className="w-3 h-3 stroke-[3]" /> : <Play className="w-2.5 h-2.5 fill-current" />}
                  </span>
                </button>
              );
            })}

            {hasCustomModalAudio && (
              <div
                className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                  modalPreset === 'custom'
                    ? 'bg-purple-500/18 dawn:bg-purple-100 border-purple-400 dawn:border-purple-500 text-white dawn:text-purple-950 shadow-[0_0_16px_rgba(168,85,247,0.22)]'
                    : 'bg-slate-900/80 dawn:bg-[#fffaf0] border-slate-800 dawn:border-amber-200/90 text-slate-300 dawn:text-stone-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectModalPreset('custom')}
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <div className="text-xs font-bold truncate">Custom Modal Audio</div>
                  <div className="text-[10px] text-purple-300 dawn:text-purple-700 truncate">
                    {customModalOpenName ? `Open: ${customModalOpenName}` : 'Open: Default'}
                    {' · '}
                    {customModalCloseName ? `Close: ${customModalCloseName}` : 'Close: Default'}
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  {customModalOpenName && (
                    <button
                      type="button"
                      onClick={() => handleClearCustom('modal_open')}
                      className="p-1.5 rounded-lg bg-slate-800/90 dawn:bg-amber-100 hover:bg-rose-500/30 dawn:hover:bg-rose-100 text-slate-400 hover:text-rose-300 dawn:text-stone-600 dawn:hover:text-rose-700 cursor-pointer"
                      title="Remove custom modal open sound"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                  {customModalCloseName && (
                    <button
                      type="button"
                      onClick={() => handleClearCustom('modal_close')}
                      className="p-1.5 rounded-lg bg-slate-800/90 dawn:bg-amber-100 hover:bg-rose-500/30 dawn:hover:bg-rose-100 text-slate-400 hover:text-rose-300 dawn:text-stone-600 dawn:hover:text-rose-700 cursor-pointer"
                      title="Remove custom modal close sound"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
