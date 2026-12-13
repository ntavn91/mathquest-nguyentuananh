/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HeroClass } from '../types/game';
import chapter1CrystalValleyImg from './images/chapter1_crystal_valley_1797042333874.jpg';
import chapter2AbandonedCityImg from './images/chapter2_abandoned_city_1797042333173.jpg';
import chapter3WhisperingSwampImg from './images/chapter3_whispering_swamp_1797042333725.jpg';
import chapter4GoldenLabyrinthImg from './images/chapter4_golden_labyrinth_1797042333620.jpg';

// Helper to convert SVG template string to clean URL-encoded data URI for <img> or CSS background
export function svgToDataUri(svg: string): string {
  const cleanSvg = svg.trim().replace(/\s+/g, ' ');
  // encodeURIComponent leaves single quotes (') unencoded, which breaks CSS url('...')
  const encoded = encodeURIComponent(cleanSvg).replace(/'/g, '%27');
  return `data:image/svg+xml;utf8,${encoded}`;
}

// --------------------------------------------------------------------------
// 1. GAME COVER BANNER SVG (Bìa game Hành Trình Tri Thức)
// --------------------------------------------------------------------------
export const GAME_COVER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="100%" height="100%">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a0f1d"/>
      <stop offset="45%" stop-color="#141130"/>
      <stop offset="75%" stop-color="#210e3d"/>
      <stop offset="100%" stop-color="#0b172a"/>
    </linearGradient>
    <radialGradient id="portalGlow" cx="50%" cy="45%" r="45%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.8"/>
      <stop offset="25%" stop-color="#a855f7" stop-opacity="0.5"/>
      <stop offset="60%" stop-color="#3b82f6" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="#0a0f1d" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="goldBeam" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.9"/>
      <stop offset="30%" stop-color="#f59e0b" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#a855f7" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="mountainGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#281747" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#0d1424" stop-opacity="1"/>
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- Sky & Nebula -->
  <rect width="1200" height="630" fill="url(#bgGrad)"/>
  <circle cx="600" cy="280" r="320" fill="url(#portalGlow)"/>

  <!-- Celestial Constellation Stars & Sparkles -->
  <g fill="#ffffff" opacity="0.6">
    <circle cx="150" cy="80" r="2"/><circle cx="280" cy="140" r="1.5"/><circle cx="420" cy="90" r="2.5"/>
    <circle cx="780" cy="70" r="2"/><circle cx="950" cy="130" r="3"/><circle cx="1080" cy="90" r="1.5"/>
    <circle cx="180" cy="220" r="1.5"/><circle cx="1020" cy="210" r="2"/><circle cx="600" cy="60" r="3"/>
  </g>

  <!-- Giant Runic Mathematical Arc in Sky -->
  <g stroke="#eab308" stroke-width="2" fill="none" opacity="0.5" filter="url(#glow)">
    <circle cx="600" cy="280" r="220" stroke-dasharray="14 10"/>
    <circle cx="600" cy="280" r="180" stroke-dasharray="6 6"/>
    <polygon points="600,80 773,380 427,380" stroke="#38bdf8" stroke-width="1.5" opacity="0.4"/>
    <polygon points="600,480 773,180 427,180" stroke="#c084fc" stroke-width="1.5" opacity="0.4"/>
  </g>

  <!-- Floating Golden Mathematical Symbols (Standard LaTeX notation) -->
  <g fill="#fbbf24" font-family="'Times New Roman', Times, serif" font-weight="bold" font-size="28" opacity="0.9" filter="url(#glow)" text-anchor="middle">
    <text x="600" y="110">∞</text>
    <text x="460" y="190">π</text>
    <!-- \\sqrt{x} with radical sign and vinculum bar -->
    <g transform="translate(720, 168)" text-anchor="start">
      <path d="M0,16 L6,24 L14,2 L38,2" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
      <text x="17" y="20" fill="#fbbf24" font-style="italic" font-size="24">x</text>
    </g>
    <text x="390" y="300">∑</text>
    <text x="810" y="300">∫</text>
    <text x="490" y="400">Δ = b² - 4ac</text>
    <text x="730" y="400"><tspan font-style="italic">P</tspan>(<tspan font-style="italic">x</tspan>)</text>
    <text x="600" y="460"><tspan font-style="italic">y</tspan> = <tspan font-style="italic">kx</tspan> (<tspan font-style="italic">k</tspan> ≠ 0)</text>
  </g>

  <!-- Distant Crystal Peaks -->
  <polygon points="0,520 180,360 380,520 540,390 700,520 880,350 1080,490 1200,410 1200,630 0,630" fill="url(#mountainGrad)"/>

  <!-- Portal Central Light Pillar -->
  <polygon points="560,0 640,0 690,630 510,630" fill="url(#goldBeam)" opacity="0.6"/>

  <!-- Ancient Twin Runic Monoliths -->
  <polygon points="340,240 370,220 390,560 320,560" fill="#131b2e" stroke="#38bdf8" stroke-width="2"/>
  <polygon points="860,240 830,220 810,560 880,560" fill="#131b2e" stroke="#38bdf8" stroke-width="2"/>
  <!-- Glowing Monolith Runes -->
  <line x1="355" y1="280" x2="355" y2="480" stroke="#38bdf8" stroke-width="3" stroke-dasharray="12 8" filter="url(#glow)"/>
  <line x1="845" y1="280" x2="845" y2="480" stroke="#f59e0b" stroke-width="3" stroke-dasharray="12 8" filter="url(#glow)"/>

  <!-- Foreground Knowledge Dais / Altar -->
  <polygon points="280,630 420,530 780,530 920,630" fill="#0f172a" stroke="#a855f7" stroke-width="3"/>
  <polygon points="460,530 540,490 660,490 740,530" fill="#1e1b4b" stroke="#f59e0b" stroke-width="2"/>

  <!-- Floating Crystal of Knowledge atop Altar -->
  <polygon points="600,400 630,460 600,510 570,460" fill="#38bdf8" opacity="0.9" filter="url(#glow)"/>
  <polygon points="600,400 630,460 600,480" fill="#bae6fd" opacity="0.95"/>
</svg>
`;

// --------------------------------------------------------------------------
// 2. HERO PORTRAIT: KNIGHT (Hiệp sĩ Thép Lam)
// --------------------------------------------------------------------------
export const KNIGHT_PORTRAIT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%">
  <defs>
    <radialGradient id="kBg" cx="50%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="50%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
    <linearGradient id="armorSteel" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="35%" stop-color="#94a3b8"/>
      <stop offset="70%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
    <linearGradient id="cyanGleam" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#06b6d4"/>
    </linearGradient>
    <linearGradient id="goldTrim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
    <filter id="kGlow">
      <feGaussianBlur stdDeviation="4" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="400" height="400" fill="url(#kBg)"/>

  <!-- Hexagonal Geometric Defense Shield Matrix -->
  <g stroke="#38bdf8" stroke-width="1.5" fill="none" opacity="0.35" filter="url(#kGlow)">
    <polygon points="200,30 330,105 330,255 200,330 70,255 70,105"/>
    <polygon points="200,60 300,120 300,240 200,300 100,240 100,120"/>
    <line x1="200" y1="30" x2="200" y2="330"/>
    <line x1="70" y1="180" x2="330" y2="180"/>
  </g>

  <!-- Azure Cloak Behind Shoulders -->
  <path d="M100 240 L60 390 L340 390 L300 240 Z" fill="#1e3a8a" opacity="0.85"/>

  <!-- Left & Right Heavy Pauldrons (Giáp vai) -->
  <path d="M70 240 C60 210 100 180 140 195 L150 270 C100 280 80 260 70 240 Z" fill="url(#armorSteel)" stroke="url(#goldTrim)" stroke-width="2.5"/>
  <path d="M330 240 C340 210 300 180 260 195 L250 270 C300 280 320 260 330 240 Z" fill="url(#armorSteel)" stroke="url(#goldTrim)" stroke-width="2.5"/>

  <!-- Chestplate (Giáp ngực thép lam) -->
  <path d="M130 210 L200 230 L270 210 L280 370 L120 370 Z" fill="url(#armorSteel)" stroke="#38bdf8" stroke-width="2"/>
  <path d="M200 230 L200 370" stroke="url(#goldTrim)" stroke-width="3"/>
  <!-- Golden Math Crest on Chest (Radical + Shield) -->
  <circle cx="200" cy="290" r="26" fill="#0f172a" stroke="url(#goldTrim)" stroke-width="2.5"/>
  <path d="M188 292 L194 300 L204 278 L214 278" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#kGlow)"/>

  <!-- Neck Guard (Gorget) -->
  <polygon points="160,195 240,195 225,225 175,225" fill="#334155" stroke="url(#goldTrim)" stroke-width="1.5"/>

  <!-- Knight Great Helmet (Nón giáp hiệp sĩ) -->
  <path d="M150 140 C150 70 250 70 250 140 L245 200 C230 215 170 215 155 200 Z" fill="url(#armorSteel)" stroke="url(#goldTrim)" stroke-width="3"/>

  <!-- Helmet Center Ridge & Winged Crest -->
  <path d="M200 65 L205 170 L195 170 Z" fill="url(#goldTrim)"/>
  <path d="M190 60 C170 30 160 20 140 30 C155 45 175 55 190 65 Z" fill="#38bdf8" filter="url(#kGlow)"/>
  <path d="M210 60 C230 30 240 20 260 30 C245 45 225 55 210 65 Z" fill="#38bdf8" filter="url(#kGlow)"/>

  <!-- Glowing Cyan Visor T-Slit (Khe mắt giáp phát sáng) -->
  <path d="M165 140 L235 140 L235 148 L206 148 L206 178 L194 178 L194 148 L165 148 Z" fill="#0369a1"/>
  <path d="M168 142 L232 142 L232 146 L204 146 L204 175 L196 175 L196 146 L168 146 Z" fill="url(#cyanGleam)" filter="url(#kGlow)"/>

  <!-- Glowing Sword Edge (Thanh kiếm bên hông) -->
  <polygon points="310,120 318,110 326,380 305,380" fill="url(#armorSteel)" stroke="#38bdf8" stroke-width="1.5"/>
  <line x1="318" y1="110" x2="318" y2="380" stroke="#bae6fd" stroke-width="2" filter="url(#kGlow)"/>
</svg>
`;

// --------------------------------------------------------------------------
// 3. HERO PORTRAIT: MAGE (Pháp sư Ma Trận)
// --------------------------------------------------------------------------
export const MAGE_PORTRAIT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%">
  <defs>
    <radialGradient id="mBg" cx="50%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#3b0764"/>
      <stop offset="50%" stop-color="#1e0836"/>
      <stop offset="100%" stop-color="#090214"/>
    </radialGradient>
    <linearGradient id="robePurple" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9333ea"/>
      <stop offset="50%" stop-color="#6b21a8"/>
      <stop offset="100%" stop-color="#3b0764"/>
    </linearGradient>
    <linearGradient id="arcaneRays" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f472b6"/>
      <stop offset="50%" stop-color="#c084fc"/>
      <stop offset="100%" stop-color="#818cf8"/>
    </linearGradient>
    <filter id="mGlow">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="400" height="400" fill="url(#mBg)"/>

  <!-- Magic Matrix Arcane Ring with Runes -->
  <g stroke="url(#arcaneRays)" stroke-width="2" fill="none" opacity="0.45" filter="url(#mGlow)">
    <circle cx="200" cy="200" r="160" stroke-dasharray="8 6"/>
    <circle cx="200" cy="200" r="135" stroke-dasharray="14 10"/>
    <polygon points="200,45 335,275 65,275" stroke="#e879f9" stroke-width="1.5"/>
    <polygon points="200,355 335,125 65,125" stroke="#a855f7" stroke-width="1.5"/>
  </g>

  <!-- Floating Arcane Mathematical Symbols around Mage (LaTeX typography) -->
  <g fill="#f0abfc" font-family="'Times New Roman', serif" font-weight="bold" font-size="16" opacity="0.9" filter="url(#mGlow)" text-anchor="middle">
    <text x="70" y="110"><tspan font-style="italic">x</tspan>²</text>
    <text x="330" y="110">∫</text>
    <text x="60" y="270">α</text>
    <text x="340" y="270">β</text>
    <text x="200" y="380"><tspan font-style="italic">f</tspan>(<tspan font-style="italic">x</tspan>) ∈ ℝ</text>
  </g>

  <!-- Flowing Violet Robes -->
  <path d="M90 260 L40 400 L360 400 L310 260 Z" fill="url(#robePurple)" stroke="#c084fc" stroke-width="2"/>
  <!-- Golden Mantle Collar -->
  <path d="M140 220 L200 280 L260 220 L200 370 Z" fill="#4c1d95" stroke="#fbbf24" stroke-width="2"/>

  <!-- Mystic Amulet -->
  <circle cx="200" cy="280" r="14" fill="#a855f7" stroke="#fef08a" stroke-width="2" filter="url(#mGlow)"/>

  <!-- Archmage Pointed Cowl / Hood (Mũ trùm pháp sư) -->
  <path d="M130 180 C130 90 160 40 200 20 C240 40 270 90 270 180 C250 230 150 230 130 180 Z" fill="#581c87" stroke="#c084fc" stroke-width="3"/>

  <!-- Hood Interior Shadow -->
  <path d="M145 175 C145 110 170 85 200 85 C230 85 255 110 255 175 C240 215 160 215 145 175 Z" fill="#1e0b36"/>

  <!-- Mysterious Glowing Eyes of Wisdom -->
  <ellipse cx="178" cy="155" rx="9" ry="4" fill="#f472b6" filter="url(#mGlow)"/>
  <ellipse cx="222" cy="155" rx="9" ry="4" fill="#f472b6" filter="url(#mGlow)"/>
  <circle cx="178" cy="155" r="2.5" fill="#ffffff"/>
  <circle cx="222" cy="155" r="2.5" fill="#ffffff"/>

  <!-- Arcane Crystal Staff on Right Side (Trượng phép) -->
  <line x1="315" y1="90" x2="315" y2="400" stroke="#78350f" stroke-width="8" stroke-linecap="round"/>
  <!-- Floating Crystal Staff Head -->
  <polygon points="315,35 335,70 315,100 295,70" fill="#f43f5e" stroke="#fbcfe8" stroke-width="2" filter="url(#mGlow)"/>
  <!-- Magic Rings Orbiting Staff -->
  <ellipse cx="315" cy="70" rx="30" ry="10" stroke="#38bdf8" stroke-width="2" fill="none" transform="rotate(-25 315 70)" filter="url(#mGlow)"/>
</svg>
`;

// --------------------------------------------------------------------------
// 4. HERO PORTRAIT: LIGHT MONK (Tu sĩ Ánh Sáng)
// --------------------------------------------------------------------------
export const MONK_PORTRAIT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%">
  <defs>
    <radialGradient id="lBg" cx="50%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="45%" stop-color="#2d1505"/>
      <stop offset="100%" stop-color="#0c0702"/>
    </radialGradient>
    <linearGradient id="sunGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
    <linearGradient id="whiteRobe" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="60%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <filter id="lGlow">
      <feGaussianBlur stdDeviation="6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="400" height="400" fill="url(#lBg)"/>

  <!-- Radiant 16-Spoke Solar Halo (Hào quang mặt trời) -->
  <g stroke="url(#sunGold)" stroke-width="2" opacity="0.6" filter="url(#lGlow)">
    <circle cx="200" cy="150" r="110" fill="none" stroke-dasharray="6 6"/>
    <circle cx="200" cy="150" r="130" fill="none" stroke-width="1.5"/>
    <!-- 8 Sunburst Rays -->
    <line x1="200" y1="10" x2="200" y2="40" stroke-width="3"/>
    <line x1="200" y1="260" x2="200" y2="290" stroke-width="3"/>
    <line x1="60" y1="150" x2="90" y2="150" stroke-width="3"/>
    <line x1="310" y1="150" x2="340" y2="150" stroke-width="3"/>
    <line x1="100" y1="50" x2="125" y2="75" stroke-width="3"/>
    <line x1="275" y1="225" x2="300" y2="250" stroke-width="3"/>
    <line x1="300" y1="50" x2="275" y2="75" stroke-width="3"/>
    <line x1="125" y1="225" x2="100" y2="250" stroke-width="3"/>
  </g>

  <!-- Pure White & Gold Vestments (Pháp y trắng vàng) -->
  <path d="M100 240 L50 400 L350 400 L300 240 Z" fill="url(#whiteRobe)" stroke="url(#sunGold)" stroke-width="3"/>
  <!-- Golden Solar Stole (Khăn choàng vàng) -->
  <path d="M140 230 L160 400 L185 400 L165 240 Z" fill="url(#sunGold)"/>
  <path d="M260 230 L240 400 L215 400 L235 240 Z" fill="url(#sunGold)"/>

  <!-- Monk Sacred Cowl / Hood (Mũ tu sĩ) -->
  <path d="M140 180 C135 90 160 50 200 50 C240 50 265 90 260 180 C245 220 155 220 140 180 Z" fill="url(#whiteRobe)" stroke="url(#sunGold)" stroke-width="2.5"/>

  <!-- Serene Enlightened Face -->
  <path d="M160 140 C160 110 180 95 200 95 C220 95 240 110 240 140 C240 180 220 200 200 200 C180 200 160 180 160 140 Z" fill="#fcd34d" opacity="0.3"/>

  <!-- Divine Third-Eye Sun Amulet -->
  <circle cx="200" cy="130" r="5" fill="#fef08a" filter="url(#lGlow)"/>

  <!-- Gentle Closed/Serene Eyes -->
  <path d="M175 145 Q185 152 195 145" fill="none" stroke="#d97706" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M205 145 Q215 152 225 145" fill="none" stroke="#d97706" stroke-width="2.5" stroke-linecap="round"/>

  <!-- Floating Golden Sun Orb between Praying Hands -->
  <g transform="translate(200, 310)">
    <circle cx="0" cy="0" r="32" fill="url(#sunGold)" filter="url(#lGlow)"/>
    <circle cx="0" cy="0" r="18" fill="#ffffff" opacity="0.8"/>
    <!-- Solar Rune in Core -->
    <polygon points="0,-12 4,-3 12,-3 6,3 8,12 0,6 -8,12 -6,3 -12,-3 -4,-3" fill="#b45309"/>
  </g>
</svg>
`;

// --------------------------------------------------------------------------
// 5. BOSS 1: HỘ VỆ THẦN THẠCH (Chương 1 - Crystal Stone Golem)
// --------------------------------------------------------------------------
export const BOSS_GOLEM_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%">
  <defs>
    <radialGradient id="golemBg" cx="50%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#0c2533"/>
      <stop offset="60%" stop-color="#04121a"/>
      <stop offset="100%" stop-color="#010609"/>
    </radialGradient>
    <linearGradient id="crystalStone" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="50%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="cyanCore" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#67e8f9"/>
      <stop offset="50%" stop-color="#06b6d4"/>
      <stop offset="100%" stop-color="#0e7490"/>
    </linearGradient>
    <filter id="golemGlow">
      <feGaussianBlur stdDeviation="6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <rect width="400" height="400" fill="url(#golemBg)"/>

  <!-- Earth Fissures & Numeric Runes in Ground -->
  <g stroke="#06b6d4" stroke-width="2" opacity="0.4" fill="none" filter="url(#golemGlow)">
    <path d="M40 370 L120 340 L160 380 L240 340 L280 380 L360 350"/>
    <circle cx="200" cy="200" r="160" stroke-dasharray="12 8"/>
  </g>

  <!-- Floating Crystal Shards (Hạt tinh thể bay lơ lửng) -->
  <polygon points="60,120 80,100 90,130 70,140" fill="url(#cyanCore)" filter="url(#golemGlow)"/>
  <polygon points="330,110 350,90 355,125 335,135" fill="url(#cyanCore)" filter="url(#golemGlow)"/>
  <polygon points="70,260 90,240 85,280" fill="url(#cyanCore)"/>
  <polygon points="320,250 340,230 335,270" fill="url(#cyanCore)"/>

  <!-- Colossal Stone Shoulders & Torso (Thân đá golem) -->
  <polygon points="50,220 120,180 200,210 280,180 350,220 370,390 30,390" fill="url(#crystalStone)" stroke="#38bdf8" stroke-width="3"/>

  <!-- Glowing Numeric Inscriptions on Chest -->
  <g stroke="#22d3ee" stroke-width="3" fill="none" opacity="0.85" filter="url(#golemGlow)">
    <path d="M150 250 L165 280 L180 250"/>
    <path d="M220 250 L235 280 L250 250"/>
    <line x1="130" y1="320" x2="270" y2="320"/>
  </g>

  <!-- Glowing Heart Crystal Core (Trái tim số học) -->
  <polygon points="200,250 230,285 200,320 170,285" fill="url(#cyanCore)" stroke="#e0f2fe" stroke-width="2.5" filter="url(#golemGlow)"/>
  <!-- Radical Sign in Heart Core -->
  <path d="M190 285 L196 295 L206 270 L215 270" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Massive Golem Head & Jaw (Đầu golem đá) -->
  <polygon points="130,140 150,70 200,50 250,70 270,140 235,185 165,185" fill="#1e293b" stroke="#0ea5e9" stroke-width="3.5"/>

  <!-- Crystal Horns (Sừng tinh thể số thực) -->
  <polygon points="150,70 120,15 165,55" fill="url(#cyanCore)" filter="url(#golemGlow)"/>
  <polygon points="250,70 280,15 235,55" fill="url(#cyanCore)" filter="url(#golemGlow)"/>
  <polygon points="200,50 200,5 210,40" fill="#a5f3fc" filter="url(#golemGlow)"/>

  <!-- Glowing Slit Eyes (Mắt đá rực sáng) -->
  <polygon points="160,125 185,120 180,135 165,135" fill="#38bdf8" filter="url(#golemGlow)"/>
  <polygon points="240,125 215,120 220,135 235,135" fill="#38bdf8" filter="url(#golemGlow)"/>
</svg>
`;

// --------------------------------------------------------------------------
// 6. BOSS 2: THẦN GÓC (Chương 2 - Celestial Angle Guardian)
// --------------------------------------------------------------------------
export const BOSS_ANGLES_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%">
  <defs>
    <radialGradient id="anglesBg" cx="50%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#03456b"/>
      <stop offset="50%" stop-color="#0a1d33"/>
      <stop offset="100%" stop-color="#020912"/>
    </radialGradient>
    <linearGradient id="angleRays" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#6366f1"/>
    </linearGradient>
    <filter id="angleGlow">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <rect width="400" height="400" fill="url(#anglesBg)"/>

  <!-- Sacred Geometry: Intersecting Geometric Angles ($90^\circ, 180^\circ$, Parallel Lines) -->
  <g stroke="url(#angleRays)" stroke-width="2" fill="none" opacity="0.6" filter="url(#angleGlow)">
    <circle cx="200" cy="180" r="140" stroke-dasharray="8 6"/>
    <!-- Coordinate / Compass Grid -->
    <line x1="200" y1="20" x2="200" y2="340" stroke-width="2.5"/>
    <line x1="40" y1="180" x2="360" y2="180" stroke-width="2.5"/>
    <!-- 45-degree angle lines -->
    <line x1="80" y1="60" x2="320" y2="300" stroke-dasharray="6 4"/>
    <line x1="320" y1="60" x2="80" y2="300" stroke-dasharray="6 4"/>
    <!-- 90 Degree Angle Arc Square -->
    <rect x="200" y="155" width="25" height="25" stroke="#f59e0b" stroke-width="2"/>
    <circle cx="212" cy="167" r="2" fill="#f59e0b"/>
  </g>

  <!-- Light-Beam Angel Wings (Đôi cánh tia sáng góc đối đỉnh) -->
  <g fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.75" filter="url(#angleGlow)">
    <!-- Left Wing Rays -->
    <path d="M160 170 L20 70 M160 180 L20 120 M160 190 L30 180 M160 200 L50 240"/>
    <!-- Right Wing Rays -->
    <path d="M240 170 L380 70 M240 180 L380 120 M240 190 L370 180 M240 200 L350 240"/>
  </g>

  <!-- Celestial Angel Body & Robes -->
  <path d="M130 240 L70 400 L330 400 L270 240 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
  <path d="M160 230 L200 280 L240 230 L200 380 Z" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>

  <!-- Celestial Angle Mask / Helmet -->
  <polygon points="160,150 200,80 240,150 200,210" fill="#f8fafc" stroke="#38bdf8" stroke-width="3"/>
  <polygon points="180,140 200,105 220,140 200,175" fill="#0284c7" filter="url(#angleGlow)"/>

  <!-- Golden Crown of Angles (Vương miện đo góc) -->
  <path d="M150 110 L170 60 L200 90 L230 60 L250 110 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="2" filter="url(#angleGlow)"/>

  <!-- Giant Golden Compass in Hand -->
  <g transform="translate(200, 270)" filter="url(#angleGlow)">
    <circle cx="0" cy="0" r="12" fill="#f59e0b"/>
    <line x1="0" y1="0" x2="-40" y2="70" stroke="#fef08a" stroke-width="4" stroke-linecap="round"/>
    <line x1="0" y1="0" x2="40" y2="70" stroke="#fef08a" stroke-width="4" stroke-linecap="round"/>
    <path d="M-22 38 Q0 48 22 38" fill="none" stroke="#38bdf8" stroke-width="3"/>
  </g>
</svg>
`;

// --------------------------------------------------------------------------
// 7. BOSS 3: KẺ GÁC CÂN (Chương 3 - Ancient Keeper of Balance Scales)
// --------------------------------------------------------------------------
export const BOSS_SCALE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%">
  <defs>
    <radialGradient id="scaleBg" cx="50%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#3b0764"/>
      <stop offset="50%" stop-color="#19062b"/>
      <stop offset="100%" stop-color="#090110"/>
    </radialGradient>
    <linearGradient id="goldScale" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#a16207"/>
    </linearGradient>
    <filter id="scaleGlow">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <rect width="400" height="400" fill="url(#scaleBg)"/>

  <!-- Swamp Mist Rings & Luminous Spores -->
  <g stroke="#c084fc" stroke-width="1.5" fill="none" opacity="0.4" filter="url(#scaleGlow)">
    <circle cx="200" cy="180" r="150" stroke-dasharray="14 8"/>
    <circle cx="200" cy="180" r="120" stroke-dasharray="6 6"/>
  </g>

  <!-- Shrouded Ancient Hood & Robes -->
  <path d="M120 220 L50 400 L350 400 L280 220 Z" fill="#1e1035" stroke="#7e22ce" stroke-width="2.5"/>
  <path d="M130 170 C130 75 160 40 200 40 C240 40 270 75 270 170 C250 215 150 215 130 170 Z" fill="#2e1065" stroke="#a855f7" stroke-width="3"/>

  <!-- Shrouded Dark Void Face & Violet Eyes -->
  <path d="M150 160 C150 115 170 95 200 95 C230 95 250 115 250 160 C240 195 160 195 150 160 Z" fill="#090112"/>
  <circle cx="180" cy="145" r="5" fill="#e879f9" filter="url(#scaleGlow)"/>
  <circle cx="220" cy="145" r="5" fill="#e879f9" filter="url(#scaleGlow)"/>

  <!-- Giant Golden Beam Balance Scales (Bàn cân tỉ lệ thức khổng lồ) -->
  <g filter="url(#scaleGlow)">
    <!-- Central Balance Mast & Fulcrum -->
    <line x1="200" y1="90" x2="200" y2="280" stroke="url(#goldScale)" stroke-width="6"/>
    <circle cx="200" cy="100" r="16" fill="#4c1d95" stroke="url(#goldScale)" stroke-width="4"/>

    <!-- Horizontal Balance Beam -->
    <line x1="60" y1="120" x2="340" y2="120" stroke="url(#goldScale)" stroke-width="6" stroke-linecap="round"/>

    <!-- Left Scale Pan (Đĩa cân trái) -->
    <line x1="60" y1="120" x2="35" y2="190" stroke="url(#goldScale)" stroke-width="2"/>
    <line x1="60" y1="120" x2="85" y2="190" stroke="url(#goldScale)" stroke-width="2"/>
    <path d="M25 190 Q60 215 95 190 Z" fill="url(#goldScale)"/>
    <!-- Left Orb (Khối đại lượng y = kx) -->
    <circle cx="60" cy="175" r="16" fill="#38bdf8" opacity="0.9"/>
    <text x="60" y="180" fill="#ffffff" font-family="'Times New Roman', serif" font-size="13" font-style="italic" font-weight="bold" text-anchor="middle">y</text>

    <!-- Right Scale Pan (Đĩa cân phải) -->
    <line x1="340" y1="120" x2="315" y2="190" stroke="url(#goldScale)" stroke-width="2"/>
    <line x1="340" y1="120" x2="365" y2="190" stroke="url(#goldScale)" stroke-width="2"/>
    <path d="M305 190 Q340 215 375 190 Z" fill="url(#goldScale)"/>
    <!-- Right Orb (Khối đại lượng kx) -->
    <circle cx="340" cy="175" r="16" fill="#a855f7" opacity="0.9"/>
    <text x="340" y="180" fill="#ffffff" font-family="'Times New Roman', serif" font-size="13" font-style="italic" font-weight="bold" text-anchor="middle">kx</text>
  </g>
</svg>
`;

// --------------------------------------------------------------------------
// 8. BOSS 4: ĐẠI HIỀN TRIẾT (Chương 4 - Supreme Sage of Polynomials)
// --------------------------------------------------------------------------
export const BOSS_SAGE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%">
  <defs>
    <radialGradient id="sageBg" cx="50%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#451a03"/>
      <stop offset="50%" stop-color="#240c03"/>
      <stop offset="100%" stop-color="#0a0300"/>
    </radialGradient>
    <linearGradient id="sageGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
    <filter id="sageGlow">
      <feGaussianBlur stdDeviation="6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <rect width="400" height="400" fill="url(#sageBg)"/>

  <!-- Celestial Astrolabe Polynomial Halo (Vòng hoàng đạo tri thức đa thức) -->
  <g stroke="url(#sageGold)" stroke-width="2" fill="none" opacity="0.65" filter="url(#sageGlow)">
    <circle cx="200" cy="160" r="150" stroke-dasharray="10 8"/>
    <circle cx="200" cy="160" r="125" stroke-dasharray="4 4"/>
    <polygon points="200,10 330,235 70,235" stroke="#f59e0b" stroke-width="1.5"/>
    <polygon points="200,310 330,85 70,85" stroke="#38bdf8" stroke-width="1.5"/>
  </g>

  <!-- Flowing Scholar Robes (Áo thụng đại hiền triết) -->
  <path d="M100 240 L40 400 L360 400 L300 240 Z" fill="#311306" stroke="url(#sageGold)" stroke-width="3"/>
  <path d="M150 230 L200 300 L250 230 L200 400 Z" fill="#5b2108" stroke="url(#sageGold)" stroke-width="2"/>

  <!-- Grand Sage Head & Golden Laurel (Vương miện hiền triết) -->
  <ellipse cx="200" cy="130" rx="50" ry="60" fill="#fef3c7" opacity="0.3"/>
  <path d="M140 100 C140 50 170 30 200 30 C230 30 260 50 260 100 C250 130 150 130 140 100 Z" fill="#78350f" stroke="url(#sageGold)" stroke-width="2.5"/>

  <!-- Flowing Starlit Silver Hair & Beard (Râu tóc bạc ánh sao) -->
  <path d="M155 120 C140 160 150 250 200 270 C250 250 260 160 245 120 C230 170 170 170 155 120 Z" fill="#f8fafc" stroke="#e2e8f0" stroke-width="2"/>

  <!-- Glowing Eyes of Wisdom -->
  <circle cx="180" cy="115" r="4" fill="#fbbf24" filter="url(#sageGlow)"/>
  <circle cx="220" cy="115" r="4" fill="#fbbf24" filter="url(#sageGlow)"/>

  <!-- Floating Open Grimoire of Polynomials (Cuốn sách đa thức phát sáng) -->
  <g transform="translate(200, 310)" filter="url(#sageGlow)">
    <!-- Book Cover & Spine -->
    <path d="M-65 -25 L0 -10 L65 -25 L65 35 L0 45 L-65 35 Z" fill="#7c2d12" stroke="url(#sageGold)" stroke-width="3"/>
    <!-- Book Pages -->
    <path d="M-60 -20 Q-30 -10 0 -8 L0 40 Q-30 38 -60 30 Z" fill="#fef3c7"/>
    <path d="M60 -20 Q30 -10 0 -8 L0 40 Q30 38 60 30 Z" fill="#fef3c7"/>
    <!-- Polynomial Equation Glowing on Left Page (Standard LaTeX) -->
    <text x="-32" y="3" fill="#b45309" font-family="'Times New Roman', serif" font-size="10" font-weight="bold" font-style="italic" text-anchor="middle">P(x)</text>
    <text x="-32" y="16" fill="#b45309" font-family="'Times New Roman', serif" font-size="8.5" text-anchor="middle"><tspan font-style="italic">ax</tspan> + <tspan font-style="italic">b</tspan></text>
    <text x="-32" y="28" fill="#b45309" font-family="'Times New Roman', serif" font-size="7.5" text-anchor="middle">Δ = <tspan font-style="italic">b</tspan>² - 4<tspan font-style="italic">ac</tspan></text>
    <!-- Right Page (Standard LaTeX with stacked fraction x = -b/a) -->
    <text x="32" y="3" fill="#b45309" font-family="'Times New Roman', serif" font-size="10" font-weight="bold" text-anchor="middle"><tspan font-style="italic">ax</tspan>²</text>
    <!-- Stacked LaTeX Fraction x = -b/a -->
    <g transform="translate(14, 12)" fill="#b45309" font-family="'Times New Roman', serif">
      <text x="0" y="9" font-size="8.5"><tspan font-style="italic">x</tspan> = -</text>
      <!-- Numerator b -->
      <text x="21" y="5" font-size="7.5" font-style="italic" text-anchor="middle">b</text>
      <!-- Fraction Bar -->
      <line x1="16" y1="8" x2="26" y2="8" stroke="#b45309" stroke-width="0.8"/>
      <!-- Denominator a -->
      <text x="21" y="16" font-size="7.5" font-style="italic" text-anchor="middle">a</text>
    </g>
  </g>
</svg>
`;

// --------------------------------------------------------------------------
// 9. CHAPTER BACKGROUND SVGs (4 Vùng Đất)
// --------------------------------------------------------------------------
export const CHAPTER_1_BG_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="100%" height="100%">
  <defs>
    <linearGradient id="ch1Sky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#071b2f"/>
      <stop offset="35%" stop-color="#0c3859"/>
      <stop offset="70%" stop-color="#0369a1"/>
      <stop offset="100%" stop-color="#082f49"/>
    </linearGradient>
    <linearGradient id="cyanPeakGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="30%" stop-color="#0284c7"/>
      <stop offset="70%" stop-color="#075985"/>
      <stop offset="100%" stop-color="#082f49"/>
    </linearGradient>
    <linearGradient id="forePeakGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0ea5e9"/>
      <stop offset="40%" stop-color="#0369a1"/>
      <stop offset="100%" stop-color="#041f33"/>
    </linearGradient>
    <linearGradient id="waterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.9"/>
      <stop offset="50%" stop-color="#06b6d4" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#0c4a6e" stop-opacity="0.95"/>
    </linearGradient>
    <radialGradient id="portalDisc" cx="50%" cy="30%" r="40%">
      <stop offset="0%" stop-color="#a5f3fc" stop-opacity="0.8"/>
      <stop offset="30%" stop-color="#38bdf8" stop-opacity="0.5"/>
      <stop offset="70%" stop-color="#0284c7" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="#071b2f" stop-opacity="0"/>
    </radialGradient>
    <filter id="ch1Glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Sky Canvas -->
  <rect width="1200" height="630" fill="url(#ch1Sky)"/>
  <!-- Luminous Celestial Moon/Portal Disc -->
  <circle cx="600" cy="220" r="280" fill="url(#portalDisc)"/>

  <!-- Aurora Ribbons -->
  <path d="M0 160 Q300 80 600 150 T1200 130" stroke="#38bdf8" stroke-width="45" fill="none" opacity="0.25" filter="url(#ch1Glow)"/>
  <path d="M0 200 Q350 120 700 190 T1200 170" stroke="#22d3ee" stroke-width="30" fill="none" opacity="0.2" filter="url(#ch1Glow)"/>

  <!-- Floating Crystal Stars -->
  <g fill="#e0f2fe" opacity="0.8">
    <circle cx="120" cy="60" r="2.5"/><circle cx="280" cy="90" r="2"/><circle cx="450" cy="50" r="3"/>
    <circle cx="750" cy="70" r="2"/><circle cx="920" cy="50" r="3.5"/><circle cx="1080" cy="95" r="2"/>
    <circle cx="200" cy="140" r="2"/><circle cx="1020" cy="150" r="2.5"/><circle cx="600" cy="50" r="3"/>
  </g>

  <!-- Giant Distant Crystal Mountain Peaks -->
  <polygon points="0,520 160,260 340,480 500,220 700,470 900,240 1080,450 1200,320 1200,630 0,630" fill="url(#cyanPeakGrad)" opacity="0.85"/>

  <!-- Glowing Crystal Peaks Foreground -->
  <polygon points="0,580 120,400 280,560 440,360 620,540 820,350 1020,550 1200,390 1200,630 0,630" fill="url(#forePeakGrad)"/>

  <!-- Cascading Glowing Waterfalls of Light -->
  <rect x="490" y="360" width="18" height="270" fill="url(#waterGrad)" filter="url(#ch1Glow)"/>
  <rect x="810" y="350" width="16" height="280" fill="url(#waterGrad)" filter="url(#ch1Glow)"/>
  <!-- Pool of Light at bottom -->
  <ellipse cx="600" cy="610" rx="550" ry="80" fill="#0284c7" opacity="0.4" filter="url(#ch1Glow)"/>

  <!-- Floating Glowing Crystal Clusters -->
  <g filter="url(#ch1Glow)">
    <!-- Left Crystal Spire -->
    <polygon points="220,440 240,320 260,440 240,480" fill="#67e8f9" opacity="0.9"/>
    <polygon points="240,320 260,440 250,470" fill="#bae6fd" opacity="0.95"/>
    <!-- Right Crystal Spire -->
    <polygon points="980,430 1000,290 1025,430 1000,470" fill="#67e8f9" opacity="0.9"/>
    <polygon points="1000,290 1025,430 1015,460" fill="#bae6fd" opacity="0.95"/>
    <!-- Center Twin Crystals -->
    <polygon points="570,510 585,410 600,510 585,540" fill="#fef08a" opacity="0.9"/>
    <polygon points="610,500 625,390 640,500 625,530" fill="#38bdf8" opacity="0.9"/>
  </g>

  <!-- Glowing Mathematical Real Number Runes (Standard LaTeX Typography) -->
  <g fill="#fef08a" font-family="'Times New Roman', Times, serif" font-weight="bold" font-size="24" filter="url(#ch1Glow)" opacity="0.95">
    <!-- \\sqrt{2} with LaTeX radical and vinculum -->
    <g transform="translate(305, 218)">
      <path d="M0,16 L6,24 L14,2 L36,2" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-linecap="round"/>
      <text x="18" y="20" font-style="italic" font-size="22">2</text>
    </g>

    <!-- \\pi \\approx 3.14 -->
    <text x="500" y="170" text-anchor="middle">π ≈ 3.14</text>

    <!-- \\sqrt{5} with LaTeX radical and vinculum -->
    <g transform="translate(685, 158)">
      <path d="M0,16 L6,24 L14,2 L36,2" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-linecap="round"/>
      <text x="18" y="20" font-style="italic" font-size="22">5</text>
    </g>

    <!-- |x| \\ge 0 -->
    <text x="880" y="240" text-anchor="middle">|<tspan font-style="italic">x</tspan>| ≥ 0</text>

    <!-- -\\frac{3}{4} \\in \\mathbb{Q} (Stacked LaTeX fraction) -->
    <g transform="translate(160, 316)">
      <text x="0" y="24" font-size="26">-</text>
      <!-- Numerator 3 -->
      <text x="24" y="14" font-size="18" text-anchor="middle">3</text>
      <!-- Fraction bar -->
      <line x1="14" y1="20" x2="34" y2="20" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Denominator 4 -->
      <text x="24" y="36" font-size="18" text-anchor="middle">4</text>
      <text x="44" y="24" font-size="24"> ∈ ℚ</text>
    </g>

    <!-- x^2 = a (a \\ge 0) -->
    <text x="1000" y="330" text-anchor="middle"><tspan font-style="italic">x</tspan>² = <tspan font-style="italic">a</tspan> (<tspan font-style="italic">a</tspan> ≥ 0)</text>

    <!-- \\sqrt{a^2} = |a| -->
    <g transform="translate(530, 95)" text-anchor="start">
      <path d="M0,18 L6,26 L14,2 L52,2" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-linecap="round"/>
      <text x="18" y="22" font-style="italic" font-size="22">a²</text>
      <text x="58" y="22" font-size="24"> = |<tspan font-style="italic">a</tspan>|</text>
    </g>

    <!-- \\mathbb{R} -->
    <text x="600" y="60" text-anchor="middle" font-size="34">ℝ</text>
  </g>
</svg>
`;

export const CHAPTER_2_BG_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="100%" height="100%">
  <defs>
    <linearGradient id="ch2Sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0284c7"/>
      <stop offset="30%" stop-color="#38bdf8"/>
      <stop offset="65%" stop-color="#7dd3fc"/>
      <stop offset="100%" stop-color="#bae6fd"/>
    </linearGradient>
    <linearGradient id="sunBeam" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.85"/>
      <stop offset="40%" stop-color="#facc15" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="islandRock" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="35%" stop-color="#cbd5e1"/>
      <stop offset="70%" stop-color="#64748b"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
    <filter id="ch2Glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Sky Canvas -->
  <rect width="1200" height="630" fill="url(#ch2Sky)"/>

  <!-- Brilliant Radiant Sunburst at Top Center -->
  <circle cx="600" cy="40" r="140" fill="#fef08a" opacity="0.9" filter="url(#ch2Glow)"/>
  <circle cx="600" cy="40" r="70" fill="#ffffff" opacity="0.95"/>

  <!-- Volumetric Golden Sun Rays Radiating Across the Sky -->
  <g stroke="#fef08a" stroke-width="2" opacity="0.45">
    <line x1="600" y1="40" x2="0" y2="280" stroke-width="20" opacity="0.2"/>
    <line x1="600" y1="40" x2="200" y2="630" stroke-width="28" opacity="0.25"/>
    <line x1="600" y1="40" x2="450" y2="630" stroke-width="32" opacity="0.3"/>
    <line x1="600" y1="40" x2="600" y2="630" stroke-width="40" opacity="0.35"/>
    <line x1="600" y1="40" x2="750" y2="630" stroke-width="32" opacity="0.3"/>
    <line x1="600" y1="40" x2="1000" y2="630" stroke-width="28" opacity="0.25"/>
    <line x1="600" y1="40" x2="1200" y2="280" stroke-width="20" opacity="0.2"/>
  </g>

  <!-- Floating Sky Islands with Marble Cliffs -->
  <!-- Left Island -->
  <polygon points="60,420 220,340 380,410 240,510" fill="url(#islandRock)"/>
  <rect x="140" y="270" width="14" height="70" fill="#f8fafc" stroke="#94a3b8"/>
  <rect x="190" y="260" width="14" height="80" fill="#f8fafc" stroke="#94a3b8"/>
  <rect x="250" y="270" width="14" height="70" fill="#f8fafc" stroke="#94a3b8"/>
  <polygon points="120,270 200,220 280,270" fill="#e2e8f0" stroke="#f59e0b" stroke-width="2"/>

  <!-- Right Island -->
  <polygon points="820,410 980,340 1140,420 1000,510" fill="url(#islandRock)"/>
  <rect x="900" y="270" width="14" height="70" fill="#f8fafc" stroke="#94a3b8"/>
  <rect x="950" y="260" width="14" height="80" fill="#f8fafc" stroke="#94a3b8"/>
  <rect x="1010" y="270" width="14" height="70" fill="#f8fafc" stroke="#94a3b8"/>
  <polygon points="880,270 960,220 1040,270" fill="#e2e8f0" stroke="#f59e0b" stroke-width="2"/>

  <!-- Central Great Citadel Island -->
  <polygon points="400,380 600,280 800,380 600,510" fill="url(#islandRock)"/>
  <!-- Marble Colonnade Temple -->
  <rect x="480" y="220" width="16" height="70" fill="#ffffff" stroke="#94a3b8"/>
  <rect x="525" y="200" width="16" height="90" fill="#ffffff" stroke="#94a3b8"/>
  <rect x="570" y="190" width="16" height="100" fill="#ffffff" stroke="#94a3b8"/>
  <rect x="615" y="190" width="16" height="100" fill="#ffffff" stroke="#94a3b8"/>
  <rect x="660" y="200" width="16" height="90" fill="#ffffff" stroke="#94a3b8"/>
  <rect x="705" y="220" width="16" height="70" fill="#ffffff" stroke="#94a3b8"/>
  <polygon points="450,220 600,140 750,220" fill="#f8fafc" stroke="#f59e0b" stroke-width="3"/>

  <!-- Glowing Geometric Angle Diagrams & Celestial Arcs -->
  <g stroke="#f59e0b" stroke-width="3" fill="none" opacity="0.9" filter="url(#ch2Glow)">
    <!-- Giant Triangle in Sky with Angle Arcs -->
    <polygon points="600,90 780,270 420,270" stroke="#f59e0b" stroke-width="3.5"/>
    <!-- Angle Arc Top (60°) -->
    <path d="M575 125 A35 35 0 0 0 625 125" stroke="#38bdf8" stroke-width="3"/>
    <!-- Angle Arc Left (60°) -->
    <path d="M455 270 A35 35 0 0 1 475 235" stroke="#38bdf8" stroke-width="3"/>
    <!-- Angle Arc Right (60°) -->
    <path d="M725 235 A35 35 0 0 1 745 270" stroke="#38bdf8" stroke-width="3"/>
    <!-- Parallel Lines cut by Transversal -->
    <line x1="150" y1="140" x2="450" y2="140" stroke="#0284c7" stroke-width="3"/>
    <line x1="150" y1="210" x2="450" y2="210" stroke="#0284c7" stroke-width="3"/>
    <line x1="220" y1="90" x2="380" y2="260" stroke="#e11d48" stroke-width="3"/>
    <!-- Alternate Angle Arc -->
    <path d="M280 140 A25 25 0 0 0 300 165" stroke="#f59e0b" stroke-width="3"/>
    <path d="M305 185 A25 25 0 0 0 325 210" stroke="#f59e0b" stroke-width="3"/>
  </g>

  <!-- Glowing Geometric LaTeX Text Labels (Standard LaTeX Geometry) -->
  <g fill="#0c4a6e" font-family="'Times New Roman', Times, serif" font-weight="bold" font-size="22" filter="url(#ch2Glow)" text-anchor="middle">
    <!-- \\widehat{A} + \\widehat{B} + \\widehat{C} = 180^\\circ -->
    <text x="600" y="65" fill="#f59e0b" font-size="24">
      <tspan font-style="normal">∠</tspan><tspan font-style="italic">A</tspan> + <tspan font-style="normal">∠</tspan><tspan font-style="italic">B</tspan> + <tspan font-style="normal">∠</tspan><tspan font-style="italic">C</tspan> = 180°
    </text>
    <!-- a \\parallel b (LaTeX \\parallel symbol) -->
    <text x="300" y="125" fill="#0369a1" font-size="24">
      <tspan font-style="italic">a</tspan> ∥ <tspan font-style="italic">b</tspan>
    </text>
    <!-- \\angle A_1 = \\angle B_1 (So le trong) -->
    <text x="300" y="245" fill="#0284c7" font-size="18">
      <tspan font-style="normal">∠</tspan><tspan font-style="italic">A</tspan><tspan dy="3" font-size="14">1</tspan><tspan dy="-3"> = </tspan><tspan font-style="normal">∠</tspan><tspan font-style="italic">B</tspan><tspan dy="3" font-size="14">1</tspan>
    </text>
    <!-- \\alpha + \\beta = 180^\\circ -->
    <text x="900" y="140" fill="#0369a1" font-size="22">
      α + β = 180°
    </text>
    <text x="900" y="175" fill="#0284c7" font-size="16" font-style="italic">
      (Supplementary Angles)
    </text>
  </g>

  <!-- Soft Billowing Cloud Layer at Bottom -->
  <g fill="#f8fafc" opacity="0.75" filter="url(#ch2Glow)">
    <circle cx="100" cy="600" r="120"/><circle cx="300" cy="620" r="140"/>
    <circle cx="550" cy="590" r="130"/><circle cx="800" cy="610" r="150"/>
    <circle cx="1050" cy="590" r="140"/><circle cx="1200" cy="610" r="120"/>
  </g>
</svg>
`;

export const CHAPTER_3_BG_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="100%" height="100%">
  <defs>
    <linearGradient id="ch3Sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e1035"/>
      <stop offset="35%" stop-color="#3b0764"/>
      <stop offset="70%" stop-color="#6b21a8"/>
      <stop offset="100%" stop-color="#18042b"/>
    </linearGradient>
    <linearGradient id="waterMirror" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#581c87" stop-opacity="0.8"/>
      <stop offset="50%" stop-color="#2e1065" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#0f051d" stop-opacity="0.95"/>
    </linearGradient>
    <linearGradient id="goldBeamScale" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
    <filter id="ch3Glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Sky Canvas -->
  <rect width="1200" height="630" fill="url(#ch3Sky)"/>

  <!-- Mystic Full Moon with Violet Corona -->
  <circle cx="600" cy="180" r="180" fill="#a855f7" opacity="0.3" filter="url(#ch3Glow)"/>
  <circle cx="600" cy="180" r="110" fill="#e9d5ff" opacity="0.85" filter="url(#ch3Glow)"/>
  <circle cx="600" cy="180" r="85" fill="#faf5ff" opacity="0.95"/>

  <!-- Glowing Marsh Mist Bands -->
  <ellipse cx="600" cy="440" rx="600" ry="90" fill="#7c3aed" opacity="0.35" filter="url(#ch3Glow)"/>
  <ellipse cx="300" cy="480" rx="350" ry="70" fill="#c084fc" opacity="0.3" filter="url(#ch3Glow)"/>
  <ellipse cx="900" cy="480" rx="350" ry="70" fill="#c084fc" opacity="0.3" filter="url(#ch3Glow)"/>

  <!-- Deep Mirror Water Surface -->
  <rect x="0" y="440" width="1200" height="190" fill="url(#waterMirror)"/>

  <!-- THE GREAT CELESTIAL SCALE OF RATIO (Chiếc Cân Tỉ Lệ Huyền Bí) -->
  <g filter="url(#ch3Glow)">
    <!-- Scale Vertical Spire Column -->
    <rect x="593" y="100" width="14" height="340" fill="url(#goldBeamScale)"/>
    <polygon points="570,120 600,70 630,120" fill="#fef08a"/>
    <!-- Scale Base Sanctuary Altar -->
    <polygon points="520,440 600,400 680,440 600,470" fill="url(#goldBeamScale)"/>

    <!-- Horizontal Balance Beam -->
    <rect x="280" y="160" width="640" height="12" rx="6" fill="url(#goldBeamScale)"/>
    <circle cx="600" cy="166" r="16" fill="#fef08a" stroke="#d97706" stroke-width="3"/>

    <!-- Left Pan Suspension Chains & Pan -->
    <line x1="330" y1="172" x2="260" y2="300" stroke="#f59e0b" stroke-width="3"/>
    <line x1="330" y1="172" x2="400" y2="300" stroke="#f59e0b" stroke-width="3"/>
    <ellipse cx="330" cy="300" rx="75" ry="18" fill="url(#goldBeamScale)" stroke="#fef08a" stroke-width="2"/>
    <!-- Left Weight (y) -->
    <polygon points="310,290 330,240 350,290" fill="#38bdf8" stroke="#bae6fd" stroke-width="2"/>
    <text x="330" y="275" fill="#ffffff" font-family="sans-serif" font-weight="900" font-size="16" text-anchor="middle">y</text>

    <!-- Right Pan Suspension Chains & Pan -->
    <line x1="870" y1="172" x2="800" y2="300" stroke="#f59e0b" stroke-width="3"/>
    <line x1="870" y1="172" x2="940" y2="300" stroke="#f59e0b" stroke-width="3"/>
    <ellipse cx="870" cy="300" rx="75" ry="18" fill="url(#goldBeamScale)" stroke="#fef08a" stroke-width="2"/>
    <!-- Right Weight (kx) -->
    <polygon points="850,290 870,240 890,290" fill="#10b981" stroke="#a7f3d0" stroke-width="2"/>
    <text x="870" y="275" fill="#ffffff" font-family="sans-serif" font-weight="900" font-size="15" text-anchor="middle">kx</text>
  </g>

  <!-- Glowing Proportional LaTeX Formulas Floating Above -->
  <g fill="#fef08a" font-family="'Times New Roman', Times, serif" font-weight="bold" font-size="24" filter="url(#ch3Glow)" text-anchor="middle">
    <!-- y = kx (k \\ne 0) LaTeX typography -->
    <text x="600" y="60" font-size="28">
      <tspan font-style="italic">y</tspan> = <tspan font-style="italic">kx</tspan> (<tspan font-style="italic">k</tspan> ≠ 0)
    </text>

    <!-- \\frac{a}{b} = \\frac{c}{d} \\iff ad = bc -->
    <text x="600" y="95" font-size="17" fill="#e9d5ff">
      <tspan font-style="italic">ad</tspan> = <tspan font-style="italic">bc</tspan> ⟺ <tspan font-style="italic">a</tspan>/<tspan font-style="italic">b</tspan> = <tspan font-style="italic">c</tspan>/<tspan font-style="italic">d</tspan>
    </text>

    <!-- Left: Tỉ lệ thuận with LaTeX stacked fraction \\frac{y}{x} = k -->
    <g transform="translate(230, 345)" text-anchor="start">
      <text x="0" y="20" font-size="17" fill="#38bdf8">Direct Ratio:</text>
      <text x="115" y="10" font-style="italic" font-size="16" fill="#fef08a" text-anchor="middle">y</text>
      <line x1="105" y1="15" x2="125" y2="15" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
      <text x="115" y="30" font-style="italic" font-size="16" fill="#fef08a" text-anchor="middle">x</text>
      <text x="135" y="20" font-size="18" fill="#fef08a"> = <tspan font-style="italic">k</tspan></text>
    </g>

    <!-- Right: Inverse ratio with LaTeX stacked fraction y = \\frac{a}{x} -->
    <g transform="translate(755, 345)" text-anchor="start">
      <text x="0" y="20" font-size="17" fill="#34d399">Inverse Ratio:</text>
      <text x="115" y="20" font-size="18" fill="#fef08a"><tspan font-style="italic">y</tspan> = </text>
      <text x="155" y="10" font-style="italic" font-size="16" fill="#fef08a" text-anchor="middle">a</text>
      <line x1="145" y1="15" x2="165" y2="15" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
      <text x="155" y="30" font-style="italic" font-size="16" fill="#fef08a" text-anchor="middle">x</text>
      <text x="175" y="20" font-size="18" fill="#fef08a"> (<tspan font-style="italic">a</tspan> ≠ 0)</text>
    </g>
  </g>

  <!-- Giant Bioluminescent Lotus Pads on Water -->
  <g filter="url(#ch3Glow)">
    <ellipse cx="180" cy="540" rx="100" ry="35" fill="#047857" stroke="#10b981" stroke-width="3"/>
    <ellipse cx="440" cy="570" rx="80" ry="28" fill="#047857" stroke="#10b981" stroke-width="2.5"/>
    <ellipse cx="760" cy="570" rx="90" ry="30" fill="#047857" stroke="#10b981" stroke-width="2.5"/>
    <ellipse cx="1020" cy="540" rx="110" ry="38" fill="#047857" stroke="#10b981" stroke-width="3"/>
    <!-- Lotus Blossoms Glowing in Magenta -->
    <circle cx="180" cy="525" r="14" fill="#f472b6"/>
    <circle cx="1020" cy="525" r="15" fill="#f472b6"/>
  </g>

  <!-- Floating Magic Spores / Fireflies -->
  <g fill="#e879f9" opacity="0.8" filter="url(#ch3Glow)">
    <circle cx="240" cy="460" r="4"/><circle cx="360" cy="400" r="5"/><circle cx="500" cy="480" r="3.5"/>
    <circle cx="700" cy="470" r="4"/><circle cx="840" cy="410" r="5.5"/><circle cx="950" cy="460" r="3.5"/>
  </g>
</svg>
`;

export const CHAPTER_4_BG_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="100%" height="100%">
  <defs>
    <linearGradient id="ch4Sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1c102b"/>
      <stop offset="40%" stop-color="#451a03"/>
      <stop offset="75%" stop-color="#78350f"/>
      <stop offset="100%" stop-color="#291102"/>
    </linearGradient>
    <radialGradient id="roseGlow" cx="50%" cy="35%" r="35%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.95"/>
      <stop offset="35%" stop-color="#f59e0b" stop-opacity="0.75"/>
      <stop offset="70%" stop-color="#b45309" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#1c102b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="goldCathedral" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#d97706"/>
      <stop offset="50%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
    <filter id="ch4Glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Sky & Cathedral Interior Atmosphere -->
  <rect width="1200" height="630" fill="url(#ch4Sky)"/>

  <!-- Giant Rose Window of Polynomial Wisdom (Cửa Sổ Hoa Hồng Đa Thức) -->
  <circle cx="600" cy="220" r="210" fill="url(#roseGlow)"/>
  <circle cx="600" cy="220" r="190" stroke="url(#goldCathedral)" stroke-width="4" fill="none" filter="url(#ch4Glow)"/>
  <circle cx="600" cy="220" r="140" stroke="#f59e0b" stroke-width="3" stroke-dasharray="16 10" fill="none"/>
  <circle cx="600" cy="220" r="90" stroke="#fde047" stroke-width="2.5" fill="none"/>

  <!-- Polynomial Function Curves etched on the Stained Glass Window -->
  <g stroke="#38bdf8" stroke-width="3.5" fill="none" opacity="0.9" filter="url(#ch4Glow)">
    <!-- Parabola y = ax² + bx + c -->
    <path d="M440 120 Q600 320 760 120"/>
    <!-- Inverted Parabola -->
    <path d="M460 300 Q600 130 740 300" stroke="#f43f5e"/>
    <!-- Cubic Curve y = x³ - x -->
    <path d="M430 290 Q520 150 600 220 T770 150" stroke="#a855f7" stroke-width="2.5"/>
    <!-- Axes of Coordinates -->
    <line x1="420" y1="220" x2="780" y2="220" stroke="#fbbf24" stroke-width="2" stroke-dasharray="8 6"/>
    <line x1="600" y1="50" x2="600" y2="390" stroke="#fbbf24" stroke-width="2" stroke-dasharray="8 6"/>
  </g>

  <!-- Grand Vaulted Gothic Cathedral Arches -->
  <g stroke="#f59e0b" stroke-width="4" fill="none" opacity="0.85" filter="url(#ch4Glow)">
    <!-- Main Center Arch -->
    <path d="M250 630 Q600 20 950 630"/>
    <path d="M320 630 Q600 80 880 630" stroke-width="2.5"/>
    <!-- Left Wing Arch -->
    <path d="M-50 630 Q220 150 490 630" stroke-width="3"/>
    <!-- Right Wing Arch -->
    <path d="M710 630 Q980 150 1250 630" stroke-width="3"/>
  </g>

  <!-- Towering Ancient Bookshelves on Left and Right -->
  <g fill="#451a03" stroke="#f59e0b" stroke-width="2">
    <!-- Left Bookshelf Column -->
    <rect x="40" y="180" width="160" height="450"/>
    <line x1="40" y1="280" x2="200" y2="280" stroke="#d97706" stroke-width="3"/>
    <line x1="40" y1="380" x2="200" y2="380" stroke="#d97706" stroke-width="3"/>
    <line x1="40" y1="480" x2="200" y2="480" stroke="#d97706" stroke-width="3"/>
    <!-- Glowing Books on Left Shelves -->
    <g fill="#f59e0b" opacity="0.85">
      <rect x="55" y="220" width="14" height="60" fill="#38bdf8"/>
      <rect x="75" y="210" width="16" height="70" fill="#f43f5e"/>
      <rect x="97" y="230" width="12" height="50" fill="#a855f7"/>
      <rect x="115" y="200" width="18" height="80" fill="#fef08a"/>
      <rect x="140" y="220" width="16" height="60" fill="#10b981"/>
      <rect x="162" y="210" width="14" height="70" fill="#f97316"/>
    </g>

    <!-- Right Bookshelf Column -->
    <rect x="1000" y="180" width="160" height="450"/>
    <line x1="1000" y1="280" x2="1160" y2="280" stroke="#d97706" stroke-width="3"/>
    <line x1="1000" y1="380" x2="1160" y2="380" stroke="#d97706" stroke-width="3"/>
    <line x1="1000" y1="480" x2="1160" y2="480" stroke="#d97706" stroke-width="3"/>
    <!-- Glowing Books on Right Shelves -->
    <g fill="#f59e0b" opacity="0.85">
      <rect x="1015" y="210" width="16" height="70" fill="#f43f5e"/>
      <rect x="1037" y="220" width="14" height="60" fill="#38bdf8"/>
      <rect x="1057" y="200" width="18" height="80" fill="#fef08a"/>
      <rect x="1081" y="230" width="14" height="50" fill="#10b981"/>
      <rect x="1101" y="210" width="16" height="70" fill="#a855f7"/>
      <rect x="1123" y="220" width="14" height="60" fill="#f97316"/>
    </g>
  </g>

  <!-- Floating Glowing Grimoires in Mid-Air -->
  <g filter="url(#ch4Glow)">
    <!-- Center Left Open Book -->
    <g transform="translate(360, 420) rotate(-12)">
      <polygon points="-50,-25 0,-10 50,-25 50,30 0,40 -50,30" fill="#78350f" stroke="#f59e0b" stroke-width="2"/>
      <path d="M-45 -20 Q-20 -10 0 -8 L0 35 Q-20 33 -45 25 Z" fill="#fef3c7"/>
      <path d="M45 -20 Q20 -10 0 -8 L0 35 Q20 33 45 25 Z" fill="#fef3c7"/>
      <text x="-22" y="10" fill="#78350f" font-family="'Times New Roman', serif" font-weight="bold" font-style="italic" font-size="12" text-anchor="middle">P(x)</text>
      <text x="22" y="10" fill="#78350f" font-family="'Times New Roman', serif" font-weight="bold" font-size="10" text-anchor="middle"><tspan font-style="italic">ax</tspan> + <tspan font-style="italic">b</tspan></text>
    </g>

    <!-- Center Right Open Book (Standard LaTeX with stacked fraction x = -b/a) -->
    <g transform="translate(840, 420) rotate(12)">
      <polygon points="-50,-25 0,-10 50,-25 50,30 0,40 -50,30" fill="#78350f" stroke="#f59e0b" stroke-width="2"/>
      <path d="M-45 -20 Q-20 -10 0 -8 L0 35 Q-20 33 -45 25 Z" fill="#fef3c7"/>
      <path d="M45 -20 Q20 -10 0 -8 L0 35 Q20 33 45 25 Z" fill="#fef3c7"/>
      <text x="-22" y="8" fill="#78350f" font-family="'Times New Roman', serif" font-weight="bold" font-style="italic" font-size="11" text-anchor="middle">Q(x)</text>
      <text x="-22" y="22" fill="#78350f" font-family="'Times New Roman', serif" font-size="8.5" text-anchor="middle"><tspan font-style="italic">ax</tspan>²</text>
      <!-- Stacked fraction x = -b/a -->
      <g transform="translate(10, 4)" fill="#78350f" font-family="'Times New Roman', serif">
        <text x="0" y="10" font-size="8.5"><tspan font-style="italic">x</tspan> = -</text>
        <text x="18" y="6" font-size="7.5" font-style="italic" text-anchor="middle">b</text>
        <line x1="14" y1="9" x2="22" y2="9" stroke="#78350f" stroke-width="0.8"/>
        <text x="18" y="17" font-size="7.5" font-style="italic" text-anchor="middle">a</text>
      </g>
    </g>
  </g>

  <!-- Glowing Polynomial LaTeX Titles & Formulas in Arcane Gold -->
  <g fill="#fef08a" font-family="'Times New Roman', Times, serif" font-weight="bold" font-size="24" filter="url(#ch4Glow)" text-anchor="middle">
    <!-- P(x) = a_n x^n + ... + a_1 x + a_0 with LaTeX subscript / superscript styling -->
    <text x="600" y="440">
      <tspan font-style="italic">P</tspan>(<tspan font-style="italic">x</tspan>) = <tspan font-style="italic">a</tspan><tspan dy="4" font-size="16">n</tspan><tspan dy="-4"><tspan font-style="italic">x</tspan></tspan><tspan dy="-6" font-size="16">n</tspan><tspan dy="6"> + ... + </tspan><tspan font-style="italic">a</tspan><tspan dy="4" font-size="16">1</tspan><tspan dy="-4"><tspan font-style="italic">x</tspan></tspan> + <tspan font-style="italic">a</tspan><tspan dy="4" font-size="16">0</tspan>
    </text>
    <text x="600" y="475" font-size="17" fill="#fde047">
      <tspan font-style="italic">Q</tspan>(<tspan font-style="italic">x</tspan>) = <tspan font-style="italic">ax</tspan>² + <tspan font-style="italic">bx</tspan> + <tspan font-style="italic">c</tspan> &nbsp; | &nbsp; Δ = <tspan font-style="italic">b</tspan>² - 4<tspan font-style="italic">ac</tspan>
    </text>
    <text x="600" y="505" font-size="15" fill="#f59e0b" font-family="sans-serif">Single-Variable Polynomials &amp; Roots</text>
  </g>

  <!-- Golden Candlestick Chandelier Orbs hanging from Cathedral Ceiling -->
  <g fill="#fef08a" filter="url(#ch4Glow)">
    <line x1="360" y1="0" x2="360" y2="180" stroke="#f59e0b" stroke-width="2"/>
    <circle cx="360" cy="180" r="14"/>
    <line x1="840" y1="0" x2="840" y2="180" stroke="#f59e0b" stroke-width="2"/>
    <circle cx="840" cy="180" r="14"/>
  </g>
</svg>
`;

// --------------------------------------------------------------------------
// PRE-BUILT DATA URIs FOR ZERO-NETWORK USAGE ANYWHERE
// --------------------------------------------------------------------------
export const GAME_COVER_URI = svgToDataUri(GAME_COVER_SVG);

export const HERO_PORTRAITS_URI: Record<HeroClass, string> = {
  knight: svgToDataUri(KNIGHT_PORTRAIT_SVG),
  mage: svgToDataUri(MAGE_PORTRAIT_SVG),
  light_monk: svgToDataUri(MONK_PORTRAIT_SVG),
};

export const BOSS_PORTRAITS_URI: Record<number, string> = {
  1: svgToDataUri(BOSS_GOLEM_SVG),
  2: svgToDataUri(BOSS_ANGLES_SVG),
  3: svgToDataUri(BOSS_SCALE_SVG),
  4: svgToDataUri(BOSS_SAGE_SVG),
};

export const CHAPTER_BG_URI: Record<number, string> = {
  1: chapter1CrystalValleyImg,
  2: chapter2AbandonedCityImg,
  3: chapter3WhisperingSwampImg,
  4: chapter4GoldenLabyrinthImg,
};

// --------------------------------------------------------------------------
// REACT SVG WRAPPERS FOR DIRECT JSX EMBEDDING
// --------------------------------------------------------------------------
export const GameCoverSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <div className={className} dangerouslySetInnerHTML={{ __html: GAME_COVER_SVG }} />
);

export const HeroPortraitSvg: React.FC<{ heroClass: HeroClass; className?: string }> = ({
  heroClass,
  className = 'w-full h-full',
}) => {
  const svgMap: Record<HeroClass, string> = {
    knight: KNIGHT_PORTRAIT_SVG,
    mage: MAGE_PORTRAIT_SVG,
    light_monk: MONK_PORTRAIT_SVG,
  };
  return <div className={className} dangerouslySetInnerHTML={{ __html: svgMap[heroClass] || KNIGHT_PORTRAIT_SVG }} />;
};

export const BossPortraitSvg: React.FC<{ chapterId: number; className?: string }> = ({
  chapterId,
  className = 'w-full h-full',
}) => {
  const svgMap: Record<number, string> = {
    1: BOSS_GOLEM_SVG,
    2: BOSS_ANGLES_SVG,
    3: BOSS_SCALE_SVG,
    4: BOSS_SAGE_SVG,
  };
  return <div className={className} dangerouslySetInnerHTML={{ __html: svgMap[chapterId] || BOSS_GOLEM_SVG }} />;
};
