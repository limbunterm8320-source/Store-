import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Eye, EyeOff, ShoppingBag, X } from 'lucide-react';
import {
  Address,
  Order,
  ScreenId,
  StoreSettings,
  UserProfile,
} from '../../types';
import { FAQ_ITEMS, formatMoney } from '../../data/seed';
import {
  AuthMode,
  validateLoginInput,
  validateRegisterInput,
} from '../../lib/authLogic';
import {
  BackLink,
  BrandWordmark,
  DeliveryMapSvg,
  MediaSlot,
} from '../ui/KramaPrimitives';
import {
  LanguageSwitchPill,
  translateFaq,
  useI18n,
} from '../../i18n/I18nContext';

/* ============================================================================
 * 1. CUSTOMER LOGIN (PDF2 Page 5)
 * ========================================================================== */
export function LoginScreen({
  settings,
  initialMode = 'login',
  pendingSummary,
  isSubmitting = false,
  authError,
  onClearError,
  onEmailLogin,
  onEmailRegister,
  onResetPassword,
  onGoogleLogin,
  onSwitchToAdmin,
  onBackToStore,
}: {
  settings: StoreSettings;
  initialMode?: AuthMode;
  pendingSummary?: string | null;
  isSubmitting?: boolean;
  authError?: string | null;
  onClearError?: () => void;
  onEmailLogin: (email: string, password: string) => Promise<void>;
  onEmailRegister: (name: string, email: string, password: string) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onGoogleLogin?: () => void;
  onSwitchToAdmin: () => void;
  onBackToStore: () => void;
}) {
  const { lang, t } = useI18n();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setLocalError(null);
    onClearError?.();
  }, [initialMode]);

  const activeError = localError || authError || null;

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setLocalError(null);
    onClearError?.();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError?.();

    if (mode === 'register') {
      const check = validateRegisterInput(fullName, email, password, confirmPassword);
      if (!check.valid) {
        setLocalError(lang === 'en' ? check.errorEn || '' : check.errorKm || '');
        return;
      }
      await onEmailRegister(fullName.trim(), email.trim(), password);
    } else {
      const check = validateLoginInput(email, password);
      if (!check.valid) {
        setLocalError(lang === 'en' ? check.errorEn || '' : check.errorKm || '');
        return;
      }
      await onEmailLogin(email.trim(), password);
    }
  };

  const handleForgotPassword = async () => {
    setLocalError(null);
    onClearError?.();
    if (!email.trim()) {
      setLocalError(
        t(
          'សូមបញ្ចូលអ៊ីមែលរបស់អ្នកជាមុនសិន ដើម្បីកំណត់ពាក្យសម្ងាត់ឡើងវិញ',
          'Please enter your email address first to reset your password'
        )
      );
      return;
    }
    await onResetPassword(email.trim());
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9] px-5 pt-4 pb-8">
      <div className="flex items-center justify-between mb-3">
        <BackLink label={t('ទំព័រដើម', 'Store')} onClick={onBackToStore} />
        <LanguageSwitchPill />
      </div>

      <div className="flex items-center justify-center pt-3 mb-4">
        <BrandWordmark
          storeName={settings.storeName}
          brandAnimation={settings.brandAnimation}
          className="text-[30px] font-bold tracking-[0.04em] text-[#1A1A1A]"
        />
      </div>

      <MediaSlot
        imageUrl={settings.loginLookbookUrl}
        alt={settings.storeName ? `${settings.storeName} lookbook` : 'Lookbook Photo'}
        label={t('រូប Lookbook', 'Lookbook Photo')}
        className="w-full h-[180px] rounded-[24px]"
        textClassName="text-[14px] text-[#4A4A4A]"
      />

      {/* Mode Switcher: Login / Register */}
      <div className="mt-5 grid grid-cols-2 gap-2 p-1 rounded-full bg-white border border-[#E5E5E5]">
        <button
          type="button"
          onClick={() => switchMode('login')}
          className={`h-[42px] rounded-full text-[14px] font-bold transition-all cursor-pointer ${
            mode === 'login'
              ? 'bg-krama-charcoal text-white shadow-xs'
              : 'text-[#555555] hover:text-[#1A1A1A]'
          }`}
        >
          {t('ចូលគណនី', 'Login')}
        </button>
        <button
          type="button"
          onClick={() => switchMode('register')}
          className={`h-[42px] rounded-full text-[14px] font-bold transition-all cursor-pointer ${
            mode === 'register'
              ? 'bg-krama-charcoal text-white shadow-xs'
              : 'text-[#555555] hover:text-[#1A1A1A]'
          }`}
        >
          {t('ចុះឈ្មោះ', 'Register')}
        </button>
      </div>

      <h1 className="mt-5 text-[24px] font-extrabold text-[#1A1A1A]">
        {mode === 'login'
          ? t('ស្វាគមន៍មកវិញ', 'Welcome Back')
          : t('បង្កើតគណនីថ្មី', 'Create Account')}
      </h1>

      {/* Preserved Shopping Action Banner */}
      {pendingSummary && (
        <div className="mt-3 rounded-[20px] bg-white border border-[#2A2A2A]/20 px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-krama-charcoal text-white flex items-center justify-center shrink-0">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-bold text-[#1A1A1A]">
              {t('ទំនិញរបស់អ្នកត្រូវបានរក្សាទុក', 'Your selection is saved')}
            </p>
            <p className="text-[12px] text-[#555555] truncate">{pendingSummary}</p>
          </div>
        </div>
      )}

      {/* Inline Error Alert */}
      {activeError && (
        <div
          role="alert"
          className="mt-3 rounded-[18px] bg-[#FDF2F4] border border-krama-crimson/35 px-4 py-3 text-[13px] font-medium text-krama-crimson"
        >
          {activeError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
        {mode === 'register' && (
          <div className="space-y-1.5">
            <label
              htmlFor="auth-name"
              className="block text-[14px] text-[#333333]"
            >
              {t('ឈ្មោះពេញ', 'Full Name')}
            </label>
            <input
              id="auth-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (localError) setLocalError(null);
              }}
              placeholder={t('ឧ. សុខ ដារ៉ា', 'e.g. Sok Dara')}
              className="w-full h-[52px] px-5 rounded-full bg-white border border-[#9E9E9E] text-[14px] text-[#1A1A1A] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="auth-email"
            className="block text-[14px] text-[#333333]"
          >
            {t('អ៊ីមែល', 'Email')}
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (localError) setLocalError(null);
            }}
            placeholder="name@example.com"
            className="w-full h-[52px] px-5 rounded-full bg-white border border-[#9E9E9E] text-[14px] text-[#1A1A1A] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#2A2A2A]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="auth-password"
            className="block text-[14px] text-[#333333]"
          >
            {t('ពាក្យសម្ងាត់', 'Password')}
          </label>
          <div className="relative">
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (localError) setLocalError(null);
              }}
              placeholder={
                mode === 'register'
                  ? t('យ៉ាងតិច ៦ តួអក្សរ', 'At least 6 characters')
                  : '••••••'
              }
              className="w-full h-[52px] pl-5 pr-12 rounded-full bg-white border border-[#9E9E9E] text-[14px] text-[#1A1A1A] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#2A2A2A]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t('លាក់ពាក្យសម្ងាត់', 'Hide password') : t('បង្ហាញពាក្យសម្ងាត់', 'Show password')}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#666666] hover:text-[#1A1A1A] cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mode === 'register' && (
          <div className="space-y-1.5">
            <label
              htmlFor="auth-confirm-password"
              className="block text-[14px] text-[#333333]"
            >
              {t('បញ្ជាក់ពាក្យសម្ងាត់', 'Confirm Password')}
            </label>
            <input
              id="auth-confirm-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (localError) setLocalError(null);
              }}
              placeholder={t('វាយពាក្យសម្ងាត់ម្តងទៀត', 'Re-enter your password')}
              className="w-full h-[52px] px-5 rounded-full bg-white border border-[#9E9E9E] text-[14px] text-[#1A1A1A] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#2A2A2A]"
            />
          </div>
        )}

        {mode === 'login' && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void handleForgotPassword()}
              className="text-[13px] text-[#333333] hover:underline cursor-pointer"
            >
              {t('ភ្លេចពាក្យសម្ងាត់?', 'Forgot password?')}
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold transition-all ${
            isSubmitting
              ? 'opacity-70 cursor-not-allowed'
              : 'hover:bg-krama-charcoal-hover active:scale-[0.98] cursor-pointer'
          }`}
        >
          {isSubmitting
            ? t('កំពុងដំណើរការ...', 'Please wait...')
            : mode === 'login'
            ? t('ចូលគណនី', 'Sign In')
            : t('បង្កើតគណនី', 'Create Account')}
        </button>

        {onGoogleLogin && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onGoogleLogin}
            className="w-full h-[54px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
          >
            {t('បន្តជាមួយ Google', 'Continue with Google')}
          </button>
        )}
      </form>

      <div className="mt-6 text-center space-y-2">
        <button
          type="button"
          onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
          className="text-[14px] text-[#444444] hover:underline cursor-pointer"
        >
          {mode === 'login'
            ? t('មិនទាន់មានគណនី? ចុះឈ្មោះ', "Don't have an account? Register")
            : t('មានគណនីរួចហើយ? ចូលគណនី', 'Already have an account? Sign In')}
        </button>
        <div>
          <button
            type="button"
            onClick={onSwitchToAdmin}
            className="text-[12px] text-[#767676] underline hover:text-[#1A1A1A] cursor-pointer"
          >
            {t('ចូល KRAMA Admin', 'Open KRAMA Admin')}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. ACCOUNT SCREEN (PDF2 Page 7)
 * ========================================================================== */
export function AccountScreen({
  user,
  orders,
  wishlistCount,
  addressCount,
  onUpdateUser,
  onNavigate,
  onLogout,
  onToggleLanguage,
  onTogglePaymentPref,
}: {
  user: UserProfile;
  orders: Order[];
  wishlistCount: number;
  addressCount: number;
  onUpdateUser: (patch: Partial<UserProfile>) => void;
  onNavigate: (screen: ScreenId) => void;
  onLogout: () => void;
  onToggleLanguage: () => void;
  onTogglePaymentPref: () => void;
}) {
  const { t, trPlaceholder } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(user.name);
  const [draftPhone, setDraftPhone] = useState(user.phone);
  const [draftAvatarUrl, setDraftAvatarUrl] = useState<string | undefined>(
    user.avatarUrl
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const awaitingCount = orders.filter((o) => o.status === 'awaiting_payment').length;
  const shippingCount = orders.filter(
    (o) => o.status === 'shipping' || o.status === 'preparing' || o.status === 'paid'
  ).length;
  const deliveredCount = orders.filter((o) => o.status === 'delivered').length;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
        t(
          'ទំហំរូបភាពមិនត្រូវលើស 2MB ទេ',
          'Image size must not exceed 2MB'
        )
      );
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = () => {
    onUpdateUser({
      name: draftName.trim() || '[ឈ្មោះអ្នកប្រើ]',
      phone: draftPhone.trim() || '[លេខទូរស័ព្ទ]',
      avatarUrl: draftAvatarUrl,
    });
    setUploadError(null);
    setEditing(false);
  };

  const menuRows: Array<{
    label: string;
    value?: string;
    onClick: () => void;
  }> = [
    {
      label: t('ការបញ្ជាទិញរបស់ខ្ញុំ', 'My Orders'),
      value: String(orders.length),
      onClick: () => onNavigate('my_orders'),
    },
    {
      label: t('បញ្ជីចូលចិត្ត', 'Wishlist'),
      value: String(wishlistCount),
      onClick: () => onNavigate('wishlist'),
    },
    {
      label: t('អាសយដ្ឋានដឹកជញ្ជូន', 'Shipping Addresses'),
      value: String(addressCount),
      onClick: () => onNavigate('addresses'),
    },
    {
      label: t('វិធីបង់ប្រាក់', 'Payment Method'),
      value:
        user.paymentPreference === 'KHQR'
          ? 'Bakong KHQR'
          : t('បង់ពេលទទួល', 'Cash on Delivery'),
      onClick: onTogglePaymentPref,
    },
    {
      label: t('ភាសា', 'Language'),
      value: user.language === 'km' ? 'ខ្មែរ' : 'English',
      onClick: onToggleLanguage,
    },
    {
      label: t('ជំនួយ និងទំនាក់ទំនង', 'Help & Support'),
      onClick: () => onNavigate('help_support'),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-6 pb-8 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-[28px] font-extrabold text-[#1A1A1A]">
            {t('គណនី', 'Account')}
          </h1>
          <button
            type="button"
            onClick={() => onNavigate('admin_login')}
            className="text-[13px] font-semibold text-[#555555] underline hover:text-[#1A1A1A] cursor-pointer"
          >
            Admin
          </button>
        </div>

        {/* Dark Profile Card */}
        <div className="rounded-[26px] bg-krama-charcoal p-4 flex items-center gap-3.5 text-white">
          <MediaSlot
            imageUrl={user.avatarUrl}
            className="w-[70px] h-[70px] rounded-full shrink-0"
            textClassName="text-[13px] text-[#333333]"
          />
          <div className="flex-1 min-w-0">
            <h2 className="text-[17px] font-extrabold truncate">
              {trPlaceholder(user.name)}
            </h2>
            {user.email && (
              <p className="mt-0.5 text-[12px] text-white/80 truncate font-sans">
                {user.email}
              </p>
            )}
            {user.phone && !user.phone.startsWith('[') && (
              <p className="mt-0.5 text-[12px] text-white/75 truncate">
                {trPlaceholder(user.phone)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setDraftName(user.name);
              setDraftPhone(user.phone);
              setDraftAvatarUrl(user.avatarUrl);
              setUploadError(null);
              setEditing(true);
            }}
            className="h-[42px] px-5 rounded-full bg-white text-[#1A1A1A] text-[14px] font-bold hover:bg-[#F1F1F1] shrink-0 cursor-pointer"
          >
            {t('កែប្រែ', 'Edit')}
          </button>
        </div>

        {/* Suspended Notice */}
        {user.accountStatus === 'suspended' && (
          <div className="rounded-[20px] bg-[#FDF2F4] border border-krama-crimson/35 px-4 py-3 text-[13px] font-medium text-krama-crimson">
            {t(
              'គណនីរបស់អ្នកត្រូវបានផ្អាកបណ្តោះអាសន្នដោយ Admin។ សូមទាក់ទងហាងដើម្បីដោះស្រាយ។',
              'Your account is temporarily suspended by an Admin. Please contact the store for help.'
            )}
          </div>
        )}

        {/* 3 Order Status KPI Cards */}
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('my_orders')}
            className="rounded-[20px] bg-white border border-[#E5E5E5] py-4 px-2 text-center hover:border-[#BDBDBD] transition-colors cursor-pointer"
          >
            <p className="text-[20px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
              {awaitingCount}
            </p>
            <p className="mt-1 text-[12px] text-[#4A4A4A]">
              {t('រង់ចាំបង់', 'To Pay')}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('my_orders')}
            className="rounded-[20px] bg-white border border-[#E5E5E5] py-4 px-2 text-center hover:border-[#BDBDBD] transition-colors cursor-pointer"
          >
            <p className="text-[20px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
              {shippingCount}
            </p>
            <p className="mt-1 text-[12px] text-[#4A4A4A]">
              {t('កំពុងដឹក', 'Shipping')}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('my_orders')}
            className="rounded-[20px] bg-white border border-[#E5E5E5] py-4 px-2 text-center hover:border-[#BDBDBD] transition-colors cursor-pointer"
          >
            <p className="text-[20px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
              {deliveredCount}
            </p>
            <p className="mt-1 text-[12px] text-[#4A4A4A]">
              {t('បានទទួល', 'Delivered')}
            </p>
          </button>
        </div>

        {/* Menu List Card */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] divide-y divide-[#ECECEC] overflow-hidden">
          {menuRows.map((row) => (
            <button
              key={row.label}
              type="button"
              onClick={row.onClick}
              className="w-full px-5 py-[18px] flex items-center justify-between text-left hover:bg-[#FAFAFA] active:bg-[#F3F3F3] transition-colors cursor-pointer"
            >
              <span className="text-[15px] font-medium text-[#1A1A1A]">
                {row.label}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[14px] text-[#666666] tabular-nums">
                {row.value && <span>{row.value}</span>}
                <ChevronRight className="w-4 h-4 text-[#888888]" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Sign Out + Back Home */}
      <div className="px-5 pt-2 pb-8 space-y-4">
        <button
          type="button"
          onClick={onLogout}
          className="w-full h-[54px] rounded-full bg-white border border-[#2A2A2A] text-[15px] font-bold text-[#1A1A1A] hover:bg-[#F2F2F2] active:scale-[0.98] transition-all cursor-pointer"
        >
          {t('ចាកចេញ', 'Sign Out')}
        </button>
        <div className="text-center">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-[14px] text-[#333333] underline hover:text-[#1A1A1A] cursor-pointer"
          >
            ‹ {t('ត្រឡប់ទៅទំព័រដើម', 'Back to Home')}
          </button>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-5 animate-fade-in"
          onClick={() => setEditing(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-[28px] bg-white p-6 space-y-4 border border-[#E5E5E5] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#1A1A1A]">
                {t('កែប្រែគណនី', 'Edit Profile')}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="w-9 h-9 rounded-full border border-[#E5E5E5] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-4">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-krama-charcoal cursor-pointer"
                aria-label={t('ផ្ទុករូបគណនី', 'Upload profile photo')}
              >
                <MediaSlot
                  imageUrl={draftAvatarUrl}
                  alt={draftName || 'Profile avatar'}
                  className="w-[76px] h-[76px] rounded-full hover:brightness-95 transition-all"
                  textClassName="text-[13px] text-[#333333]"
                />
              </button>
              <div className="flex-1 min-w-0 space-y-2">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="w-full h-[42px] rounded-full bg-krama-charcoal text-white text-[13px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
                >
                  {t('ផ្ទុករូបថ្មី', 'Upload Photo')}
                </button>
                {draftAvatarUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftAvatarUrl(undefined);
                      setUploadError(null);
                    }}
                    className="w-full h-[40px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[13px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
                  >
                    {t('លុបរូប', 'Remove Photo')}
                  </button>
                )}
              </div>
            </div>
            {uploadError ? (
              <p className="text-[12px] text-krama-crimson -mt-2">{uploadError}</p>
            ) : (
              <p className="text-[12px] text-[#666666] -mt-2">
                {t('PNG ឬ JPG, មិនលើស 2MB', 'PNG or JPG, max 2MB')}
              </p>
            )}
            <div className="space-y-3">
              <div>
                <label className="block text-[13px] text-[#555555] mb-1.5">
                  {t('ឈ្មោះអ្នកប្រើ', 'Full Name')}
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full h-[46px] px-4 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
                />
              </div>
              <div>
                <label className="block text-[13px] text-[#555555] mb-1.5">
                  {t('លេខទូរស័ព្ទ', 'Phone Number')}
                </label>
                <input
                  type="text"
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  className="w-full h-[46px] px-4 rounded-full border border-[#9E9E9E] text-[14px] focus:outline-none focus:border-[#2A2A2A]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="h-[46px] rounded-full border border-[#2A2A2A] text-[14px] font-bold cursor-pointer"
              >
                {t('បោះបង់', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={saveProfile}
                className="h-[46px] rounded-full bg-krama-charcoal text-white text-[14px] font-bold cursor-pointer"
              >
                {t('រក្សាទុក', 'Save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. MY ORDERS (PDF2 Page 24)
 * ========================================================================== */
export function MyOrdersScreen({
  orders,
  onPayNow,
  onTrackOrder,
  onReorder,
  onBack,
}: {
  orders: Order[];
  onPayNow: (orderId: string) => void;
  onTrackOrder: (orderId: string) => void;
  onReorder: (order: Order) => void;
  onBack: () => void;
}) {
  const { t, trProductName } = useI18n();
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-10 space-y-4">
        <BackLink label={t('គណនី', 'Account')} onClick={onBack} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('ការបញ្ជាទិញរបស់ខ្ញុំ', 'My Orders')}
        </h1>

        <div className="space-y-4">
          {orders.length === 0 && (
            <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-10 text-center space-y-2">
              <p className="text-[15px] font-semibold text-[#1A1A1A]">
                {t('មិនទាន់មានការបញ្ជាទិញទេ', 'No orders yet')}
              </p>
              <p className="text-[13px] text-[#666666]">
                {t('ការបញ្ជាទិញរបស់អ្នកនឹងបង្ហាញនៅទីនេះ។', 'Your orders will appear here after checkout.')}
              </p>
            </div>
          )}
          {orders.map((order) => {
            const itemNames = order.items.map((i) => trProductName(i.name)).join(' + ');
            const statusText =
              order.status === 'awaiting_payment'
                ? t('រង់ចាំបង់ប្រាក់', 'Awaiting Payment')
                : order.status === 'delivered'
                ? t('បានទទួល ✓', 'Delivered ✓')
                : order.status === 'shipping'
                ? `${t('កំពុងដឹក', 'In Transit')} · ${
                    order.paymentMethod === 'KHQR'
                      ? t('បានបង់តាម KHQR ✓', 'Paid via KHQR ✓')
                      : t('បង់ពេលទទួល', 'Cash on Delivery')
                  }`
                : t(
                    'ហាងកំពុងរៀបចំ · បានបង់តាម KHQR ✓',
                    'Preparing · Paid via KHQR ✓'
                  );

            return (
              <div
                key={order.id}
                className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[17px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
                    #{order.id}
                  </span>
                  <span className="text-[17px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
                    {formatMoney(order.total)}
                  </span>
                </div>
                <p className="text-[14px] text-[#444444] truncate">{itemNames}</p>
                <p className="text-[13px] text-[#555555]">{statusText}</p>

                {order.status === 'awaiting_payment' ? (
                  <button
                    type="button"
                    onClick={() => onPayNow(order.id)}
                    className="w-full h-[50px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
                  >
                    {t('បង់ឥឡូវ', 'Pay Now')}
                  </button>
                ) : order.status === 'delivered' ? (
                  <button
                    type="button"
                    onClick={() => onReorder(order)}
                    className="w-full h-[50px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    {t('ទិញម្តងទៀត', 'Buy Again')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onTrackOrder(order.id)}
                    className="w-full h-[50px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    {t('តាមដានការដឹក', 'Track Delivery')}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. ORDER DELIVERY TRACKING (PDF2 Page 25)
 * ========================================================================== */
export function OrderTrackingScreen({
  order,
  onHelp,
  onCallCourier,
  onBack,
}: {
  order: Order;
  onHelp: () => void;
  onCallCourier: (phone: string) => void;
  onBack: () => void;
}) {
  const { t, trPlaceholder, trProductName } = useI18n();
  const stepIndex =
    order.status === 'awaiting_payment'
      ? 0
      : order.status === 'paid'
      ? 1
      : order.status === 'preparing'
      ? 2
      : order.status === 'shipping'
      ? 3
      : 4;

  const steps = [
    {
      label: t('បានបញ្ជាទិញ', 'Order Placed'),
      sub: trPlaceholder(order.timeline.ordered || '[ម៉ោង]'),
    },
    {
      label: t('បានបង់ប្រាក់តាម KHQR', 'Paid via KHQR'),
      sub: trPlaceholder(order.timeline.paid || '[ម៉ោង]'),
    },
    {
      label: t('ហាងបានរៀបចំ', 'Prepared by Store'),
      sub: trPlaceholder(order.timeline.prepared || '[ម៉ោង]'),
    },
    {
      label: t('កំពុងដឹក', 'Out for Delivery'),
      sub: trPlaceholder(order.timeline.shipping || 'អ្នកដឹកកំពុងធ្វើដំណើរ'),
    },
    {
      label: t('បានទទួល', 'Delivered'),
      sub: order.timeline.delivered || t('រង់ចាំ', 'Pending'),
    },
  ];

  const primaryItem = order.items[0]
    ? trProductName(order.items[0].name)
    : t('ផលិតផល', 'Item');

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-10 space-y-4">
        <BackLink label={t('ការបញ្ជាទិញ', 'Orders')} onClick={onBack} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('តាមដានការដឹក', 'Track Delivery')}
        </h1>

        {/* Dark Status Header Card */}
        <div className="rounded-[24px] bg-krama-charcoal p-5 text-white space-y-1.5">
          <p className="text-[13px] text-white/80 tabular-nums">
            #{order.id} · {primaryItem}
          </p>
          <h2 className="text-[22px] font-extrabold">
            {order.status === 'delivered'
              ? t('បានដឹកជញ្ជូនដល់ហើយ', 'Delivered')
              : t('កំពុងដឹកទៅអ្នក', 'On the Way to You')}
          </h2>
          <p className="text-[13px] text-white/85">
            {t('រំពឹងថាដល់៖', 'Estimated arrival:')}{' '}
            {trPlaceholder(order.eta || '[ថ្ងៃ និងម៉ោង]')}
          </p>
        </div>

        {/* Minimalist Route Map */}
        <DeliveryMapSvg />

        {/* Vertical Timeline Card */}
        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5">
          <div className="relative space-y-5">
            {/* Vertical connector line */}
            <div className="absolute left-[13px] top-3 bottom-3 w-[1.5px] bg-krama-charcoal/40" />

            {steps.map((st, idx) => {
              const completed = idx < stepIndex || (order.status === 'delivered' && idx === 4);
              const active = idx === stepIndex && order.status !== 'delivered';

              return (
                <div key={st.label} className="relative flex items-start gap-4">
                  <div className="relative z-10 shrink-0 mt-0.5">
                    {completed ? (
                      <div className="w-[28px] h-[28px] rounded-full bg-krama-charcoal text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                    ) : active ? (
                      <div className="w-[28px] h-[28px] rounded-full bg-krama-crimson flex items-center justify-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-white" />
                      </div>
                    ) : (
                      <div className="w-[28px] h-[28px] rounded-full bg-white border-[1.5px] border-krama-charcoal" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`text-[15px] font-bold ${
                        active || completed ? 'text-[#1A1A1A]' : 'text-[#555555]'
                      }`}
                    >
                      {st.label}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#767676]">{st.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Courier Card */}
        <div className="rounded-[22px] bg-white border border-[#E5E5E5] p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[14px] font-bold text-[#1A1A1A] truncate">
              {trPlaceholder(order.courierName || '[ឈ្មោះអ្នកដឹក]')}
            </p>
            <p className="mt-0.5 text-[13px] text-[#555555] truncate">
              {trPlaceholder(order.courierPhone || '[លេខទូរស័ព្ទ]')}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onCallCourier(order.courierPhone || '012 345 678')}
              className="h-[42px] px-5 rounded-full bg-krama-charcoal text-white text-[13px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
            >
              {t('ហៅ', 'Call')}
            </button>
            <button
              type="button"
              onClick={onHelp}
              className="h-[42px] px-5 rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[13px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
            >
              {t('ជំនួយ', 'Help')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. SHIPPING ADDRESSES (PDF2 Page 22)
 * ========================================================================== */
export function AddressesScreen({
  addresses,
  onSaveAddress,
  onDeleteAddress,
  onSelectDefault,
  onBack,
}: {
  addresses: Address[];
  onSaveAddress: (addr: Address) => void;
  onDeleteAddress: (id: string) => void;
  onSelectDefault: (id: string) => void;
  onBack: () => void;
}) {
  const { t, trPlaceholder } = useI18n();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [label, setLabel] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [phone, setPhone] = useState('');
  const [fullAddress, setFullAddress] = useState('');

  const openAdd = () => {
    setEditing(null);
    setLabel('');
    setReceiverName('');
    setPhone('');
    setFullAddress('');
    setModalOpen(true);
  };

  const openEdit = (addr: Address) => {
    setEditing(addr);
    setLabel(addr.label);
    setReceiverName(addr.receiverName);
    setPhone(addr.phone);
    setFullAddress(addr.fullAddress);
    setModalOpen(true);
  };

  const handleSave = () => {
    const newAddr: Address = {
      id: editing ? editing.id : `addr-${Date.now()}`,
      label: label.trim() || 'អាសយដ្ឋានថ្មី',
      isDefault: editing ? editing.isDefault : addresses.length === 0,
      receiverName: receiverName.trim() || '[ឈ្មោះអ្នកទទួល]',
      phone: phone.trim() || '[លេខទូរស័ព្ទ]',
      fullAddress: fullAddress.trim() || '[ផ្ទះ ផ្លូវ ខណ្ឌ ខេត្ត/ក្រុង]',
    };
    onSaveAddress(newAddr);
    setModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-24 space-y-4">
        <BackLink label={t('គណនី', 'Account')} onClick={onBack} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('អាសយដ្ឋានដឹកជញ្ជូន', 'Shipping Addresses')}
        </h1>

        <div className="space-y-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-2.5"
            >
              <button
                type="button"
                onClick={() => onSelectDefault(addr.id)}
                className="w-full text-left space-y-1.5 cursor-pointer"
              >
                <p className="text-[16px] font-extrabold text-[#1A1A1A]">
                  {trPlaceholder(addr.label)}{' '}
                  {addr.isDefault ? t('(លំនាំដើម)', '(Default)') : ''}
                </p>
                <p className="text-[14px] text-[#4A4A4A]">
                  {trPlaceholder(addr.receiverName)} · {trPlaceholder(addr.phone)}
                </p>
                <p className="text-[14px] text-[#4A4A4A]">
                  {trPlaceholder(addr.fullAddress)}
                </p>
              </button>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openEdit(addr)}
                  className="h-[46px] rounded-full bg-white border border-[#2A2A2A] text-[14px] font-bold text-[#1A1A1A] hover:bg-[#F2F2F2] cursor-pointer"
                >
                  {t('កែ', 'Edit')}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteAddress(addr.id)}
                  className="h-[46px] rounded-full bg-white border border-[#2A2A2A] text-[14px] font-bold text-[#1A1A1A] hover:bg-[#FDF2F4] hover:border-krama-crimson hover:text-krama-crimson cursor-pointer"
                >
                  {t('លុប', 'Delete')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="sticky bottom-0 z-30 bg-[#F9F9F9]/95 backdrop-blur-sm px-5 py-5">
        <button
          type="button"
          onClick={openAdd}
          className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
        >
          {t('+ បន្ថែមអាសយដ្ឋានថ្មី', '+ Add New Address')}
        </button>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-5 animate-fade-in"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-[28px] bg-white p-6 space-y-3.5 border border-[#E5E5E5] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[18px] font-bold text-[#1A1A1A]">
              {editing
                ? t('កែអាសយដ្ឋាន', 'Edit Address')
                : t('បន្ថែមអាសយដ្ឋានថ្មី', 'Add New Address')}
            </h3>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={t(
                'ស្លាក (ឧ. ផ្ទះ, កន្លែងធ្វើការ)',
                'Label (e.g. Home, Work)'
              )}
              className="w-full h-[46px] px-4 rounded-full border border-[#9E9E9E] text-[14px]"
            />
            <input
              type="text"
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              placeholder={t('ឈ្មោះអ្នកទទួល', 'Recipient Name')}
              className="w-full h-[46px] px-4 rounded-full border border-[#9E9E9E] text-[14px]"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t('លេខទូរស័ព្ទ', 'Phone Number')}
              className="w-full h-[46px] px-4 rounded-full border border-[#9E9E9E] text-[14px]"
            />
            <input
              type="text"
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              placeholder={t(
                'ផ្ទះ ផ្លូវ ខណ្ឌ ខេត្ត/ក្រុង',
                'House, Street, District, City'
              )}
              className="w-full h-[46px] px-4 rounded-full border border-[#9E9E9E] text-[14px]"
            />
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-[46px] rounded-full border border-[#2A2A2A] text-[14px] font-bold cursor-pointer"
              >
                {t('បោះបង់', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="h-[46px] rounded-full bg-krama-charcoal text-white text-[14px] font-bold cursor-pointer"
              >
                {t('រក្សាទុក', 'Save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 6. HELP & SUPPORT (PDF2 Page 23)
 * ========================================================================== */
export function HelpSupportScreen({
  settings,
  onSendMessage,
  onNotify,
  onBack,
}: {
  settings: StoreSettings;
  onSendMessage: (msg: string) => void;
  onNotify: (msg: string) => void;
  onBack: () => void;
}) {
  const { lang, t, trPlaceholder } = useI18n();
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    onSendMessage(message.trim());
    setMessage('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-10 space-y-4">
        <BackLink label={t('គណនី', 'Account')} onClick={onBack} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('ជំនួយ និងទំនាក់ទំនង', 'Help & Support')}
        </h1>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() =>
              onNotify(
                `${t('បើក Telegram៖', 'Opening Telegram:')} ${trPlaceholder(
                  settings.telegramUsername
                )}`
              )
            }
            className="h-[52px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
          >
            Telegram
          </button>
          <button
            type="button"
            onClick={() =>
              onNotify(
                `${t('ហៅទៅ៖', 'Calling:')} ${trPlaceholder(settings.phone)}`
              )
            }
            className="h-[52px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] cursor-pointer"
          >
            {t('ហៅទូរស័ព្ទ', 'Call Store')}
          </button>
        </div>

        {/* Contact Info Card */}
        <div className="rounded-[22px] bg-white border border-[#E5E5E5] p-5 space-y-1.5 text-[14px] text-[#2A2A2A]">
          <p>
            {t('ទូរស័ព្ទ៖', 'Phone:')} {trPlaceholder(settings.phone)}
          </p>
          <p>
            Telegram{t('៖', ':')} {trPlaceholder(settings.telegramUsername)}
          </p>
          <p>
            {t('ម៉ោងបម្រើ៖', 'Hours:')} {trPlaceholder(settings.serviceHours)}
          </p>
        </div>

        {/* FAQ Accordions */}
        <div className="space-y-3">
          {FAQ_ITEMS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            const localizedFaq = translateFaq(faq, lang);
            return (
              <div
                key={faq.id}
                className="rounded-[20px] bg-white border border-[#E5E5E5] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="text-[14px] font-bold text-[#1A1A1A]">
                    ▸ {localizedFaq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#555555] shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-[13px] leading-relaxed text-[#555555]">
                    {localizedFaq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Direct Message Form */}
        <form onSubmit={handleSubmit} className="space-y-3 pt-1">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('សរសេរសាររបស់អ្នក', 'Write your message')}
            rows={4}
            className="w-full rounded-[22px] bg-white border border-[#9E9E9E] p-4 text-[14px] text-[#1A1A1A] placeholder:text-[#888888] focus:outline-none focus:border-[#2A2A2A] resize-none"
          />
          <button
            type="submit"
            className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('ផ្ញើសារ', 'Send Message')}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. CONTACT STORE (PDF1 Page 7)
 * ========================================================================== */
export function ContactStoreScreen({
  settings,
  onNotify,
  onBack,
}: {
  settings: StoreSettings;
  onNotify: (msg: string) => void;
  onBack: () => void;
}) {
  const { t, trPlaceholder } = useI18n();
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-10 space-y-4">
        <BackLink onClick={onBack} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('ទាក់ទងហាង', 'Contact Store')}
        </h1>

        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-3">
          <h2 className="text-[15px] font-bold text-[#1A1A1A] font-sans">
            Telegram
          </h2>
          <p className="text-[15px] text-[#333333]">
            {trPlaceholder(settings.telegramUsername)}
          </p>
          <button
            type="button"
            onClick={() =>
              onNotify(
                `${t('បើក Telegram៖', 'Opening Telegram:')} ${trPlaceholder(
                  settings.telegramUsername
                )}`
              )
            }
            className="w-full h-[52px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('ផ្ញើសារតាម Telegram', 'Message on Telegram')}
          </button>
        </div>

        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-3">
          <h2 className="text-[15px] font-bold text-[#1A1A1A]">
            {t('ទូរស័ព្ទ', 'Phone')}
          </h2>
          <p className="text-[15px] text-[#333333]">
            {trPlaceholder(settings.phone)}
          </p>
          <button
            type="button"
            onClick={() =>
              onNotify(
                `${t('ហៅទៅ៖', 'Calling:')} ${trPlaceholder(settings.phone)}`
              )
            }
            className="w-full h-[52px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('ហៅទូរស័ព្ទ', 'Call Now')}
          </button>
        </div>

        <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-2">
          <h2 className="text-[15px] font-bold text-[#1A1A1A]">
            {t('ម៉ោងបម្រើ', 'Service Hours')}
          </h2>
          <p className="text-[15px] text-[#333333]">
            {trPlaceholder(settings.serviceHours)}
          </p>
        </div>
      </div>
    </div>
  );
}
