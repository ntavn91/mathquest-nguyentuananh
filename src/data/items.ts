/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ItemDefinition } from '../types/game';

export const ACTIVE_ITEMS: ItemDefinition[] = [
  {
    id: 'pass_token',
    name: 'Pass Token',
    category: 'active',
    price: 120,
    description: 'Safely skip the current question without losing HP or gaining rewards.',
    icon: 'Scroll',
    effectDescription: 'Skips the active stage with zero HP loss and does not add the question to the Parallel World (grants no EXP/Gold).'
  },
  {
    id: 'heart_shield',
    name: 'Heart Shield',
    category: 'active',
    price: 180,
    description: 'Conjures a protective mental barrier before you answer a question.',
    icon: 'Shield',
    effectDescription: 'Activate before answering: if wrong or out of time, you lose no HP and the question will not be sent to the Parallel World.'
  },
  {
    id: 'fate_card',
    name: 'Fate Card',
    category: 'active',
    price: 100,
    description: 'Bends destiny when you draw a dangerous Dark Card before battle.',
    icon: 'Sparkles',
    effectDescription: 'When drawing a Dark Card, lets you reshuffle and draw once more before the question begins.'
  },
  {
    id: 'phoenix_feather',
    name: 'Phoenix Feather',
    category: 'active',
    price: 250,
    description: 'A radiant feather granting a second chance after a misstep.',
    icon: 'Feather',
    effectDescription: 'If your first attempt is wrong, retry the question once. Answering correctly still grants 100% rewards.'
  },
  {
    id: 'life_stone',
    name: 'Life Elixir',
    category: 'active',
    price: 500,
    description: 'Vital essence that immediately restores your hero health.',
    icon: 'Heart',
    effectDescription: 'Instantly restores +1 current HP (does not increase Max HP). Cannot be purchased at full HP.'
  },
  {
    id: 'time_hourglass',
    name: 'Time Hourglass',
    category: 'active',
    price: 150,
    description: 'An enchanted hourglass that slows the sands of time.',
    icon: 'Hourglass',
    effectDescription: 'Immediately adds +10 seconds to the countdown timer of your current active question.'
  }
];

export const PASSIVE_ITEMS: ItemDefinition[] = [
  {
    id: 'wisdom_watch',
    name: 'Time Dilation',
    category: 'passive',
    price: 1000,
    maxPurchases: 1,
    description: 'An arcane chronometer that bends time to your advantage.',
    icon: 'Clock',
    effectDescription: 'Permanently adds +2 seconds to the base timer for EVERY question.'
  },
  {
    id: 'ancient_tome',
    name: 'Tome of Wisdom',
    category: 'passive',
    price: 1500,
    maxPurchases: 1,
    description: 'A sacred manuscript filled with timeless mathematical wisdom.',
    icon: 'BookOpen',
    effectDescription: 'Permanently increases all EXP gained by +15%.'
  },
  {
    id: 'lucky_pouch',
    name: 'Gold Bag',
    category: 'passive',
    price: 1200,
    maxPurchases: 1,
    description: 'A charmed treasure bag that multiplies your golden fortune.',
    icon: 'Coins',
    effectDescription: 'Permanently increases all Gold earned by +10%.'
  },
  {
    id: 'freedom_seal',
    name: 'Freedom Seal',
    category: 'active',
    price: 250,
    description: 'A royal seal allowing you to forge a custom personal Title.',
    icon: 'Award',
    effectDescription: 'Can be bought multiple times: each seal lets you forge and equip a unique custom title.'
  }
];

export const ALL_ITEMS = [...ACTIVE_ITEMS, ...PASSIVE_ITEMS];

/**
 * Calculates item purchase price taking hero class discounts into account:
 * - Rogue Knight: -50% for Gold Bag (lucky_pouch)
 * - Arcane Wizard: -50% for Time Dilation (wisdom_watch)
 * - High Priest: -50% for Tome of Wisdom (ancient_tome)
 */
export const getItemPriceForCharacter = (item: ItemDefinition, heroClass?: string): number => {
  if (!heroClass) return item.price;
  if (heroClass === 'knight' && item.id === 'lucky_pouch') {
    return Math.round(item.price * 0.5);
  }
  if (heroClass === 'mage' && item.id === 'wisdom_watch') {
    return Math.round(item.price * 0.5);
  }
  if (heroClass === 'light_monk' && item.id === 'ancient_tome') {
    return Math.round(item.price * 0.5);
  }
  return item.price;
};

export const getDiscountInfoForCharacter = (item: ItemDefinition, heroClass?: string): string | null => {
  if (!heroClass) return null;
  if (heroClass === 'knight' && item.id === 'lucky_pouch') {
    return '50% OFF (Rogue Knight Perk)';
  }
  if (heroClass === 'mage' && item.id === 'wisdom_watch') {
    return '50% OFF (Arcane Wizard Perk)';
  }
  if (heroClass === 'light_monk' && item.id === 'ancient_tome') {
    return '50% OFF (High Priest Perk)';
  }
  return null;
};
