import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Heart, Layers, RotateCw, Ruler, ShoppingBag, X } from 'lucide-react';
import {
  Category,
  Product,
  ProductColor,
  ScreenId,
  SizeKey,
  StoreSettings,
} from '../../types';
import {
  DEFAULT_COLORS,
  formatMoney,
  formatMoneyShort,
  SIZES,
} from '../../data/seed';
import {
  BackLink,
  BrandWordmark,
  MediaSlot,
  PromotionBannerCard,
  StoreBottomNav,
  StoreFooter,
} from '../ui/KramaPrimitives';
import { useI18n } from '../../i18n/I18nContext';

/* ============================================================================
 * 1. HOME SCREEN (PDF2 Page 1)
 * ========================================================================== */
export function HomeScreen({
  settings,
  categories,
  products,
  activeCategoryId,
  searchQuery,
  cartCount,
  isAuthenticated = false,
  onOpenAuth,
  onSearchChange,
  onSelectCategory,
  onOpenCategoryPage,
  onOpenProduct,
  onQuickBuy,
  onNavigate,
}: {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  activeCategoryId: string;
  searchQuery: string;
  cartCount: number;
  isAuthenticated?: boolean;
  onOpenAuth?: (mode: 'login' | 'register') => void;
  onSearchChange: (q: string) => void;
  onSelectCategory: (id: string) => void;
  onOpenCategoryPage: (id: string) => void;
  onOpenProduct: (productId: string, screen?: ScreenId) => void;
  onQuickBuy: (product: Product, mode: 'cart' | 'buy_now') => void;
  onNavigate: (screen: ScreenId) => void;
}) {
  const { t, trCategory, trProductName, trProductSubtitle } = useI18n();
  const visibleCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => c.visible)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.subtitle || '').toLowerCase().includes(q)
      );
    }
    return products.filter((p) => p.categoryId === activeCategoryId);
  }, [products, activeCategoryId, searchQuery]);

  // Featured slots on Home match PDF2 Page 1 when viewing Hoodie with no search
  const isDefaultHoodie = activeCategoryId === 'hoodie' && !searchQuery.trim();
  const cardLeft = isDefaultHoodie
    ? products.find((p) => p.id === 'pullover') || filteredProducts[0]
    : filteredProducts[0];
  const cardRight = isDefaultHoodie
    ? products.find((p) => p.id === 'rainbow') || filteredProducts[1]
    : filteredProducts[1];
  const spotlight = isDefaultHoodie
    ? products.find((p) => p.id === 'statue-print-ombre-hoodie') ||
      filteredProducts[2]
    : filteredProducts[2];

  const handleCategoryTap = (catId: string) => {
    if (catId === activeCategoryId) {
      onOpenCategoryPage(catId);
    } else {
      onSelectCategory(catId);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      {/* Sticky Header: Wordmark + Walking Duck + Search Pill + Bag */}
      <header className="sticky top-0 z-30 bg-[#F9F9F9]/95 backdrop-blur-sm px-5 pt-5 pb-3 border-b border-[#ECECEC]/80 flex items-center gap-3 overflow-visible">
        <button
          type="button"
          onClick={() => {
            onSearchChange('');
            onSelectCategory('hoodie');
          }}
          className="flex items-center shrink-0 cursor-pointer overflow-visible"
        >
          <BrandWordmark
            storeName={settings.storeName}
            brandAnimation={settings.brandAnimation}
            compact
            className="text-[24px] font-bold tracking-[0.04em] text-[#1A1A1A]"
          />
        </button>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t('ស្វែងរក', 'Search')}
          className="flex-1 min-w-0 h-[44px] px-4 rounded-full bg-white border border-[#DEDEDE] text-[14px] text-[#1A1A1A] placeholder:text-[#8A8A8A] focus:outline-none focus:border-krama-charcoal transition-colors"
        />
        <button
          type="button"
          onClick={() => onNavigate('cart')}
          aria-label={t('កាបូប', 'Bag')}
          title={t('កាបូប', 'Bag')}
          className="relative w-[44px] h-[44px] rounded-full bg-white border border-[#DEDEDE] text-[#1A1A1A] flex items-center justify-center shrink-0 hover:border-[#BDBDBD] hover:-translate-y-0.5 active:scale-90 transition-all duration-200 cursor-pointer"
        >
          <ShoppingBag className="w-[20px] h-[20px] stroke-[1.9]" />
          {cartCount > 0 && (
            <span
              key={cartCount}
              className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-krama-crimson text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-xs animate-badge-pop"
            >
              {cartCount}
            </span>
          )}
        </button>
      </header>

      <div className="flex-1 px-5 pt-4 pb-4 space-y-5">
        {/* Circular Category Row (PDF2 Page 1) */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar py-0.5">
          {visibleCategories.map((cat) => {
            const isActive = cat.id === activeCategoryId && !searchQuery.trim();
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryTap(cat.id)}
                className={`w-[62px] h-[62px] rounded-full flex items-center justify-center text-[13px] font-semibold transition-all duration-200 shrink-0 active:scale-90 cursor-pointer px-1 text-center leading-tight ${
                  isActive
                    ? 'bg-krama-charcoal text-white shadow-md scale-[1.04]'
                    : 'bg-white text-[#2A2A2A] border border-[#E5E5E5] hover:border-[#BDBDBD] hover:-translate-y-0.5'
                }`}
              >
                <span className="truncate max-w-full">{trCategory(cat.name)}</span>
              </button>
            );
          })}
        </div>

        {/* Guest Login / Register Strip (Hidden when signed in) */}
        {!isAuthenticated && onOpenAuth && (
          <div className="rounded-[20px] bg-white border border-[#E5E5E5] px-4 py-3 flex items-center justify-between gap-2.5">
            <p className="text-[12px] font-medium text-[#4A4A4A] leading-snug min-w-0">
              {t('ចូលគណនី ដើម្បីទិញទំនិញ', 'Sign in to shop & checkout')}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="h-[36px] px-4 rounded-full bg-white border border-[#2A2A2A] text-[12px] font-bold text-[#1A1A1A] hover:bg-[#F2F2F2] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                {t('ចូល', 'Login')}
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="h-[36px] px-4 rounded-full bg-krama-charcoal text-white text-[12px] font-bold hover:bg-krama-charcoal-hover active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                {t('ចុះឈ្មោះ', 'Register')}
              </button>
            </div>
          </div>
        )}

        {/* Search results mode */}
        {searchQuery.trim() ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold text-[#1A1A1A]">
                {t('លទ្ធផលស្វែងរក', 'Search results')} ({filteredProducts.length})
              </h2>
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-[13px] text-[#555555] underline cursor-pointer"
              >
                {t('សម្អាត', 'Clear')}
              </button>
            </div>
            {filteredProducts.length === 0 ? (
              <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-8 text-center text-[14px] text-[#767676]">
                {t(
                  `មិនមានផលិតផលត្រូវនឹង «${searchQuery}» ទេ`,
                  `No products matching "${searchQuery}"`
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3.5">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-[24px] bg-white border border-[#E5E5E5] p-3 flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProduct(p.id, 'featured_product')}
                      className="cursor-pointer text-left"
                    >
                      <MediaSlot
                        imageUrl={p.imageUrl}
                        alt={trProductName(p.name)}
                        className="w-full aspect-square rounded-[18px]"
                      />
                      <h3 className="mt-3 text-[14px] font-bold text-[#1A1A1A] truncate">
                        {trProductName(p.name)}
                      </h3>
                      <p className="mt-0.5 text-[13px] text-[#555555] tabular-nums">
                        {formatMoneyShort(p.price)}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickBuy(p, 'cart')}
                      className="mt-3 h-[42px] rounded-full bg-krama-charcoal text-white text-[13px] font-semibold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
                    >
                      {t('ដាក់ក្នុងកន្ត្រក', 'Add to Bag')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Admin-Editable Promotion Product Banner */}
            {settings.promotion?.enabled && (() => {
              const promo = settings.promotion;
              const linked =
                products.find((p) => p.id === promo.productId) || products[0];
              return (
                <div className="animate-card-rise stagger-1">
                  <PromotionBannerCard
                    promotion={promo}
                    productImageUrl={linked?.imageUrl}
                    onPress={() => {
                      if (linked) onOpenProduct(linked.id, 'featured_product');
                    }}
                  />
                </div>
              );
            })()}

            {/* 2-Column Featured Bento Row — Clean full-bleed edge-to-edge photography */}
            <div className="grid grid-cols-2 gap-3.5 items-stretch">
              {cardLeft && (
                <div
                  style={{
                    backgroundImage:
                      'linear-gradient(145deg, #FFFFFF 0%, #F2F2EF 58%, #E4E4E0 100%)',
                  }}
                  className="group relative rounded-[24px] min-h-[258px] p-4 flex flex-col justify-between overflow-hidden border border-black/8 shadow-[0_4px_18px_rgba(0,0,0,0.05)] bg-white animate-card-rise stagger-2 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(0,0,0,0.09)]"
                >
                  {cardLeft.imageUrl && (
                    <img
                      src={cardLeft.imageUrl}
                      alt={trProductName(cardLeft.name)}
                      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    style={{
                      backgroundImage: cardLeft.imageUrl
                        ? 'linear-gradient(180deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.34) 36%, rgba(255,255,255,0) 64%, rgba(0,0,0,0.12) 100%)'
                        : 'radial-gradient(circle at 86% 24%, rgba(0,0,0,0.05) 0%, transparent 56%)',
                    }}
                    className="absolute inset-0 pointer-events-none"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenProduct(cardLeft.id, 'featured_product')}
                    className="relative z-10 text-left flex-1 flex flex-col justify-start cursor-pointer"
                  >
                    <h2 className="text-[18px] font-extrabold text-[#1A1A1A] leading-tight">
                      {trProductName(cardLeft.name)}
                    </h2>
                    <p className="mt-0.5 text-[12px] font-medium text-[#3A3A3A]">
                      {trProductSubtitle(cardLeft.subtitle) || formatMoneyShort(cardLeft.price)}
                    </p>
                    {!cardLeft.imageUrl && (
                      <div className="flex-1 flex items-center justify-center py-4">
                        <span className="text-[12px] text-[#767676]">
                          {t('រូប', 'Image')}
                        </span>
                      </div>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickBuy(cardLeft, 'buy_now')}
                    className="relative z-10 mt-3 self-start h-[42px] px-7 rounded-full bg-krama-charcoal text-white text-[14px] font-bold hover:bg-krama-charcoal-hover active:scale-95 transition-all cursor-pointer shadow-sm"
                  >
                    {t('ទិញ', 'Buy')}
                  </button>
                </div>
              )}

              {cardRight && (
                <div
                  style={{
                    backgroundImage:
                      'linear-gradient(145deg, #1E1E1E 0%, var(--color-krama-charcoal) 62%, #2E2E2E 100%)',
                  }}
                  className="group relative rounded-[24px] min-h-[258px] p-4 flex flex-col justify-between overflow-hidden shadow-[0_4px_18px_rgba(0,0,0,0.08)] text-white animate-card-rise stagger-3 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(0,0,0,0.14)]"
                >
                  {cardRight.imageUrl && (
                    <img
                      src={cardRight.imageUrl}
                      alt={trProductName(cardRight.name)}
                      className="absolute inset-0 w-full h-full object-cover object-[center_18%] transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    style={{
                      backgroundImage: cardRight.imageUrl
                        ? 'linear-gradient(180deg, rgba(16,16,16,0.72) 0%, rgba(16,16,16,0.22) 40%, rgba(16,16,16,0.04) 68%, rgba(16,16,16,0.52) 100%)'
                        : 'radial-gradient(circle at 86% 20%, rgba(255,255,255,0.12) 0%, transparent 54%)',
                    }}
                    className="absolute inset-0 pointer-events-none"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenProduct(cardRight.id, 'featured_product')}
                    className="relative z-10 text-left flex-1 flex flex-col justify-start cursor-pointer"
                  >
                    <h2 className="text-[18px] font-extrabold text-white leading-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
                      {trProductName(cardRight.name)}
                    </h2>
                    <p className="mt-0.5 text-[12px] font-medium text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
                      {trProductSubtitle(cardRight.subtitle) || formatMoneyShort(cardRight.price)}
                    </p>
                    {!cardRight.imageUrl && (
                      <div className="flex-1 flex items-center justify-center py-4">
                        <span className="text-[12px] text-white/70">
                          {t('រូប', 'Image')}
                        </span>
                      </div>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickBuy(cardRight, 'buy_now')}
                    className="relative z-10 mt-3 self-start h-[42px] px-7 rounded-full bg-white text-[#1A1A1A] text-[14px] font-bold hover:bg-[#F1F1F1] active:scale-95 transition-all cursor-pointer shadow-sm"
                  >
                    {t('ទិញ', 'Buy')}
                  </button>
                </div>
              )}
            </div>

            {/* Full-width Outlined "See All" Pill Button */}
            <button
              type="button"
              onClick={() => onOpenCategoryPage(activeCategoryId)}
              className="group w-full h-[54px] rounded-full bg-white border border-[#2A2A2A] text-[16px] font-bold text-[#1A1A1A] flex items-center justify-center gap-2 hover:bg-[#F3F3F3] active:scale-[0.985] transition-all cursor-pointer animate-card-rise stagger-3"
            >
              <span>{t('មើលទាំងអស់', 'See All')}</span>
              <ArrowRight className="w-4 h-4 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            {/* Large Featured Spotlight Card — Clean full-bleed edge-to-edge photography */}
            {spotlight && (
              <div
                style={{
                  backgroundImage:
                    'linear-gradient(125deg, #FFFFFF 0%, #F4F4F2 55%, #E3E3DF 100%)',
                }}
                className="group relative rounded-[24px] min-h-[218px] p-5 flex flex-col justify-between overflow-hidden border border-black/8 shadow-[0_4px_18px_rgba(0,0,0,0.05)] bg-white animate-card-rise stagger-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(0,0,0,0.09)]"
              >
                {spotlight.imageUrl && (
                  <img
                    src={spotlight.imageUrl}
                    alt={trProductName(spotlight.name)}
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div
                  aria-hidden="true"
                  style={{
                    backgroundImage: spotlight.imageUrl
                      ? 'linear-gradient(98deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.68) 44%, rgba(255,255,255,0.10) 76%, rgba(255,255,255,0) 100%)'
                      : 'radial-gradient(circle at 88% 22%, rgba(0,0,0,0.06) 0%, transparent 56%)',
                  }}
                  className="absolute inset-0 pointer-events-none"
                />
                <button
                  type="button"
                  onClick={() => onOpenProduct('statue-print-hoodie', 'featured_product')}
                  className="relative z-10 text-left flex-1 flex flex-col justify-start max-w-[74%] cursor-pointer"
                >
                  <h2 className="text-[19px] font-extrabold text-[#1A1A1A] leading-tight">
                    {trProductName(spotlight.name)}
                  </h2>
                  <p className="mt-1 text-[13px] font-medium text-[#3A3A3A]">
                    {trProductSubtitle(spotlight.subtitle) || formatMoneyShort(spotlight.price)}
                  </p>
                </button>
                <div className="relative z-10 mt-6 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onQuickBuy(spotlight, 'buy_now')}
                    className="h-[42px] px-7 rounded-full bg-krama-charcoal text-white text-[14px] font-bold hover:bg-krama-charcoal-hover active:scale-95 transition-all cursor-pointer shadow-sm"
                  >
                    {t('ទិញ', 'Buy')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(spotlight.id, 'product_360')}
                    className="text-[13px] font-semibold text-[#1A1A1A] bg-white/85 backdrop-blur-sm px-3.5 py-1.5 rounded-full hover:bg-white cursor-pointer shadow-xs"
                  >
                    {t('មើល 360°', 'View 360°')}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        <StoreFooter settings={settings} onNavigate={onNavigate} />
      </div>

      <StoreBottomNav active="home" cartCount={cartCount} onNavigate={onNavigate} />
    </div>
  );
}

/* ============================================================================
 * 2. FEATURED PRODUCT OVERVIEW (PDF2 Page 2)
 * ========================================================================== */
export function FeaturedProductScreen({
  product,
  recommendations,
  isWishlisted,
  onToggleWishlist,
  onOpenProduct,
  onOpen360,
  onOpenModelView,
  onOpenVariantSheet,
  onBack,
}: {
  product: Product;
  recommendations: Product[];
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onOpenProduct: (id: string) => void;
  onOpen360: () => void;
  onOpenModelView: () => void;
  onOpenVariantSheet: (mode: 'cart' | 'buy_now', targetProduct?: Product) => void;
  onBack: () => void;
}) {
  const { t, trProductName } = useI18n();
  const colorCount = product.colors.length || 4;
  const styleCount = product.styleCount || 3;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-28 space-y-5">
        <div className="flex items-center justify-between">
          <BackLink onClick={onBack} />
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            className="w-10 h-10 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label="Toggle wishlist"
          >
            <Heart
              className={`w-4 h-4 ${
                isWishlisted
                  ? 'fill-krama-crimson text-krama-crimson'
                  : 'text-[#444444]'
              }`}
            />
          </button>
        </div>

        {/* Hero Card — Clean full-bleed edge-to-edge photography */}
        <section
          style={{
            backgroundImage:
              'linear-gradient(125deg, #1A1A1A 0%, var(--color-krama-charcoal) 62%, #2E2E2E 100%)',
          }}
          className="group relative rounded-[28px] min-h-[268px] p-6 flex flex-col justify-between overflow-hidden shadow-[0_6px_22px_rgba(0,0,0,0.08)] text-white animate-card-rise stagger-1"
        >
          {product.imageUrl && (
            <img
              src={product.imageUrl}
              alt={trProductName(product.name)}
              onClick={onOpenModelView}
              className="absolute inset-0 w-full h-full object-cover object-center cursor-pointer transition-transform duration-700 ease-out group-hover:scale-[1.045]"
              referrerPolicy="no-referrer"
            />
          )}
          <div
            aria-hidden="true"
            style={{
              backgroundImage: product.imageUrl
                ? 'linear-gradient(96deg, rgba(16,16,16,0.90) 0%, rgba(16,16,16,0.68) 40%, rgba(16,16,16,0.18) 70%, rgba(16,16,16,0.02) 100%)'
                : 'radial-gradient(circle at 86% 24%, rgba(255,255,255,0.12) 0%, transparent 54%)',
            }}
            className="absolute inset-0 pointer-events-none"
          />
          <button
            type="button"
            onClick={onOpenModelView}
            className="relative z-10 text-left flex-1 flex flex-col justify-center max-w-[74%] cursor-pointer"
          >
            <h1 className="text-[26px] font-extrabold leading-[1.2] tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
              {trProductName(product.name)}
            </h1>
            <p className="mt-2.5 text-[14px] text-white/95 tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
              {formatMoneyShort(product.price)} · {t('មានច្រើនទំហំ', 'Multiple sizes')}
            </p>
            {!product.imageUrl && (
              <span className="mt-3 text-[12px] text-white/70">
                {t('ចុចដើម្បីមើលរូបម៉ូដែល', 'Tap to view model photo')}
              </span>
            )}
          </button>
          <div className="relative z-10 mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpenVariantSheet('buy_now', product)}
              className="h-[44px] px-7 rounded-full bg-white text-[#1A1A1A] text-[14px] font-bold hover:bg-[#F1F1F1] active:scale-95 transition-all cursor-pointer whitespace-nowrap shadow-sm"
            >
              {t('ទិញឥឡូវ', 'Buy Now')}
            </button>
            <button
              type="button"
              onClick={onOpenModelView}
              className="text-[12px] font-semibold text-white bg-black/35 backdrop-blur-sm px-3.5 py-2 rounded-full hover:bg-black/50 cursor-pointer whitespace-nowrap"
            >
              {t('រូបម៉ូដែល', 'Model photo')}
            </button>
          </div>
        </section>

        {/* 3 Attribute Cards */}
        <section className="grid grid-cols-3 gap-3 animate-card-rise stagger-2">
          <button
            type="button"
            onClick={() => onOpenVariantSheet('cart', product)}
            className="rounded-[22px] bg-krama-charcoal text-white p-3.5 h-[112px] flex flex-col justify-between text-left shadow-sm hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[14px] font-bold">{t('ពណ៌', 'Color')}</span>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center -space-x-1.5">
                {(product.colors.length > 0 ? product.colors : DEFAULT_COLORS)
                  .slice(0, 4)
                  .map((col) => (
                    <span
                      key={col.id}
                      style={{ backgroundColor: col.hex }}
                      className="w-4 h-4 rounded-full border-[1.5px] border-white/80 shadow-xs"
                    />
                  ))}
              </div>
              <span className="block text-[12px] text-white/85">
                {colorCount} {t('ពណ៌', 'colors')}
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onOpenVariantSheet('cart', product)}
            className="rounded-[22px] bg-white border border-[#E5E5E5] text-[#1A1A1A] p-3.5 h-[112px] flex flex-col justify-between text-left shadow-xs hover:border-[#C8C8C8] active:scale-[0.98] transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[14px] font-bold">{t('ទំហំ', 'Size')}</span>
              <span className="w-7 h-7 rounded-full bg-[#F4F4F2] flex items-center justify-center text-[#3A3A3A]">
                <Ruler className="w-3.5 h-3.5" />
              </span>
            </div>
            <span className="text-[13px] font-semibold text-[#555555] font-sans">
              S–XXL
            </span>
          </button>
          <button
            type="button"
            onClick={onOpen360}
            className="rounded-[22px] bg-white border border-[#E5E5E5] text-[#1A1A1A] p-3.5 h-[112px] flex flex-col justify-between text-left shadow-xs hover:border-[#C8C8C8] active:scale-[0.98] transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[14px] font-bold">{t('ស្ទីល', 'Style')}</span>
              <span className="w-7 h-7 rounded-full bg-[#F4F4F2] flex items-center justify-center text-[#3A3A3A]">
                <Layers className="w-3.5 h-3.5" />
              </span>
            </div>
            <span className="text-[12px] font-medium text-[#555555]">
              {styleCount} {t('ស្ទីល', 'styles')}
            </span>
          </button>
        </section>

        {/* Recommendations ("អ្នកប្រហែលជាចូលចិត្ត") */}
        <section className="space-y-3">
          <h2 className="text-[17px] font-extrabold text-[#1A1A1A]">
            {t('អ្នកប្រហែលជាចូលចិត្ត', 'You May Also Like')}
          </h2>
          <div className="grid grid-cols-2 gap-3.5">
            {recommendations.slice(0, 2).map((item, idx) => {
              const dark = idx === 0;
              return (
                <div
                  key={item.id}
                  style={{
                    backgroundImage: dark
                      ? 'linear-gradient(145deg, #1E1E1E 0%, var(--color-krama-charcoal) 62%, #2E2E2E 100%)'
                      : 'linear-gradient(145deg, #FFFFFF 0%, #F2F2EF 58%, #E4E4E0 100%)',
                  }}
                  className={`group relative rounded-[24px] min-h-[222px] p-4 flex flex-col justify-between overflow-hidden shadow-[0_4px_18px_rgba(0,0,0,0.06)] animate-card-rise ${
                    dark ? 'stagger-3 text-white' : 'stagger-4 bg-white border border-black/8 text-[#1A1A1A]'
                  } transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,0,0,0.1)]`}
                >
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={trProductName(item.name)}
                      className="absolute inset-0 w-full h-full object-cover object-[center_20%] transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    style={{
                      backgroundImage: item.imageUrl
                        ? dark
                          ? 'linear-gradient(180deg, rgba(16,16,16,0.72) 0%, rgba(16,16,16,0.20) 40%, rgba(16,16,16,0.04) 68%, rgba(16,16,16,0.50) 100%)'
                          : 'linear-gradient(180deg, rgba(255,255,255,0.84) 0%, rgba(255,255,255,0.34) 36%, rgba(255,255,255,0) 64%, rgba(0,0,0,0.12) 100%)'
                        : dark
                        ? 'radial-gradient(circle at 86% 20%, rgba(255,255,255,0.12) 0%, transparent 54%)'
                        : 'radial-gradient(circle at 86% 24%, rgba(0,0,0,0.05) 0%, transparent 56%)',
                    }}
                    className="absolute inset-0 pointer-events-none"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenProduct(item.id)}
                    className="relative z-10 text-left flex-1 flex flex-col justify-start cursor-pointer"
                  >
                    <h3
                      className={`text-[15px] font-extrabold leading-tight truncate ${
                        dark ? 'drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]' : ''
                      }`}
                    >
                      {trProductName(item.name)}
                    </h3>
                    <p
                      className={`mt-0.5 text-[13px] font-medium tabular-nums ${
                        dark
                          ? 'text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]'
                          : 'text-[#3A3A3A]'
                      }`}
                    >
                      {formatMoneyShort(item.price)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenVariantSheet('buy_now', item)}
                    className={`relative z-10 mt-3 self-start h-[40px] px-6 rounded-full text-[13px] font-bold active:scale-95 transition-all cursor-pointer shadow-sm ${
                      dark
                        ? 'bg-white text-[#1A1A1A] hover:bg-[#F1F1F1]'
                        : 'bg-krama-charcoal text-white hover:bg-krama-charcoal-hover'
                    }`}
                  >
                    {t('ទិញ', 'Buy')}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Sticky Dual Action Pills */}
      <div className="sticky bottom-0 z-30 bg-[#F9F9F9]/95 backdrop-blur-sm px-5 py-4 border-t border-[#ECECEC]">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onOpenVariantSheet('cart', product)}
            className="h-[52px] rounded-full bg-white border border-[#2A2A2A] text-[15px] font-bold text-[#1A1A1A] hover:bg-[#F2F2F2] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            {t('ដាក់ក្នុងកន្ត្រក', 'Add to Bag')}
          </button>
          <button
            type="button"
            onClick={() => onOpenVariantSheet('buy_now', product)}
            className="h-[52px] rounded-full bg-krama-charcoal text-[15px] font-bold text-white hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            {t('ទិញឥឡូវ', 'Buy Now')}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. PRODUCT 360° GALLERY (PDF2 Page 3)
 * ========================================================================== */
export function Product360Screen({
  product,
  onBack,
  onSwitchProduct,
  onOpenVariantSheet,
}: {
  product: Product;
  onBack: () => void;
  onSwitchProduct: () => void;
  onOpenVariantSheet: (mode: 'cart' | 'buy_now') => void;
}) {
  const { t, trProductDesc, trPlaceholder } = useI18n();
  const [selectedThumb, setSelectedThumb] = useState(3);
  const [activeTab, setActiveTab] = useState<'wardrobe' | 'about' | 'reviews'>('about');
  const [rotation, setRotation] = useState(0);
  const dragStartRef = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragStartRef.current === null) return;
    const dx = e.clientX - dragStartRef.current;
    setRotation((prev) => prev + dx * 0.6);
    dragStartRef.current = e.clientX;
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const angleNormalized = ((Math.round(rotation) % 360) + 360) % 360;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-28 space-y-4">
        <BackLink onClick={onBack} />
        <div className="flex items-center justify-between -mt-1">
          <h1 className="text-[26px] font-extrabold text-[#1A1A1A]">
            {t('ផលិតផល', 'Product')}
          </h1>
          <button
            type="button"
            onClick={onSwitchProduct}
            className="text-[14px] font-semibold text-[#1A1A1A] hover:opacity-70 cursor-pointer"
          >
            {t('ប្តូរផលិតផល', 'Switch item')}
          </button>
        </div>

        {/* 360 Viewer Box with Curved Bottom Arc */}
        <div className="relative select-none">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onClick={() => setRotation((r) => r + 90)}
            className="w-full h-[300px] rounded-[26px] bg-[#E8E8E8] flex flex-col items-center justify-center cursor-grab active:cursor-grabbing overflow-hidden relative"
          >
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                style={{ transform: `perspective(800px) rotateY(${rotation * 0.25}deg)` }}
                className="w-full h-full object-cover transition-transform duration-150"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div
                className="flex flex-col items-center gap-2 transition-transform duration-150"
                style={{ transform: `rotate(${(rotation % 360) * 0.08}deg)` }}
              >
                <RotateCw className="w-6 h-6 text-[#555555]" />
                <span className="text-[15px] font-medium text-[#333333]">
                  {t('រូបផលិតផល 360°', '360° Product View')}
                </span>
                <span className="text-[12px] text-[#767676] tabular-nums">
                  {t(
                    `មុំ ${angleNormalized}° · អូសដើម្បីបង្វិល`,
                    `Angle ${angleNormalized}° · Drag to rotate`
                  )}
                </span>
              </div>
            )}
          </div>
          {/* Curved rotation arc matching PDF2 Page 3 */}
          <svg
            viewBox="0 0 360 34"
            className="w-full h-[32px] -mt-3 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M 22 0 L 22 14 Q 180 40 338 14 L 338 0"
              fill="none"
              stroke="#555555"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* 4 Numbered Thumbnails */}
        <div className="grid grid-cols-4 gap-3 pt-1">
          {[1, 2, 3, 4].map((num) => {
            const isSelected = selectedThumb === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => {
                  setSelectedThumb(num);
                  setRotation((num - 1) * 90);
                }}
                className={`h-[76px] rounded-[18px] bg-[#E8E8E8] text-[15px] font-medium flex items-center justify-center transition-all cursor-pointer tabular-nums ${
                  isSelected
                    ? 'border-[1.8px] border-[#2A2A2A] text-[#1A1A1A] font-bold'
                    : 'border border-transparent text-[#555555] hover:border-[#BDBDBD]'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>

        {/* 3 Clean Tab Links */}
        <div className="flex items-center justify-between pt-2 px-1">
          {(
            [
              { id: 'wardrobe', label: t('ទូខោអាវ', 'Styling') },
              { id: 'about', label: t('អំពី', 'About') },
              { id: 'reviews', label: t('មតិ', 'Reviews') },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-1.5 text-[15px] transition-colors cursor-pointer ${
                  active
                    ? 'font-bold text-[#1A1A1A] border-b-2 border-[#1A1A1A]'
                    : 'font-normal text-[#666666] hover:text-[#1A1A1A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="pt-1 text-[14px] leading-relaxed text-[#444444]">
          {activeTab === 'about' && <p>{trProductDesc(product.description)}</p>}
          {activeTab === 'wardrobe' && (
            <div className="rounded-[20px] bg-white border border-[#E5E5E5] p-4 space-y-2">
              <p className="font-semibold text-[#1A1A1A]">
                {t('ការផ្គូផ្គងឈុតដែលសមស្រប', 'Recommended Pairing')}
              </p>
              <p className="text-[13px] text-[#555555]">
                {t(
                  'ស័ក្តិសមផ្គូផ្គងជាមួយ ខោ Cargo ពណ៌ប្រផេះ ឬ ខោជើងធំ និងមួក Cap ដើម្បីទទួលបានស្ទីល Streetwear។',
                  'Pairs naturally with gray Cargo Pants or Wide-Leg Pants and a curved Cap for an everyday streetwear look.'
                )}
              </p>
            </div>
          )}
          {activeTab === 'reviews' && (
            <div className="space-y-2.5">
              {(product.reviews || []).map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-[20px] bg-white border border-[#E5E5E5] p-3.5"
                >
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-bold text-[#1A1A1A]">
                      {trPlaceholder(rev.author)}
                    </span>
                    <span className="text-[#767676]">
                      {trPlaceholder(rev.date)}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#444444]">
                    {trPlaceholder(rev.text)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Dual Action Pills */}
      <div className="sticky bottom-0 z-30 bg-[#F9F9F9]/95 backdrop-blur-sm px-5 py-4 border-t border-[#ECECEC]">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onOpenVariantSheet('cart')}
            className="h-[52px] rounded-full bg-white border border-[#2A2A2A] text-[15px] font-bold text-[#1A1A1A] hover:bg-[#F2F2F2] active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('ដាក់ក្នុងកន្ត្រក', 'Add to Bag')}
          </button>
          <button
            type="button"
            onClick={() => onOpenVariantSheet('buy_now')}
            className="h-[52px] rounded-full bg-krama-charcoal text-[15px] font-bold text-white hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('ទិញឥឡូវ', 'Buy Now')}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. PRODUCT MODEL VIEW (PDF2 Page 4)
 * ========================================================================== */
export function ProductModelScreen({
  product,
  allProducts,
  onSelectProduct,
  onOpenSizeGuide,
  onAddToCart,
  onBuyNow,
  onBack,
  onSwitchProduct,
}: {
  product: Product;
  allProducts: Product[];
  onSelectProduct: (id: string) => void;
  onOpenSizeGuide: () => void;
  onAddToCart: (size: SizeKey, color: ProductColor) => void;
  onBuyNow: (size: SizeKey, color: ProductColor) => void;
  onBack: () => void;
  onSwitchProduct: () => void;
}) {
  const { t, trColor } = useI18n();
  const colors = product.colors.length > 0 ? product.colors : DEFAULT_COLORS;
  const [selectedSize, setSelectedSize] = useState<SizeKey>('XL');
  const [selectedColor, setSelectedColor] = useState<ProductColor>(colors[0]);
  const [dotIndex, setDotIndex] = useState(2);

  const carouselProducts = allProducts.slice(0, 6);

  const handleStep = (dir: -1 | 1) => {
    const next = (dotIndex + dir + carouselProducts.length) % carouselProducts.length;
    setDotIndex(next);
    if (carouselProducts[next]) {
      onSelectProduct(carouselProducts[next].id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-6 flex flex-col">
        <BackLink onClick={onBack} />
        <div className="flex items-center justify-between -mt-1 mb-4">
          <h1 className="text-[26px] font-extrabold text-[#1A1A1A]">
            {t('ផលិតផល', 'Product')}
          </h1>
          <button
            type="button"
            onClick={onSwitchProduct}
            className="text-[14px] font-semibold text-[#1A1A1A] hover:opacity-70 cursor-pointer"
          >
            {t('ប្តូរផលិតផល', 'Switch item')}
          </button>
        </div>

        {/* Tall Model Photo Container */}
        <div className="flex-1 min-h-[340px] flex flex-col">
          <MediaSlot
            label={t('រូបម៉ូដែលពាក់ផលិតផល', 'Model wearing product')}
            imageUrl={product.imageUrl}
            alt={product.name}
            className="w-full flex-1 min-h-[340px] rounded-[26px]"
            textClassName="text-[15px] text-[#3A3A3A]"
          />
        </div>

        {/* Inline Size + Color Dots Row */}
        <div className="mt-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            {SIZES.map((sz) => {
              const active = selectedSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`pb-1.5 text-[15px] font-sans transition-colors cursor-pointer ${
                    active
                      ? 'font-extrabold text-[#1A1A1A] border-b-2 border-[#1A1A1A]'
                      : 'font-bold text-[#2A2A2A]/70 hover:text-[#1A1A1A]'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {colors.slice(0, 4).map((col) => {
              const active = selectedColor.id === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setSelectedColor(col)}
                  title={col.name}
                  className={`w-[24px] h-[24px] rounded-full transition-transform cursor-pointer ${
                    active ? 'ring-2 ring-[#2A2A2A] ring-offset-2 scale-105' : 'border border-[#9A9A9A]'
                  }`}
                  style={{ backgroundColor: col.hex }}
                  aria-label={col.name}
                />
              );
            })}
          </div>
        </div>

        {/* Links Row: Size Chart & Color */}
        <div className="mt-3 flex items-center justify-between text-[13px] text-[#4A4A4A]">
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="hover:underline cursor-pointer"
          >
            {t('តារាងទំហំ', 'Size Guide')}
          </button>
          <span>
            {t('ពណ៌:', 'Color:')} {trColor(selectedColor.name)}
          </span>
        </div>

        {/* Dual Action Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onAddToCart(selectedSize, selectedColor)}
            className="h-[52px] rounded-full bg-white border border-[#2A2A2A] text-[15px] font-bold text-[#1A1A1A] hover:bg-[#F2F2F2] active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('ដាក់ក្នុងកន្ត្រក', 'Add to Bag')}
          </button>
          <button
            type="button"
            onClick={() => onBuyNow(selectedSize, selectedColor)}
            className="h-[52px] rounded-full bg-krama-charcoal text-[15px] font-bold text-white hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('ទិញឥឡូវ', 'Buy Now')}
          </button>
        </div>

        {/* Dark Carousel Controller Pill (PDF2 Page 4) */}
        <div className="mt-6 h-[56px] rounded-full bg-krama-charcoal px-6 flex items-center justify-between text-white">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            className="p-2 hover:opacity-75 cursor-pointer"
            aria-label="Previous product"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            {carouselProducts.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setDotIndex(idx);
                  onSelectProduct(p.id);
                }}
                aria-label={p.name}
                className={`rounded-full transition-all cursor-pointer ${
                  dotIndex === idx
                    ? 'w-2 h-2 bg-white'
                    : 'w-1.5 h-1.5 bg-white/45'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => handleStep(1)}
            className="p-2 hover:opacity-75 cursor-pointer"
            aria-label="Next product"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. CATEGORY LISTING SCREEN (PDF2 Pages 18–21)
 * ========================================================================== */
export function CategoryListScreen({
  category,
  products,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onBack,
}: {
  category: Category;
  products: Product[];
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onOpenProduct: (id: string) => void;
  onQuickAdd: (product: Product) => void;
  onBack: () => void;
}) {
  const { t, trCategory, trProductName } = useI18n();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'new' | 'popular'>('all');
  const [sortAsc, setSortAsc] = useState<boolean | null>(null);

  const items = useMemo(() => {
    let list = products.filter((p) => p.categoryId === category.id);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }
    if (filter === 'new') list = list.filter((p) => p.isNew);
    if (filter === 'popular') list = list.filter((p) => p.isPopular);
    if (sortAsc !== null) {
      list = [...list].sort((a, b) => (sortAsc ? a.price - b.price : b.price - a.price));
    }
    return list;
  }, [products, category.id, search, filter, sortAsc]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-10 space-y-4">
        <BackLink onClick={onBack} />
        <h1 className="text-[28px] font-extrabold text-[#1A1A1A] -mt-1">
          {trCategory(category.name)}
        </h1>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t(
            category.searchPlaceholder || `ស្វែងរក${category.name}`,
            `Search ${trCategory(category.name)}`
          )}
          className="w-full h-[50px] px-5 rounded-full bg-white border border-[#DEDEDE] text-[14px] text-[#1A1A1A] placeholder:text-[#888888] focus:outline-none focus:border-krama-charcoal"
        />

        {/* Interactive Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`h-[44px] px-5 rounded-full text-[13px] font-bold shrink-0 cursor-pointer transition-colors ${
              filter === 'all'
                ? 'bg-krama-charcoal text-white'
                : 'bg-white text-[#2A2A2A] border border-[#2A2A2A]/40'
            }`}
          >
            {t('ទាំងអស់', 'All')}
          </button>
          <button
            type="button"
            onClick={() => setFilter('new')}
            className={`h-[44px] px-5 rounded-full text-[13px] font-bold shrink-0 cursor-pointer transition-colors ${
              filter === 'new'
                ? 'bg-krama-charcoal text-white'
                : 'bg-white text-[#2A2A2A] border border-[#2A2A2A]/40'
            }`}
          >
            {t('ថ្មី', 'New')}
          </button>
          <button
            type="button"
            onClick={() => setFilter('popular')}
            className={`h-[44px] px-5 rounded-full text-[13px] font-bold shrink-0 cursor-pointer transition-colors ${
              filter === 'popular'
                ? 'bg-krama-charcoal text-white'
                : 'bg-white text-[#2A2A2A] border border-[#2A2A2A]/40'
            }`}
          >
            {t('ពេញនិយម', 'Popular')}
          </button>
          <button
            type="button"
            onClick={() => setSortAsc((prev) => (prev === null ? true : !prev))}
            className={`h-[44px] px-4 rounded-full text-[13px] font-bold shrink-0 cursor-pointer transition-colors ${
              sortAsc !== null
                ? 'bg-krama-charcoal text-white'
                : 'bg-white text-[#2A2A2A] border border-[#2A2A2A]/40'
            }`}
          >
            {t('តម្លៃ', 'Price')} {sortAsc === true ? '↑' : '↓'}
          </button>
        </div>

        {/* 2-Column Product Grid */}
        {items.length === 0 ? (
          <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-8 text-center text-[14px] text-[#767676]">
            {t('មិនមានផលិតផលក្នុងប្រភេទនេះទេ', 'No products in this category')}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5">
            {items.map((p, idx) => {
              const liked = wishlistIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  style={{ animationDelay: `${Math.min(idx * 45, 270)}ms` }}
                  className="rounded-[24px] bg-white border border-[#E5E5E5] p-3 flex flex-col animate-card-rise transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(p.id)}
                      className="w-full cursor-pointer text-left"
                    >
                      <MediaSlot
                        imageUrl={p.imageUrl}
                        alt={trProductName(p.name)}
                        className="w-full h-[132px] rounded-[18px]"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(p.id)}
                      aria-label="Toggle wishlist"
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm cursor-pointer active:scale-90 transition-transform"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          liked
                            ? 'fill-krama-crimson text-krama-crimson'
                            : 'text-[#888888]'
                        }`}
                      />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(p.id)}
                    className="mt-3 text-left cursor-pointer"
                  >
                    <h3 className="text-[14px] font-bold text-[#1A1A1A] truncate">
                      {trProductName(p.name)}
                    </h3>
                    <p className="mt-0.5 text-[13px] text-[#555555] tabular-nums">
                      {formatMoneyShort(p.price)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickAdd(p)}
                    className="mt-3 h-[42px] rounded-full bg-krama-charcoal text-white text-[13px] font-semibold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
                  >
                    {t('ដាក់ក្នុងកន្ត្រក', 'Add to Bag')}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. VARIANT SELECTION BOTTOM SHEET (PDF1 Page 1)
 * ========================================================================== */
export function VariantSheetModal({
  open,
  product,
  mode,
  onClose,
  onOpenSizeGuide,
  onConfirm,
}: {
  open: boolean;
  product: Product | null;
  mode: 'cart' | 'buy_now';
  onClose: () => void;
  onOpenSizeGuide: () => void;
  onConfirm: (product: Product, size: SizeKey, color: ProductColor, mode: 'cart' | 'buy_now') => void;
}) {
  const { t, trColor, trProductName } = useI18n();
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [selectedSize, setSelectedSize] = useState<SizeKey | null>(null);

  if (!open || !product) return null;

  const colors = product.colors.length > 0 ? product.colors : DEFAULT_COLORS;
  const ready = Boolean(selectedColor && selectedSize);

  const handleClose = () => {
    setSelectedColor(null);
    setSelectedSize(null);
    onClose();
  };

  const handleSubmit = () => {
    if (!selectedColor || !selectedSize) return;
    onConfirm(product, selectedSize, selectedColor, mode);
    setSelectedColor(null);
    setSelectedSize(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px] animate-fade-in"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-[430px] rounded-t-[32px] bg-[#F9F9F9] px-5 pt-3 pb-7 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sheet Drag Handle */}
        <div className="flex justify-center mb-4">
          <span className="w-10 h-1 rounded-full bg-[#D0D0CE]" aria-hidden="true" />
        </div>

        {/* Top Row: Thumbnail + Name + Price + Close */}
        <div className="flex items-start gap-4">
          {product.imageUrl ? (
            <div className="w-[84px] h-[96px] rounded-[20px] bg-white border border-[#E6E6E6] p-1.5 shrink-0 flex items-center justify-center overflow-hidden shadow-xs">
              <img
                src={product.imageUrl}
                alt={trProductName(product.name)}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          ) : (
            <MediaSlot
              imageUrl={undefined}
              alt={trProductName(product.name)}
              className="w-[84px] h-[96px] rounded-[20px] shrink-0"
            />
          )}
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 className="text-[17px] font-extrabold text-[#1A1A1A] leading-snug truncate">
              {trProductName(product.name)}
            </h2>
            <p className="mt-0.5 text-[21px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
              {formatMoney(product.price)}
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E5E5] px-2.5 py-1 text-[12px] font-medium text-[#555555]">
              {selectedColor && (
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: selectedColor.hex }}
                />
              )}
              <span className="truncate">
                {selectedColor && selectedSize
                  ? `${trColor(selectedColor.name)} · ${t('ទំហំ', 'Size')} ${selectedSize}`
                  : selectedColor
                  ? `${trColor(selectedColor.name)} · ${t('ជ្រើសទំហំ', 'Pick size')}`
                  : selectedSize
                  ? `${t('ជ្រើសពណ៌', 'Pick color')} · ${t('ទំហំ', 'Size')} ${selectedSize}`
                  : t('មិនទាន់ជ្រើសរើស', 'Not selected yet')}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t('បិទ', 'Close')}
            className="w-9 h-9 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-[#555555] hover:text-[#1A1A1A] hover:bg-[#F2F2F2] active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-5 h-px bg-[#E9E9E7]" />

        {/* Color Selector */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-[14px] font-bold text-[#1A1A1A]">
              {t('ពណ៌', 'Color')}
            </h3>
            <span className="text-[12px] font-medium text-[#6B6B6B]">
              {selectedColor
                ? trColor(selectedColor.name)
                : `${colors.length} ${t('ជម្រើស', 'options')}`}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {colors.map((col) => {
              const active = selectedColor?.id === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setSelectedColor(col)}
                  className={`h-[42px] pl-2 pr-3.5 rounded-full inline-flex items-center gap-2 text-[13px] font-semibold transition-all active:scale-[0.97] cursor-pointer ${
                    active
                      ? 'bg-krama-charcoal text-white border border-krama-charcoal shadow-sm'
                      : 'bg-white text-[#2A2A2A] border border-[#E0E0DE] hover:border-[#A8A8A5]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center border ${
                      active ? 'border-white/60' : 'border-black/15'
                    }`}
                    style={{ backgroundColor: col.hex }}
                  >
                    {active && (
                      <Check
                        className={`w-3 h-3 stroke-[3] ${
                          col.hex.toLowerCase() === '#ffffff' ||
                          col.hex.toLowerCase() === '#f5f5f5' ||
                          col.hex.toLowerCase() === '#e5e5e5'
                            ? 'text-[#1A1A1A]'
                            : 'text-white'
                        }`}
                      />
                    )}
                  </span>
                  <span>{trColor(col.name)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Size Selector */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-[14px] font-bold text-[#1A1A1A]">
              {t('ទំហំ', 'Size')}
            </h3>
            <button
              type="button"
              onClick={onOpenSizeGuide}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#555555] hover:text-[#1A1A1A] underline underline-offset-2 cursor-pointer"
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>{t('តារាងទំហំ', 'Size Guide')}</span>
            </button>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {SIZES.map((sz) => {
              const active = selectedSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`h-[46px] rounded-[16px] text-[13px] font-bold font-sans transition-all active:scale-[0.96] cursor-pointer ${
                    active
                      ? 'bg-krama-charcoal text-white border border-krama-charcoal shadow-sm'
                      : 'bg-white text-[#1A1A1A] border border-[#E0E0DE] hover:border-[#A8A8A5] hover:bg-[#F5F5F3]'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>

        {/* Confirm CTA */}
        <button
          type="button"
          disabled={!ready}
          onClick={handleSubmit}
          className={`mt-6 w-full h-[54px] rounded-full text-[15px] font-bold transition-all ${
            ready
              ? 'bg-krama-charcoal text-white shadow-sm hover:bg-krama-charcoal-hover active:scale-[0.98] cursor-pointer'
              : 'bg-[#E2E2E0] text-[#7A7A78] cursor-not-allowed'
          }`}
        >
          {ready
            ? mode === 'buy_now'
              ? `${t('ទិញឥឡូវ', 'Buy Now')} · ${formatMoney(product.price)}`
              : t('ដាក់ក្នុងកន្ត្រក', 'Add to Bag')
            : t('សូមជ្រើសពណ៌ និងទំហំ', 'Please select color and size')}
        </button>
      </div>
    </div>
  );
}
