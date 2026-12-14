/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AmbientTrackPreset =
  | 'auto'
  | 'crystal_valley'
  | 'abandoned_city'
  | 'whispering_swamp'
  | 'golden_labyrinth'
  | 'astral_focus';

export interface AmbientTrackPresetInfo {
  id: AmbientTrackPreset;
  label: string;
  subtitle: string;
  themeId?: number;
}

export const AMBIENT_TRACK_PRESETS: AmbientTrackPresetInfo[] = [
  { id: 'auto', label: 'Auto (Realm)', subtitle: 'Follows active chapter' },
  { id: 'crystal_valley', label: 'Crystal Valley', subtitle: 'Harp & wind chimes', themeId: 1 },
  { id: 'abandoned_city', label: 'Sky Sanctuary', subtitle: 'Celestial bells', themeId: 2 },
  { id: 'whispering_swamp', label: 'Whispering Mist', subtitle: 'Marimba & droplets', themeId: 3 },
  { id: 'golden_labyrinth', label: 'Golden Academy', subtitle: 'Arcane strings', themeId: 4 },
  { id: 'astral_focus', label: 'Astral Study', subtitle: 'Calm focus pads', themeId: 5 },
];

const VALID_AMBIENT_PRESETS = new Set<AmbientTrackPreset>(
  AMBIENT_TRACK_PRESETS.map((p) => p.id)
);

export type ClickSfxPreset =
  | 'arcane_crystal'
  | 'rune_stone'
  | 'starlight_chime'
  | 'steel_signet'
  | 'retro_spark'
  | 'custom';

export type CorrectSfxPreset =
  | 'celestial_arpeggio'
  | 'arcane_flare'
  | 'royal_fanfare'
  | 'solar_bells'
  | 'arcade_victory'
  | 'custom';

export interface SfxPresetInfo<T extends string> {
  id: T;
  label: string;
  subtitle: string;
}

export const CLICK_SFX_PRESETS: SfxPresetInfo<Exclude<ClickSfxPreset, 'custom'>>[] = [
  { id: 'arcane_crystal', label: 'Arcane Crystal', subtitle: 'Crisp glass click & glint' },
  { id: 'rune_stone', label: 'Runic Stone', subtitle: 'Warm obsidian tap' },
  { id: 'starlight_chime', label: 'Starlight Pluck', subtitle: 'Delicate celesta sparkle' },
  { id: 'steel_signet', label: 'Knight Signet', subtitle: 'Metallic latch clink' },
  { id: 'retro_spark', label: '8-Bit Spark', subtitle: 'Snappy arcade blip' },
];

export const CORRECT_SFX_PRESETS: SfxPresetInfo<Exclude<CorrectSfxPreset, 'custom'>>[] = [
  { id: 'celestial_arpeggio', label: 'Celestial Harp', subtitle: 'Classic C-major flourish' },
  { id: 'arcane_flare', label: 'Arcane Surge', subtitle: 'Shimmering harmonic swell' },
  { id: 'royal_fanfare', label: 'Royal Brass', subtitle: 'Heroic triumphant chord' },
  { id: 'solar_bells', label: 'Solar Chimes', subtitle: 'Luminous temple bells' },
  { id: 'arcade_victory', label: 'Pixel Power-Up', subtitle: 'Upbeat retro victory' },
];

export type ModalSfxPreset =
  | 'arcane_portal'
  | 'crystal_bloom'
  | 'parchment_unfurl'
  | 'celestial_veil'
  | 'retro_warp'
  | 'custom';

export const MODAL_SFX_PRESETS: SfxPresetInfo<Exclude<ModalSfxPreset, 'custom'>>[] = [
  { id: 'arcane_portal', label: 'Arcane Portal', subtitle: 'Ethereal whoosh & rune shimmer' },
  { id: 'crystal_bloom', label: 'Crystal Bloom', subtitle: 'Rising & settling quartz chime' },
  { id: 'parchment_unfurl', label: 'Tome Scroll', subtitle: 'Warm wooden unfurl & hush' },
  { id: 'celestial_veil', label: 'Celestial Veil', subtitle: 'Luminous astral harmonic swell' },
  { id: 'retro_warp', label: 'Pixel Menu', subtitle: 'Snappy 8-bit pop & dismiss' },
];

const VALID_CLICK_PRESETS = new Set<ClickSfxPreset>([
  ...CLICK_SFX_PRESETS.map((p) => p.id),
  'custom',
]);

const VALID_CORRECT_PRESETS = new Set<CorrectSfxPreset>([
  ...CORRECT_SFX_PRESETS.map((p) => p.id),
  'custom',
]);

