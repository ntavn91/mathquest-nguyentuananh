/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HeroClass } from '../types/game';
import { HERO_PORTRAITS_URI } from '../assets/svgArt';

export interface HeroPortraitMeta {
  image: string;
  classNameEn: string;
  auraColor: string;
  glowColor: string;
  accentBorder: string;
  description: string;
}

export const HERO_PORTRAITS: Record<HeroClass, HeroPortraitMeta> = {
  knight: {
    image: HERO_PORTRAITS_URI.knight,
    classNameEn: 'Rogue Knight',
    auraColor: 'from-blue-600/30 to-cyan-400/20',
    glowColor: 'shadow-cyan-500/40',
    accentBorder: 'border-cyan-400',
    description: 'Steadfast steel armor and radiant blue shield built for resilience and endurance.',
  },
  mage: {
    image: HERO_PORTRAITS_URI.mage,
    classNameEn: 'Arcane Wizard',
    auraColor: 'from-purple-600/30 to-fuchsia-400/20',
    glowColor: 'shadow-purple-500/40',
    accentBorder: 'border-purple-400',
    description: 'Mystical arcane robes and enchanted staff commanding extra time and clarity.',
  },
  light_monk: {
    image: HERO_PORTRAITS_URI.light_monk,
    classNameEn: 'High Priest',
    auraColor: 'from-amber-600/30 to-yellow-400/20',
    glowColor: 'shadow-amber-500/40',
    accentBorder: 'border-amber-400',
    description: 'Solar aura of fortune granting three destiny cards and heightened light draws.',
  },
};
