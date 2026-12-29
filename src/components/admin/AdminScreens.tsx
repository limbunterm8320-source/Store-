import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Ban,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  LayoutGrid,
  Megaphone,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  AdminUserRecord,
  BrandAnimationConfig,
  Category,
  CustomFontEntry,
  FooterConfig,
  FooterLinkConfig,
  Order,
  OrderStatus,
  Product,
  ProductColor,
  PromotionBanner,
  ScreenId,
  SizeKey,
  StoreSettings,
} from '../../types';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../lib/firebase';
import { isValidEmail, validateLoginInput } from '../../lib/authLogic';
import {
  BRAND_COLOR_PRESETS,
  DEFAULT_ACCENT_COLOR,
  DEFAULT_COLORS,
  DEFAULT_PRIMARY_COLOR,
  EXTRA_COLOR_PALETTE,
  formatMoney,
  formatMoneyShort,
  getTotalStock,
  INITIAL_BRAND_ANIMATION,
  INITIAL_FOOTER,
  INITIAL_PROMOTION,
  isValidHexColor,
  SIZES,
  WEEKLY_REVENUE,
} from '../../data/seed';
import {
  DEFAULT_LOGO_FONT,
  loadPresetPreviewFonts,
  MAX_CLOUD_FONT_BYTES,
  registerCustomFont,
  resolveLogoFontFamily,
  STORE_FONT_PRESETS,
} from '../../data/fonts';
import {
  AdminBottomNav,
  BackLink,
  BrandWordmark,
  MediaSlot,
  PromotionBannerCard,
  StoreFooter,
} from '../ui/KramaPrimitives';
import { LanguageSwitchPill, useI18n } from '../../i18n/I18nContext';

/* ============================================================================
 * 1. ADMIN LOGIN (PDF2 Page 10) — Strictly Backend-Verified Admin Access
 * ========================================================================== */
export function AdminLoginScreen({
  settings,
  currentUserEmail = null,
  currentUserIsAdmin = false,
  isSubmitting = false,
  authError = null,
  onClearError,
  onEmailLogin,
  onResetPassword,
  onSwitchAccount,
  onOpenDashboard,
  onBackToStore,
}: {
  settings: StoreSettings;
  currentUserEmail?: string | null;
  currentUserIsAdmin?: boolean;
  isSubmitting?: boolean;
  authError?: string | null;
  onClearError?: () => void;
  onEmailLogin: (email: string, password: string) => Promise<void>;
  onResetPassword?: (email: string) => Promise<void>;
  onSwitchAccount?: () => void;
  onOpenDashboard?: () => void;
  onBackToStore: () => void;
}) {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const activeError = localError || authError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError?.();

    const check = validateLoginInput(email, password);
    if (!check.valid) {
      setLocalError(lang === 'en' ? check.errorEn || null : check.errorKm || null);
      return;
    }

    await onEmailLogin(email.trim(), password);
  };

  const handleForgot = async () => {
    if (!onResetPassword) return;
    setLocalError(null);
    onClearError?.();
    if (!isValidEmail(email)) {
      setLocalError(
        t(
          'សូមបញ្ចូលអ៊ីមែល Admin ត្រឹមត្រូវជាមុន ដើម្បីទទួលតំណប្តូរពាក្យសម្ងាត់',
          'Please enter a valid Admin email first to receive a password reset link'
        )
      );
      return;
    }
    await onResetPassword(email.trim());
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#F9F9F9] px-5 py-10 relative">
      <div className="absolute top-5 right-5">
        <LanguageSwitchPill />
      </div>

      <div className="pt-5 mb-4">
        <h1 className="text-[30px] font-extrabold tracking-tight text-[#1A1A1A] font-sans leading-none flex items-baseline gap-2 flex-wrap">
          <BrandWordmark
            storeName={settings.storeName}
            brandAnimation={settings.brandAnimation}
            className="text-[30px] font-bold tracking-[0.04em] text-[#1A1A1A]"
          />
          <span className="text-[22px] font-semibold text-[#555555]">Admin</span>
        </h1>
      </div>
      <p className="text-[14px] text-[#444444] mb-6 inline-flex items-center gap-1.5">
        <Shield className="w-4 h-4 text-[#1A1A1A] shrink-0" />
        <span>
          {t(
            'សម្រាប់គណនី Admin ដែលបានកំណត់ប៉ុណ្ណោះ',
            'Pre-authorized Admin accounts only'
          )}
        </span>
      </p>

      {currentUserEmail && currentUserIsAdmin && onOpenDashboard && (
        <div className="mb-5 rounded-[20px] bg-white border border-[#2A2A2A]/20 p-4 space-y-3">
          <p className="text-[13px] text-[#1A1A1A]">
            {t('បានផ្ទៀងផ្ទាត់ជា Admin៖', 'Verified Admin: ')}{' '}
            <span className="font-bold font-sans">{currentUserEmail}</span>
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="h-[46px] rounded-full bg-krama-charcoal text-white text-[13px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
            >
              {t('ចូល Dashboard', 'Open Dashboard')}
            </button>
            {onSwitchAccount && (
              <button
                type="button"
                onClick={onSwitchAccount}
                className="h-[46px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[13px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
              >
                {t('ចាកចេញ', 'Sign Out')}
              </button>
            )}
          </div>
        </div>
      )}

      {currentUserEmail && !currentUserIsAdmin && (
        <div
          role="alert"
          className="mb-5 rounded-[20px] bg-[#FDF2F4] border border-krama-crimson/35 p-4 space-y-2.5 text-[13px] text-krama-crimson"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-snug">
              {t(
                `គណនីបច្ចុប្បន្ន (${currentUserEmail}) មិនមានសិទ្ធិ Admin ទេ។ សូមចូលដោយគណនី Admin ដែលបានកំណត់។`,
                `Current account (${currentUserEmail}) does not have Admin permission. Please sign in with an authorized Admin account.`
              )}
            </p>
          </div>
          {onSwitchAccount && (
            <button
              type="button"
              onClick={onSwitchAccount}
              className="h-[38px] px-4 rounded-full bg-white border border-krama-crimson/50 text-krama-crimson text-[12px] font-bold hover:bg-white/80 cursor-pointer"
            >
              {t('ចាកចេញពីគណនីនេះ', 'Sign out this account')}
            </button>
          )}
        </div>
      )}

      {activeError && (
        <div
          role="alert"
          className="mb-4 rounded-[18px] bg-[#FDF2F4] border border-krama-crimson/35 px-4 py-3 text-[13px] font-medium text-krama-crimson flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="leading-snug">{activeError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <label htmlFor="admin-email" className="block text-[14px] text-[#333333]">
            {t('អ៊ីមែល Admin', 'Admin Email')}
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            disabled={isSubmitting}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (activeError) {
                setLocalError(null);
                onClearError?.();
              }
            }}
            placeholder="admin@example.com"
            className="w-full h-[52px] px-5 rounded-full bg-white border border-[#9E9E9E] text-[14px] font-sans focus:outline-none focus:border-[#2A2A2A] disabled:opacity-60"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="admin-password" className="block text-[14px] text-[#333333]">
            {t('ពាក្យសម្ងាត់', 'Password')}
          </label>
          <div className="relative">
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              disabled={isSubmitting}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (activeError) {
                  setLocalError(null);
                  onClearError?.();
                }
              }}
              placeholder="••••••••"
              className="w-full h-[52px] pl-5 pr-12 rounded-full bg-white border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A] disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword
                  ? t('លាក់ពាក្យសម្ងាត់', 'Hide password')
                  : t('បង្ហាញពាក្យសម្ងាត់', 'Show password')
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#1A1A1A] cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {onResetPassword && (
          <div className="text-right -mt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleForgot()}
              className="text-[12px] font-medium text-[#555555] underline hover:text-[#1A1A1A] disabled:opacity-50 cursor-pointer"
            >
              {t('ភ្លេចពាក្យសម្ងាត់?', 'Forgot password?')}
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting
            ? t('កំពុងផ្ទៀងផ្ទាត់...', 'Verifying...')
            : t('ចូល Dashboard', 'Open Dashboard')}
        </button>
      </form>

      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={onBackToStore}
          className="text-[13px] text-[#666666] underline hover:text-[#1A1A1A] cursor-pointer"
        >
          ‹ {t('ត្រឡប់ទៅហាង', 'Back to Store')}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. ADMIN OVERVIEW DASHBOARD (PDF2 Page 11)
 * ========================================================================== */