const VALID_MODAL_PRESETS = new Set<ModalSfxPreset>([
  ...MODAL_SFX_PRESETS.map((p) => p.id),
  'custom',
]);

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxMasterGain: GainNode | null = null;
  private sfxCompressor: DynamicsCompressorNode | null = null;
  private isMuted: boolean = false;
  private sfxEnabled: boolean = true;
  private volume: number = 0.9; // Boosted base volume from 0.5 to 0.9
  private bgmMasterGain: GainNode | null = null;
  private activeBgmOscillators: OscillatorNode[] = [];
  private bgmLoopTimer: number | null = null;
  private currentChapterTheme: number = 1;
  private currentPlayingChapter: number | null = null;
  private ambientPreset: AmbientTrackPreset = 'auto';
  private clickSfxPreset: ClickSfxPreset = 'arcane_crystal';
  private correctSfxPreset: CorrectSfxPreset = 'celestial_arpeggio';
  private modalSfxPreset: ModalSfxPreset = 'arcane_portal';
  private customClickAudioUrl: string | null = null;
  private customClickAudioName: string | null = null;
  private customCorrectAudioUrl: string | null = null;
  private customCorrectAudioName: string | null = null;
  private customModalOpenAudioUrl: string | null = null;
  private customModalOpenAudioName: string | null = null;
  private customModalCloseAudioUrl: string | null = null;
  private customModalCloseAudioName: string | null = null;
  private isBgmPlaying: boolean = false;
  private customAudio: HTMLAudioElement | null = null;
  private isCustomBgmPlaying: boolean = false;
  private lastSfxTimestamp: number = 0;
  private lastVolumeTickTimestamp: number = 0;
  private lastModalOpenTimestamp: number = 0;
  private lastModalCloseTimestamp: number = 0;

  constructor() {
    try {
      const savedVol = localStorage.getItem('mq_audio_volume');
      if (savedVol !== null) {
        const parsed = parseFloat(savedVol);
        if (!Number.isNaN(parsed)) {
          this.volume = Math.max(0, Math.min(1, Math.round(parsed * 100) / 100));
        }
      }
      const savedMuted = localStorage.getItem('mq_audio_muted');
      if (savedMuted === 'true') {
        this.isMuted = true;
      }
      const savedSfx = localStorage.getItem('mq_audio_sfx_enabled');
      if (savedSfx === 'false') {
        this.sfxEnabled = false;
      }
      const savedPreset = localStorage.getItem('mq_audio_ambient_preset') as AmbientTrackPreset | null;
      if (savedPreset && VALID_AMBIENT_PRESETS.has(savedPreset)) {
        this.ambientPreset = savedPreset;
      }
      const savedClickPreset = localStorage.getItem('mq_sfx_click_preset') as ClickSfxPreset | null;
      const savedCustomClickData = localStorage.getItem('mq_sfx_click_custom_data');
      const savedCustomClickName = localStorage.getItem('mq_sfx_click_custom_name');
      if (savedCustomClickData) {
        this.customClickAudioUrl = savedCustomClickData;
        this.customClickAudioName = savedCustomClickName || 'Custom Click';
      }
      if (savedClickPreset && VALID_CLICK_PRESETS.has(savedClickPreset)) {
        this.clickSfxPreset =
          savedClickPreset === 'custom' && !this.customClickAudioUrl
            ? 'arcane_crystal'
            : savedClickPreset;
      }

      const savedCorrectPreset = localStorage.getItem('mq_sfx_correct_preset') as CorrectSfxPreset | null;
      const savedCustomCorrectData = localStorage.getItem('mq_sfx_correct_custom_data');
      const savedCustomCorrectName = localStorage.getItem('mq_sfx_correct_custom_name');
      if (savedCustomCorrectData) {
        this.customCorrectAudioUrl = savedCustomCorrectData;
        this.customCorrectAudioName = savedCustomCorrectName || 'Custom Chime';
      }
      if (savedCorrectPreset && VALID_CORRECT_PRESETS.has(savedCorrectPreset)) {
        this.correctSfxPreset =
          savedCorrectPreset === 'custom' && !this.customCorrectAudioUrl
            ? 'celestial_arpeggio'
            : savedCorrectPreset;
      }

      const savedModalPreset = localStorage.getItem('mq_sfx_modal_preset') as ModalSfxPreset | null;
      const savedCustomModalOpenData = localStorage.getItem('mq_sfx_modal_open_custom_data');
      const savedCustomModalOpenName = localStorage.getItem('mq_sfx_modal_open_custom_name');
      if (savedCustomModalOpenData) {
        this.customModalOpenAudioUrl = savedCustomModalOpenData;
        this.customModalOpenAudioName = savedCustomModalOpenName || 'Custom Open';
      }
      const savedCustomModalCloseData = localStorage.getItem('mq_sfx_modal_close_custom_data');
      const savedCustomModalCloseName = localStorage.getItem('mq_sfx_modal_close_custom_name');
      if (savedCustomModalCloseData) {
        this.customModalCloseAudioUrl = savedCustomModalCloseData;
        this.customModalCloseAudioName = savedCustomModalCloseName || 'Custom Close';
      }
      if (savedModalPreset && VALID_MODAL_PRESETS.has(savedModalPreset)) {
        const hasAnyCustomModal = Boolean(
          this.customModalOpenAudioUrl || this.customModalCloseAudioUrl
        );
        this.modalSfxPreset =
          savedModalPreset === 'custom' && !hasAnyCustomModal
            ? 'arcane_portal'
            : savedModalPreset;
      }
    } catch {
      // Ignore storage access errors
    }
  }

  private markSfxPlayed() {
    this.lastSfxTimestamp = typeof performance !== 'undefined' ? performance.now() : Date.now();
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && !this.sfxMasterGain) {
      const master = this.ctx.createGain();
      master.gain.setValueAtTime(1.0, this.ctx.currentTime);
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.15, this.ctx.currentTime);
      master.connect(compressor);
      compressor.connect(this.ctx.destination);
      this.sfxMasterGain = master;
      this.sfxCompressor = compressor;
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public unlock() {
    this.initContext();
  }

  private withAudioContext(fn: (ctx: AudioContext, dest: AudioNode) => void) {
    if (this.isMuted || !this.sfxEnabled || this.volume <= 0.001) return;
    this.initContext();
    if (!this.ctx) return;
    const dest = this.sfxMasterGain || this.ctx.destination;
    if (this.ctx.state === 'suspended') {
      this.ctx
        .resume()
        .then(() => {
          if (this.ctx && !this.isMuted && this.sfxEnabled) {
            fn(this.ctx, this.sfxMasterGain || this.ctx.destination);
          }
        })
        .catch(() => {});
    } else {
      fn(this.ctx, dest);
    }
  }

  public setVolume(newVol: number) {
    this.volume = Math.max(0, Math.min(1, Math.round(newVol * 100) / 100));
    try {
      localStorage.setItem('mq_audio_volume', String(this.volume));
    } catch {
      // Ignore storage errors
    }
    if (this.customAudio) {
      this.customAudio.volume = this.volume;
    }
    if (this.bgmMasterGain && this.ctx && !this.isMuted) {
      try {
        this.bgmMasterGain.gain.setTargetAtTime(this.volume * 0.38, this.ctx.currentTime, 0.02);
      } catch {
        // Fallback
      }
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    try {
      localStorage.setItem('mq_audio_muted', String(muted));
    } catch {
      // Ignore storage errors
    }
    if (this.customAudio) {
      this.customAudio.muted = muted;
    }
    if (muted) {
      this.stopBGM(false);
    } else if (this.isBgmPlaying && !this.isCustomBgmPlaying) {
      this.startChapterBGM(this.currentChapterTheme, true);
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    try {
      localStorage.setItem('mq_audio_sfx_enabled', String(enabled));
    } catch {
      // Ignore storage errors
    }
  }

  public getSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public toggleSfx(): boolean {
    this.setSfxEnabled(!this.sfxEnabled);
    return this.sfxEnabled;
  }

  public getAmbientPreset(): AmbientTrackPreset {
    return this.ambientPreset;
  }

  public getActiveTrackThemeId(): number {
    if (this.ambientPreset === 'auto') {
      return this.currentChapterTheme;
    }
    const found = AMBIENT_TRACK_PRESETS.find((p) => p.id === this.ambientPreset);
    return found?.themeId || this.currentChapterTheme;
  }

  public setAmbientPreset(preset: AmbientTrackPreset) {
    if (!VALID_AMBIENT_PRESETS.has(preset)) return;
    this.ambientPreset = preset;
    try {
      localStorage.setItem('mq_audio_ambient_preset', preset);
    } catch {
      // Ignore storage errors
    }
    if (this.isCustomBgmPlaying) {
      this.stopCustomBgm();
    }
    if (!this.isMuted) {
      this.startChapterBGM(this.currentChapterTheme, true);
    }
  }

  // Play custom background track (e.g. generated from Lyria)
  public playCustomBgm(audioUrl: string) {
    this.stopBGM(false);
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }

    try {
      this.customAudio = new Audio(audioUrl);
      this.customAudio.loop = true;
      this.customAudio.volume = this.volume;
      this.customAudio.muted = this.isMuted;
      this.isCustomBgmPlaying = true;
      this.isBgmPlaying = true;
      this.customAudio.play().catch(() => {});
    } catch {
      // Audio fallback
    }
  }

  public stopCustomBgm() {
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    this.isCustomBgmPlaying = false;
  }

  public isUsingCustomBgm(): boolean {
    return this.isCustomBgmPlaying;
  }

  // --- Custom SFX Presets & Uploaded Audio Clip Management ---

  public getClickSfxPreset(): ClickSfxPreset {
    return this.clickSfxPreset;
  }

  public setClickSfxPreset(preset: ClickSfxPreset) {
    if (!VALID_CLICK_PRESETS.has(preset)) return;
    if (preset === 'custom' && !this.customClickAudioUrl) return;
    this.clickSfxPreset = preset;
    try {
      localStorage.setItem('mq_sfx_click_preset', preset);
    } catch {
      // Ignore storage errors
    }
  }

  public getCorrectSfxPreset(): CorrectSfxPreset {
    return this.correctSfxPreset;
  }

  public setCorrectSfxPreset(preset: CorrectSfxPreset) {
    if (!VALID_CORRECT_PRESETS.has(preset)) return;
    if (preset === 'custom' && !this.customCorrectAudioUrl) return;
    this.correctSfxPreset = preset;
    try {
      localStorage.setItem('mq_sfx_correct_preset', preset);
    } catch {
      // Ignore storage errors
    }
  }

  public getModalSfxPreset(): ModalSfxPreset {
    return this.modalSfxPreset;
  }

  public setModalSfxPreset(preset: ModalSfxPreset) {
    if (!VALID_MODAL_PRESETS.has(preset)) return;
    if (
      preset === 'custom' &&
      !this.customModalOpenAudioUrl &&
      !this.customModalCloseAudioUrl
    ) {
      return;
    }
    this.modalSfxPreset = preset;
    try {
      localStorage.setItem('mq_sfx_modal_preset', preset);
    } catch {
      // Ignore storage errors
    }
  }

  public getCustomClickAudioName(): string | null {
    return this.customClickAudioName;
  }

  public getCustomCorrectAudioName(): string | null {
    return this.customCorrectAudioName;
  }

  public getCustomModalOpenAudioName(): string | null {
    return this.customModalOpenAudioName;
  }

  public getCustomModalCloseAudioName(): string | null {
    return this.customModalCloseAudioName;
  }

  public setCustomSfxAudio(
    kind: 'click' | 'correct' | 'modal_open' | 'modal_close',
    audioUrl: string,
    fileName: string,
    persistDataUrl: boolean = true
  ) {
    if (kind === 'click') {
      this.customClickAudioUrl = audioUrl;
      this.customClickAudioName = fileName;
      this.clickSfxPreset = 'custom';
      try {
        localStorage.setItem('mq_sfx_click_preset', 'custom');
        localStorage.setItem('mq_sfx_click_custom_name', fileName);
        if (persistDataUrl) {
          localStorage.setItem('mq_sfx_click_custom_data', audioUrl);
        } else {
          localStorage.removeItem('mq_sfx_click_custom_data');
        }
      } catch {
        // Ignore quota errors (still works for current session)
      }
    } else if (kind === 'correct') {
      this.customCorrectAudioUrl = audioUrl;
      this.customCorrectAudioName = fileName;
      this.correctSfxPreset = 'custom';
      try {
        localStorage.setItem('mq_sfx_correct_preset', 'custom');
        localStorage.setItem('mq_sfx_correct_custom_name', fileName);
        if (persistDataUrl) {
          localStorage.setItem('mq_sfx_correct_custom_data', audioUrl);
        } else {
          localStorage.removeItem('mq_sfx_correct_custom_data');
        }
      } catch {
        // Ignore quota errors (still works for current session)
      }
    } else if (kind === 'modal_open') {
      this.customModalOpenAudioUrl = audioUrl;
      this.customModalOpenAudioName = fileName;
      this.modalSfxPreset = 'custom';
      try {
        localStorage.setItem('mq_sfx_modal_preset', 'custom');
        localStorage.setItem('mq_sfx_modal_open_custom_name', fileName);
        if (persistDataUrl) {
          localStorage.setItem('mq_sfx_modal_open_custom_data', audioUrl);
        } else {
          localStorage.removeItem('mq_sfx_modal_open_custom_data');
        }
      } catch {
        // Ignore quota errors
      }
    } else {
      this.customModalCloseAudioUrl = audioUrl;
      this.customModalCloseAudioName = fileName;
      this.modalSfxPreset = 'custom';
      try {
        localStorage.setItem('mq_sfx_modal_preset', 'custom');
        localStorage.setItem('mq_sfx_modal_close_custom_name', fileName);
        if (persistDataUrl) {
          localStorage.setItem('mq_sfx_modal_close_custom_data', audioUrl);
        } else {
          localStorage.removeItem('mq_sfx_modal_close_custom_data');
        }
      } catch {
        // Ignore quota errors
      }
    }
  }

  public clearCustomSfxAudio(kind: 'click' | 'correct' | 'modal_open' | 'modal_close') {
    if (kind === 'click') {
      this.customClickAudioUrl = null;
      this.customClickAudioName = null;
      if (this.clickSfxPreset === 'custom') {
        this.clickSfxPreset = 'arcane_crystal';
      }
      try {
        localStorage.removeItem('mq_sfx_click_custom_data');
        localStorage.removeItem('mq_sfx_click_custom_name');
        localStorage.setItem('mq_sfx_click_preset', this.clickSfxPreset);
      } catch {
        // Ignore storage errors
      }
    } else if (kind === 'correct') {
      this.customCorrectAudioUrl = null;
      this.customCorrectAudioName = null;
      if (this.correctSfxPreset === 'custom') {
        this.correctSfxPreset = 'celestial_arpeggio';
      }
      try {
        localStorage.removeItem('mq_sfx_correct_custom_data');
        localStorage.removeItem('mq_sfx_correct_custom_name');
        localStorage.setItem('mq_sfx_correct_preset', this.correctSfxPreset);
      } catch {
        // Ignore storage errors
      }
    } else if (kind === 'modal_open') {
      this.customModalOpenAudioUrl = null;
      this.customModalOpenAudioName = null;
      if (this.modalSfxPreset === 'custom' && !this.customModalCloseAudioUrl) {
        this.modalSfxPreset = 'arcane_portal';
      }
      try {
        localStorage.removeItem('mq_sfx_modal_open_custom_data');
        localStorage.removeItem('mq_sfx_modal_open_custom_name');
        localStorage.setItem('mq_sfx_modal_preset', this.modalSfxPreset);
      } catch {
        // Ignore storage errors
      }
    } else {
      this.customModalCloseAudioUrl = null;
      this.customModalCloseAudioName = null;
      if (this.modalSfxPreset === 'custom' && !this.customModalOpenAudioUrl) {
        this.modalSfxPreset = 'arcane_portal';
      }
      try {
        localStorage.removeItem('mq_sfx_modal_close_custom_data');
        localStorage.removeItem('mq_sfx_modal_close_custom_name');
        localStorage.setItem('mq_sfx_modal_preset', this.modalSfxPreset);
      } catch {
        // Ignore storage errors
      }
    }
  }

  private playCustomClip(url: string, fallback: () => void) {
    if (this.isMuted || !this.sfxEnabled || this.volume <= 0.001) return;
    try {
      const clip = new Audio(url);
      clip.volume = Math.max(0, Math.min(1, this.volume));
      clip.play().catch(() => {
        fallback();
      });
    } catch {
      fallback();
    }
  }

  // --- Sound Effects ---

  // Crisp, multi-layered tactile UI button click synthesized via Web Audio API (or custom user preset)
  public playClick(variant: 'primary' | 'soft' | 'tab' = 'primary', presetOverride?: ClickSfxPreset) {
    this.markSfxPlayed();
    const activePreset = presetOverride || this.clickSfxPreset;

    if (activePreset === 'custom' && this.customClickAudioUrl) {
      this.playCustomClip(this.customClickAudioUrl, () =>
        this.synthesizeClickPreset('arcane_crystal', variant)
      );
      return;
    }

    const synthPreset: Exclude<ClickSfxPreset, 'custom'> =
      activePreset === 'custom' ? 'arcane_crystal' : activePreset;
    this.synthesizeClickPreset(synthPreset, variant);
  }

  public previewClickSfx(preset?: ClickSfxPreset) {
    this.playClick('primary', preset);
  }

  // Smooth, atmospheric modal open/close sound effects (synthesized presets or user-uploaded clips)
  public playModalOpen(presetOverride?: ModalSfxPreset, skipDebounce: boolean = false) {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!skipDebounce && nowMs - this.lastModalOpenTimestamp < 85) return;
    this.lastModalOpenTimestamp = nowMs;
    this.markSfxPlayed();

    const activePreset = presetOverride || this.modalSfxPreset;
    if (activePreset === 'custom' && this.customModalOpenAudioUrl) {
      this.playCustomClip(this.customModalOpenAudioUrl, () =>
        this.synthesizeModalPreset('arcane_portal', 'open')
      );
      return;
    }

    const synthPreset: Exclude<ModalSfxPreset, 'custom'> =
      activePreset === 'custom' ? 'arcane_portal' : activePreset;
    this.synthesizeModalPreset(synthPreset, 'open');
  }

  public playModalClose(presetOverride?: ModalSfxPreset, skipDebounce: boolean = false) {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!skipDebounce && nowMs - this.lastModalCloseTimestamp < 85) return;
    this.lastModalCloseTimestamp = nowMs;
    this.markSfxPlayed();

    const activePreset = presetOverride || this.modalSfxPreset;
    if (activePreset === 'custom' && this.customModalCloseAudioUrl) {
      this.playCustomClip(this.customModalCloseAudioUrl, () =>
        this.synthesizeModalPreset('arcane_portal', 'close')
      );
      return;
    }

    const synthPreset: Exclude<ModalSfxPreset, 'custom'> =
      activePreset === 'custom' ? 'arcane_portal' : activePreset;
    this.synthesizeModalPreset(synthPreset, 'close');
  }

  public previewModalOpenSfx(preset?: ModalSfxPreset) {
    this.playModalOpen(preset, true);
  }

  public previewModalCloseSfx(preset?: ModalSfxPreset) {
    this.playModalClose(preset, true);
  }

  private synthesizeModalPreset(
    preset: Exclude<ModalSfxPreset, 'custom'>,
    action: 'open' | 'close'
  ) {
    this.withAudioContext((ctx, dest) => {
      try {
        const now = ctx.currentTime;
        const isOpen = action === 'open';
        const vol = this.volume;

        if (preset === 'crystal_bloom') {
          // Rising or descending luminous quartz chime triad
          const notes = isOpen ? [523.25, 659.25, 987.77] : [783.99, 587.33, 392.0];
          notes.forEach((freq, idx) => {
            const start = now + idx * (isOpen ? 0.038 : 0.032);
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);
            osc.frequency.exponentialRampToValueAtTime(
              freq * (isOpen ? 1.012 : 0.985),
              start + 0.22
            );

            gain.gain.setValueAtTime(0.0008, start);
            gain.gain.linearRampToValueAtTime(vol * (isOpen ? 0.22 : 0.17) * (1 - idx * 0.12), start + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + (isOpen ? 0.28 : 0.21));

            osc.connect(gain);
            gain.connect(dest);
            osc.start(start);
            osc.stop(start + 0.3);
          });
          return;
        }

        if (preset === 'parchment_unfurl') {
          // Soft filtered breath/scroll sweep + warm wooden tap
          const duration = isOpen ? 0.2 : 0.16;
          const bufferSize = Math.floor(ctx.sampleRate * duration);
          const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = noiseBuf.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const env = Math.sin((i / bufferSize) * Math.PI);
            data[i] = (Math.random() * 2 - 1) * env * 0.55;
          }

          const noise = ctx.createBufferSource();
          noise.buffer = noiseBuf;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.Q.setValueAtTime(1.8, now);
          filter.frequency.setValueAtTime(isOpen ? 680 : 1450, now);
          filter.frequency.exponentialRampToValueAtTime(isOpen ? 1750 : 520, now + duration);

          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.001, now);
          noiseGain.gain.linearRampToValueAtTime(vol * 0.26, now + duration * 0.35);
          noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

          noise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(dest);
          noise.start(now);
          noise.stop(now + duration + 0.02);

          // Warm wooden book/scroll accent
          const wood = ctx.createOscillator();
          const woodGain = ctx.createGain();
          wood.type = 'triangle';
          const woodStart = isOpen ? now + 0.02 : now + 0.055;
          wood.frequency.setValueAtTime(isOpen ? 240 : 210, woodStart);
          wood.frequency.exponentialRampToValueAtTime(isOpen ? 340 : 115, woodStart + 0.09);
          woodGain.gain.setValueAtTime(0.001, woodStart);
          woodGain.gain.linearRampToValueAtTime(vol * 0.24, woodStart + 0.008);
          woodGain.gain.exponentialRampToValueAtTime(0.0008, woodStart + 0.11);
          wood.connect(woodGain);
          woodGain.connect(dest);
          wood.start(woodStart);
          wood.stop(woodStart + 0.12);
          return;
        }

        if (preset === 'celestial_veil') {
          // Ethereal harmonic fifth swell on open, gentle descending veil on close
          const freqs = isOpen ? [293.66, 440.0, 659.25] : [587.33, 440.0, 293.66];
          freqs.forEach((f, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = idx === 2 ? 'sine' : 'triangle';
            const t0 = now + idx * 0.028;
            osc.frequency.setValueAtTime(f * (isOpen ? 0.94 : 1.02), t0);
            osc.frequency.exponentialRampToValueAtTime(f * (isOpen ? 1.0 : 0.93), t0 + 0.32);

            gain.gain.setValueAtTime(0.0008, t0);
            gain.gain.linearRampToValueAtTime(vol * 0.14 * (1 - idx * 0.15), t0 + 0.06);
            gain.gain.exponentialRampToValueAtTime(0.0008, t0 + (isOpen ? 0.36 : 0.28));

            osc.connect(gain);
            gain.connect(dest);
            osc.start(t0);
            osc.stop(t0 + 0.38);
          });
          return;
        }

        if (preset === 'retro_warp') {
          // Crisp 8-bit menu pop-in / dismiss arpeggio
          const steps = isOpen ? [330, 494, 659] : [587, 392, 262];
          steps.forEach((f, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            const t0 = now + idx * 0.036;
            osc.frequency.setValueAtTime(f, t0);

            const lpf = ctx.createBiquadFilter();
            lpf.type = 'lowpass';
            lpf.frequency.setValueAtTime(2200, t0);

            gain.gain.setValueAtTime(0.0008, t0);
            gain.gain.linearRampToValueAtTime(vol * 0.12, t0 + 0.006);
            gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.065);

            osc.connect(lpf);
            lpf.connect(gain);
            gain.connect(dest);
            osc.start(t0);
            osc.stop(t0 + 0.075);
          });
          return;
        }

        // Default: 'arcane_portal' — airy magical sweep + crystalline harmonic settle
        const sweepDur = isOpen ? 0.22 : 0.17;
        const bufLen = Math.floor(ctx.sampleRate * sweepDur);
        const airBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
        const airData = airBuf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
          const t = i / bufLen;
          airData[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.4;
        }
        const airSrc = ctx.createBufferSource();
        airSrc.buffer = airBuf;
        const airFilter = ctx.createBiquadFilter();
        airFilter.type = 'bandpass';
        airFilter.Q.setValueAtTime(2.6, now);
        airFilter.frequency.setValueAtTime(isOpen ? 420 : 1800, now);
        airFilter.frequency.exponentialRampToValueAtTime(isOpen ? 1950 : 380, now + sweepDur);

        const airGain = ctx.createGain();
        airGain.gain.setValueAtTime(0.001, now);
        airGain.gain.linearRampToValueAtTime(vol * 0.22, now + sweepDur * 0.35);
        airGain.gain.exponentialRampToValueAtTime(0.0008, now + sweepDur);

        airSrc.connect(airFilter);
        airFilter.connect(airGain);
        airGain.connect(dest);
        airSrc.start(now);
        airSrc.stop(now + sweepDur + 0.02);

        // Harmonic body glide
        const body = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        body.type = 'sine';
        body.frequency.setValueAtTime(isOpen ? 290 : 540, now);
        body.frequency.exponentialRampToValueAtTime(isOpen ? 587.33 : 246.94, now + sweepDur);
        bodyGain.gain.setValueAtTime(0.001, now);
        bodyGain.gain.linearRampToValueAtTime(vol * 0.22, now + 0.025);
        bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + sweepDur + 0.06);
        body.connect(bodyGain);
        bodyGain.connect(dest);
        body.start(now);
        body.stop(now + sweepDur + 0.08);

        // Crystalline harmonic sparkle overtone
        const glint = ctx.createOscillator();
        const glintGain = ctx.createGain();
        glint.type = 'triangle';
        const glintStart = now + (isOpen ? 0.055 : 0.015);
        glint.frequency.setValueAtTime(isOpen ? 880 : 659.25, glintStart);
        glint.frequency.exponentialRampToValueAtTime(isOpen ? 1318.5 : 392.0, glintStart + 0.16);
        glintGain.gain.setValueAtTime(0.0008, glintStart);
        glintGain.gain.linearRampToValueAtTime(vol * (isOpen ? 0.14 : 0.1), glintStart + 0.015);
        glintGain.gain.exponentialRampToValueAtTime(0.0008, glintStart + 0.19);
        glint.connect(glintGain);
        glintGain.connect(dest);
        glint.start(glintStart);
        glint.stop(glintStart + 0.21);
      } catch {
        // Ignore audio synthesis errors
      }
    });
  }

  private synthesizeClickPreset(
    preset: Exclude<ClickSfxPreset, 'custom'>,
    variant: 'primary' | 'soft' | 'tab'
  ) {
    this.withAudioContext((ctx, dest) => {
      try {
        const now = ctx.currentTime;
        const jitter = 0.97 + Math.random() * 0.06;
        const gainScale = variant === 'soft' ? 0.68 : variant === 'tab' ? 0.85 : 1.0;

        if (preset === 'rune_stone') {
          // Warm resonant carved runestone tap (low woody knock + subtle hollow resonance)
          const knock = ctx.createOscillator();
          const knockGain = ctx.createGain();
          knock.type = 'triangle';
          knock.frequency.setValueAtTime((variant === 'tab' ? 420 : 340) * jitter, now);
          knock.frequency.exponentialRampToValueAtTime(118 * jitter, now + 0.068);

          knockGain.gain.setValueAtTime(0.001, now);
          knockGain.gain.linearRampToValueAtTime(this.volume * 0.42 * gainScale, now + 0.004);
          knockGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.072);

          knock.connect(knockGain);
          knockGain.connect(dest);
          knock.start(now);
          knock.stop(now + 0.08);

          const resonance = ctx.createOscillator();
          const resGain = ctx.createGain();
          resonance.type = 'sine';
          resonance.frequency.setValueAtTime(610 * jitter, now);
          resonance.frequency.exponentialRampToValueAtTime(280 * jitter, now + 0.055);
          resGain.gain.setValueAtTime(this.volume * 0.16 * gainScale, now);
          resGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.058);
          resonance.connect(resGain);
          resGain.connect(dest);
          resonance.start(now);
          resonance.stop(now + 0.065);
          return;
        }

        if (preset === 'starlight_chime') {
          // Delicate celesta/harp pluck with shimmering harmonic overtone
          const freqs = variant === 'tab' ? [1318.51, 1975.53] : [1046.5, 1567.98];
          freqs.forEach((f, idx) => {
            const start = now + idx * 0.018;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f * jitter, start);
            osc.frequency.exponentialRampToValueAtTime(f * 1.015 * jitter, start + 0.11);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(
              this.volume * (idx === 0 ? 0.28 : 0.16) * gainScale,
              start + 0.006
            );
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.13);

            osc.connect(gain);
            gain.connect(dest);
            osc.start(start);
            osc.stop(start + 0.14);
          });
          return;
        }

        if (preset === 'steel_signet') {
          // Metallic knight signet / armored latch click with crisp inharmonic ring
          const base = (variant === 'tab' ? 1680 : 1420) * jitter;
          [1, 1.49, 2.32].forEach((ratio, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = idx === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(base * ratio, now);
            osc.frequency.exponentialRampToValueAtTime(base * ratio * 0.92, now + 0.065);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(
              this.volume * (0.24 / (idx + 1)) * gainScale,
              now + 0.003
            );
            gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);

            osc.connect(gain);
            gain.connect(dest);
            osc.start(now);
            osc.stop(now + 0.085);
          });

          const latch = ctx.createOscillator();
          const latchGain = ctx.createGain();
          latch.type = 'square';
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(2400, now);
          latch.frequency.setValueAtTime(480 * jitter, now);
          latch.frequency.exponentialRampToValueAtTime(190, now + 0.028);
          latchGain.gain.setValueAtTime(this.volume * 0.14 * gainScale, now);
          latchGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);
          latch.connect(filter);
          filter.connect(latchGain);
          latchGain.connect(dest);
          latch.start(now);
          latch.stop(now + 0.035);
          return;
        }

        if (preset === 'retro_spark') {
          // Playful 8-bit square-wave upward pitch chirp
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          const startF = (variant === 'tab' ? 660 : 520) * jitter;
          osc.frequency.setValueAtTime(startF, now);
          osc.frequency.setValueAtTime(startF * 1.45, now + 0.022);

          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(this.volume * 0.15 * gainScale, now + 0.004);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.065);

          osc.connect(gain);
          gain.connect(dest);
          osc.start(now);
          osc.stop(now + 0.07);
          return;
        }

        // Default: 'arcane_crystal' (crisp mechanical transient + resonant harmonic pop + crystal glint)
        const clickSamples = Math.max(1, Math.floor(ctx.sampleRate * 0.011));
        const noiseBuffer = ctx.createBuffer(1, clickSamples, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < clickSamples; i++) {
          const env = 1 - i / clickSamples;
          data[i] = (Math.random() * 2 - 1) * env * env;
        }
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = noiseBuffer;

        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.setValueAtTime(
          variant === 'tab' ? 3200 : variant === 'soft' ? 2100 : 2600,
          now
        );
        noiseFilter.Q.value = 1.4;

        const noiseGain = ctx.createGain();
        const transientLevel = variant === 'soft' ? 0.14 : variant === 'tab' ? 0.16 : 0.22;
        noiseGain.gain.setValueAtTime(this.volume * transientLevel, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.011);

        noiseSrc.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(dest);
        noiseSrc.start(now);

        const osc = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        const startFreq = (variant === 'tab' ? 880 : variant === 'soft' ? 560 : 720) * jitter;
        const endFreq = (variant === 'tab' ? 620 : variant === 'soft' ? 360 : 390) * jitter;
        const dur = variant === 'tab' ? 0.055 : 0.05;

        osc.type = variant === 'tab' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

        const bodyLevel = variant === 'soft' ? 0.22 : variant === 'tab' ? 0.24 : 0.34;
        bodyGain.gain.setValueAtTime(0.001, now);
        bodyGain.gain.linearRampToValueAtTime(this.volume * bodyLevel, now + 0.004);
        bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

        osc.connect(bodyGain);
        bodyGain.connect(dest);
        osc.start(now);
        osc.stop(now + dur + 0.005);

        if (variant !== 'soft') {
          const glint = ctx.createOscillator();
          const glintGain = ctx.createGain();
          glint.type = 'sine';
          glint.frequency.setValueAtTime(startFreq * 2, now);
          glint.frequency.exponentialRampToValueAtTime(endFreq * 1.85, now + 0.035);

          glintGain.gain.setValueAtTime(this.volume * 0.09, now);
          glintGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.035);

          glint.connect(glintGain);
          glintGain.connect(dest);
          glint.start(now);
          glint.stop(now + 0.04);
        }
      } catch {
        // Audio fallback
      }
    });
  }

  // Global fallback button click (auto-deduplicated so dedicated SFX never double-trigger)
  public playGlobalButtonClick() {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastSfxTimestamp < 90) return;
    this.playClick('soft');
  }

  // Subtle throttled tick while adjusting volume slider
  public playVolumePreview() {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastVolumeTickTimestamp < 120) return;
    this.lastVolumeTickTimestamp = nowMs;
    this.playClick('soft');
  }

  // Soft parchment card slide sound when dealing destiny cards onto the table
  public playCardDeal(cardIndex: number = 0) {
    this.withAudioContext((ctx, dest) => {
      try {
        const now = ctx.currentTime;
        const dur = 0.085;
        const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
        const noiseBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
          const progress = i / sampleCount;
          const env = Math.sin(progress * Math.PI);
          data[i] = (Math.random() * 2 - 1) * env;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        const baseFreq = 1150 + cardIndex * 160;
        filter.frequency.setValueAtTime(baseFreq, now);
        filter.frequency.exponentialRampToValueAtTime(baseFreq * 1.65, now + dur);
        filter.Q.value = 1.6;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(this.volume * 0.16, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        noise.start(now);

        // Soft snap landing tone
        const snap = ctx.createOscillator();
        const snapGain = ctx.createGain();
        snap.type = 'triangle';
        snap.frequency.setValueAtTime(280 + cardIndex * 35, now + 0.03);
        snap.frequency.exponentialRampToValueAtTime(160 + cardIndex * 20, now + dur);

        snapGain.gain.setValueAtTime(0.001, now + 0.03);
        snapGain.gain.linearRampToValueAtTime(this.volume * 0.08, now + 0.042);
        snapGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

        snap.connect(snapGain);
        snapGain.connect(dest);
        snap.start(now + 0.03);
        snap.stop(now + dur + 0.01);
      } catch {
        // Audio fallback
      }
    });
  }

  // Card Flip: Parchment flutter noise + light whoosh
  public playCardFlip() {
    this.markSfxPlayed();
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;

      // 1. Whoosh pitch glide
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.14);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(600, now);
      filter.Q.value = 2.0;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(this.volume * 0.45, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);

      // 2. Parchment paper flutter noise (white noise burst through bandpass)
      const bufferSize = this.ctx.sampleRate * 0.09;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(1400, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(2200, now + 0.09);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(this.volume * 0.22, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      noise.start(now);
    } catch {
      // Audio fallback
    }
  }

  private lastCardHoverTimestamp: number = 0;

  // Ultra-subtle tactile paper-edge brush when hovering over a dealt destiny card
  public playCardHover() {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastCardHoverTimestamp < 95) return;
    this.lastCardHoverTimestamp = nowMs;

    this.withAudioContext((ctx, dest) => {
      try {
        const now = ctx.currentTime;
        const dur = 0.042;
        const samples = Math.max(1, Math.floor(ctx.sampleRate * dur));
        const buf = ctx.createBuffer(1, samples, ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < samples; i++) {
          const t = i / samples;
          ch[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI);
        }

        const src = ctx.createBufferSource();
        src.buffer = buf;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2100 + Math.random() * 350, now);
        filter.Q.value = 2.2;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(this.volume * 0.075, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        src.start(now);
      } catch {
        // Audio fallback
      }
    });
  }

  // Distinct tactile harmonic reveal sting for Light Card (radiant golden chime) vs Dark Card (deep astral chord)
  public playCardReveal(cardType: 'light' | 'dark') {
    this.withAudioContext((ctx, dest) => {
      try {
        const now = ctx.currentTime;

        if (cardType === 'light') {
          // Radiant golden major ninth shimmer (F5, A5, C6, G6)
          const notes = [698.46, 880.0, 1046.5, 1567.98];
          notes.forEach((freq, idx) => {
            const start = now + idx * 0.038;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = idx < 2 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(freq, start);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.008, start + 0.45);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(this.volume * (0.24 / (1 + idx * 0.25)), start + 0.018);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.52);

            osc.connect(gain);
            gain.connect(dest);
            osc.start(start);
            osc.stop(start + 0.54);
          });
        } else {
          // Resonant obsidian-violet chord (D3, A3, F4, C#5) with warm lowpass sweep
          const sub = ctx.createOscillator();
          const subGain = ctx.createGain();
          sub.type = 'sine';
          sub.frequency.setValueAtTime(146.83, now);
          sub.frequency.exponentialRampToValueAtTime(110.0, now + 0.48);
          subGain.gain.setValueAtTime(0.001, now);
          subGain.gain.linearRampToValueAtTime(this.volume * 0.28, now + 0.025);
          subGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.52);
          sub.connect(subGain);
          subGain.connect(dest);
          sub.start(now);
          sub.stop(now + 0.54);

          const darkNotes = [220.0, 293.66, 349.23, 554.37];
          darkNotes.forEach((freq, idx) => {
            const start = now + idx * 0.04;
            const osc = ctx.createOscillator();
            const filter = ctx.createBiquadFilter();
            const gain = ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1600, start);
            filter.frequency.exponentialRampToValueAtTime(640, start + 0.5);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(this.volume * (0.2 / (1 + idx * 0.22)), start + 0.025);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.55);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(dest);
            osc.start(start);
            osc.stop(start + 0.58);
          });
        }
      } catch {
        // Audio fallback
      }
    });
  }

  // Bright crystal "ting" when purchasing items or picking up loot
  public playTing() {
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // High sparkling bell tone (E6 & B6 harmony)
      [1318.51, 1975.53, 2637.02].forEach((freq, idx) => {
        if (!this.ctx) return;
        const start = now + idx * 0.03;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.98, start + 0.45);

        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(this.volume * (0.45 / (idx + 1)), start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.45);
      });
    } catch {
      // Audio fallback
    }
  }

  // Title unlock fanfare with sparkling glissando
  public playUnlockTitle() {
    this.markSfxPlayed();
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // Majestic golden fanfare: F4 -> A4 -> C5 -> F5 -> A5 -> C6
      const fanfare = [349.23, 440.0, 523.25, 698.46, 880.0, 1046.5];
      fanfare.forEach((freq, idx) => {
        if (!this.ctx) return;
        const start = now + idx * 0.07;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(this.volume * 0.5, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + (idx === fanfare.length - 1 ? 0.9 : 0.35));

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + (idx === fanfare.length - 1 ? 0.9 : 0.35));
      });
    } catch {
      // Fallback
    }
  }

  // Boss appearance intro: deep ominous rumble + summoning ring surge
  public playBossIntro() {
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;

      // 1. Sub-bass tremor 65Hz -> 45Hz
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(65, now);
      sub.frequency.exponentialRampToValueAtTime(40, now + 1.2);
      subGain.gain.setValueAtTime(this.volume * 0.65, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      sub.connect(subGain);
      subGain.connect(this.ctx.destination);
      sub.start(now);
      sub.stop(now + 1.2);

      // 2. Ominous brass chord (C3 + Gb3 tritone devil chord)
      [130.81, 185.00, 261.63].forEach((freq) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.value = freq;
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, now);
        filter.frequency.exponentialRampToValueAtTime(300, now + 1.4);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(this.volume * 0.45, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 1.4);
      });
    } catch {
      // Fallback
    }
  }

  // Boss defeated: seismic impact boom + magical dissolution chime into golden particles
  public playBossDefeat() {
    if (this.isMuted || !this.sfxEnabled || this.volume <= 0.001) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;

      // 1. Seismic sub-bass impact boom matching the screen shake
      const boom = this.ctx.createOscillator();
      const boomGain = this.ctx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(115, now);
      boom.frequency.exponentialRampToValueAtTime(32, now + 0.55);

      boomGain.gain.setValueAtTime(0.001, now);
      boomGain.gain.linearRampToValueAtTime(this.volume * 0.65, now + 0.015);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      boom.connect(boomGain);
      boomGain.connect(this.ctx.destination);
      boom.start(now);
      boom.stop(now + 0.62);

      // 2. High crystalline dispersion chord
      const chords = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
      chords.forEach((freq, idx) => {
        if (!this.ctx) return;
        const start = now + 0.05 + idx * 0.075;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.05, start + 0.65);

        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(this.volume * 0.45, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.65);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.66);
      });
    } catch {
      // Fallback
    }
  }

  public playCorrect(
    presetOverride?: CorrectSfxPreset,
    context?: {
      streak?: number;
      isCrit?: boolean;
      isBoss?: boolean;
      isChallenge?: boolean;
    }
  ) {
    this.markSfxPlayed();
    const activePreset = presetOverride || this.correctSfxPreset;

    if (activePreset === 'custom' && this.customCorrectAudioUrl) {
      this.playCustomClip(this.customCorrectAudioUrl, () =>
        this.synthesizeCorrectPreset('celestial_arpeggio', context)
      );
      if (context?.isCrit || context?.isBoss) {
        this.synthesizeCorrectAccent(context);
      }
      return;
    }

    const synthPreset: Exclude<CorrectSfxPreset, 'custom'> =
      activePreset === 'custom' ? 'celestial_arpeggio' : activePreset;
    this.synthesizeCorrectPreset(synthPreset, context);
  }

  public previewCorrectSfx(preset?: CorrectSfxPreset) {
    this.playCorrect(preset);
  }

  private synthesizeCorrectAccent(context: {
    streak?: number;
    isCrit?: boolean;
    isBoss?: boolean;
    isChallenge?: boolean;
  }) {
    this.withAudioContext((ctx, dest) => {
      try {
        const now = ctx.currentTime;
        const streakShift = Math.min(7, Math.max(0, (context.streak ?? 1) - 1));
        const pitchFactor = Math.pow(2, streakShift / 12);

        if (context.isCrit || context.isChallenge) {
          // Sparkling harmonic crown overtones for Critical Strikes / Challenge solves
          [1567.98, 2093.0, 2637.02].forEach((baseFreq, idx) => {
            const start = now + 0.14 + idx * 0.04;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(baseFreq * Math.min(1.26, pitchFactor), start);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(this.volume * (context.isCrit ? 0.24 : 0.16), start + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.44);

            osc.connect(gain);
            gain.connect(dest);
            osc.start(start);
            osc.stop(start + 0.46);
          });
        }

        if (context.isBoss) {
          // Triumphant fifth bass foundation for Boss clears
          [130.81, 196.0, 261.63].forEach((freq, idx) => {
            const start = now + idx * 0.035;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(this.volume * 0.26, start + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.62);
            osc.connect(gain);
            gain.connect(dest);
            osc.start(start);
            osc.stop(start + 0.65);
          });
        }
      } catch {
        // Fallback
      }
    });
  }

  private synthesizeCorrectPreset(
    preset: Exclude<CorrectSfxPreset, 'custom'>,
    context?: {
      streak?: number;
      isCrit?: boolean;
      isBoss?: boolean;
      isChallenge?: boolean;
    }
  ) {
    // Dynamic pitch lift scaling cleanly with streak (up to +7 semitones / perfect 5th)
    const streakSemitones = Math.min(7, Math.max(0, (context?.streak ?? 1) - 1));
    const pitchMult = Math.pow(2, streakSemitones / 12);

    this.withAudioContext((ctx, dest) => {
      try {
        const now = ctx.currentTime;

        if (preset === 'arcane_flare') {
          // Shimmering D-major 9th arcane surge + sparkling top octave shimmer
          const notes = [587.33, 739.99, 880.0, 1174.66, 1318.51];
          notes.forEach((baseFreq, idx) => {
            const freq = baseFreq * pitchMult;
            const start = now + idx * 0.045;
            const osc = ctx.createOscillator();
            const filter = ctx.createBiquadFilter();
            const gain = ctx.createGain();
            osc.type = idx < 3 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(freq, start);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.012, start + 0.42);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(3400, start);
            filter.frequency.exponentialRampToValueAtTime(1400, start + 0.45);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(this.volume * (0.36 / (1 + idx * 0.14)), start + 0.025);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.48);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(dest);
            osc.start(start);
            osc.stop(start + 0.5);
          });
        } else if (preset === 'royal_fanfare') {
          // Triumphant brass-like triad flourish (G4 -> B4 -> D5 -> G5)
          const sequence = [
            { freq: 392.0, offset: 0, dur: 0.16 },
            { freq: 493.88, offset: 0.08, dur: 0.16 },
            { freq: 587.33, offset: 0.16, dur: 0.2 },
            { freq: 783.99, offset: 0.24, dur: 0.48 },
            { freq: 987.77, offset: 0.24, dur: 0.48 },
          ];
          sequence.forEach(({ freq: baseFreq, offset, dur }) => {
            const freq = baseFreq * pitchMult;
            const start = now + offset;
            const osc = ctx.createOscillator();
            const filter = ctx.createBiquadFilter();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, start);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1900, start);
            filter.frequency.exponentialRampToValueAtTime(850, start + dur);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(this.volume * 0.24, start + 0.018);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(dest);
            osc.start(start);
            osc.stop(start + dur + 0.02);
          });
        } else if (preset === 'solar_bells') {
          // Luminous pentatonic golden temple bells (F5 -> G5 -> A5 -> C6 -> F6)
          const notes = [698.46, 783.99, 880.0, 1046.5, 1396.91];
          notes.forEach((baseFreq, idx) => {
            const freq = baseFreq * pitchMult;
            const start = now + idx * 0.055;
            const osc = ctx.createOscillator();
            const harmonic = ctx.createOscillator();
            const gain = ctx.createGain();
            const hGain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);
            harmonic.type = 'sine';
            harmonic.frequency.setValueAtTime(freq * 2.0, start);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(this.volume * 0.34, start + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.55);

            hGain.gain.setValueAtTime(0.001, start);
            hGain.gain.linearRampToValueAtTime(this.volume * 0.12, start + 0.008);
            hGain.gain.exponentialRampToValueAtTime(0.0008, start + 0.24);

            osc.connect(gain);
            gain.connect(dest);
            harmonic.connect(hGain);
            hGain.connect(dest);
            osc.start(start);
            osc.stop(start + 0.56);
            harmonic.start(start);
            harmonic.stop(start + 0.26);
          });
        } else if (preset === 'arcade_victory') {
          // Crisp upbeat 8-bit power-up flourish (C5 -> E5 -> G5 -> B5 -> C6)
          const steps = [523.25, 659.25, 783.99, 987.77, 1046.5];
          steps.forEach((baseFreq, idx) => {
            const freq = baseFreq * pitchMult;
            const start = now + idx * 0.055;
            const dur = idx === steps.length - 1 ? 0.28 : 0.075;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, start);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(this.volume * 0.16, start + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

            osc.connect(gain);
            gain.connect(dest);
            osc.start(start);
            osc.stop(start + dur + 0.01);
          });
        } else {
          // Default: 'celestial_arpeggio' (C5 -> E5 -> G5 -> C6)
          const notes = [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((baseFreq, idx) => {
            const freq = baseFreq * pitchMult;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;

            const start = now + idx * 0.068;
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(this.volume * 0.52, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);

            osc.connect(gain);
            gain.connect(dest);
            osc.start(start);
            osc.stop(start + 0.37);
          });
        }
      } catch {
        // Fallback
      }
    });

    if (context && (context.isCrit || context.isBoss || context.isChallenge)) {
      this.synthesizeCorrectAccent(context);
    }
  }

  // Critical Strike "Sát Thương Tri Thức": Heavy blade slash + sub-bass punch + crystal chime
  public playCriticalStrike() {
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;

      // 1. Blade slash whoosh (1400Hz -> 280Hz)
      const slashOsc = this.ctx.createOscillator();
      const slashGain = this.ctx.createGain();
      slashOsc.type = 'sawtooth';
      slashOsc.frequency.setValueAtTime(1400, now);
      slashOsc.frequency.exponentialRampToValueAtTime(280, now + 0.16);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, now);
      filter.frequency.exponentialRampToValueAtTime(600, now + 0.16);

      slashGain.gain.setValueAtTime(this.volume * 0.55, now);
      slashGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      slashOsc.connect(filter);
      filter.connect(slashGain);
      slashGain.connect(this.ctx.destination);
      slashOsc.start(now);
      slashOsc.stop(now + 0.16);

      // 2. Heavy bass impact punch
      const punchOsc = this.ctx.createOscillator();
      const punchGain = this.ctx.createGain();
      punchOsc.type = 'triangle';
      punchOsc.frequency.setValueAtTime(120, now + 0.04);
      punchOsc.frequency.exponentialRampToValueAtTime(38, now + 0.28);

      punchGain.gain.setValueAtTime(0, now + 0.04);
      punchGain.gain.linearRampToValueAtTime(this.volume * 0.75, now + 0.06);
      punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      punchOsc.connect(punchGain);
      punchGain.connect(this.ctx.destination);
      punchOsc.start(now + 0.04);
      punchOsc.stop(now + 0.35);

      // 3. High crystal chime resonance (Tri Thức aura)
      [1046.5, 1567.98, 2093.0].forEach((freq, idx) => {
        if (!this.ctx) return;
        const ringStart = now + 0.08 + idx * 0.04;
        const ringOsc = this.ctx.createOscillator();
        const ringGain = this.ctx.createGain();

        ringOsc.type = 'sine';
        ringOsc.frequency.setValueAtTime(freq, ringStart);
        ringGain.gain.setValueAtTime(0, ringStart);
        ringGain.gain.linearRampToValueAtTime(this.volume * 0.35, ringStart + 0.02);
        ringGain.gain.exponentialRampToValueAtTime(0.001, ringStart + 0.6);

        ringOsc.connect(ringGain);
        ringGain.connect(this.ctx.destination);
        ringOsc.start(ringStart);
        ringOsc.stop(ringStart + 0.6);
      });
    } catch {
      // Fallback
    }
  }

  public playWrong() {
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.3);

      gain.gain.setValueAtTime(this.volume * 0.55, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch {
      // Fallback
    }
  }

  public playLevelUp(context?: { level?: number; isMilestone?: boolean }) {
    this.markSfxPlayed();
    const level = context?.level ?? 2;
    const isLegendary = Boolean(context?.isMilestone) || level >= 10;
    const isEpic = !isLegendary && level >= 7;
    const isRare = !isLegendary && !isEpic && level >= 4;

    // Progressively lift key center by hero tier (C -> D -> E -> F major)
    const semitoneLift = isLegendary ? 5 : isEpic ? 4 : isRare ? 2 : 0;
    const transpose = Math.pow(2, semitoneLift / 12);

    this.withAudioContext((ctx, dest) => {
      try {
        const now = ctx.currentTime;

        // Layer 1: Sub-bass triumphant foundation
        const subOsc = ctx.createOscillator();
        const subGain = ctx.createGain();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(65.41 * transpose, now);
        subOsc.frequency.exponentialRampToValueAtTime(130.81 * transpose, now + 0.3);
        subGain.gain.setValueAtTime(0.001, now);
        subGain.gain.linearRampToValueAtTime(this.volume * (isLegendary ? 0.5 : 0.42), now + 0.05);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + (isLegendary ? 1.45 : 1.2));
        subOsc.connect(subGain);
        subGain.connect(dest);
        subOsc.start(now);
        subOsc.stop(now + (isLegendary ? 1.48 : 1.22));

        // Layer 2: Heroic Brass Fanfare
        const brassNotes = [
          { freq: 261.63, time: 0, dur: 0.2 },
          { freq: 329.63, time: 0.11, dur: 0.2 },
          { freq: 392.0, time: 0.22, dur: 0.2 },
          { freq: 523.25, time: 0.33, dur: 0.3 },
          { freq: 659.25, time: 0.46, dur: 0.35 },
          { freq: 783.99, time: 0.6, dur: isLegendary ? 1.55 : 1.35 },
          { freq: 1046.5, time: 0.6, dur: isLegendary ? 1.55 : 1.35 },
        ];
        if (isEpic || isLegendary) {
          brassNotes.push({ freq: 1318.51, time: 0.68, dur: 1.45 });
        }

        brassNotes.forEach(({ freq: baseFreq, time, dur }) => {
          const freq = baseFreq * transpose;
          const start = now + time;
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          osc.type = 'sawtooth';
          osc.frequency.value = freq;

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(isLegendary ? 2300 : 1850, start);
          filter.frequency.exponentialRampToValueAtTime(850, start + dur);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(this.volume * 0.38, start + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(dest);
          osc.start(start);
          osc.stop(start + dur + 0.02);
        });

        // Layer 3: Shimmering Angelic Bell Arpeggio (richer & extended for higher tiers)
        const chimeNotes = isLegendary
          ? [1046.5, 1318.5, 1567.98, 2093.0, 2637.02, 3135.96]
          : isEpic
          ? [1046.5, 1318.5, 1567.98, 2093.0, 2637.02]
          : [1046.5, 1318.5, 1567.98, 2093.0];

        chimeNotes.forEach((baseFreq, idx) => {
          const freq = baseFreq * Math.min(1.26, transpose);
          const start = now + 0.6 + idx * 0.072;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(this.volume * 0.34, start + 0.018);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.85);

          osc.connect(gain);
          gain.connect(dest);
          osc.start(start);
          osc.stop(start + 0.87);
        });
      } catch {
        // Fallback
      }
    });
  }

  // Rich RPG item purchase sound: dynamic gold coin cascade + tier-scaled acquisition chime
  public playBuyItem(
    itemType: 'active' | 'passive' | 'heal' = 'active',
    context?: {
      price?: number;
      rarity?: 'standard' | 'rare' | 'relic';
    }
  ) {
    this.markSfxPlayed();
    const price = context?.price ?? 0;
    const rarity =
      context?.rarity ??
      (itemType === 'passive' || price >= 400
        ? 'relic'
        : price >= 200
        ? 'rare'
        : 'standard');

    this.withAudioContext((ctx, dest) => {
      try {
        const now = ctx.currentTime;

        // 1. Warm leather-pouch coin drop / counter thud
        const thudOsc = ctx.createOscillator();
        const thudGain = ctx.createGain();
        thudOsc.type = 'triangle';
        thudOsc.frequency.setValueAtTime(rarity === 'relic' ? 145 : 165, now);
        thudOsc.frequency.exponentialRampToValueAtTime(52, now + 0.11);
        thudGain.gain.setValueAtTime(this.volume * (rarity === 'relic' ? 0.46 : 0.4), now);
        thudGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
        thudOsc.connect(thudGain);
        thudGain.connect(dest);
        thudOsc.start(now);
        thudOsc.stop(now + 0.13);

        // 2. Dynamic metallic gold-coin cascade scaled by item rarity / price
        const coinClinks =
          rarity === 'relic'
            ? [
                { freq: 2349.32, time: 0.012 },
                { freq: 2793.83, time: 0.048 },
                { freq: 3135.96, time: 0.084 },
                { freq: 3520.0, time: 0.122 },
                { freq: 4186.01, time: 0.162 },
                { freq: 4698.63, time: 0.205 },
              ]
            : rarity === 'rare'
            ? [
                { freq: 2489.02, time: 0.015 },
                { freq: 2959.96, time: 0.052 },
                { freq: 3520.0, time: 0.094 },
                { freq: 4186.01, time: 0.138 },
                { freq: 4434.92, time: 0.184 },
              ]
            : [
                { freq: 2489.02, time: 0.015 },
                { freq: 3135.96, time: 0.055 },
                { freq: 2793.83, time: 0.1 },
                { freq: 3729.31, time: 0.15 },
              ];

        coinClinks.forEach(({ freq, time }) => {
          const start = now + time;
          // Primary metallic ring
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.985, start + 0.14);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(this.volume * 0.32, start + 0.005);
          gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.15);

          osc.connect(gain);
          gain.connect(dest);
          osc.start(start);
          osc.stop(start + 0.16);

          // Inharmonic metallic ping partial (~1.47x ratio gives authentic coin sheen)
          const partial = ctx.createOscillator();
          const pGain = ctx.createGain();
          partial.type = 'sine';
          partial.frequency.setValueAtTime(freq * 1.47, start);
          pGain.gain.setValueAtTime(this.volume * 0.12, start);
          pGain.gain.exponentialRampToValueAtTime(0.0008, start + 0.065);

          partial.connect(pGain);
          pGain.connect(dest);
          partial.start(start);
          partial.stop(start + 0.07);
        });

        // 3. Tailored magical acquisition chime
        const chimeNotes =
          itemType === 'passive' || rarity === 'relic'
            ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98] // Radiant C major relic arpeggio
            : itemType === 'heal'
            ? [587.33, 739.99, 880.0, 1174.66, 1479.98] // Warm restorative D major harp shimmer
            : rarity === 'rare'
            ? [659.25, 830.61, 987.77, 1318.51, 1661.22] // Bright E major rare charm
            : [783.99, 987.77, 1174.66, 1567.98]; // Snappy G major item acquisition chime

        chimeNotes.forEach((freq, idx) => {
          const start = now + 0.11 + idx * (rarity === 'relic' ? 0.052 : 0.058);
          const dur = idx === chimeNotes.length - 1 ? (rarity === 'relic' ? 0.62 : 0.5) : 0.3;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = itemType === 'heal' ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, start);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(this.volume * 0.36, start + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

          osc.connect(gain);
          gain.connect(dest);
          osc.start(start);
          osc.stop(start + dur + 0.01);
        });
      } catch {
        // Fallback
      }
    });
  }

  // Tactile muted double-knock when a shop item cannot be purchased (insufficient gold / owned / HP full)
  public playPurchaseDenied() {
    this.markSfxPlayed();
    this.withAudioContext((ctx, dest) => {
      try {
        const now = ctx.currentTime;
        [
          { startFreq: 215, endFreq: 145, offset: 0 },
          { startFreq: 165, endFreq: 112, offset: 0.095 },
        ].forEach(({ startFreq, endFreq, offset }) => {
          const t = now + offset;
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(startFreq, t);
          osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.085);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(620, t);

          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(this.volume * 0.34, t + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.09);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.095);
        });
      } catch {
        // Fallback
      }
    });
  }

  public playOpenShop() {
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // Medieval merchant wind chimes
      const chimeTones = [1174.66, 1479.98, 1760.00, 2217.46];
      chimeTones.forEach((freq, idx) => {
        if (!this.ctx) return;
        const start = now + idx * 0.06;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;

        gain.gain.setValueAtTime(this.volume * 0.25, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.45);
      });
    } catch {
      // Fallback
    }
  }

  public playHeal() {
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // Healing pulse: gentle warm rising tones
      [329.63, 440.0, 554.37, 659.25, 880.0].forEach((freq, idx) => {
        if (!this.ctx) return;
        const start = now + idx * 0.09;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;

        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(this.volume * 0.4, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.5);
      });
    } catch {
      // Fallback
    }
  }

  public playTimerTick() {
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 800;

      gain.gain.setValueAtTime(this.volume * 0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch {
      // Fallback
    }
  }

  public playBoss() {
    this.markSfxPlayed();
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const notes = [130.81, 164.81, 196.0]; // C3, E3, G3
      notes.forEach((freq) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = freq;

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(this.volume * 0.75, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.9);
      });
    } catch {
      // Fallback
    }
  }

  public playGameOver() {
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const notes = [329.63, 311.13, 293.66, 277.18]; // E4, D#4, D4, C#4 descending
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;

        const start = now + idx * 0.2;
        gain.gain.setValueAtTime(this.volume * 0.65, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.4);
      });
    } catch {
      // Fallback
    }
  }

  public playVictory() {
    if (this.isMuted || !this.sfxEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5]; // C4-E4-G4-C5-E5-G5-C6
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;

        const start = now + idx * 0.1;
        const duration = idx === notes.length - 1 ? 0.9 : 0.25;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(this.volume * 0.75, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
      });
    } catch {
      // Fallback
    }
  }

  // --- Thematic Multi-track Synthesizer Background Music Per Chapter ---

  public getCurrentChapterTheme(): number {
    return this.currentChapterTheme;
  }

  public startChapterBGM(chapterId: number = 1, force: boolean = false) {
    if (this.isCustomBgmPlaying) return; // Don't interrupt custom audio track if any
    const clampedChapter = Math.max(1, Math.min(4, chapterId));
    this.currentChapterTheme = clampedChapter;

    const presetMeta = AMBIENT_TRACK_PRESETS.find((p) => p.id === this.ambientPreset);
    const targetChapter =
      this.ambientPreset === 'auto'
        ? clampedChapter
        : presetMeta?.themeId || clampedChapter;

    // If already playing this effective track and not forced, keep playing smoothly
    if (this.currentPlayingChapter === targetChapter && this.isBgmPlaying && !force && this.bgmLoopTimer !== null) {
      return;
    }

    this.isBgmPlaying = true;

    // Immediately stop running timers & fade out any lingering oscillators in 50ms
    if (this.bgmLoopTimer !== null) {
      window.clearTimeout(this.bgmLoopTimer);
      this.bgmLoopTimer = null;
    }

    if (this.bgmMasterGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.bgmMasterGain.gain.setValueAtTime(this.bgmMasterGain.gain.value, now);
        this.bgmMasterGain.gain.linearRampToValueAtTime(0.0001, now + 0.05);
      } catch {
        // Fallback
      }
    }

    this.activeBgmOscillators.forEach((osc) => {
      try {
        osc.stop(this.ctx!.currentTime + 0.06);
        osc.disconnect();
      } catch {
        // Fallback
      }
    });
    this.activeBgmOscillators = [];

    if (this.isMuted) {
      this.currentPlayingChapter = null;
      return;
    }

    this.initContext();
    if (!this.ctx) return;

    // Create fresh dedicated master gain node for the new chapter
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    master.gain.linearRampToValueAtTime(this.volume * 0.38, this.ctx.currentTime + 0.12);
    master.connect(this.ctx.destination);
    this.bgmMasterGain = master;
    this.currentPlayingChapter = targetChapter;

    // Track definitions for each chapter:
    // Ch 1: Thung Lũng Số Thực (Crystal Water Valley - Fantasy Folk, Sparkling Harp & Celesta)
    // Ch 2: Đảo Góc Kỳ Bí (Angles Island - Ethereal Sky Sanctuary, High Wind Chimes)
    // Ch 3: Đầm Lầy Tỉ Lệ (Ratio Swamp - Mysterious Enchanted Mist, Wooden Marimba Steps)
    // Ch 4: Thị Trấn Đa Thức Một Biến (Academy of Sages - Grand Neo-Classical Strings & Fanfare)

    interface ThematicBar {
      chord: number[];
      bass: number;
      melody: { note: number; time: number; dur: number }[];
      filterFreq: number;
    }

    const chapterThemes: Record<number, { barDuration: number; bars: ThematicBar[]; oscType: OscillatorType; leadType: OscillatorType }> = {
      1: {
        barDuration: 3.4,
        oscType: 'sine',
        leadType: 'triangle',
        bars: [
          {
            chord: [261.63, 329.63, 392.00, 523.25], // C4, E4, G4, C5
            bass: 65.41, // C2
            filterFreq: 1100,
            melody: [
              { note: 659.25, time: 0.0, dur: 0.45 },
              { note: 783.99, time: 0.45, dur: 0.45 },
              { note: 1046.50, time: 0.9, dur: 0.7 },
              { note: 783.99, time: 1.5, dur: 0.45 },
              { note: 659.25, time: 2.0, dur: 0.45 },
              { note: 587.33, time: 2.5, dur: 0.55 },
            ],
          },
          {
            chord: [220.00, 261.63, 329.63, 440.00], // A3, C4, E4, A4
            bass: 55.00, // A1
            filterFreq: 1000,
            melody: [
              { note: 523.25, time: 0.0, dur: 0.45 },
              { note: 659.25, time: 0.45, dur: 0.45 },
              { note: 880.00, time: 0.9, dur: 0.7 },
              { note: 659.25, time: 1.5, dur: 0.45 },
              { note: 523.25, time: 2.0, dur: 0.45 },
              { note: 493.88, time: 2.5, dur: 0.55 },
            ],
          },
          {
            chord: [174.61, 220.00, 261.63, 349.23], // F3, A3, C4, F4
            bass: 43.65, // F1
            filterFreq: 1150,
            melody: [
              { note: 440.00, time: 0.0, dur: 0.45 },
              { note: 523.25, time: 0.45, dur: 0.45 },
              { note: 698.46, time: 0.9, dur: 0.7 },
              { note: 880.00, time: 1.5, dur: 0.45 },
              { note: 698.46, time: 2.0, dur: 0.45 },
              { note: 523.25, time: 2.5, dur: 0.55 },
            ],
          },
          {
            chord: [196.00, 246.94, 293.66, 392.00], // G3, B3, D4, G4
            bass: 49.00, // G1
            filterFreq: 1200,
            melody: [
              { note: 493.88, time: 0.0, dur: 0.45 },
              { note: 587.33, time: 0.45, dur: 0.45 },
              { note: 783.99, time: 0.9, dur: 0.7 },
              { note: 987.77, time: 1.5, dur: 0.5 },
              { note: 783.99, time: 2.0, dur: 0.45 },
              { note: 587.33, time: 2.5, dur: 0.6 },
            ],
          },
        ],
      },
      2: {
        barDuration: 3.6,
        oscType: 'triangle',
        leadType: 'sine',
        bars: [
          {
            chord: [146.83, 220.00, 261.63, 329.63, 349.23], // Dm9
            bass: 73.42, // D2
            filterFreq: 1600,
            melody: [
              { note: 880.00, time: 0.0, dur: 0.7 },
              { note: 698.46, time: 0.55, dur: 0.5 },
              { note: 659.25, time: 1.1, dur: 0.5 },
              { note: 587.33, time: 1.7, dur: 0.7 },
              { note: 659.25, time: 2.4, dur: 0.8 },
            ],
          },
          {
            chord: [116.54, 174.61, 220.00, 293.66], // Bbmaj7
            bass: 58.27, // Bb1
            filterFreq: 1500,
            melody: [
              { note: 1174.66, time: 0.0, dur: 0.8 },
              { note: 880.00, time: 0.6, dur: 0.6 },
              { note: 698.46, time: 1.3, dur: 0.6 },
              { note: 587.33, time: 2.0, dur: 0.9 },
            ],
          },
          {
            chord: [130.81, 196.00, 293.66, 329.63], // Cadd9
            bass: 65.41, // C2
            filterFreq: 1700,
            melody: [
              { note: 783.99, time: 0.0, dur: 0.6 },
              { note: 659.25, time: 0.55, dur: 0.5 },
              { note: 587.33, time: 1.1, dur: 0.6 },
              { note: 523.25, time: 1.7, dur: 0.7 },
              { note: 659.25, time: 2.4, dur: 0.8 },
            ],
          },
          {
            chord: [110.00, 164.81, 196.00, 261.63], // Am7
            bass: 55.00, // A1
            filterFreq: 1550,
            melody: [
              { note: 659.25, time: 0.0, dur: 0.6 },
              { note: 523.25, time: 0.55, dur: 0.5 },
              { note: 493.88, time: 1.2, dur: 0.6 },
              { note: 440.00, time: 1.9, dur: 1.0 },
            ],
          },
        ],
      },
      3: {
        barDuration: 3.3,
        oscType: 'sawtooth',
        leadType: 'triangle',
        bars: [
          {
            chord: [82.41, 123.47, 164.81, 196.00, 293.66], // Em add9
            bass: 41.20, // E1
            filterFreq: 750,
            melody: [
              { note: 329.63, time: 0.0, dur: 0.32 },
              { note: 493.88, time: 0.35, dur: 0.32 },
              { note: 392.00, time: 0.7, dur: 0.32 },
              { note: 659.25, time: 1.35, dur: 0.4 },
              { note: 587.33, time: 1.85, dur: 0.32 },
              { note: 493.88, time: 2.3, dur: 0.45 },
            ],
          },
          {
            chord: [65.41, 130.81, 164.81, 246.94], // Cmaj7
            bass: 32.70, // C1
            filterFreq: 700,
            melody: [
              { note: 261.63, time: 0.0, dur: 0.32 },
              { note: 392.00, time: 0.35, dur: 0.32 },
              { note: 329.63, time: 0.7, dur: 0.32 },
              { note: 493.88, time: 1.35, dur: 0.4 },
              { note: 392.00, time: 1.85, dur: 0.32 },
              { note: 329.63, time: 2.3, dur: 0.45 },
            ],
          },
          {
            chord: [55.00, 110.00, 164.81, 246.94], // Am9
            bass: 27.50, // A0
            filterFreq: 800,
            melody: [
              { note: 220.00, time: 0.0, dur: 0.32 },
              { note: 329.63, time: 0.35, dur: 0.32 },
              { note: 261.63, time: 0.7, dur: 0.32 },
              { note: 440.00, time: 1.35, dur: 0.4 },
              { note: 493.88, time: 1.85, dur: 0.32 },
              { note: 440.00, time: 2.3, dur: 0.45 },
            ],
          },
          {
            chord: [61.74, 123.47, 185.00, 220.00, 311.13], // B7sus4 -> B7
            bass: 30.87, // B0
            filterFreq: 850,
            melody: [
              { note: 246.94, time: 0.0, dur: 0.32 },
              { note: 369.99, time: 0.35, dur: 0.32 },
              { note: 311.13, time: 0.7, dur: 0.32 },
              { note: 440.00, time: 1.35, dur: 0.4 },
              { note: 369.99, time: 1.85, dur: 0.32 },
              { note: 246.94, time: 2.3, dur: 0.5 },
            ],
          },
        ],
      },
      4: {
        barDuration: 3.0,
        oscType: 'sawtooth',
        leadType: 'triangle',
        bars: [
          {
            chord: [110.00, 164.81, 220.00, 261.63, 329.63], // Am
            bass: 55.00, // A1
            filterFreq: 1300,
            melody: [
              { note: 440.00, time: 0.0, dur: 0.26 },
              { note: 523.25, time: 0.34, dur: 0.26 },
              { note: 659.25, time: 0.68, dur: 0.26 },
              { note: 880.00, time: 1.02, dur: 0.32 },
              { note: 659.25, time: 1.4, dur: 0.26 },
              { note: 523.25, time: 1.74, dur: 0.26 },
              { note: 493.88, time: 2.08, dur: 0.26 },
              { note: 523.25, time: 2.42, dur: 0.35 },
            ],
          },
          {
            chord: [87.31, 130.81, 174.61, 261.63, 349.23], // F
            bass: 43.65, // F1
            filterFreq: 1350,
            melody: [
              { note: 349.23, time: 0.0, dur: 0.26 },
              { note: 440.00, time: 0.34, dur: 0.26 },
              { note: 523.25, time: 0.68, dur: 0.26 },
              { note: 698.46, time: 1.02, dur: 0.32 },
              { note: 523.25, time: 1.4, dur: 0.26 },
              { note: 440.00, time: 1.74, dur: 0.26 },
              { note: 392.00, time: 2.08, dur: 0.26 },
              { note: 440.00, time: 2.42, dur: 0.35 },
            ],
          },
          {
            chord: [73.42, 146.83, 220.00, 293.66, 349.23], // Dm
            bass: 36.71, // D1
            filterFreq: 1250,
            melody: [
              { note: 293.66, time: 0.0, dur: 0.26 },
              { note: 349.23, time: 0.34, dur: 0.26 },
              { note: 440.00, time: 0.68, dur: 0.26 },
              { note: 587.33, time: 1.02, dur: 0.32 },
              { note: 440.00, time: 1.4, dur: 0.26 },
              { note: 349.23, time: 1.74, dur: 0.26 },
              { note: 329.63, time: 2.08, dur: 0.26 },
              { note: 349.23, time: 2.42, dur: 0.35 },
            ],
          },
          {
            chord: [82.41, 164.81, 207.65, 246.94, 329.63], // E7
            bass: 41.20, // E1
            filterFreq: 1400,
            melody: [
              { note: 329.63, time: 0.0, dur: 0.26 },
              { note: 415.30, time: 0.34, dur: 0.26 },
              { note: 493.88, time: 0.68, dur: 0.26 },
              { note: 659.25, time: 1.02, dur: 0.35 },
              { note: 493.88, time: 1.4, dur: 0.26 },
              { note: 415.30, time: 1.74, dur: 0.26 },
              { note: 369.99, time: 2.08, dur: 0.26 },
              { note: 415.30, time: 2.42, dur: 0.4 },
            ],
          },
        ],
      },
      5: {
        // Astral Study: Warm meditative pentatonic focus pads + gentle glass celesta
        barDuration: 4.2,
        oscType: 'sine',
        leadType: 'sine',
        bars: [
          {
            chord: [220.0, 261.63, 329.63, 392.0], // Am7
            bass: 55.0,
            filterFreq: 780,
            melody: [
              { note: 523.25, time: 0.25, dur: 0.9 },
              { note: 659.25, time: 1.5, dur: 1.0 },
              { note: 783.99, time: 2.8, dur: 1.1 },
            ],
          },
          {
            chord: [174.61, 220.0, 261.63, 329.63], // Fmaj7
            bass: 43.65,
            filterFreq: 740,
            melody: [
              { note: 659.25, time: 0.3, dur: 0.95 },
              { note: 587.33, time: 1.7, dur: 0.9 },
              { note: 523.25, time: 2.9, dur: 1.1 },
            ],
          },
          {
            chord: [196.0, 246.94, 293.66, 392.0], // G6
            bass: 49.0,
            filterFreq: 820,
            melody: [
              { note: 587.33, time: 0.3, dur: 0.95 },
              { note: 783.99, time: 1.65, dur: 1.0 },
              { note: 659.25, time: 2.95, dur: 1.0 },
            ],
          },
          {
            chord: [164.81, 220.0, 246.94, 329.63], // Em7add4
            bass: 41.2,
            filterFreq: 760,
            melody: [
              { note: 493.88, time: 0.35, dur: 1.0 },
              { note: 587.33, time: 1.8, dur: 0.95 },
              { note: 659.25, time: 3.0, dur: 1.0 },
            ],
          },
        ],
      },
    };

    const currentThemeData = chapterThemes[targetChapter] || chapterThemes[1];
    let barIndex = 0;

    const scheduleBar = () => {
      if (!this.ctx || this.isMuted || !this.isBgmPlaying || this.currentPlayingChapter !== targetChapter || !this.bgmMasterGain) {
        return;
      }

      const bar = currentThemeData.bars[barIndex % currentThemeData.bars.length];
      barIndex++;
      const now = this.ctx.currentTime;
      const barDuration = currentThemeData.barDuration;

      // 1. Bass voice
      try {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = targetChapter === 3 ? 'sine' : 'triangle';
        bassOsc.frequency.setValueAtTime(bar.bass, now);

        bassGain.gain.setValueAtTime(0, now);
        bassGain.gain.linearRampToValueAtTime(0.4, now + 0.08);
        bassGain.gain.setValueAtTime(0.35, now + barDuration - 0.2);
        bassGain.gain.linearRampToValueAtTime(0.001, now + barDuration);

        bassOsc.connect(bassGain);
        bassGain.connect(this.bgmMasterGain);
        bassOsc.start(now);
        bassOsc.stop(now + barDuration);
        this.activeBgmOscillators.push(bassOsc);
      } catch {
        // Fallback
      }

      // 2. Harmonic Pad Chords
      bar.chord.forEach((freq, idx) => {
        if (!this.ctx || !this.bgmMasterGain) return;
        try {
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();

          osc.type = currentThemeData.oscType;
          osc.frequency.setValueAtTime(freq, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(bar.filterFreq * 0.8, now);
          filter.frequency.linearRampToValueAtTime(bar.filterFreq * 1.25, now + barDuration * 0.5);
          filter.frequency.linearRampToValueAtTime(bar.filterFreq * 0.8, now + barDuration);

          const basePadGain = 0.12 / Math.sqrt(bar.chord.length);
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(basePadGain, now + 0.4);
          gain.gain.setValueAtTime(basePadGain * 0.85, now + barDuration - 0.3);
          gain.gain.linearRampToValueAtTime(0.001, now + barDuration);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.bgmMasterGain);

          osc.start(now);
          osc.stop(now + barDuration);
          this.activeBgmOscillators.push(osc);
        } catch {
          // Fallback
        }
      });

      // 3. Thematic Lead / Arpeggiator Melody
      bar.melody.forEach(({ note, time, dur }) => {
        if (!this.ctx || !this.bgmMasterGain) return;
        try {
          const start = now + time;
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();

          osc.type = currentThemeData.leadType;
          osc.frequency.setValueAtTime(note, start);

          filter.type = targetChapter === 2 ? 'bandpass' : 'lowpass';
          filter.frequency.setValueAtTime(targetChapter === 2 ? note : 2200, start);

          gain.gain.setValueAtTime(0, start);
          gain.gain.linearRampToValueAtTime(0.22, start + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.bgmMasterGain);

          osc.start(start);
          osc.stop(start + dur);
          this.activeBgmOscillators.push(osc);
        } catch {
          // Fallback
        }
      });

      // 4. Unique Land-Specific Ambient Soundscapes
      try {
        if (targetChapter === 1) {
          // Chapter 1: Thung Lũng Số Thực - Mountain Valley Breeze & Crystal Wind Chimes
          const chimes = [1760.0, 2093.0, 2637.02, 3135.96];
          const chimeOffsets = [0.6, 1.9, 2.7];
          chimeOffsets.forEach((tOffset, i) => {
            if (!this.ctx || !this.bgmMasterGain) return;
            const chimeOsc = this.ctx.createOscillator();
            const chimeGain = this.ctx.createGain();
            const chimeFreq = chimes[(barIndex + i) % chimes.length];
            chimeOsc.type = 'sine';
            chimeOsc.frequency.setValueAtTime(chimeFreq, now + tOffset);
            chimeGain.gain.setValueAtTime(0, now + tOffset);
            chimeGain.gain.linearRampToValueAtTime(0.06, now + tOffset + 0.02);
            chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + tOffset + 0.65);
            chimeOsc.connect(chimeGain);
            chimeGain.connect(this.bgmMasterGain);
            chimeOsc.start(now + tOffset);
            chimeOsc.stop(now + tOffset + 0.65);
            this.activeBgmOscillators.push(chimeOsc);
          });
        } else if (targetChapter === 2) {
          // Chapter 2: Đảo Góc Kỳ Bí - Celestial Wind & Resonant Ancient Metallic Bell/Bowl
          const bowlOsc1 = this.ctx.createOscillator();
          const bowlOsc2 = this.ctx.createOscillator();
          const bowlGain = this.ctx.createGain();
          bowlOsc1.type = 'sine';
          bowlOsc2.type = 'sine';
          bowlOsc1.frequency.setValueAtTime(432, now + 0.4);
          bowlOsc2.frequency.setValueAtTime(866, now + 0.4); // subtle detune
          bowlGain.gain.setValueAtTime(0, now + 0.4);
          bowlGain.gain.linearRampToValueAtTime(0.07, now + 0.8);
          bowlGain.gain.exponentialRampToValueAtTime(0.0001, now + barDuration);
          bowlOsc1.connect(bowlGain);
          bowlOsc2.connect(bowlGain);
          bowlGain.connect(this.bgmMasterGain);
          bowlOsc1.start(now + 0.4);
          bowlOsc2.start(now + 0.4);
          bowlOsc1.stop(now + barDuration);
          bowlOsc2.stop(now + barDuration);
          this.activeBgmOscillators.push(bowlOsc1, bowlOsc2);
        } else if (targetChapter === 3) {
          // Chapter 3: Đầm Lầy Tỉ Lệ - Water Droplets, Mystical Swamp Insects & Slow Gear Ticks
          // Water droplets (plink downwards)
          [0.5, 1.8].forEach((dropTime) => {
            if (!this.ctx || !this.bgmMasterGain) return;
            const dropOsc = this.ctx.createOscillator();
            const dropGain = this.ctx.createGain();
            dropOsc.type = 'sine';
            dropOsc.frequency.setValueAtTime(1750, now + dropTime);
            dropOsc.frequency.exponentialRampToValueAtTime(780, now + dropTime + 0.08);
            dropGain.gain.setValueAtTime(0.12, now + dropTime);
            dropGain.gain.exponentialRampToValueAtTime(0.0001, now + dropTime + 0.08);
            dropOsc.connect(dropGain);
            dropGain.connect(this.bgmMasterGain);
            dropOsc.start(now + dropTime);
            dropOsc.stop(now + dropTime + 0.08);
            this.activeBgmOscillators.push(dropOsc);
          });
          // Gear tick
          const gearOsc = this.ctx.createOscillator();
          const gearGain = this.ctx.createGain();
          gearOsc.type = 'triangle';
          gearOsc.frequency.setValueAtTime(95, now + 1.2);
          gearOsc.frequency.exponentialRampToValueAtTime(40, now + 1.28);
          gearGain.gain.setValueAtTime(0.08, now + 1.2);
          gearGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.28);
          gearOsc.connect(gearGain);
          gearGain.connect(this.bgmMasterGain);
          gearOsc.start(now + 1.2);
          gearOsc.stop(now + 1.28);
          this.activeBgmOscillators.push(gearOsc);
        } else if (targetChapter === 4) {
          // Chapter 4: Thị Trấn Đa Thức - Ancient Library Reverb & Arcane Knowledge Resonance
          const droneOsc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const droneGain = this.ctx.createGain();
          droneOsc.type = 'sawtooth';
          droneOsc.frequency.setValueAtTime(110, now); // A2
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(320, now);
          filter.frequency.linearRampToValueAtTime(540, now + barDuration * 0.5);
          filter.frequency.linearRampToValueAtTime(320, now + barDuration);
          droneGain.gain.setValueAtTime(0, now);
          droneGain.gain.linearRampToValueAtTime(0.06, now + 0.5);
          droneGain.gain.setValueAtTime(0.05, now + barDuration - 0.4);
          droneGain.gain.linearRampToValueAtTime(0.0001, now + barDuration);
          droneOsc.connect(filter);
          filter.connect(droneGain);
          droneGain.connect(this.bgmMasterGain);
          droneOsc.start(now);
          droneOsc.stop(now + barDuration);
          this.activeBgmOscillators.push(droneOsc);
        } else if (targetChapter === 5) {
          // Astral Study: Soft celestial shimmer harmonic overtone
          const shimmerFreqs = [880.0, 1046.5, 1318.51];
          const shimmerOsc = this.ctx.createOscillator();
          const shimmerGain = this.ctx.createGain();
          shimmerOsc.type = 'sine';
          shimmerOsc.frequency.setValueAtTime(shimmerFreqs[barIndex % shimmerFreqs.length], now + 0.6);
          shimmerGain.gain.setValueAtTime(0, now + 0.6);
          shimmerGain.gain.linearRampToValueAtTime(0.045, now + 1.4);
          shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + barDuration);
          shimmerOsc.connect(shimmerGain);
          shimmerGain.connect(this.bgmMasterGain);
          shimmerOsc.start(now + 0.6);
          shimmerOsc.stop(now + barDuration);
          this.activeBgmOscillators.push(shimmerOsc);
        }
      } catch {
        // Fallback
      }

      // Clean up finished oscillators periodically to avoid memory growth
      this.activeBgmOscillators = this.activeBgmOscillators.filter((o) => {
        // Active if audioContext time is less than when it would stop
        return true;
      }).slice(-40);

      // Schedule next bar with exact millisecond timeout
      const nextDelayMs = Math.max(100, Math.floor((barDuration - 0.05) * 1000));
      this.bgmLoopTimer = window.setTimeout(scheduleBar, nextDelayMs);
    };

    // Immediately trigger the first bar
    scheduleBar();
  }

  public stopBGM(fullStop: boolean = true) {
    if (fullStop) {
      this.isBgmPlaying = false;
      this.currentPlayingChapter = null;
    }
    if (this.bgmLoopTimer !== null) {
      window.clearTimeout(this.bgmLoopTimer);
      this.bgmLoopTimer = null;
    }
    if (this.bgmMasterGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.bgmMasterGain.gain.setValueAtTime(this.bgmMasterGain.gain.value, now);
        this.bgmMasterGain.gain.linearRampToValueAtTime(0.0001, now + 0.06);
      } catch {
        // Fallback
      }
    }
    this.activeBgmOscillators.forEach((osc) => {
      try {
        osc.stop(this.ctx!.currentTime + 0.07);
        osc.disconnect();
      } catch {
        // Fallback
      }
    });
    this.activeBgmOscillators = [];
  }
}

export const sound = new SoundEngine();
