/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CharacterData, ItemDefinition } from '../types/game';
import {
  ACTIVE_ITEMS,
  PASSIVE_ITEMS,
  getItemPriceForCharacter,
  getDiscountInfoForCharacter,
} from '../data/items';
import {
  Coins,
  Shield,
  Sparkles,
  Feather,
  Hourglass,
  Scroll,
  Heart,
  Clock,
  BookOpen,
  Award,
  Check,
  ShoppingBag,
  CheckCircle2,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { triggerGoldParticles } from '../utils/particles';

interface ShopTabProps {
  character: CharacterData;
  onBuyItem: (item: ItemDefinition) => void;
}

export const ShopTab: React.FC<ShopTabProps> = ({ character, onBuyItem }) => {
  const [activeCategory, setActiveCategory] = useState<'active' | 'passive'>('active');
  const [purchaseToast, setPurchaseToast] = useState<{
    tone: 'success' | 'error';
    title: string;
    message: string;
    price?: number;
  } | null>(null);

  useEffect(() => {
    sound.playOpenShop();
  }, []);

  const itemsList = activeCategory === 'active' ? ACTIVE_ITEMS : PASSIVE_ITEMS;

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Scroll':
        return <Scroll className="w-7 h-7 text-amber-400" />;
      case 'Shield':
        return <Shield className="w-7 h-7 text-blue-400" />;
      case 'Sparkles':
        return <Sparkles className="w-7 h-7 text-purple-400" />;
      case 'Feather':
        return <Feather className="w-7 h-7 text-rose-400" />;
      case 'Heart':
        return <Heart className="w-7 h-7 text-red-400" />;
      case 'Hourglass':
        return <Hourglass className="w-7 h-7 text-teal-400" />;
      case 'Clock':
        return <Clock className="w-7 h-7 text-cyan-400" />;
      case 'BookOpen':
        return <BookOpen className="w-7 h-7 text-indigo-400" />;
      case 'Coins':
        return <Coins className="w-7 h-7 text-amber-400" />;
      case 'Award':
        return <Award className="w-7 h-7 text-yellow-400" />;
      default:
        return <Sparkles className="w-7 h-7 text-purple-400" />;
    }
  };

  const showShopToast = (toast: {
    tone: 'success' | 'error';
    title: string;
    message: string;
    price?: number;
  }) => {
    setPurchaseToast(toast);
    setTimeout(() => {
      setPurchaseToast((prev) => (prev?.message === toast.message ? null : prev));
    }, 2800);
  };

  const handleBuy = (item: ItemDefinition) => {
    const effectivePrice = getItemPriceForCharacter(item, character.profile.heroClass);
    if (item.category === 'passive' && character.inventory.passiveItems[item.id]) {
      sound.playPurchaseDenied();
      showShopToast({
        tone: 'error',
        title: 'Already Owned',
        message: `${item.name} is already permanently active!`,
      });
      return;
    }
    if (item.id === 'life_stone' && character.stats.hp >= character.stats.maxHp) {
      sound.playPurchaseDenied();
      showShopToast({
        tone: 'error',
        title: 'Full Vitality',
        message: `Your HP is already full (${character.stats.hp}/${character.stats.maxHp}).`,
      });
      return;
    }
    if (character.stats.gold < effectivePrice) {
      sound.playPurchaseDenied();
      const missingGold = effectivePrice - character.stats.gold;
      showShopToast({
        tone: 'error',
        title: 'Not Enough Gold',
        message: `You need ${missingGold.toLocaleString()} more Gold to buy ${item.name}.`,
      });
      return;
    }

    const soundType =
      item.id === 'life_stone' ? 'heal' : item.category === 'passive' ? 'passive' : 'active';
    const rarity =
      item.category === 'passive' || effectivePrice >= 400
        ? 'relic'
        : effectivePrice >= 200
        ? 'rare'
        : 'standard';
    sound.playBuyItem(soundType, { price: effectivePrice, rarity });
    setTimeout(() => sound.playTing(), 110);
    if (item.id === 'life_stone') {
      setTimeout(() => sound.playHeal(), 220);
    }

    triggerGoldParticles(0.5, 0.45);
    showShopToast({
      tone: 'success',
      title: 'Purchase Complete!',
      message: item.name,
      price: effectivePrice,
    });

    onBuyItem(item);
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-6 pb-28 md:pb-12 relative">
      {/* Purchase Feedback Toast Notification */}
      {purchaseToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <div
            className={`px-6 py-3.5 rounded-2xl bg-slate-900/95 dawn:bg-[#fffaf0]/98 border-2 shadow-2xl backdrop-blur-md flex items-center gap-3 ${
              purchaseToast.tone === 'success'
                ? 'border-amber-400/90 dawn:border-amber-500 shadow-amber-500/25'
                : 'border-rose-500/80 dawn:border-rose-400 shadow-rose-500/20'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                purchaseToast.tone === 'success'
                  ? 'bg-amber-500/20 dawn:bg-amber-100 border-amber-400 text-amber-300 dawn:text-amber-700'
                  : 'bg-rose-500/20 dawn:bg-rose-100 border-rose-400 text-rose-300 dawn:text-rose-700'
              }`}
            >
              {purchaseToast.tone === 'success' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 dawn:text-emerald-600" />
              ) : (
                <Coins className="w-5 h-5 text-rose-400 dawn:text-rose-600" />
              )}
            </div>
            <div>
              <p
                className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                  purchaseToast.tone === 'success'
                    ? 'text-amber-300 dawn:text-amber-800'
                    : 'text-rose-300 dawn:text-rose-700'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> {purchaseToast.title}
              </p>
              {purchaseToast.tone === 'success' && purchaseToast.price !== undefined ? (
                <p className="text-sm font-black text-white dawn:text-stone-900">
                  Acquired <span className="text-amber-200 dawn:text-amber-800">{purchaseToast.message}</span>{' '}
                  <span className="text-amber-400 dawn:text-amber-700 font-mono">
                    (-{purchaseToast.price.toLocaleString()} Gold)
                  </span>
                </p>
              ) : (
                <p className="text-sm font-bold text-slate-100 dawn:text-stone-900">{purchaseToast.message}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Shop Header */}
      <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-800 dawn:border-amber-200/90 flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShoppingBag className="w-6 h-6 text-amber-400 dawn:text-amber-600" />
            <h2 className="text-2xl font-black font-rpg text-white dawn:text-stone-900 tracking-wide">
              GUILD OF KNOWLEDGE SHOP
            </h2>
          </div>
          <p className="text-xs text-slate-400 dawn:text-stone-600">
            Equip enchanted relics and ancient tomes to strengthen your journey across all four realms
          </p>
        </div>

        {/* Current Gold Reserve */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900 dawn:bg-amber-50 border border-amber-500/40 dawn:border-amber-400/80 text-amber-300 dawn:text-amber-900 font-bold text-base shadow-inner">
          <Coins className="w-5 h-5 text-amber-400 dawn:text-amber-600 fill-amber-500/30" />
          <span className="font-mono tabular-nums">{character.stats.gold.toLocaleString()} Gold</span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 mb-8 p-1 bg-slate-900 dawn:bg-[#efe2cc] rounded-2xl max-w-sm border border-slate-800 dawn:border-amber-300/70">
        <button
          onClick={() => {
            sound.playClick('tab');
            setActiveCategory('active');
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeCategory === 'active'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 dawn:text-stone-600 hover:text-white dawn:hover:text-stone-900'
          }`}
        >
          Active Items
        </button>

        <button
          onClick={() => {
            sound.playClick('tab');
            setActiveCategory('passive');
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeCategory === 'passive'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 dawn:text-stone-600 hover:text-white dawn:hover:text-stone-900'
          }`}
        >
          Passive Relics
        </button>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {itemsList.map((item) => {
          const isPassiveOwned =
            item.category === 'passive' && character.inventory.passiveItems[item.id];
          const isLifeStone = item.id === 'life_stone';
          const isHpFull = isLifeStone && character.stats.hp >= character.stats.maxHp;
          const activeCount = character.inventory.activeItems[item.id] || 0;
          const effectivePrice = getItemPriceForCharacter(item, character.profile.heroClass);
          const discountInfo = getDiscountInfoForCharacter(item, character.profile.heroClass);
          const isDiscounted = effectivePrice < item.price;
          const canAfford = character.stats.gold >= effectivePrice;
          const isDisabled = isPassiveOwned || !canAfford || isHpFull;

          return (
            <div
              key={item.id}
              className={`rounded-3xl p-6 border transition-all flex flex-col justify-between ${
                isPassiveOwned
                  ? 'bg-slate-900/40 dawn:bg-emerald-50/80 border-emerald-500/30 dawn:border-emerald-300 opacity-85'
                  : isHpFull
                  ? 'bg-slate-900/60 dawn:bg-[#faf2e4]/90 border-slate-800 dawn:border-amber-200/80 opacity-90'
                  : isDiscounted
                  ? 'bg-gradient-to-b from-slate-900/90 to-purple-950/30 dawn:from-[#fffaf0] dawn:to-amber-50/90 border-amber-500/50 dawn:border-amber-400 hover:border-amber-400 dawn:hover:border-amber-500 shadow-xl shadow-amber-950/20 dawn:shadow-amber-900/10'
                  : 'bg-slate-900/80 dawn:bg-[#fffaf0]/95 border-slate-800 dawn:border-amber-200/90 hover:border-purple-500/50 dawn:hover:border-amber-400 shadow-xl dawn:shadow-amber-900/10'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-slate-950 dawn:bg-[#f3e7d3] border flex items-center justify-center shadow-inner ${
                      isDiscounted
                        ? 'border-amber-500/60 dawn:border-amber-400'
                        : 'border-slate-700/80 dawn:border-amber-300/70'
                    }`}
                  >
                    {renderIcon(item.icon)}
                  </div>

                  {item.category === 'passive' ? (
                    isPassiveOwned ? (
                      <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 dawn:bg-emerald-100 text-emerald-300 dawn:text-emerald-800 border border-emerald-500/30 dawn:border-emerald-300 font-semibold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Owned
                      </span>
                    ) : (
                      <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/20 dawn:bg-purple-100 text-purple-300 dawn:text-purple-800 border border-purple-500/30 dawn:border-purple-300 font-semibold">
                        Permanent Buff
                      </span>
                    )
                  ) : isLifeStone ? (
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-semibold border flex items-center gap-1 ${
                        isHpFull
                          ? 'bg-rose-500/20 dawn:bg-rose-100 text-rose-300 dawn:text-rose-800 border-rose-500/30 dawn:border-rose-300'
                          : 'bg-emerald-500/20 dawn:bg-emerald-100 text-emerald-300 dawn:text-emerald-800 border-emerald-500/30 dawn:border-emerald-300'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5 fill-current" /> HP: {character.stats.hp}/
                      {character.stats.maxHp}
                    </span>
                  ) : (
                    <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 dawn:bg-[#f3e7d3] text-slate-300 dawn:text-stone-700 border border-slate-700 dawn:border-amber-300/70 font-semibold">
                      Owned: {activeCount}
                    </span>
                  )}
                </div>

                {isDiscounted && !isPassiveOwned && (
                  <div className="mb-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 dawn:bg-amber-100 border border-amber-500/40 dawn:border-amber-400 text-amber-300 dawn:text-amber-800 text-[11px] font-bold">
                    <Sparkles className="w-3 h-3 text-amber-400 dawn:text-amber-600" />
                    <span>{discountInfo}</span>
                  </div>
                )}

                <h3 className="text-lg font-bold text-white dawn:text-stone-900 mb-1 font-rpg">{item.name}</h3>
                <p className="text-xs text-purple-300/90 dawn:text-purple-800 mb-3">{item.description}</p>
                <div className="p-3 rounded-xl bg-slate-950/70 dawn:bg-[#f3e7d3]/85 border border-slate-800/80 dawn:border-amber-200/80 text-xs text-slate-400 dawn:text-stone-700 leading-relaxed mb-6">
                  {item.effectDescription}
                </div>
              </div>

              <button
                aria-disabled={isDisabled}
                onClick={() => handleBuy(item)}
                className={`w-full py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                  isDisabled
                    ? 'bg-slate-800 dawn:bg-[#e8dcc8] text-slate-500 dawn:text-stone-500 cursor-not-allowed border border-slate-800 dawn:border-amber-200 active:scale-[0.99]'
                    : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-950/40 cursor-pointer active:scale-95'
                }`}
              >
                {isPassiveOwned ? (
                  <span>PERMANENTLY ACTIVE</span>
                ) : isHpFull ? (
                  <span className="text-rose-400 dawn:text-rose-700">
                    HP ALREADY FULL ({character.stats.hp}/{character.stats.maxHp})
                  </span>
                ) : !canAfford ? (
                  <span>NOT ENOUGH GOLD ({effectivePrice} Gold)</span>
                ) : isDiscounted ? (
                  <>
                    <Coins className="w-4 h-4 fill-current text-slate-950" />
                    <span>BUY (</span>
                    <span className="line-through text-slate-700 font-semibold mr-1">
                      {item.price}
                    </span>
                    <span className="font-black underline">{effectivePrice} Gold</span>
                    <span>)</span>
                  </>
                ) : (
                  <>
                    <Coins className="w-4 h-4 fill-current" />
                    <span>BUY ({effectivePrice} Gold)</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