export function AdminDashboardScreen({
  settings,
  products,
  orders,
  adminEmail = null,
  isAdminSignedIn = false,
  usersCount = 0,
  onGoogleSignIn,
  onNavigate,
  onEditProduct,
}: {
  settings: StoreSettings;
  products: Product[];
  orders: Order[];
  adminEmail?: string | null;
  isAdminSignedIn?: boolean;
  usersCount?: number;
  onGoogleSignIn?: () => void;
  onNavigate: (screen: ScreenId) => void;
  onEditProduct: (id: string) => void;
}) {
  const { t, trDay, trProductName } = useI18n();
  const [activeDay, setActiveDay] = useState<string | null>(null);
  const maxRev = Math.max(...WEEKLY_REVENUE.map((d) => d.amount));

  const lowStockRows = useMemo(() => {
    const entries: Array<{ product: Product; size: SizeKey; count: number }> = [];
    for (const p of products) {
      for (const sz of SIZES) {
        const c = p.stockBySize[sz];
        if (c > 0 && c <= 3) {
          entries.push({ product: p, size: sz, count: c });
        }
      }
    }
    // Guarantee Statue Print Hoodie M & Vibe Pullover L appear cleanly at top
    return entries
      .sort((a, b) => {
        const score = (e: typeof a) =>
          e.product.id === 'statue-print-hoodie' && e.size === 'M'
            ? -2
            : e.product.id === 'vibe-pullover' && e.size === 'L'
            ? -1
            : e.count;
        return score(a) - score(b);
      })
      .slice(0, 5);
  }, [products]);

  const waitingDelivery = orders.filter(
    (o) => o.status === 'paid' || o.status === 'preparing' || o.status === 'shipping'
  ).length;
  const displayedWaiting = Math.max(12, waitingDelivery);
  const totalOrdersCount = Math.max(86, 81 + orders.length);
  const selectedDayObj = WEEKLY_REVENUE.find((d) => d.day === activeDay);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-5 pb-6 space-y-5">
        {/* Top Row: Brand + Settings Pill */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center pt-4 cursor-pointer overflow-visible"
              title={t('ទៅទំព័រហាង', 'Go to Storefront')}
            >
              <BrandWordmark
                storeName={settings.storeName}
                brandAnimation={settings.brandAnimation}
                compact
                className="text-[24px] font-bold tracking-[0.04em] text-[#1A1A1A]"
              />
            </button>
            <h1 className="mt-3 text-[26px] font-extrabold text-[#1A1A1A]">
              {t('ផ្ទាំងសង្ខេប', 'Overview')}
            </h1>
            <p className="mt-1 text-[13px] text-[#666666]">
              {t('ទិន្នន័យគំរូ · ៧ ថ្ងៃ', 'Sample data · 7 days')}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <LanguageSwitchPill />
            <button
              type="button"
              onClick={() => onNavigate('admin_settings')}
              className="h-[42px] px-5 rounded-full bg-krama-charcoal text-white text-[13px] font-bold hover:bg-krama-charcoal-hover active:scale-95 transition-all cursor-pointer shrink-0"
            >
              {t('ការកំណត់', 'Settings')}
            </button>
          </div>
        </div>

        {/* 2x2 KPI Grid */}
        <div className="grid grid-cols-2 gap-3.5">
          <div className="rounded-[24px] bg-krama-charcoal p-5 text-white">
            <p className="text-[13px] text-white/80">{t('ចំណូល', 'Revenue')}</p>
            <p className="mt-2 text-[26px] font-extrabold tabular-nums font-sans">
              $3,240
            </p>
          </div>
          <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5">
            <p className="text-[13px] text-[#444444]">
              {t('ការបញ្ជាទិញ', 'Orders')}
            </p>
            <p className="mt-2 text-[26px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
              {totalOrdersCount}
            </p>
          </div>
          <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5">
            <p className="text-[13px] text-[#444444]">
              {t('រង់ចាំដឹក', 'To Ship')}
            </p>
            <p className="mt-2 text-[26px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
              {displayedWaiting}
            </p>
          </div>
          <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5">
            <p className="text-[13px] text-[#444444]">
              {t('ស្តុកជិតអស់', 'Low Stock')}
            </p>
            <p className="mt-2 text-[26px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
              {lowStockRows.length}
            </p>
          </div>
        </div>

        {/* Daily Revenue Bar Chart (7 pill bars) */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[16px] font-extrabold text-[#1A1A1A]">
              {t('ចំណូលប្រចាំថ្ងៃ', 'Daily Revenue')}
            </h2>
            {selectedDayObj && (
              <span className="text-[13px] font-bold text-[#444444] tabular-nums font-sans">
                {trDay(selectedDayObj.day)}: {formatMoneyShort(selectedDayObj.amount)}
              </span>
            )}
          </div>
          <div className="grid grid-cols-7 gap-2.5 items-end h-[142px]">
            {WEEKLY_REVENUE.map((point) => {
              const heightPct = Math.max(28, Math.round((point.amount / maxRev) * 100));
              const isActive = activeDay === point.day;
              return (
                <button
                  key={point.day}
                  type="button"
                  onClick={() =>
                    setActiveDay((prev) => (prev === point.day ? null : point.day))
                  }
                  className="flex flex-col items-center justify-end h-full gap-2 cursor-pointer group"
                >
                  <div
                    className={`w-full max-w-[34px] rounded-full transition-all duration-150 ${
                      isActive
                        ? 'bg-krama-crimson'
                        : 'bg-krama-charcoal group-hover:bg-krama-charcoal-hover'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[12px] text-[#333333] font-medium">
                    {trDay(point.day)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Admin Google Auth Status Bar */}
        <div
          className={`rounded-[22px] p-4 border flex items-center justify-between gap-3 ${
            isAdminSignedIn
              ? 'bg-[#F2F7F4] border-[#C9E1D2]'
              : 'bg-white border-[#E5E5E5]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                isAdminSignedIn
                  ? 'bg-[#2A6F4E] text-white'
                  : 'bg-[#F0F0ED] text-[#555555]'
              }`}
            >
              <Shield className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-extrabold text-[#1A1A1A] truncate">
                {isAdminSignedIn
                  ? t('សិទ្ធិ Admin ពេញលេញ', 'Full Admin Access')
                  : t('ចូល Google Admin', 'Sign in as Google Admin')}
              </p>
              <p className="text-[11px] text-[#666666] truncate font-sans">
                {isAdminSignedIn && adminEmail
                  ? adminEmail
                  : t(
                      'ដើម្បីគ្រប់គ្រងអ្នកប្រើប្រាស់ និងទិន្នន័យ Cloud',
                      'Manage users, roles & live cloud data'
                    )}
              </p>
            </div>
          </div>
          {!isAdminSignedIn && onGoogleSignIn && (
            <button
              type="button"
              onClick={onGoogleSignIn}
              className="h-[36px] px-4 rounded-full bg-krama-charcoal text-white text-[12px] font-bold hover:bg-krama-charcoal-hover shrink-0 cursor-pointer"
            >
              {t('ចូល', 'Sign In')}
            </button>
          )}
        </div>

        {/* Full Management Hub (Manage Everything) */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-extrabold text-[#1A1A1A]">
              {t('គ្រប់គ្រងទាំងអស់', 'Manage Everything')}
            </h2>
            <span className="text-[11px] font-semibold text-[#767676]">
              {t('8 ផ្នែក', '8 modules')}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              {
                id: 'admin_users' as ScreenId,
                label: t('អ្នកប្រើប្រាស់', 'Users & Admins'),
                sub: isAdminSignedIn
                  ? `${usersCount} ${t('គណនី', 'accounts')}`
                  : t('មើល និងគ្រប់គ្រង', 'Roles & access'),
                icon: Users,
              },
              {
                id: 'admin_orders' as ScreenId,
                label: t('ការបញ្ជាទិញ', 'Orders'),
                sub: `${orders.length} ${t('វិក្កយបត្រ', 'orders')}`,
                icon: ShoppingBag,
              },
              {
                id: 'admin_products' as ScreenId,
                label: t('ផលិតផល', 'Products'),
                sub: `${products.length} ${t('មុខ', 'items')}`,
                icon: Package,
              },
              {
                id: 'admin_categories' as ScreenId,
                label: t('ប្រភេទទំនិញ', 'Categories'),
                sub: t('បន្ថែម / លុប', 'Edit & reorder'),
                icon: LayoutGrid,
              },
              {
                id: 'admin_settings' as ScreenId,
                label: t('ការកំណត់ហាង', 'Store Settings'),
                sub: t('Font, ទា 3D, ពណ៌', 'Font, duck, colors'),
                icon: Settings,
              },
              {
                id: 'admin_promotion_settings' as ScreenId,
                label: t('Promotion', 'Promotion'),
                sub: t('ផ្ទាំងបដា', 'Banner & code'),
                icon: Megaphone,
              },
              {
                id: 'admin_footer_settings' as ScreenId,
                label: t('Footer / អំពីយើង', 'Footer / About'),
                sub: t('តំណ & អត្ថបទ', 'Links & bio'),
                icon: LayoutGrid,
              },
              {
                id: 'admin_contact_settings' as ScreenId,
                label: t('ទំនាក់ទំនង', 'Contact Info'),
                sub: t('Telegram & ទូរស័ព្ទ', 'Phone & hours'),
                icon: Phone,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="rounded-[18px] bg-[#F7F7F5] border border-[#EAEAE6] p-3.5 text-left hover:border-[#BDBDBD] hover:bg-[#F1F1EE] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-8 h-8 rounded-full bg-white border border-[#E5E5E2] flex items-center justify-center text-krama-charcoal shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#888888]" />
                  </div>
                  <p className="mt-2.5 text-[13px] font-extrabold text-[#1A1A1A] truncate">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#666666] truncate">
                    {item.sub}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Low Stock Card */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5">
          <h2 className="text-[16px] font-extrabold text-[#1A1A1A] mb-3">
            {t('ស្តុកជិតអស់', 'Low Stock')}
          </h2>
          <div className="divide-y divide-[#EFEFEF]">
            {lowStockRows.slice(0, 2).map((row) => (
              <button
                key={`${row.product.id}-${row.size}`}
                type="button"
                onClick={() => onEditProduct(row.product.id)}
                className="w-full py-3 flex items-center justify-between text-left hover:opacity-75 cursor-pointer"
              >
                <div>
                  <p className="text-[15px] font-bold text-[#1A1A1A]">
                    {trProductName(row.product.name)}
                  </p>
                  <p className="mt-0.5 text-[13px] text-[#666666]">
                    {t('ទំហំ', 'Size')} {row.size}
                  </p>
                </div>
                <span className="text-[16px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
                  {row.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <AdminBottomNav active="admin_dashboard" onNavigate={onNavigate} />
    </div>
  );
}

/* ============================================================================
 * 3. ADMIN ORDERS (PDF2 Page 12)
 * ========================================================================== */
export function AdminOrdersScreen({
  orders,
  onUpdateStatus,
  onUpdateOrderDetails,
  onDeleteOrder,
  onNavigate,
}: {
  orders: Order[];
  onUpdateStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onUpdateOrderDetails?: (
    orderId: string,
    patch: {
      status: OrderStatus;
      eta?: string;
      courierName?: string;
      courierPhone?: string;
    }
  ) => void;
  onDeleteOrder?: (orderId: string) => void;
  onNavigate: (screen: ScreenId) => void;
}) {
  const { t, trColor, trPlaceholder, trProductName } = useI18n();
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [draftStatus, setDraftStatus] = useState<OrderStatus>('awaiting_payment');
  const [draftEta, setDraftEta] = useState('');
  const [draftCourierName, setDraftCourierName] = useState('');
  const [draftCourierPhone, setDraftCourierPhone] = useState('');
  const [confirmDeleteOrder, setConfirmDeleteOrder] = useState(false);

  const openOrderModal = (o: Order) => {
    setSelectedOrder(o);
    setDraftStatus(o.status);
    setDraftEta(o.eta || '');
    setDraftCourierName(o.courierName || '');
    setDraftCourierPhone(o.courierPhone || '');
    setConfirmDeleteOrder(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const getOrderMeta = (o: Order): {
    subtitle: string;
    actionLabel: string;
    nextStatus: OrderStatus;
  } => {
    if (o.status === 'awaiting_payment') {
      return {
        subtitle: `${o.paymentMethod} ${t('រង់ចាំបង់', 'Awaiting Payment')}`,
        actionLabel: t('ផ្ទៀងផ្ទាត់', 'Verify'),
        nextStatus: 'paid',
      };
    }
    if (o.status === 'paid') {
      return {
        subtitle: `${o.paymentMethod} ${t('បានបង់ ✓', 'Paid ✓')}`,
        actionLabel: t('រៀបចំ', 'Prepare'),
        nextStatus: 'preparing',
      };
    }
    if (o.status === 'preparing') {
      return {
        subtitle: t(
          'ហាងបានរៀបចំ · រង់ចាំដឹក',
          'Prepared · Ready to ship'
        ),
        actionLabel: t('ដឹកជញ្ជូន', 'Ship'),
        nextStatus: 'shipping',
      };
    }
    if (o.status === 'shipping') {
      return {
        subtitle: `${
          o.paymentMethod === 'COD'
            ? t('បង់ពេលទទួល', 'COD')
            : t('KHQR បានបង់', 'KHQR Paid')
        } · ${t('កំពុងដឹក', 'In Transit')}`,
        actionLabel: t('បានដល់', 'Mark Delivered'),
        nextStatus: 'delivered',
      };
    }
    return {
      subtitle: t('បានទទួល ✓', 'Delivered ✓'),
      actionLabel: t('បានដល់ ✓', 'Delivered ✓'),
      nextStatus: 'delivered',
    };
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-5 pb-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-[26px] font-extrabold text-[#1A1A1A]">
            {t('ការបញ្ជាទិញ', 'Orders')}
          </h1>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="h-[38px] px-4 rounded-full bg-krama-charcoal text-white text-[13px] font-bold hover:bg-krama-charcoal-hover cursor-pointer font-sans"
          >
            Admin
          </button>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('ស្វែងរកលេខ ឬឈ្មោះ', 'Search order # or name')}
          className="w-full h-[50px] px-5 rounded-full bg-white border border-[#DEDEDE] text-[14px] placeholder:text-[#888888] focus:outline-none focus:border-krama-charcoal"
        />

        <div className="space-y-4">
          {filtered.map((o) => {
            const meta = getOrderMeta(o);
            const isDelivered = o.status === 'delivered';
            return (
              <div
                key={o.id}
                className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[16px] font-extrabold text-[#1A1A1A] truncate">
                    #{o.id} · {trPlaceholder(o.customerName)}
                  </h2>
                  <span className="text-[16px] font-extrabold text-[#1A1A1A] tabular-nums font-sans shrink-0">
                    {formatMoney(o.total)}
                  </span>
                </div>
                <p className="text-[13px] text-[#555555]">{meta.subtitle}</p>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openOrderModal(o)}
                    className="h-[46px] rounded-full bg-white border border-[#2A2A2A] text-[14px] font-bold text-[#1A1A1A] hover:bg-[#F2F2F2] cursor-pointer"
                  >
                    {t('មើល', 'View')}
                  </button>
                  <button
                    type="button"
                    disabled={isDelivered}
                    onClick={() => onUpdateStatus(o.id, meta.nextStatus)}
                    className={`h-[46px] rounded-full text-[14px] font-bold transition-colors ${
                      isDelivered
                        ? 'bg-[#E2E2E2] text-[#666666] cursor-default'
                        : 'bg-krama-charcoal text-white hover:bg-krama-charcoal-hover cursor-pointer'
                    }`}
                  >
                    {meta.actionLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AdminBottomNav active="admin_orders" onNavigate={onNavigate} />

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-5 animate-fade-in"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="w-full max-w-[380px] rounded-[28px] bg-white p-6 space-y-4 border border-[#E5E5E5] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-extrabold text-[#1A1A1A] font-sans">
                #{selectedOrder.id}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-9 h-9 rounded-full border border-[#E5E5E5] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-[14px] space-y-1 text-[#444444]">
              <p className="font-bold text-[#1A1A1A]">
                {trPlaceholder(selectedOrder.customerName)}
              </p>
              <p>{selectedOrder.customerPhone}</p>
              <p>{trPlaceholder(selectedOrder.addressText)}</p>
            </div>
            <div className="rounded-2xl bg-[#F7F7F7] p-4 space-y-2.5">
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-[13px]">
                  <span>
                    {trProductName(item.name)} ({item.size} · {trColor(item.colorName)}) ×{item.quantity}
                  </span>
                  <span className="font-bold tabular-nums font-sans">
                    {formatMoney(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="border-t border-[#E5E5E5] pt-2 flex justify-between text-[15px] font-extrabold">
                <span>{t('សរុប', 'Total')}</span>
                <span className="tabular-nums font-sans">
                  {formatMoney(selectedOrder.total)}
                </span>
              </div>
            </div>

            {onUpdateOrderDetails && (
              <div className="space-y-2.5 pt-1">
                <div className="space-y-1">
                  <label className="block text-[12px] font-bold text-[#555555]">
                    {t('ស្ថានភាពបញ្ជាទិញ', 'Order Status')}
                  </label>
                  <select
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as OrderStatus)}
                    className="w-full h-[42px] px-4 rounded-full bg-white border border-[#BDBDBD] text-[13px] focus:outline-none focus:border-[#2A2A2A]"
                  >
                    <option value="awaiting_payment">{t('រង់ចាំបង់ប្រាក់', 'Awaiting Payment')}</option>
                    <option value="paid">{t('បានបង់ប្រាក់', 'Paid')}</option>
                    <option value="preparing">{t('កំពុងរៀបចំ', 'Preparing')}</option>
                    <option value="shipping">{t('កំពុងដឹកជញ្ជូន', 'Shipping')}</option>
                    <option value="delivered">{t('បានដល់', 'Delivered')}</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draftCourierName}
                    onChange={(e) => setDraftCourierName(e.target.value)}
                    placeholder={t('ឈ្មោះអ្នកដឹក', 'Courier name')}
                    className="h-[40px] px-3.5 rounded-full border border-[#CCCCCC] text-[12px] focus:outline-none focus:border-[#2A2A2A]"
                  />
                  <input
                    type="text"
                    value={draftCourierPhone}
                    onChange={(e) => setDraftCourierPhone(e.target.value)}
                    placeholder={t('លេខអ្នកដឹក', 'Courier phone')}
                    className="h-[40px] px-3.5 rounded-full border border-[#CCCCCC] text-[12px] focus:outline-none focus:border-[#2A2A2A]"
                  />
                </div>
                <input
                  type="text"
                  value={draftEta}
                  onChange={(e) => setDraftEta(e.target.value)}
                  placeholder={t('រំពឹងដល់ (ឧ. ថ្ងៃនេះ 17:00)', 'ETA (e.g. Today 17:00)')}
                  className="w-full h-[40px] px-3.5 rounded-full border border-[#CCCCCC] text-[12px] focus:outline-none focus:border-[#2A2A2A]"
                />
                <button
                  type="button"
                  onClick={() => {
                    onUpdateOrderDetails(selectedOrder.id, {
                      status: draftStatus,
                      eta: draftEta.trim() || undefined,
                      courierName: draftCourierName.trim() || undefined,
                      courierPhone: draftCourierPhone.trim() || undefined,
                    });
                    setSelectedOrder(null);
                  }}
                  className="w-full h-[46px] rounded-full bg-krama-charcoal text-white text-[14px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
                >
                  {t('រក្សាទុកការផ្លាស់ប្តូរ', 'Save Changes')}
                </button>
              </div>
            )}

            {onDeleteOrder && (
              confirmDeleteOrder ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteOrder(false)}
                    className="h-[42px] rounded-full border border-[#2A2A2A] text-[13px] font-bold cursor-pointer"
                  >
                    {t('បោះបង់', 'Cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteOrder(selectedOrder.id);
                      setSelectedOrder(null);
                    }}
                    className="h-[42px] rounded-full bg-krama-crimson text-white text-[13px] font-bold cursor-pointer"
                  >
                    {t('បញ្ជាក់លុប', 'Confirm Delete')}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOrder(true)}
                  className="w-full h-[42px] rounded-full bg-white border border-krama-crimson text-krama-crimson text-[13px] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#FDF2F4] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{t('លុបការបញ្ជាទិញ', 'Delete Order')}</span>
                </button>
              )
            )}

            {!onUpdateOrderDetails && (
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-full h-[46px] rounded-full bg-krama-charcoal text-white text-[14px] font-bold cursor-pointer"
              >
                {t('បិទ', 'Close')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. ADMIN PRODUCTS (PDF2 Page 13)
 * ========================================================================== */
export function AdminProductsScreen({
  products,
  onAddProduct,
  onEditProduct,
  onOpenCategories,
  onNavigate,
}: {
  products: Product[];
  onAddProduct: () => void;
  onEditProduct: (id: string) => void;
  onOpenCategories: () => void;
  onNavigate: (screen: ScreenId) => void;
}) {
  const { t, trProductName } = useI18n();
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-5 pb-6 space-y-3.5">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-[26px] font-extrabold text-[#1A1A1A]">
            {t('ផលិតផល', 'Products')}
          </h1>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="h-[38px] px-4 rounded-full bg-krama-charcoal text-white text-[13px] font-bold hover:bg-krama-charcoal-hover cursor-pointer font-sans"
          >
            Admin
          </button>
        </div>

        <button
          type="button"
          onClick={onAddProduct}
          className="w-full h-[52px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
        >
          {t('+ បន្ថែមផលិតផល', '+ Add Product')}
        </button>

        <button
          type="button"
          onClick={onOpenCategories}
          className="w-full h-[50px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold flex items-center justify-center gap-1 hover:bg-[#F2F2F2] active:scale-[0.98] transition-all cursor-pointer"
        >
          <span>{t('គ្រប់គ្រងប្រភេទ', 'Manage Categories')}</span>
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="space-y-3 pt-1">
          {products.map((p) => {
            const totalStock = getTotalStock(p);
            return (
              <div
                key={p.id}
                className="rounded-[24px] bg-white border border-[#E5E5E5] p-3.5 flex items-center gap-3.5"
              >
                <MediaSlot
                  imageUrl={p.imageUrl}
                  alt={trProductName(p.name)}
                  className="w-[70px] h-[70px] rounded-[18px] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h2 className="text-[15px] font-extrabold text-[#1A1A1A] truncate">
                    {trProductName(p.name)}
                  </h2>
                  <p className="mt-0.5 text-[13px] text-[#555555] tabular-nums">
                    {formatMoneyShort(p.price)} · {t('ស្តុក', 'Stock')} {totalStock}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onEditProduct(p.id)}
                  className="min-w-[52px] px-3 h-[48px] rounded-full bg-white border border-[#2A2A2A] text-[13px] font-bold text-[#1A1A1A] hover:bg-[#F2F2F2] shrink-0 cursor-pointer"
                >
                  {t('កែ', 'Edit')}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <AdminBottomNav active="admin_products" onNavigate={onNavigate} />
    </div>
  );
}

/* ============================================================================
 * 5. ADMIN ADD / EDIT PRODUCT FORM (PDF1 Page 6)
 * ========================================================================== */
export function AdminProductFormScreen({
  product,
  categories,
  onSave,
  onDelete,
  onCancel,
}: {
  product: Product | null;
  categories: Category[];
  onSave: (product: Product) => void;
  onDelete?: (productId: string) => void;
  onCancel: () => void;
}) {
  const { t, trCategory, trColor } = useI18n();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(product?.name || '');
  const [price, setPrice] = useState(product ? String(product.price) : '90');
  const [categoryId, setCategoryId] = useState(
    product?.categoryId || categories[0]?.id || 'hoodie'
  );
  const [imageUrl, setImageUrl] = useState<string | undefined>(product?.imageUrl);
  const [colors, setColors] = useState<ProductColor[]>(
    product?.colors?.length ? product.colors : DEFAULT_COLORS
  );
  const [stock, setStock] = useState<Record<SizeKey, number>>(
    product?.stockBySize || { S: 4, M: 2, L: 7, XL: 8, XXL: 3 }
  );

  const totalStock = SIZES.reduce((s, sz) => s + (Number(stock[sz]) || 0), 0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddColor = () => {
    const nextColor = EXTRA_COLOR_PALETTE.find(
      (c) => !colors.some((existing) => existing.id === c.id)
    );
    if (nextColor) {
      setColors((prev) => [...prev, nextColor]);
    }
  };

  const handleSubmit = () => {
    const saved: Product = {
      id: product?.id || `prod-${Date.now()}`,
      name: name.trim() || t('ផលិតផលថ្មី', 'New Product'),
      subtitle: product?.subtitle || 'មានច្រើនទំហំ',
      price: Math.max(0, Number(price) || 0),
      categoryId,
      description:
        product?.description ||
        'ក្រណាត់ក្រាស់ ទន់ ស្រួលពាក់ ទម្រង់ធំទូលាយ សម្រាប់ប្រើប្រចាំថ្ងៃ។',
      imageUrl,
      colors,
      stockBySize: {
        S: Math.max(0, Number(stock.S) || 0),
        M: Math.max(0, Number(stock.M) || 0),
        L: Math.max(0, Number(stock.L) || 0),
        XL: Math.max(0, Number(stock.XL) || 0),
        XXL: Math.max(0, Number(stock.XXL) || 0),
      },
      isNew: product ? product.isNew : true,
      isPopular: product?.isPopular,
      reviews: product?.reviews,
    };
    onSave(saved);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-10 space-y-5">
        <BackLink label={t('ផលិតផល', 'Products')} onClick={onCancel} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('បន្ថែម / កែផលិតផល', 'Add / Edit Product')}
        </h1>

        {/* Image Upload Slot */}
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full cursor-pointer"
          >
            <MediaSlot
              label={t('រូបផលិតផល', 'Product Image')}
              imageUrl={imageUrl}
              className="w-full h-[180px] rounded-[24px] hover:brightness-95 transition-all"
              textClassName="text-[14px] text-[#333333]"
            />
          </button>
        </div>

        {/* Name */}
        <div className="space-y-2">
          <label className="block text-[14px] text-[#333333]">
            {t('ឈ្មោះផលិតផល', 'Product Name')}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Statue Print Hoodie"
            className="w-full h-[52px] px-5 rounded-full bg-white border border-[#9E9E9E] text-[15px] text-[#1A1A1A] focus:outline-none focus:border-[#2A2A2A]"
          />
        </div>

        {/* Price + Category 2-column row */}
        <div className="grid grid-cols-2 gap-3.5">
          <div className="space-y-2">
            <label className="block text-[14px] text-[#333333]">
              {t('តម្លៃ (USD)', 'Price (USD)')}
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full h-[52px] px-5 rounded-full bg-white border border-[#9E9E9E] text-[15px] tabular-nums font-sans focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[14px] text-[#333333]">
              {t('ប្រភេទ', 'Category')}
            </label>
            <div className="relative">
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-[52px] pl-5 pr-10 rounded-full bg-white border border-[#9E9E9E] text-[15px] appearance-none focus:outline-none focus:border-[#2A2A2A] cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {trCategory(cat.name)}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#444444] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Colors Row */}
        <div className="space-y-3">
          <label className="block text-[14px] font-bold text-[#1A1A1A]">
            {t('ពណ៌', 'Colors')}
          </label>
          <div className="flex items-center gap-3 flex-wrap">
            {colors.map((col) => (
              <button
                key={col.id}
                type="button"
                title={trColor(col.name)}
                onClick={() => {
                  if (colors.length > 1) {
                    setColors((prev) => prev.filter((c) => c.id !== col.id));
                  }
                }}
                className="w-[46px] h-[46px] rounded-full border border-black/10 transition-transform active:scale-90 cursor-pointer"
                style={{ backgroundColor: col.hex }}
              />
            ))}
            <button
              type="button"
              onClick={handleAddColor}
              aria-label="Add color"
              className="w-[46px] h-[46px] rounded-full border-[1.8px] border-dashed border-[#666666] bg-white flex items-center justify-center text-[#1A1A1A] hover:bg-[#F2F2F2] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stock by Size */}
        <div className="space-y-3">
          <label className="block text-[14px] font-bold text-[#1A1A1A] tabular-nums">
            {t('ស្តុកតាមទំហំ (សរុប', 'Stock by Size (Total')} {totalStock})
          </label>
          <div className="grid grid-cols-5 gap-2">
            {SIZES.map((sz) => (
              <div key={sz} className="space-y-1.5 text-center">
                <span className="block text-[13px] font-medium text-[#333333] font-sans">
                  {sz}
                </span>
                <input
                  type="number"
                  min={0}
                  value={stock[sz]}
                  onChange={(e) =>
                    setStock((prev) => ({
                      ...prev,
                      [sz]: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full h-[46px] text-center rounded-full bg-white border border-[#9E9E9E] text-[14px] font-semibold tabular-nums font-sans focus:outline-none focus:border-[#2A2A2A]"
                />
              </div>
            ))}
          </div>
          <p className="text-[12px] italic text-[#767676]">
            {t(
              'ចំនួនស្តុកខាងលើជាទិន្នន័យគំរូ',
              'Stock quantities above are sample data'
            )}
          </p>
        </div>
      </div>

      {/* Bottom Save / Cancel */}
      <div className="px-5 pt-4 pb-8 space-y-3">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
        >
          {t('រក្សាទុក', 'Save')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full h-[54px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] active:scale-[0.98] transition-all cursor-pointer"
        >
          {t('បោះបង់', 'Cancel')}
        </button>
        {product && onDelete && (
          confirmDelete ? (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="h-[48px] rounded-full border border-[#2A2A2A] text-[14px] font-bold cursor-pointer"
              >
                {t('មិនលុបទេ', 'Keep')}
              </button>
              <button
                type="button"
                onClick={() => onDelete(product.id)}
                className="h-[48px] rounded-full bg-krama-crimson text-white text-[14px] font-bold cursor-pointer"
              >
                {t('បញ្ជាក់លុប', 'Confirm Delete')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="w-full h-[48px] rounded-full bg-white border border-krama-crimson text-krama-crimson text-[14px] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#FDF2F4] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t('លុបផលិតផល', 'Delete Product')}</span>
            </button>
          )
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. ADMIN CATEGORIES + DELETE/REASSIGN MODAL (PDF2 Pages 14 & 16)
 * ========================================================================== */
export function AdminCategoriesScreen({
  categories,
  products,
  onAddCategory,
  onEditCategory,
  onDeleteCategoryAndReassign,
  onBack,
}: {
  categories: Category[];
  products: Product[];
  onAddCategory: () => void;
  onEditCategory: (id: string) => void;
  onDeleteCategoryAndReassign: (deleteId: string, reassignToId: string) => void;
  onBack: () => void;
}) {
  const { t, trCategory } = useI18n();
  const [deletingCat, setDeletingCat] = useState<Category | null>(null);
  const [reassignTargetId, setReassignTargetId] = useState<string>('');

  const sorted = useMemo(
    () => [...categories].sort((a, b) => a.displayOrder - b.displayOrder),
    [categories]
  );

  const openDeleteModal = (cat: Category) => {
    const others = sorted.filter((c) => c.id !== cat.id);
    setReassignTargetId(others[0]?.id || '');
    setDeletingCat(cat);
  };

  const countInCategory = (catId: string) =>
    products.filter((p) => p.categoryId === catId).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-10 space-y-4">
        <BackLink label={t('ផលិតផល', 'Products')} onClick={onBack} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1 tabular-nums">
          {t('ប្រភេទទាំងអស់', 'All Categories')} ({categories.length})
        </h1>

        <button
          type="button"
          onClick={onAddCategory}
          className="w-full h-[52px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
        >
          {t('+ បន្ថែមប្រភេទ', '+ Add Category')}
        </button>

        <div className="space-y-3.5 pt-1">
          {sorted.map((cat) => {
            const count = countInCategory(cat.id);
            return (
              <div
                key={cat.id}
                className="rounded-[24px] bg-white border border-[#E5E5E5] px-5 py-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <h2 className="text-[16px] font-extrabold text-[#1A1A1A] truncate">
                    {trCategory(cat.name)}
                  </h2>
                  <p className="mt-0.5 text-[13px] text-[#555555] tabular-nums">
                    {count} {t('ផលិតផល', 'products')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditCategory(cat.id)}
                    className="min-w-[50px] px-3 h-[46px] rounded-full bg-white border border-[#2A2A2A] text-[13px] font-bold text-[#1A1A1A] hover:bg-[#F2F2F2] cursor-pointer"
                  >
                    {t('កែ', 'Edit')}
                  </button>
                  <button
                    type="button"
                    disabled={categories.length <= 1}
                    onClick={() => openDeleteModal(cat)}
                    className="min-w-[56px] px-3 h-[46px] rounded-full bg-white border border-krama-crimson text-[13px] font-bold text-krama-crimson hover:bg-[#FDF2F4] disabled:opacity-40 cursor-pointer"
                  >
                    {t('លុប', 'Delete')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Delete & Reassign Category Modal (PDF2 Page 16) */}
      {deletingCat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5 animate-fade-in"
          onClick={() => setDeletingCat(null)}
        >
          <div
            className="w-full max-w-[380px] rounded-[28px] bg-white p-6 space-y-4 border border-[#E5E5E5] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-[20px] font-extrabold text-[#1A1A1A]">
              {t(
                `លុបប្រភេទ «${deletingCat.name}» ?`,
                `Delete "${trCategory(deletingCat.name)}"?`
              )}
            </h2>
            <p className="text-[14px] leading-relaxed text-[#444444]">
              {t(
                `មាន ${countInCategory(deletingCat.id)} ផលិតផលក្នុងប្រភេទនេះ។ សូមផ្លាស់វាទៅប្រភេទផ្សេងមុនពេលលុប។`,
                `There are ${countInCategory(deletingCat.id)} products in this category. Move them to another category before deleting.`
              )}
            </p>
            <div className="space-y-2">
              <label className="block text-[14px] text-[#333333]">
                {t('ផ្លាស់ផលិតផលទៅ', 'Move products to')}
              </label>
              <div className="relative">
                <select
                  value={reassignTargetId}
                  onChange={(e) => setReassignTargetId(e.target.value)}
                  className="w-full h-[50px] pl-5 pr-10 rounded-full bg-white border border-[#888888] text-[14px] appearance-none focus:outline-none focus:border-[#2A2A2A]"
                >
                  {sorted
                    .filter((c) => c.id !== deletingCat.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {trCategory(c.name)}
                      </option>
                    ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#444444] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onDeleteCategoryAndReassign(deletingCat.id, reassignTargetId);
                setDeletingCat(null);
              }}
              className="w-full h-[52px] rounded-full bg-krama-crimson text-white text-[15px] font-bold hover:bg-krama-crimson-hover cursor-pointer"
            >
              {t('ផ្លាស់ ហើយលុប', 'Move & Delete')}
            </button>
            <button
              type="button"
              onClick={() => setDeletingCat(null)}
              className="w-full h-[52px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
            >
              {t('បោះបង់', 'Cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 7. ADMIN ADD / EDIT CATEGORY (PDF2 Page 15)
 * ========================================================================== */
export function AdminCategoryFormScreen({
  category,
  defaultOrder,
  onSave,
  onCancel,
}: {
  category: Category | null;
  defaultOrder: number;
  onSave: (category: Category) => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(category?.name || '');
  const [order, setOrder] = useState(String(category?.displayOrder ?? defaultOrder));
  const [visible, setVisible] = useState(category?.visible ?? true);
  const [imageUrl, setImageUrl] = useState<string | undefined>(category?.imageUrl);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    const cleanName = name.trim() || t('ប្រភេទថ្មី', 'New Category');
    onSave({
      id: category?.id || `cat-${Date.now()}`,
      name: cleanName,
      displayOrder: Math.max(1, Number(order) || 1),
      visible,
      imageUrl,
      searchPlaceholder: `ស្វែងរក${cleanName}`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F9F9F9]">
      <div className="px-5 pt-3 pb-8 space-y-5">
        <BackLink onClick={onCancel} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('បន្ថែម / កែប្រភេទ', 'Add / Edit Category')}
        </h1>

        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full cursor-pointer"
          >
            <MediaSlot
              label={t('រូបតំណាងប្រភេទ', 'Category Cover Image')}
              imageUrl={imageUrl}
              className="w-full h-[180px] rounded-[24px] hover:brightness-95 transition-all"
              textClassName="text-[14px] text-[#333333]"
            />
          </button>
        </div>

        <div className="space-y-2">
          <label className="block text-[14px] text-[#333333]">
            {t('ឈ្មោះប្រភេទ', 'Category Name')}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Hoodie"
            className="w-full h-[52px] px-5 rounded-full bg-white border border-[#9E9E9E] text-[15px] focus:outline-none focus:border-[#2A2A2A]"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-[14px] text-[#333333]">
            {t('លំដាប់បង្ហាញ', 'Display Order')}
          </label>
          <input
            type="number"
            min={1}
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="w-full h-[52px] px-5 rounded-full bg-white border border-[#9E9E9E] text-[15px] tabular-nums font-sans focus:outline-none focus:border-[#2A2A2A]"
          />
        </div>

        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="w-full h-[54px] px-5 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-between cursor-pointer"
        >
          <span className="text-[15px] text-[#2A2A2A]">
            {t('បង្ហាញក្នុងហាង', 'Visible in Store')}
          </span>
          <span
            className={`w-5 h-5 rounded-[5px] flex items-center justify-center border transition-colors ${
              visible
                ? 'bg-[#2563EB] border-[#2563EB] text-white'
                : 'bg-white border-[#888888]'
            }`}
          >
            {visible && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </span>
        </button>
      </div>

      <div className="px-5 pt-4 pb-8 space-y-3">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
        >
          {t('រក្សាទុក', 'Save')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full h-[54px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
        >
          {t('បោះបង់', 'Cancel')}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. ADMIN STORE SETTINGS (PDF2 Page 17)
 * ========================================================================== */
export function AdminStoreSettingsScreen({
  settings,
  cloudEmail,
  isAdminSignedIn,
  hasCloudCatalog,
  isSyncingCloud,
  onGoogleSignIn,
  onGoogleSignOut,
  onSeedCatalog,
  onSave,
  onOpenPromotionSettings,
  onOpenFooterSettings,
  onOpenContactSettings,
  onCancel,
}: {
  settings: StoreSettings;
  cloudEmail?: string | null;
  isAdminSignedIn?: boolean;
  hasCloudCatalog?: boolean;
  isSyncingCloud?: boolean;
  onGoogleSignIn?: () => void;
  onGoogleSignOut?: () => void;
  onSeedCatalog?: () => void;
  onSave: (next: Partial<StoreSettings>) => void;
  onOpenPromotionSettings: () => void;
  onOpenFooterSettings: () => void;
  onOpenContactSettings: () => void;
  onCancel: () => void;
}) {
  const { t, trPlaceholder } = useI18n();
  const fontFileRef = useRef<HTMLInputElement>(null);
  const lookbookFileRef = useRef<HTMLInputElement>(null);
  const qrFileRef = useRef<HTMLInputElement>(null);
  const [logoFont, setLogoFont] = useState<string>(
    settings.logoFont || DEFAULT_LOGO_FONT
  );
  const [customFonts, setCustomFonts] = useState<CustomFontEntry[]>(
    settings.customFonts || []
  );
  const [brandAnimation, setBrandAnimation] = useState<BrandAnimationConfig>({
    ...INITIAL_BRAND_ANIMATION,
    ...(settings.brandAnimation || {}),
  });
  const [fontTab, setFontTab] = useState<'google' | 'upload'>('google');
  const [newFontInput, setNewFontInput] = useState('');
  const [newFontName, setNewFontName] = useState('');
  const [fontError, setFontError] = useState<string | null>(null);
  const [fontNotice, setFontNotice] = useState<string | null>(null);
  const [loginLookbookUrl, setLoginLookbookUrl] = useState<string | undefined>(
    settings.loginLookbookUrl
  );
  const [lookbookUploadError, setLookbookUploadError] = useState<string | null>(
    null
  );
  const [khqrQrUrl, setKhqrQrUrl] = useState<string | undefined>(
    settings.khqrQrUrl
  );
  const [qrUploadError, setQrUploadError] = useState<string | null>(null);
  const [storeName, setStoreName] = useState(settings.storeName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [khqrMerchantName, setKhqrMerchantName] = useState(
    settings.khqrMerchantName
  );
  const [primaryColor, setPrimaryColor] = useState(
    settings.primaryColor || DEFAULT_PRIMARY_COLOR
  );
  const [accentColor, setAccentColor] = useState(
    settings.accentColor || DEFAULT_ACCENT_COLOR
  );
  const [primaryHexInput, setPrimaryHexInput] = useState(
    settings.primaryColor || DEFAULT_PRIMARY_COLOR
  );
  const [accentHexInput, setAccentHexInput] = useState(
    settings.accentColor || DEFAULT_ACCENT_COLOR
  );

  useEffect(() => {
    loadPresetPreviewFonts();
    customFonts.forEach((f) => registerCustomFont(f));
  }, [customFonts]);

  const activeFontFamily = resolveLogoFontFamily(logoFont, customFonts);

  const applyPrimary = (val: string) => {
    setPrimaryHexInput(val);
    if (isValidHexColor(val)) setPrimaryColor(val.toUpperCase());
  };

  const applyAccent = (val: string) => {
    setAccentHexInput(val);
    if (isValidHexColor(val)) setAccentColor(val.toUpperCase());
  };

  const handleResetColors = () => {
    setPrimaryColor(DEFAULT_PRIMARY_COLOR);
    setPrimaryHexInput(DEFAULT_PRIMARY_COLOR);
    setAccentColor(DEFAULT_ACCENT_COLOR);
    setAccentHexInput(DEFAULT_ACCENT_COLOR);
  };

  const handleAddGoogleOrUrlFont = () => {
    const raw = newFontInput.trim();
    if (!raw) {
      setFontError(
        t(
          'សូមបញ្ចូលឈ្មោះ Google Font ឬ Link Font',
          'Please enter a Google Font name or HTTPS font URL'
        )
      );
      return;
    }
    const isUrl = /^https:\/\//i.test(raw);
    if (/^http:\/\//i.test(raw)) {
      setFontError(
        t('សូមប្រើ Link ដែលចាប់ផ្តើមដោយ https://', 'Please use an https:// URL')
      );
      return;
    }
    if (customFonts.length >= 10) {
      setFontError(
        t(
          'អាចបន្ថែម Font ផ្ទាល់ខ្លួនបានអតិបរមា 10',
          'You can add up to 10 custom fonts'
        )
      );
      return;
    }
    let derivedName = newFontName.trim();
    if (!derivedName) {
      if (isUrl) {
        const gfMatch = raw.match(/[?&]family=([^:&]+)/i);
        derivedName = gfMatch
          ? decodeURIComponent(gfMatch[1].replace(/\+/g, ' '))
          : raw.split('/').pop()?.replace(/\.(woff2?|ttf|otf)(\?.*)?$/i, '') || 'Custom Font';
      } else {
        derivedName = raw;
      }
    }
    const entry: CustomFontEntry = {
      id: `cf-${Date.now()}`,
      name: derivedName.slice(0, 60),
      sourceType: isUrl ? 'url' : 'google',
      value: raw,
    };
    registerCustomFont(entry);
    setCustomFonts((prev) => [...prev, entry]);
    setLogoFont(entry.name);
    setNewFontInput('');
    setNewFontName('');
    setFontError(null);
    setFontNotice(
      t(
        `បានបន្ថែម Font «${entry.name}» រួចរាល់`,
        `Added font "${entry.name}"`
      )
    );
  };

  const handleFontFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/\.(woff2?|ttf|otf)$/i.test(file.name)) {
      setFontError(
        t(
          'សូមជ្រើសឯកសារ .woff2, .woff, .ttf ឬ .otf',
          'Please upload a .woff2, .woff, .ttf, or .otf font file'
        )
      );
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFontError(
        t('ទំហំឯកសារ Font មិនត្រូវលើស 2MB ទេ', 'Font file must be under 2MB')
      );
      return;
    }
    if (customFonts.length >= 10) {
      setFontError(
        t(
          'អាចបន្ថែម Font ផ្ទាល់ខ្លួនបានអតិបរមា 10',
          'You can add up to 10 custom fonts'
        )
      );
      return;
    }
    const cleanName = (
      newFontName.trim() ||
      file.name.replace(/\.(woff2?|ttf|otf)$/i, '').replace(/[_-]+/g, ' ')
    )
      .trim()
      .slice(0, 60);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const entry: CustomFontEntry = {
        id: `cf-${Date.now()}`,
        name: cleanName || 'Custom Font',
        sourceType: 'upload',
        value: reader.result,
      };
      registerCustomFont(entry);
      setCustomFonts((prev) => [...prev, entry]);
      setLogoFont(entry.name);
      setNewFontName('');
      setFontError(null);
      if (reader.result.length > MAX_CLOUD_FONT_BYTES) {
        setFontNotice(
          t(
            `បានបន្ថែម «${entry.name}» លើឧបករណ៍នេះ (ឯកសារធំជាង ~200KB មិនផ្ទុកលើ Cloud ទេ)`,
            `Added "${entry.name}" locally (files over ~200KB are kept on this device only).`
          )
        );
      } else {
        setFontNotice(
          t(
            `បានបន្ថែម Font «${entry.name}» រួចរាល់`,
            `Added font "${entry.name}"`
          )
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveCustomFont = (id: string, name: string) => {
    setCustomFonts((prev) => prev.filter((f) => f.id !== id));
    if (logoFont === name) {
      setLogoFont(DEFAULT_LOGO_FONT);
    }
  };

  const handleLookbookUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLookbookUploadError(
        t(
          'សូមជ្រើសរើសឯកសាររូបភាព (PNG, JPG ឬ WebP)',
          'Please select an image file (PNG, JPG, or WebP)'
        )
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setLookbookUploadError(
        t('ទំហំរូបភាពមិនត្រូវលើស 10MB ទេ', 'Image size must not exceed 10MB')
      );
      return;
    }
    setLookbookUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const rawDataUrl = reader.result;
      if (rawDataUrl.length <= 420000) {
        setLoginLookbookUrl(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setLookbookUploadError(
            t('មិនអាចបង្រួមរូបភាពបានទេ', 'Could not process image')
          );
          return;
        }
        const attempts = [
          { maxDim: 1080, quality: 0.82 },
          { maxDim: 900, quality: 0.72 },
          { maxDim: 720, quality: 0.62 },
        ];
        for (const attempt of attempts) {
          const scale = Math.min(1, attempt.maxDim / Math.max(img.width, img.height));
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', attempt.quality);
          if (compressed.length <= 440000) {
            setLoginLookbookUrl(compressed);
            return;
          }
        }
        setLookbookUploadError(
          t(
            'រូបភាពធំពេកសម្រាប់រក្សាទុកក្នុង Cloud។ សូមសាករូបផ្សេង។',
            'Image is too large for cloud storage. Please try a smaller photo.'
          )
        );
      };
      img.onerror = () => {
        setLookbookUploadError(
          t('មិនអាចអានឯកសាររូបភាពបានទេ', 'Could not read image file')
        );
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setQrUploadError(
        t(
          'សូមជ្រើសរើសឯកសាររូបភាព (PNG ឬ JPG)',
          'Please select an image file (PNG or JPG)'
        )
      );
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setQrUploadError(
        t('ទំហំរូបភាពមិនត្រូវលើស 2MB ទេ', 'Image size must not exceed 2MB')
      );
      return;
    }
    setQrUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setKhqrQrUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F9F9F9]">
      <div className="px-5 pt-3 pb-8 space-y-4">
        <div className="flex items-center justify-between">
          <BackLink label={t('Dashboard', 'Dashboard')} onClick={onCancel} />
          <LanguageSwitchPill />
        </div>
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('ការកំណត់ហាង', 'Store Settings')}
        </h1>

        {/* Store Name Font Picker & Custom Font Adder */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-extrabold text-[#1A1A1A]">
              {t('Font ឈ្មោះហាង', 'Store Name Font')}
            </h2>
            <span className="text-[12px] font-medium text-[#666666] truncate max-w-[160px]">
              {logoFont}
            </span>
          </div>

          {/* Live Wordmark Preview */}
          <div className="rounded-[20px] bg-[#F6F6F4] border border-[#E8E8E5] pt-9 pb-5 px-4 text-center overflow-visible">
            <div className="flex justify-center">
              <BrandWordmark
                storeName={storeName || 'KRAMA'}
                brandAnimation={brandAnimation}
                fontFamily={activeFontFamily}
                className="text-[32px] font-bold tracking-[0.04em] text-[#1A1A1A]"
              />
            </div>
            <p className="mt-2.5 text-[11px] font-medium text-[#767676]">
              {t('គំរូឈ្មោះហាង', 'Live wordmark preview')} · {logoFont}
            </p>
          </div>

          {/* Built-in Font Presets */}
          <div className="grid grid-cols-2 gap-2">
            {STORE_FONT_PRESETS.map((preset) => {
              const selected = logoFont.toLowerCase() === preset.name.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setLogoFont(preset.name);
                    setFontError(null);
                  }}
                  className={`h-[48px] px-3.5 rounded-[16px] border flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    selected
                      ? 'bg-krama-charcoal text-white border-krama-charcoal shadow-xs'
                      : 'bg-white text-[#1A1A1A] border-[#E5E5E5] hover:border-[#BDBDBD]'
                  }`}
                >
                  <span
                    style={{ fontFamily: preset.cssFamily }}
                    className="text-[14px] font-bold truncate"
                  >
                    {preset.name}
                  </span>
                  {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Added Custom Fonts List */}
          {customFonts.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-[12px] font-bold text-[#555555]">
                {t('Font ដែលបានបន្ថែម', 'Added Custom Fonts')}
              </p>
              <div className="flex flex-wrap gap-2">
                {customFonts.map((cf) => {
                  const selected = logoFont.toLowerCase() === cf.name.toLowerCase();
                  return (
                    <div
                      key={cf.id}
                      className={`inline-flex items-center gap-1.5 h-[38px] pl-3.5 pr-1.5 rounded-full border text-[13px] font-semibold transition-all ${
                        selected
                          ? 'bg-krama-charcoal text-white border-krama-charcoal'
                          : 'bg-[#F7F7F5] text-[#1A1A1A] border-[#DEDEDB]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setLogoFont(cf.name)}
                        style={{
                          fontFamily: resolveLogoFontFamily(cf.name, customFonts),
                        }}
                        className="cursor-pointer truncate max-w-[140px]"
                      >
                        {cf.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomFont(cf.id, cf.name)}
                        aria-label={`Remove ${cf.name}`}
                        className={`w-6 h-6 rounded-full flex items-center justify-center cursor-pointer ${
                          selected
                            ? 'hover:bg-white/20 text-white'
                            : 'hover:bg-black/10 text-[#666666]'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add Custom Font Section */}
          <div className="rounded-[20px] bg-[#F8F8F6] border border-[#E8E8E5] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-bold text-[#1A1A1A]">
                {t('បន្ថែម Font ថ្មី', 'Add Custom Font')}
              </p>
              <div className="inline-flex rounded-full bg-white border border-[#E2E2DF] p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setFontTab('google');
                    setFontError(null);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                    fontTab === 'google'
                      ? 'bg-krama-charcoal text-white'
                      : 'text-[#555555]'
                  }`}
                >
                  Google / URL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFontTab('upload');
                    setFontError(null);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                    fontTab === 'upload'
                      ? 'bg-krama-charcoal text-white'
                      : 'text-[#555555]'
                  }`}
                >
                  {t('ឯកសារ', 'File')}
                </button>
              </div>
            </div>

            {fontTab === 'google' ? (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={newFontInput}
                  onChange={(e) => setNewFontInput(e.target.value)}
                  placeholder={t(
                    'ឈ្មោះ Google Font (ឧ. Oswald) ឬ https://...woff2',
                    'Google Font name (e.g. Oswald) or https://...woff2'
                  )}
                  className="w-full h-[46px] px-4 rounded-full bg-white border border-[#CCCCCC] text-[13px] font-sans focus:outline-none focus:border-[#2A2A2A]"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newFontName}
                    onChange={(e) => setNewFontName(e.target.value)}
                    placeholder={t('ឈ្មោះបង្ហាញ (មិនបង្ខំ)', 'Display name (optional)')}
                    className="flex-1 min-w-0 h-[44px] px-4 rounded-full bg-white border border-[#CCCCCC] text-[13px] focus:outline-none focus:border-[#2A2A2A]"
                  />
                  <button
                    type="button"
                    onClick={handleAddGoogleOrUrlFont}
                    className="h-[44px] px-5 rounded-full bg-krama-charcoal text-white text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-krama-charcoal-hover shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t('បន្ថែម', 'Add')}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={newFontName}
                  onChange={(e) => setNewFontName(e.target.value)}
                  placeholder={t(
                    'ឈ្មោះ Font (ឧ. Rechgart Bold)',
                    'Font name (e.g. Rechgart Bold)'
                  )}
                  className="w-full h-[44px] px-4 rounded-full bg-white border border-[#CCCCCC] text-[13px] focus:outline-none focus:border-[#2A2A2A]"
                />
                <input
                  ref={fontFileRef}
                  type="file"
                  accept=".woff2,.woff,.ttf,.otf,font/woff2,font/woff,font/ttf,font/otf"
                  onChange={handleFontFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fontFileRef.current?.click()}
                  className="w-full h-[46px] rounded-full bg-krama-charcoal text-white text-[13px] font-bold inline-flex items-center justify-center gap-2 hover:bg-krama-charcoal-hover cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {t(
                      'ជ្រើសឯកសារ Font (.woff2 / .ttf / .otf)',
                      'Upload Font (.woff2 / .ttf / .otf)'
                    )}
                  </span>
                </button>
              </div>
            )}

            {fontError && (
              <p className="text-[12px] text-krama-crimson font-medium">
                {fontError}
              </p>
            )}
            {fontNotice && !fontError && (
              <p className="text-[12px] text-[#2A6F4E] font-medium">
                {fontNotice}
              </p>
            )}
          </div>
        </div>

        {/* Shopping Duck & Wordmark Animation Controls */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-extrabold text-[#1A1A1A]">
                {t('ទា Shopping & Animation ឈ្មោះហាង', 'Shopping Duck & Name Animation')}
              </h2>
              <p className="mt-0.5 text-[12px] text-[#767676]">
                {t(
                  'ទាកាន់កាបូបដើរលើឈ្មោះហាង និងចលនាអក្សរ',
                  'Walking duck carrying a bag above your store name'
                )}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={brandAnimation.duckEnabled}
              onClick={() =>
                setBrandAnimation((prev) => ({
                  ...prev,
                  duckEnabled: !prev.duckEnabled,
                }))
              }
              className={`relative w-[50px] h-[28px] rounded-full transition-colors shrink-0 cursor-pointer ${
                brandAnimation.duckEnabled ? 'bg-krama-charcoal' : 'bg-[#D4D4D4]'
              }`}
            >
              <span
                className={`block w-[22px] h-[22px] rounded-full bg-white shadow-xs transition-transform ${
                  brandAnimation.duckEnabled ? 'translate-x-[25px]' : 'translate-x-[3px]'
                }`}
              />
            </button>
          </div>

          {brandAnimation.duckEnabled && (
            <div className="space-y-3.5 pt-1">
              <div className="space-y-2">
                <p className="text-[12px] font-bold text-[#555555]">
                  {t('ល្បឿនទាដើរ', 'Duck Speed')}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'slow', label: t('យឺត', 'Slow') },
                      { id: 'normal', label: t('ធម្មតា', 'Normal') },
                      { id: 'fast', label: t('លឿន', 'Fast') },
                    ] as const
                  ).map((opt) => {
                    const selected = brandAnimation.duckSpeed === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setBrandAnimation((prev) => ({ ...prev, duckSpeed: opt.id }))
                        }
                        className={`h-[40px] rounded-full text-[13px] font-bold border transition-all cursor-pointer ${
                          selected
                            ? 'bg-krama-charcoal text-white border-krama-charcoal'
                            : 'bg-white text-[#2A2A2A] border-[#E0E0E0] hover:border-[#BDBDBD]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[12px] font-bold text-[#555555]">
                  {t('ពណ៌ទា', 'Duck Color')}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'yellow', label: t('លឿង', 'Yellow'), dot: '#FFD43B' },
                      { id: 'white', label: t('ស', 'White'), dot: '#FFFFFF' },
                      { id: 'accent', label: t('ពណ៌ហាង', 'Accent'), dot: accentColor },
                    ] as const
                  ).map((opt) => {
                    const selected = brandAnimation.duckColor === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setBrandAnimation((prev) => ({ ...prev, duckColor: opt.id }))
                        }
                        className={`h-[40px] px-3 rounded-full text-[13px] font-bold border inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          selected
                            ? 'bg-krama-charcoal text-white border-krama-charcoal'
                            : 'bg-white text-[#2A2A2A] border-[#E0E0E0] hover:border-[#BDBDBD]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: opt.dot }}
                        />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2 pt-1 border-t border-[#EFEFEF]">
            <p className="text-[12px] font-bold text-[#555555] pt-1">
              {t('Animation ឈ្មោះហាង', 'Store Name Animation')}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'none', label: t('ធម្មតា', 'None') },
                  { id: 'shimmer', label: t('ភ្លឺរត់', 'Shimmer') },
                  { id: 'float', label: t('អណ្តែត', 'Float') },
                  { id: 'wave', label: t('រលក', 'Wave') },
                  { id: 'glow', label: t('ភ្លឺស្រទន់', 'Glow') },
                ] as const
              ).map((opt) => {
                const selected = brandAnimation.nameAnimation === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setBrandAnimation((prev) => ({ ...prev, nameAnimation: opt.id }))
                    }
                    className={`h-[40px] px-2 rounded-full text-[12px] font-bold border transition-all cursor-pointer ${
                      selected
                        ? 'bg-krama-charcoal text-white border-krama-charcoal'
                        : 'bg-white text-[#2A2A2A] border-[#E0E0E0] hover:border-[#BDBDBD]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Brand Fields Card */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[14px] text-[#333333]">
              {t('ឈ្មោះហាង', 'Store Name')}
            </label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full h-[50px] px-5 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[14px] text-[#333333]">
              {t('ពាក្យស្លោក', 'Tagline')}
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder={trPlaceholder('[ពាក្យស្លោកហាង]')}
              className="w-full h-[50px] px-5 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[14px] text-[#333333]">
              {t('ឈ្មោះបង្ហាញលើ Bakong KHQR', 'Bakong KHQR Merchant Name')}
            </label>
            <input
              type="text"
              value={khqrMerchantName}
              onChange={(e) => setKhqrMerchantName(e.target.value)}
              className="w-full h-[50px] px-5 rounded-full border border-[#9E9E9E] text-[14px] font-sans focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
        </div>

        {/* Brand Colors Card (Presets + Custom Picker) */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-extrabold text-[#1A1A1A]">
              {t('ពណ៌ម៉ាក', 'Brand Colors')}
            </h2>
            <button
              type="button"
              onClick={handleResetColors}
              className="text-[13px] font-medium text-[#555555] underline hover:text-[#1A1A1A] cursor-pointer"
            >
              {t('កំណត់ដើមវិញ', 'Reset')}
            </button>
          </div>

          {/* Live Preview Strip */}
          <div className="rounded-[18px] bg-[#F7F7F7] p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center min-w-0">
              <span
                style={{ fontFamily: activeFontFamily }}
                className="text-[20px] font-bold tracking-[0.04em] text-[#1A1A1A] truncate leading-none"
              >
                {storeName || 'KRAMA'}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className="w-3.5 h-3.5 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              <span
                className="h-[34px] px-4 rounded-full text-white text-[12px] font-bold flex items-center"
                style={{ backgroundColor: primaryColor }}
              >
                {t('ទិញ', 'Buy')}
              </span>
            </div>
          </div>

          {/* Preset Palettes */}
          <div className="grid grid-cols-3 gap-2">
            {BRAND_COLOR_PRESETS.map((preset) => {
              const selected =
                primaryColor.toLowerCase() === preset.primary.toLowerCase() &&
                accentColor.toLowerCase() === preset.accent.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    applyPrimary(preset.primary);
                    applyAccent(preset.accent);
                  }}
                  className={`h-[44px] px-2.5 rounded-full border flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-all cursor-pointer font-sans ${
                    selected
                      ? 'border-[#1A1A1A] bg-[#F3F3F3] text-[#1A1A1A]'
                      : 'border-[#E5E5E5] bg-white text-[#444444] hover:border-[#BDBDBD]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: preset.primary }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: preset.accent }}
                  />
                  <span className="truncate">{preset.label}</span>
                </button>
              );
            })}
          </div>

          {/* Custom Color Pickers + Hex Inputs */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-[13px] text-[#333333]">
                {t('ពណ៌ចម្បង', 'Primary')}
              </label>
              <div className="flex items-center gap-2 h-[48px] px-2.5 rounded-full border border-[#9E9E9E] bg-white focus-within:border-[#2A2A2A]">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => applyPrimary(e.target.value)}
                  className="w-8 h-8 rounded-full border-0 bg-transparent cursor-pointer shrink-0 p-0"
                  aria-label="Choose primary brand color"
                />
                <input
                  type="text"
                  maxLength={7}
                  value={primaryHexInput}
                  onChange={(e) => applyPrimary(e.target.value)}
                  className="w-full min-w-0 text-[13px] font-semibold font-sans uppercase text-[#1A1A1A] focus:outline-none tabular-nums"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] text-[#333333]">
                {t('ពណ៌សម្គាល់', 'Accent')}
              </label>
              <div className="flex items-center gap-2 h-[48px] px-2.5 rounded-full border border-[#9E9E9E] bg-white focus-within:border-[#2A2A2A]">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => applyAccent(e.target.value)}
                  className="w-8 h-8 rounded-full border-0 bg-transparent cursor-pointer shrink-0 p-0"
                  aria-label="Choose accent brand color"
                />
                <input
                  type="text"
                  maxLength={7}
                  value={accentHexInput}
                  onChange={(e) => applyAccent(e.target.value)}
                  className="w-full min-w-0 text-[13px] font-semibold font-sans uppercase text-[#1A1A1A] focus:outline-none tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Login Lookbook Image Upload Card */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-4">
          <div>
            <h2 className="text-[16px] font-extrabold text-[#1A1A1A]">
              {t('រូប Lookbook (ទំព័រ Login)', 'Login Lookbook Photo')}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#767676]">
              {t(
                'បង្ហាញនៅលើទំព័រចូលគណនីខាងក្រោមឈ្មោះហាង',
                'Shown on the Sign In screen below your store name'
              )}
            </p>
          </div>
          <input
            ref={lookbookFileRef}
            type="file"
            accept="image/*"
            onChange={handleLookbookUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => lookbookFileRef.current?.click()}
            className="w-full rounded-[22px] focus:outline-none focus-visible:ring-2 focus-visible:ring-krama-charcoal cursor-pointer block"
            aria-label={t('ផ្ទុករូប Lookbook', 'Upload Lookbook Photo')}
          >
            <MediaSlot
              imageUrl={loginLookbookUrl}
              alt="Login Lookbook Preview"
              label={t('ចុចដើម្បីផ្ទុករូប Lookbook', 'Tap to upload Lookbook photo')}
              className="w-full h-[180px] rounded-[22px] border-[1.5px] border-dashed border-[#B8B8B8] hover:brightness-95 transition-all"
              textClassName="text-[13px] font-medium text-[#555555]"
            />
          </button>
          <div className={`grid gap-2.5 ${loginLookbookUrl ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <button
              type="button"
              onClick={() => lookbookFileRef.current?.click()}
              className="h-[46px] rounded-full bg-krama-charcoal text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 hover:bg-krama-charcoal-hover cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{t('ផ្ទុករូបថ្មី', 'Upload Photo')}</span>
            </button>
            {loginLookbookUrl && (
              <button
                type="button"
                onClick={() => {
                  setLoginLookbookUrl(undefined);
                  setLookbookUploadError(null);
                }}
                className="h-[46px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[14px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
              >
                {t('លុបរូប', 'Remove Photo')}
              </button>
            )}
          </div>
          {lookbookUploadError ? (
            <p className="text-[12px] text-krama-crimson">{lookbookUploadError}</p>
          ) : (
            <p className="text-[12px] text-[#666666]">
              {t(
                'PNG, JPG ឬ WebP · ប្រព័ន្ធនឹងបង្រួមទំហំដោយស្វ័យប្រវត្តិ',
                'PNG, JPG, or WebP · Automatically optimized for fast loading'
              )}
            </p>
          )}
        </div>

        {/* Bakong KHQR Upload Card */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-4">
          <h2 className="text-[16px] font-extrabold text-[#1A1A1A]">
            QR Code (Bakong KHQR)
          </h2>
          <div className="flex items-center gap-4">
            <input
              ref={qrFileRef}
              type="file"
              accept="image/*"
              onChange={handleQrUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => qrFileRef.current?.click()}
              className="shrink-0 rounded-[18px] focus:outline-none focus-visible:ring-2 focus-visible:ring-krama-charcoal cursor-pointer"
              aria-label="Upload KHQR image"
            >
              <div className="w-[104px] h-[104px] rounded-[18px] border-[1.5px] border-dashed border-[#8E8E8E] bg-[#F7F7F7] flex items-center justify-center overflow-hidden p-1.5 hover:bg-[#EFEFEF] transition-colors">
                {khqrQrUrl ? (
                  <img
                    src={khqrQrUrl}
                    alt="KHQR preview"
                    className="w-full h-full object-contain rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="text-[13px] font-medium text-[#555555] text-center leading-snug">
                    {t('QR គំរូ', 'Sample QR')}
                  </span>
                )}
              </div>
            </button>
            <div className="flex-1 space-y-2.5">
              <button
                type="button"
                onClick={() => qrFileRef.current?.click()}
                className="w-full h-[46px] rounded-full bg-krama-charcoal text-white text-[14px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
              >
                {t('ផ្ទុក QR ថ្មី', 'Upload QR')}
              </button>
              {khqrQrUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setKhqrQrUrl(undefined);
                    setQrUploadError(null);
                  }}
                  className="w-full h-[46px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[14px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
                >
                  {t('លុប QR', 'Remove QR')}
                </button>
              )}
            </div>
          </div>
          {qrUploadError ? (
            <p className="text-[12px] text-krama-crimson">{qrUploadError}</p>
          ) : (
            <p className="text-[12px] text-[#666666]">
              {t(
                'PNG ឬ JPG, មិនលើស 2MB · បង្ហាញនៅទំព័របង់ប្រាក់ KHQR',
                'PNG or JPG, max 2MB · Shown on the KHQR payment screen'
              )}
            </p>
          )}
        </div>

        {/* Direct Link to Promotion Banner Settings */}
        <button
          type="button"
          onClick={onOpenPromotionSettings}
          className="w-full rounded-[22px] bg-white border border-[#E5E5E5] px-5 py-4 flex items-center justify-between hover:bg-[#FAFAFA] cursor-pointer"
        >
          <span className="text-[15px] font-bold text-[#1A1A1A]">
            {t('ផ្ទាំង Promotion', 'Promotion Banner')}
          </span>
          <ChevronRight className="w-4 h-4 text-[#666666]" />
        </button>

        {/* Direct Link to Footer / About Us Settings */}
        <button
          type="button"
          onClick={onOpenFooterSettings}
          className="w-full rounded-[22px] bg-white border border-[#E5E5E5] px-5 py-4 flex items-center justify-between hover:bg-[#FAFAFA] cursor-pointer"
        >
          <span className="text-[15px] font-bold text-[#1A1A1A]">
            {t('Footer / អំពីយើង', 'Footer / About Us')}
          </span>
          <ChevronRight className="w-4 h-4 text-[#666666]" />
        </button>

        {/* Direct Link to Contact Settings (PDF1 Page 8) */}
        <button
          type="button"
          onClick={onOpenContactSettings}
          className="w-full rounded-[22px] bg-white border border-[#E5E5E5] px-5 py-4 flex items-center justify-between hover:bg-[#FAFAFA] cursor-pointer"
        >
          <span className="text-[15px] font-bold text-[#1A1A1A]">
            {t('ព័ត៌មានទំនាក់ទំនង', 'Contact Info')}
          </span>
          <ChevronRight className="w-4 h-4 text-[#666666]" />
        </button>

        {/* Cloud Database Sync Card */}
        {(onGoogleSignIn || onSeedCatalog) && (
          <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-3">
            <h2 className="text-[16px] font-extrabold text-[#1A1A1A]">
              {t('មូលដ្ឋានទិន្នន័យ (Firestore)', 'Cloud Database')}
            </h2>
            <p className="text-[13px] text-[#555555] leading-snug">
              {isAdminSignedIn
                ? hasCloudCatalog
                  ? t(
                      `បានភ្ជាប់គណនី ${cloudEmail} · ទិន្នន័យហាងត្រូវបានរក្សាទុកក្នុង Firestore។`,
                      `Signed in as ${cloudEmail} · Store data is saved to Firestore.`
                    )
                  : t(
                      `បានភ្ជាប់គណនី ${cloudEmail} · ចុចខាងក្រោមដើម្បីបង្ហោះទិន្នន័យដំបូងទៅ Firestore។`,
                      `Signed in as ${cloudEmail} · Upload your initial catalog to Firestore below.`
                    )
                : t(
                    'សូមចូលគណនី Google Admin ដើម្បីរក្សាទុកការផ្លាស់ប្តូរទៅ Cloud Database។',
                    'Sign in with your Google Admin account to save store changes to the cloud database.'
                  )}
            </p>
            <div className="space-y-2.5">
              {isAdminSignedIn && onSeedCatalog && (
                <button
                  type="button"
                  disabled={isSyncingCloud}
                  onClick={onSeedCatalog}
                  className="w-full h-[46px] rounded-full bg-krama-charcoal text-white text-[14px] font-bold hover:bg-krama-charcoal-hover disabled:opacity-50 cursor-pointer"
                >
                  {isSyncingCloud
                    ? t('កំពុងរក្សាទុក...', 'Uploading...')
                    : hasCloudCatalog
                    ? t('ធ្វើសមកាលកម្មទិន្នន័យឡើងវិញ', 'Re-sync Catalog to Database')
                    : t('បង្ហោះទិន្នន័យទៅ Database', 'Upload Catalog to Database')}
                </button>
              )}
              {!cloudEmail && onGoogleSignIn && (
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  className="w-full h-[46px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[14px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
                >
                  {t('ចូលដោយ Google', 'Sign in with Google')}
                </button>
              )}
              {cloudEmail && onGoogleSignOut && (
                <button
                  type="button"
                  onClick={onGoogleSignOut}
                  className="w-full h-[46px] rounded-full bg-white border border-[#D4D4D4] text-[#444444] text-[14px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
                >
                  {t('ចាកចេញពី Google', 'Sign out of Google')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="px-5 pt-2 pb-8 space-y-3">
        <button
          type="button"
          onClick={() =>
            onSave({
              logoUrl: undefined,
              logoFont,
              customFonts,
              brandAnimation,
              loginLookbookUrl,
              khqrQrUrl,
              storeName: storeName.trim() || 'KRAMA',
              tagline: tagline.trim() || '[ពាក្យស្លោកហាង]',
              khqrMerchantName: khqrMerchantName.trim() || 'KRAMA STORE',
              primaryColor,
              accentColor,
            })
          }
          className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
        >
          {t('រក្សាទុកការផ្លាស់ប្តូរ', 'Save Changes')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full h-[54px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
        >
          {t('បោះបង់', 'Cancel')}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. ADMIN CONTACT SETTINGS (PDF1 Page 8)
 * ========================================================================== */
export function AdminContactSettingsScreen({
  settings,
  onSave,
  onCancel,
}: {
  settings: StoreSettings;
  onSave: (next: Partial<StoreSettings>) => void;
  onCancel: () => void;
}) {
  const { t, trPlaceholder } = useI18n();
  const [telegramUsername, setTelegramUsername] = useState(
    settings.telegramUsername
  );
  const [phone, setPhone] = useState(settings.phone);
  const [serviceHours, setServiceHours] = useState(settings.serviceHours);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F9F9F9]">
      <div className="px-5 pt-3 pb-8 space-y-5">
        <BackLink label={t('ការកំណត់ហាង', 'Store Settings')} onClick={onCancel} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('ព័ត៌មានទំនាក់ទំនង', 'Contact Info')}
        </h1>

        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[14px] text-[#333333]">
              Telegram username
            </label>
            <input
              type="text"
              value={telegramUsername}
              onChange={(e) => setTelegramUsername(e.target.value)}
              placeholder={t('@ឈ្មោះហាង', '@store_handle')}
              className="w-full h-[50px] px-5 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[14px] text-[#333333]">
              {t('លេខទូរស័ព្ទ', 'Phone Number')}
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t('លេខហាង', 'Store phone')}
              className="w-full h-[50px] px-5 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[14px] text-[#333333]">
              {t('ម៉ោងបម្រើ', 'Service Hours')}
            </label>
            <input
              type="text"
              value={serviceHours}
              onChange={(e) => setServiceHours(e.target.value)}
              placeholder={t('ម៉ោងបើក', 'Opening hours')}
              className="w-full h-[50px] px-5 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
        </div>

        {/* Live Preview Card */}
        <div className="space-y-2.5">
          <h2 className="text-[15px] font-extrabold text-[#1A1A1A]">
            {t('មើលជាមុន (អតិថិជនឃើញ)', 'Customer Preview')}
          </h2>
          <div className="rounded-[22px] bg-white border border-[#E5E5E5] p-5 space-y-2 text-[14px] text-[#333333]">
            <p>
              Telegram{t('៖', ':')} {trPlaceholder(telegramUsername || '[@ឈ្មោះហាង]')}
            </p>
            <p>
              {t('ទូរស័ព្ទ៖', 'Phone:')} {trPlaceholder(phone || '[លេខហាង]')}
            </p>
            <p>
              {t('ម៉ោងបម្រើ៖', 'Hours:')} {trPlaceholder(serviceHours || '[ម៉ោងបើក]')}
            </p>
          </div>
        </div>
      </div>

      <div className="px-5 pt-4 pb-8 space-y-3">
        <button
          type="button"
          onClick={() =>
            onSave({
              telegramUsername: telegramUsername.trim() || '[@ឈ្មោះហាង]',
              phone: phone.trim() || '[លេខហាង]',
              serviceHours: serviceHours.trim() || '[ម៉ោងបើក]',
            })
          }
          className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
        >
          {t('រក្សាទុក', 'Save')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full h-[54px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
        >
          {t('បោះបង់', 'Cancel')}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 10. ADMIN PROMOTION BANNER SETTINGS
 * ========================================================================== */
export function AdminPromotionSettingsScreen({
  promotion,
  products,
  onSave,
  onCancel,
}: {
  promotion: PromotionBanner;
  products: Product[];
  onSave: (next: PromotionBanner) => void;
  onCancel: () => void;
}) {
  const { t, trProductName } = useI18n();
  const imageRef = useRef<HTMLInputElement>(null);
  const [enabled, setEnabled] = useState(promotion.enabled);
  const [title, setTitle] = useState(promotion.title);
  const [subtitle, setSubtitle] = useState(promotion.subtitle);
  const [code, setCode] = useState(promotion.code);
  const [ctaLabel, setCtaLabel] = useState(promotion.ctaLabel);
  const [productId, setProductId] = useState(
    promotion.productId || products[0]?.id || INITIAL_PROMOTION.productId
  );
  const [imageUrl, setImageUrl] = useState<string | undefined>(
    promotion.imageUrl
  );
  const [theme, setTheme] = useState<'primary' | 'accent' | 'light'>(
    promotion.theme || 'primary'
  );
  const [uploadError, setUploadError] = useState<string | null>(null);

  const linkedProduct = products.find((p) => p.id === productId) || products[0];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError(
        t(
          'សូមជ្រើសរើសឯកសាររូបភាព (PNG ឬ JPG)',
          'Please select an image file (PNG or JPG)'
        )
      );
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError(
        t('ទំហំរូបភាពមិនត្រូវលើស 2MB ទេ', 'Image size must not exceed 2MB')
      );
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const draftPromo: PromotionBanner = {
    enabled,
    title: title.trim() || 'ប្រម៉ូសិនពិសេស',
    subtitle: subtitle.trim(),
    code: code.trim().toUpperCase(),
    ctaLabel: ctaLabel.trim() || 'ទិញឥឡូវ',
    productId,
    imageUrl,
    theme,
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F9F9F9]">
      <div className="px-5 pt-3 pb-8 space-y-4">
        <BackLink label={t('ការកំណត់ហាង', 'Store Settings')} onClick={onCancel} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('ផ្ទាំង Promotion', 'Promotion Banner')}
        </h1>

        {/* Live Preview */}
        <div className="space-y-2">
          <p className="text-[13px] font-semibold text-[#555555]">
            {t('មើលជាមុន (អតិថិជនឃើញ)', 'Customer Preview')}
          </p>
          <PromotionBannerCard
            promotion={draftPromo}
            productImageUrl={linkedProduct?.imageUrl}
          />
        </div>

        {/* Show / Hide Toggle */}
        <button
          type="button"
          onClick={() => setEnabled((v) => !v)}
          className="w-full h-[54px] px-5 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-between cursor-pointer"
        >
          <span className="text-[15px] font-medium text-[#1A1A1A]">
            {t('បង្ហាញលើទំព័រដើម', 'Show on Home Screen')}
          </span>
          <span
            className={`w-5 h-5 rounded-[5px] flex items-center justify-center border transition-colors ${
              enabled
                ? 'bg-krama-charcoal border-krama-charcoal text-white'
                : 'bg-white border-[#888888]'
            }`}
          >
            {enabled && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </span>
        </button>

        {/* Banner Image Upload */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-3">
          <h2 className="text-[15px] font-extrabold text-[#1A1A1A]">
            {t('រូបផ្ទាំង Promotion', 'Banner Image')}
          </h2>
          <div className="flex items-center gap-4">
            <input
              ref={imageRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => imageRef.current?.click()}
              className="shrink-0 cursor-pointer"
            >
              <MediaSlot
                imageUrl={imageUrl || linkedProduct?.imageUrl}
                className="w-[82px] h-[92px] rounded-[18px] hover:brightness-95 transition-all"
              />
            </button>
            <div className="flex-1 space-y-2">
              <button
                type="button"
                onClick={() => imageRef.current?.click()}
                className="w-full h-[44px] rounded-full bg-krama-charcoal text-white text-[13px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
              >
                {t('ផ្ទុករូបថ្មី', 'Upload Image')}
              </button>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl(undefined);
                    setUploadError(null);
                  }}
                  className="w-full h-[42px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[13px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
                >
                  {t('លុបរូប', 'Remove Image')}
                </button>
              )}
            </div>
          </div>
          {uploadError ? (
            <p className="text-[12px] text-krama-crimson">{uploadError}</p>
          ) : (
            <p className="text-[12px] text-[#666666]">
              {t(
                'បើមិនផ្ទុករូបថ្មី វានឹងប្រើរូបរបស់ផលិតផលភ្ជាប់',
                'Defaults to the linked product photo if no image is uploaded'
              )}
            </p>
          )}
        </div>

        {/* Text & Linked Product Fields */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] text-[#333333]">
              {t('ចំណងជើង', 'Headline')}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('ប្រម៉ូសិនពិសេស', 'Special Promotion')}
              className="w-full h-[48px] px-4 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[13px] text-[#333333]">
              {t('ព័ត៌មានបញ្ចុះតម្លៃ', 'Offer Details')}
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder={t(
                'បញ្ចុះតម្លៃ 10% លើ Hoodie គ្រប់ម៉ូដ',
                '10% off all Hoodies'
              )}
              className="w-full h-[48px] px-4 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-[13px] text-[#333333]">
                {t('កូដបញ្ចុះតម្លៃ', 'Promo Code')}
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="KRAMA10"
                className="w-full h-[48px] px-4 rounded-full border border-[#9E9E9E] text-[14px] font-sans uppercase focus:outline-none focus:border-[#2A2A2A]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] text-[#333333]">
                {t('អក្សរប៊ូតុង', 'Button Label')}
              </label>
              <input
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder={t('ទិញឥឡូវ', 'Shop Now')}
                className="w-full h-[48px] px-4 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-[13px] text-[#333333]">
              {t('ផលិតផលភ្ជាប់', 'Linked Product')}
            </label>
            <div className="relative">
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full h-[48px] pl-4 pr-10 rounded-full border border-[#9E9E9E] bg-white text-[14px] appearance-none focus:outline-none focus:border-[#2A2A2A]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {trProductName(p.name)} ({formatMoneyShort(p.price)})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#444444] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Banner Theme Selector */}
          <div className="space-y-2">
            <label className="block text-[13px] text-[#333333]">
              {t('ពណ៌ផ្ទាំង', 'Gradient Theme')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'primary', label: 'Primary' },
                  { id: 'accent', label: 'Accent' },
                  { id: 'light', label: 'Light' },
                ] as const
              ).map((opt) => {
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    className={`h-[42px] rounded-full text-[13px] font-bold border transition-all cursor-pointer font-sans ${
                      active
                        ? 'bg-krama-charcoal text-white border-krama-charcoal'
                        : 'bg-white text-[#2A2A2A] border-[#D4D4D4] hover:border-[#888888]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pt-2 pb-8 space-y-3">
        <button
          type="button"
          onClick={() => onSave(draftPromo)}
          className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
        >
          {t('រក្សាទុក', 'Save')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full h-[54px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
        >
          {t('បោះបង់', 'Cancel')}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 11. ADMIN FOOTER / ABOUT US SETTINGS
 * ========================================================================== */
export function AdminFooterSettingsScreen({
  settings,
  onSave,
  onOpenContactSettings,
  onCancel,
}: {
  settings: StoreSettings;
  onSave: (footer: FooterConfig) => void;
  onOpenContactSettings: () => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const initial: FooterConfig = settings.footer || INITIAL_FOOTER;
  const [enabled, setEnabled] = useState(initial.enabled);
  const [heading, setHeading] = useState(initial.heading);
  const [aboutText, setAboutText] = useState(initial.aboutText);
  const [showQuickLinks, setShowQuickLinks] = useState(initial.showQuickLinks);
  const [quickLinks, setQuickLinks] = useState<FooterLinkConfig[]>(
    initial.quickLinks?.length ? initial.quickLinks : INITIAL_FOOTER.quickLinks
  );
  const [showContact, setShowContact] = useState(initial.showContact);
  const [copyrightText, setCopyrightText] = useState(initial.copyrightText);

  const linkTargets: Array<{ value: ScreenId; label: string }> = [
    { value: 'contact_store', label: t('ទំនាក់ទំនងហាង', 'Contact Store') },
    { value: 'help_support', label: t('ជំនួយ និង FAQ', 'Help & FAQ') },
    { value: 'my_orders', label: t('ការបញ្ជាទិញ', 'My Orders') },
    { value: 'wishlist', label: t('បញ្ជីចូលចិត្ត', 'Saved Items') },
    { value: 'account', label: t('គណនី', 'Account') },
    { value: 'cart', label: t('កាបូប', 'Shopping Bag') },
    { value: 'addresses', label: t('អាសយដ្ឋាន', 'Addresses') },
    { value: 'home', label: t('ទំព័រដើម', 'Home') },
  ];

  const draftFooter: FooterConfig = {
    enabled,
    heading,
    aboutText,
    showQuickLinks,
    quickLinks,
    showContact,
    copyrightText,
  };

  const updateLink = (id: string, patch: Partial<FooterLinkConfig>) => {
    setQuickLinks((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...patch } : l))
    );
  };

  const addLink = () => {
    if (quickLinks.length >= 6) return;
    setQuickLinks((prev) => [
      ...prev,
      {
        id: `link-${Date.now()}`,
        label: t('តំណភ្ជាប់ថ្មី', 'New Link'),
        screen: 'contact_store',
      },
    ]);
  };

  const removeLink = (id: string) => {
    setQuickLinks((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F9F9F9]">
      <div className="px-5 pt-3 pb-8 space-y-4">
        <BackLink label={t('ការកំណត់ហាង', 'Store Settings')} onClick={onCancel} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('Footer / អំពីយើង', 'Footer / About Us')}
        </h1>

        {/* Live Storefront Preview */}
        <div className="space-y-1.5">
          <p className="text-[12px] font-semibold text-[#666666]">
            {t('គំរូបង្ហាញលើទំព័រដើម', 'Live Home Preview')}
          </p>
          <StoreFooter
            settings={{ ...settings, footer: draftFooter }}
            onNavigate={() => {}}
            previewOnly
          />
        </div>

        {/* Main Fields Card */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-4">
          {/* Show Footer Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#1A1A1A]">
              {t('បង្ហាញ Footer លើទំព័រដើម', 'Show Footer on Home')}
            </span>
            <button
              type="button"
              onClick={() => setEnabled((v) => !v)}
              className={`w-[52px] h-[30px] rounded-full p-1 transition-colors cursor-pointer ${
                enabled ? 'bg-krama-charcoal' : 'bg-[#D4D4D4]'
              }`}
              aria-label="Toggle footer visibility"
            >
              <span
                className={`block w-[22px] h-[22px] rounded-full bg-white shadow-sm transition-transform ${
                  enabled ? 'translate-x-[22px]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] text-[#333333]">
              {t('ចំណងជើង (ឧ. About Us / អំពីយើង)', 'Heading (e.g. About Us / About Me)')}
            </label>
            <input
              type="text"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              maxLength={80}
              placeholder={t('អំពីយើង', 'About Us')}
              className="w-full h-[48px] px-4 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] text-[#333333]">
              {t('អត្ថបទពិពណ៌នាអំពីហាង / ខ្លួនអ្នក', 'About Text / Description')}
            </label>
            <textarea
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              maxLength={600}
              rows={4}
              placeholder={t(
                'សរសេរអំពីហាង ឬខ្លួនអ្នកនៅទីនេះ...',
                'Write about your store or yourself here...'
              )}
              className="w-full p-4 rounded-[20px] border border-[#9E9E9E] text-[14px] leading-relaxed focus:outline-none focus:border-[#2A2A2A] resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] text-[#333333]">
              {t('អត្ថបទកម្មសិទ្ធិបញ្ញា', 'Copyright Text')}
            </label>
            <input
              type="text"
              value={copyrightText}
              onChange={(e) => setCopyrightText(e.target.value)}
              maxLength={120}
              placeholder={t('រក្សាសិទ្ធិគ្រប់យ៉ាង', 'All rights reserved')}
              className="w-full h-[48px] px-4 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
        </div>

        {/* Quick Links Editor Card */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#1A1A1A]">
              {t('បង្ហាញតំណភ្ជាប់រហ័ស', 'Show Quick Links')}
            </span>
            <button
              type="button"
              onClick={() => setShowQuickLinks((v) => !v)}
              className={`w-[52px] h-[30px] rounded-full p-1 transition-colors cursor-pointer ${
                showQuickLinks ? 'bg-krama-charcoal' : 'bg-[#D4D4D4]'
              }`}
              aria-label="Toggle quick links"
            >
              <span
                className={`block w-[22px] h-[22px] rounded-full bg-white shadow-sm transition-transform ${
                  showQuickLinks ? 'translate-x-[22px]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="space-y-2.5">
            {quickLinks.map((link) => (
              <div
                key={link.id}
                className="rounded-[18px] bg-[#F7F7F5] border border-[#E6E6E3] p-3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={link.label}
                    maxLength={60}
                    onChange={(e) => updateLink(link.id, { label: e.target.value })}
                    placeholder={t('ឈ្មោះតំណភ្ជាប់', 'Link label')}
                    className="flex-1 min-w-0 h-[42px] px-3.5 rounded-full bg-white border border-[#CCCCCC] text-[13px] focus:outline-none focus:border-[#2A2A2A]"
                  />
                  <button
                    type="button"
                    onClick={() => removeLink(link.id)}
                    aria-label="Remove link"
                    className="w-9 h-9 rounded-full bg-white border border-[#DFDFDC] flex items-center justify-center text-[#555555] hover:text-krama-crimson hover:border-krama-crimson/40 shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="relative">
                  <select
                    value={link.screen}
                    onChange={(e) =>
                      updateLink(link.id, { screen: e.target.value as ScreenId })
                    }
                    className="w-full h-[40px] pl-3.5 pr-9 rounded-full bg-white border border-[#CCCCCC] text-[13px] appearance-none focus:outline-none focus:border-[#2A2A2A]"
                  >
                    {linkTargets.map((target) => (
                      <option key={target.value} value={target.value}>
                        {target.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#444444] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            ))}
          </div>

          {quickLinks.length < 6 && (
            <button
              type="button"
              onClick={addLink}
              className="w-full h-[44px] rounded-full bg-white border border-dashed border-[#9E9E9E] text-[13px] font-bold text-[#1A1A1A] inline-flex items-center justify-center gap-1.5 hover:bg-[#F5F5F3] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t('បន្ថែមតំណភ្ជាប់', 'Add Link')}</span>
            </button>
          )}
        </div>

        {/* Contact Visibility Card */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#1A1A1A]">
              {t('បង្ហាញព័ត៌មានទំនាក់ទំនង', 'Show Contact Info')}
            </span>
            <button
              type="button"
              onClick={() => setShowContact((v) => !v)}
              className={`w-[52px] h-[30px] rounded-full p-1 transition-colors cursor-pointer ${
                showContact ? 'bg-krama-charcoal' : 'bg-[#D4D4D4]'
              }`}
              aria-label="Toggle footer contact info"
            >
              <span
                className={`block w-[22px] h-[22px] rounded-full bg-white shadow-sm transition-transform ${
                  showContact ? 'translate-x-[22px]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenContactSettings}
            className="w-full h-[44px] rounded-full bg-[#F5F5F3] border border-[#E2E2DF] text-[13px] font-semibold text-[#1A1A1A] hover:bg-[#ECECE9] cursor-pointer"
          >
            {t('កែប្រែលេខទូរស័ព្ទ Telegram និងម៉ោងបើក', 'Edit Phone, Telegram & Hours')}
          </button>
        </div>
      </div>

      <div className="px-5 pt-2 pb-8 space-y-3">
        <button
          type="button"
          onClick={() => onSave(draftFooter)}
          className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
        >
          {t('រក្សាទុក', 'Save')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full h-[54px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
        >
          {t('បោះបង់', 'Cancel')}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 12. ADMIN USERS & ROLE MANAGEMENT
 * ========================================================================== */
export function AdminUsersScreen({
  users,
  orders,
  currentAdminUid,
  isAdminSignedIn,
  isLoading,
  onGoogleSignIn,
  onRefresh,
  onUpdateUser,
  onSetAdminRole,
  onDeleteUser,
  onBack,
}: {
  users: AdminUserRecord[];
  orders: Order[];
  currentAdminUid: string | null;
  isAdminSignedIn: boolean;
  isLoading: boolean;
  onGoogleSignIn: () => void;
  onRefresh: () => void;
  onUpdateUser: (
    uid: string,
    patch: {
      name: string;
      phone: string;
      language: 'km' | 'en';
      paymentPreference: 'KHQR' | 'COD';
      accountStatus: 'active' | 'suspended';
    }
  ) => void;
  onSetAdminRole: (uid: string, email: string, grantAdmin: boolean) => void;
  onDeleteUser: (uid: string) => void;
  onBack: () => void;
}) {
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<AdminUserRecord | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftLang, setDraftLang] = useState<'km' | 'en'>('km');
  const [draftPay, setDraftPay] = useState<'KHQR' | 'COD'>('KHQR');
  const [draftStatus, setDraftStatus] = useState<'active' | 'suspended'>('active');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const openManage = (u: AdminUserRecord) => {
    setEditing(u);
    setDraftName(u.name);
    setDraftPhone(u.phone);
    setDraftLang(u.language);
    setDraftPay(u.paymentPreference);
    setDraftStatus(u.accountStatus);
    setConfirmDelete(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q)
    );
  }, [users, search]);

  const adminCount = users.filter((u) => u.isAdmin).length;
  const suspendedCount = users.filter((u) => u.accountStatus === 'suspended').length;

  const isOwnerEmail = (email: string) =>
    email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  const orderCountFor = (u: AdminUserRecord) =>
    orders.filter(
      (o) =>
        (u.phone && o.customerPhone === u.phone) ||
        (u.name && o.customerName.toLowerCase() === u.name.toLowerCase())
    ).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-10 space-y-4">
        <div className="flex items-center justify-between">
          <BackLink label={t('Dashboard', 'Dashboard')} onClick={onBack} />
          {isAdminSignedIn && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="h-[36px] px-3.5 rounded-full bg-white border border-[#D4D4D4] text-[12px] font-bold text-[#1A1A1A] inline-flex items-center gap-1.5 hover:bg-[#F2F2F2] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{t('ផ្ទុកឡើងវិញ', 'Refresh')}</span>
            </button>
          )}
        </div>

        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('អ្នកប្រើប្រាស់ & Admin', 'Users & Admins')}
        </h1>

        {!isAdminSignedIn ? (
          <div className="rounded-[26px] bg-white border border-[#E5E5E5] p-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F4F4F1] flex items-center justify-center text-krama-charcoal">
              <Shield className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[17px] font-extrabold text-[#1A1A1A]">
                {t('សូមចូល Google Admin ជាមុន', 'Sign in with Google Admin')}
              </h2>
              <p className="text-[13px] text-[#666666] leading-relaxed">
                {t(
                  'ដើម្បីមើល និងគ្រប់គ្រងអ្នកប្រើប្រាស់ទាំងអស់ កំណត់សិទ្ធិ Admin ឬផ្អាកគណនី សូមចូលគណនី Google ដែលមានសិទ្ធិ Admin។',
                  'Sign in with an authorized Google Admin account to view users, grant admin roles, or suspend accounts.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={onGoogleSignIn}
              className="w-full h-[50px] rounded-full bg-krama-charcoal text-white text-[14px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
            >
              {t('ចូលដោយ Google', 'Sign in with Google')}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-[18px] bg-white border border-[#E5E5E5] py-3.5 px-2 text-center">
                <p className="text-[20px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
                  {users.length}
                </p>
                <p className="text-[11px] text-[#666666]">{t('សរុប', 'Total')}</p>
              </div>
              <div className="rounded-[18px] bg-white border border-[#E5E5E5] py-3.5 px-2 text-center">
                <p className="text-[20px] font-extrabold text-krama-charcoal tabular-nums font-sans">
                  {adminCount}
                </p>
                <p className="text-[11px] text-[#666666]">Admin</p>
              </div>
              <div className="rounded-[18px] bg-white border border-[#E5E5E5] py-3.5 px-2 text-center">
                <p className="text-[20px] font-extrabold text-krama-crimson tabular-nums font-sans">
                  {suspendedCount}
                </p>
                <p className="text-[11px] text-[#666666]">{t('ផ្អាក', 'Suspended')}</p>
              </div>
            </div>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('ស្វែងរកឈ្មោះ អ៊ីមែល ឬលេខទូរស័ព្ទ', 'Search name, email, or phone')}
              className="w-full h-[48px] px-5 rounded-full bg-white border border-[#DEDEDE] text-[14px] placeholder:text-[#888888] focus:outline-none focus:border-krama-charcoal"
            />

            {isLoading && users.length === 0 ? (
              <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-8 text-center text-[14px] text-[#767676]">
                {t('កំពុងទាញយកទិន្នន័យ...', 'Loading users...')}
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-8 text-center text-[14px] text-[#767676]">
                {t(
                  'មិនទាន់មានអ្នកប្រើប្រាស់បានចូលគណនីនៅឡើយទេ',
                  'No signed-in users found yet'
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((u) => {
                  const initials = (u.name || u.email || 'U')
                    .trim()
                    .slice(0, 1)
                    .toUpperCase();
                  const orderCnt = orderCountFor(u);
                  return (
                    <button
                      key={u.uid}
                      type="button"
                      onClick={() => openManage(u)}
                      className="w-full rounded-[22px] bg-white border border-[#E5E5E5] p-4 flex items-center gap-3.5 text-left hover:border-[#BDBDBD] transition-colors cursor-pointer"
                    >
                      {u.avatarUrl ? (
                        <img
                          src={u.avatarUrl}
                          alt={u.name}
                          className="w-[48px] h-[48px] rounded-full object-cover shrink-0 border border-[#E5E5E5]"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-[48px] h-[48px] rounded-full bg-[#ECECE8] text-[#333333] font-extrabold text-[17px] flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-[15px] font-extrabold text-[#1A1A1A] truncate max-w-[165px]">
                            {u.name}
                          </p>
                          {u.isAdmin && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-krama-charcoal text-white">
                              Admin
                            </span>
                          )}
                          {u.accountStatus === 'suspended' && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FDF2F4] text-krama-crimson border border-krama-crimson/30">
                              {t('ផ្អាក', 'Suspended')}
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-[#666666] truncate font-sans">
                          {u.email || u.phone || u.uid}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#888888]">
                          {orderCnt} {t('បញ្ជាទិញ', 'orders')}
                          {u.lastLoginAt ? ` · ${t('ចូលចុងក្រោយ', 'Last')}: ${u.lastLoginAt}` : ''}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#888888] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Manage User Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-5 animate-fade-in"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full max-w-[385px] max-h-[90vh] overflow-y-auto rounded-[28px] bg-white p-6 space-y-4 border border-[#E5E5E5] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-[18px] font-extrabold text-[#1A1A1A] truncate">
                  {t('គ្រប់គ្រងអ្នកប្រើប្រាស់', 'Manage User')}
                </h3>
                <p className="text-[12px] text-[#666666] truncate font-sans">
                  {editing.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-9 h-9 rounded-full border border-[#E5E5E5] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[12px] font-bold text-[#555555] mb-1">
                  {t('ឈ្មោះ', 'Name')}
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full h-[44px] px-4 rounded-full border border-[#BDBDBD] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#555555] mb-1">
                  {t('លេខទូរស័ព្ទ', 'Phone')}
                </label>
                <input
                  type="text"
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  className="w-full h-[44px] px-4 rounded-full border border-[#BDBDBD] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-bold text-[#555555] mb-1">
                    {t('ភាសា', 'Language')}
                  </label>
                  <select
                    value={draftLang}
                    onChange={(e) => setDraftLang(e.target.value as 'km' | 'en')}
                    className="w-full h-[42px] px-3 rounded-full border border-[#BDBDBD] bg-white text-[13px]"
                  >
                    <option value="km">ខ្មែរ</option>
                    <option value="en">English</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#555555] mb-1">
                    {t('ការទូទាត់', 'Payment')}
                  </label>
                  <select
                    value={draftPay}
                    onChange={(e) => setDraftPay(e.target.value as 'KHQR' | 'COD')}
                    className="w-full h-[42px] px-3 rounded-full border border-[#BDBDBD] bg-white text-[13px]"
                  >
                    <option value="KHQR">KHQR</option>
                    <option value="COD">COD</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Admin Role Toggle */}
            <div className="rounded-[18px] bg-[#F7F7F5] border border-[#EAEAE6] p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#1A1A1A]">
                  {t('សិទ្ធិ Admin', 'Admin Role')}
                </p>
                <p className="text-[11px] text-[#666666]">
                  {isOwnerEmail(editing.email)
                    ? t('ម្ចាស់ហាងដើម (មិនអាចដកបាន)', 'Primary owner (locked)')
                    : editing.isAdmin
                    ? t('អាចគ្រប់គ្រងហាងទាំងអស់បាន', 'Has full store access')
                    : t('អតិថិជនធម្មតា', 'Regular customer')}
                </p>
              </div>
              <button
                type="button"
                disabled={isOwnerEmail(editing.email) || editing.uid === currentAdminUid}
                onClick={() => {
                  const nextGrant = !editing.isAdmin;
                  onSetAdminRole(editing.uid, editing.email, nextGrant);
                  setEditing({ ...editing, isAdmin: nextGrant });
                }}
                className={`h-[36px] px-3.5 rounded-full text-[12px] font-bold shrink-0 disabled:opacity-45 cursor-pointer ${
                  editing.isAdmin
                    ? 'bg-white border border-krama-crimson text-krama-crimson'
                    : 'bg-krama-charcoal text-white'
                }`}
              >
                {editing.isAdmin ? t('ដក Admin', 'Revoke') : t('តំឡើង Admin', 'Make Admin')}
              </button>
            </div>

            {/* Suspend Toggle */}
            <div className="rounded-[18px] bg-[#F7F7F5] border border-[#EAEAE6] p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0 flex items-center gap-2">
                <Ban className={`w-4 h-4 shrink-0 ${draftStatus === 'suspended' ? 'text-krama-crimson' : 'text-[#666666]'}`} />
                <div>
                  <p className="text-[13px] font-bold text-[#1A1A1A]">
                    {t('ស្ថានភាពគណនី', 'Account Status')}
                  </p>
                  <p className="text-[11px] text-[#666666]">
                    {draftStatus === 'suspended'
                      ? t('ត្រូវបានផ្អាក (មិនអាចបញ្ជាទិញបាន)', 'Suspended (checkout blocked)')
                      : t('ដំណើរការធម្មតា', 'Active')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isOwnerEmail(editing.email) || editing.uid === currentAdminUid}
                onClick={() =>
                  setDraftStatus((prev) => (prev === 'active' ? 'suspended' : 'active'))
                }
                className={`h-[36px] px-3.5 rounded-full text-[12px] font-bold shrink-0 disabled:opacity-45 cursor-pointer ${
                  draftStatus === 'suspended'
                    ? 'bg-[#2A6F4E] text-white'
                    : 'bg-white border border-krama-crimson text-krama-crimson'
                }`}
              >
                {draftStatus === 'suspended' ? t('បើកវិញ', 'Restore') : t('ផ្អាក', 'Suspend')}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onUpdateUser(editing.uid, {
                  name: draftName.trim() || editing.name,
                  phone: draftPhone.trim(),
                  language: draftLang,
                  paymentPreference: draftPay,
                  accountStatus: draftStatus,
                });
                setEditing(null);
              }}
              className="w-full h-[48px] rounded-full bg-krama-charcoal text-white text-[14px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
            >
              {t('រក្សាទុកការផ្លាស់ប្តូរ', 'Save Changes')}
            </button>

            {!isOwnerEmail(editing.email) && editing.uid !== currentAdminUid && (
              confirmDelete ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="h-[42px] rounded-full border border-[#2A2A2A] text-[13px] font-bold cursor-pointer"
                  >
                    {t('បោះបង់', 'Cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteUser(editing.uid);
                      setEditing(null);
                    }}
                    className="h-[42px] rounded-full bg-krama-crimson text-white text-[13px] font-bold cursor-pointer"
                  >
                    {t('បញ្ជាក់លុប', 'Confirm Delete')}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full h-[42px] rounded-full bg-white border border-krama-crimson text-krama-crimson text-[13px] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#FDF2F4] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{t('លុបគណនីចេញពីបញ្ជី', 'Delete User Record')}</span>
                </button>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
