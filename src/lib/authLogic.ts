import { Product, ProductColor, ScreenId, SizeKey } from '../types';

export type AuthMode = 'login' | 'register';

export type PendingShoppingAction =
  | {
      type: 'add_to_cart' | 'buy_now';
      product: Product;
      size: SizeKey;
      color: ProductColor;
      returnScreen: ScreenId;
    }
  | {
      type: 'open_variant';
      product: Product;
      mode: 'cart' | 'buy_now';
      returnScreen: ScreenId;
    }
  | {
      type: 'checkout';
      returnScreen: ScreenId;
    }
  | {
      type: 'wishlist';
      productId: string;
      returnScreen: ScreenId;
    };

export interface ValidationResult {
  valid: boolean;
  errorKm?: string;
  errorEn?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  const normalized = email.trim();
  return normalized.length >= 5 && normalized.length <= 160 && EMAIL_PATTERN.test(normalized);
}

export function validateLoginInput(email: string, password: string): ValidationResult {
  const cleanEmail = email.trim();
  if (!cleanEmail) {
    return {
      valid: false,
      errorKm: 'សូមបញ្ចូលអ៊ីមែលរបស់អ្នក',
      errorEn: 'Please enter your email address',
    };
  }
  if (!isValidEmail(cleanEmail)) {
    return {
      valid: false,
      errorKm: 'ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវទេ',
      errorEn: 'Please enter a valid email address',
    };
  }
  if (!password || password.length < 6) {
    return {
      valid: false,
      errorKm: 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ',
      errorEn: 'Password must be at least 6 characters',
    };
  }
  return { valid: true };
}

export function validateRegisterInput(
  name: string,
  email: string,
  password: string,
  confirmPassword?: string
): ValidationResult {
  const cleanName = name.trim();
  if (!cleanName || cleanName.length < 2) {
    return {
      valid: false,
      errorKm: 'សូមបញ្ចូលឈ្មោះរបស់អ្នក (យ៉ាងតិច ២ តួអក្សរ)',
      errorEn: 'Please enter your name (at least 2 characters)',
    };
  }
  if (cleanName.length > 120) {
    return {
      valid: false,
      errorKm: 'ឈ្មោះមិនត្រូវលើស ១២០ តួអក្សរទេ',
      errorEn: 'Name must not exceed 120 characters',
    };
  }
  const loginCheck = validateLoginInput(email, password);
  if (!loginCheck.valid) return loginCheck;

  if (confirmPassword !== undefined && password !== confirmPassword) {
    return {
      valid: false,
      errorKm: 'ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ',
      errorEn: 'Passwords do not match',
    };
  }
  return { valid: true };
}

export function mapAuthErrorMessage(
  err: unknown,
  lang: 'km' | 'en'
): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const msg =
    err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  const lookup = code || msg;

  const isKm = lang !== 'en';
  if (lookup.includes('auth/email-already-in-use')) {
    return isKm
      ? 'អ៊ីមែលនេះត្រូវបានប្រើរួចហើយ។ សូមប្រើអ៊ីមែលផ្សេង ឬចូលគណនី។'
      : 'This email is already registered. Please sign in or use another email.';
  }
  if (
    lookup.includes('auth/invalid-credential') ||
    lookup.includes('auth/wrong-password') ||
    lookup.includes('auth/user-not-found')
  ) {
    return isKm
      ? 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។ សូមពិនិត្យម្តងទៀត។'
      : 'Invalid email or password. Please check and try again.';
  }
  if (lookup.includes('auth/invalid-email')) {
    return isKm
      ? 'ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវទេ។'
      : 'Invalid email address format.';
  }
  if (lookup.includes('auth/weak-password')) {
    return isKm
      ? 'ពាក្យសម្ងាត់ខ្សោយពេក។ សូមប្រើយ៉ាងតិច ៦ តួអក្សរ។'
      : 'Password is too weak. Please use at least 6 characters.';
  }
  if (lookup.includes('auth/too-many-requests')) {
    return isKm
      ? 'អ្នកបានព្យាយាមច្រើនដងពេក។ សូមរង់ចាំបន្តិចហើយសាកល្បងម្តងទៀត។'
      : 'Too many failed attempts. Please wait a moment and try again.';
  }
  if (lookup.includes('auth/operation-not-allowed')) {
    return isKm
      ? 'ការចូលដោយ Email/Password មិនទាន់បានបើកនៅ Firebase Console ទេ។'
      : 'Email/Password sign-in is not yet enabled in Firebase Console.';
  }
  if (lookup.includes('auth/network-request-failed')) {
    return isKm
      ? 'មិនអាចភ្ជាប់អ៊ីនធឺណិតបានទេ។ សូមពិនិត្យការតភ្ជាប់របស់អ្នក។'
      : 'Network error. Please check your internet connection.';
  }
  if (lookup.includes('auth/popup-closed-by-user')) {
    return isKm
      ? 'ការចូលគណនី Google ត្រូវបានបិទ។'
      : 'Google sign-in popup was closed.';
  }
  return isKm
    ? 'មានបញ្ហាក្នុងការផ្ទៀងផ្ទាត់គណនី។ សូមសាកល្បងម្តងទៀត។'
    : 'Authentication failed. Please try again.';
}

export function canPerformShoppingAction(
  isAuthenticated: boolean,
  accountStatus?: 'active' | 'suspended',
  isAdmin = false
): { allowed: boolean; reason?: 'auth_required' | 'suspended' } {
  if (!isAuthenticated) {
    return { allowed: false, reason: 'auth_required' };
  }
  if (accountStatus === 'suspended' && !isAdmin) {
    return { allowed: false, reason: 'suspended' };
  }
  return { allowed: true };
}

export const ADMIN_SCREENS: readonly ScreenId[] = [
  'admin_dashboard',
  'admin_orders',
  'admin_products',
  'admin_product_form',
  'admin_users',
  'admin_categories',
  'admin_category_form',
  'admin_settings',
  'admin_footer_settings',
  'admin_promotion_settings',
  'admin_contact_settings',
];

export function isAdminScreen(screen: ScreenId): boolean {
  return ADMIN_SCREENS.includes(screen);
}

export function canAccessAdminScreen(
  screen: ScreenId,
  authReady: boolean,
  isAuthenticated: boolean,
  isAdmin: boolean
): { allowed: boolean; reason?: 'auth_loading' | 'auth_required' | 'forbidden' } {
  if (!isAdminScreen(screen)) {
    return { allowed: true };
  }
  if (!authReady) {
    return { allowed: false, reason: 'auth_loading' };
  }
  if (!isAuthenticated) {
    return { allowed: false, reason: 'auth_required' };
  }
  if (!isAdmin) {
    return { allowed: false, reason: 'forbidden' };
  }
  return { allowed: true };
}

export function mapAdminAccessDeniedMessage(
  reason: 'unverified' | 'not_admin',
  lang: 'km' | 'en'
): string {
  const isKm = lang !== 'en';
  if (reason === 'unverified') {
    return isKm
      ? 'អ៊ីមែល Admin នេះមិនទាន់បានផ្ទៀងផ្ទាត់ទេ។ សូមផ្ទៀងផ្ទាត់អ៊ីមែលរបស់អ្នកជាមុនសិន។'
      : 'This email address is not verified yet. Please verify your email before accessing Admin.';
  }
  return isKm
    ? 'គណនីនេះមិនមានសិទ្ធិ Admin ទេ។ មានតែអ៊ីមែល និងពាក្យសម្ងាត់ Admin ដែលបានកំណត់ប៉ុណ្ណោះទើបអាចចូលបាន។'
    : 'This account does not have Admin permission. Only pre-authorized Admin accounts can access the Dashboard.';
}

export const PENDING_ACTION_STORAGE_KEY = 'krama_pending_shopping_action_v1';

export function serializePendingAction(action: PendingShoppingAction | null): string | null {
  if (!action) return null;
  try {
    return JSON.stringify(action);
  } catch {
    return null;
  }
}

export function parsePendingAction(raw: string | null): PendingShoppingAction | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PendingShoppingAction>;
    if (!parsed || typeof parsed !== 'object' || !parsed.type) return null;
    if (parsed.type === 'checkout') {
      return {
        type: 'checkout',
        returnScreen: (parsed.returnScreen || 'cart') as ScreenId,
      };
    }
    if (parsed.type === 'wishlist' && typeof parsed.productId === 'string') {
      return {
        type: 'wishlist',
        productId: parsed.productId,
        returnScreen: (parsed.returnScreen || 'home') as ScreenId,
      };
    }
    if (
      (parsed.type === 'add_to_cart' || parsed.type === 'buy_now') &&
      parsed.product &&
      typeof parsed.product === 'object' &&
      parsed.size &&
      parsed.color
    ) {
      return parsed as PendingShoppingAction;
    }
    if (
      parsed.type === 'open_variant' &&
      parsed.product &&
      typeof parsed.product === 'object' &&
      (parsed.mode === 'cart' || parsed.mode === 'buy_now')
    ) {
      return parsed as PendingShoppingAction;
    }
    return null;
  } catch {
    return null;
  }
}

export function formatPendingActionSummary(
  action: PendingShoppingAction | null,
  lang: 'km' | 'en'
): string | null {
  if (!action) return null;
  const isKm = lang !== 'en';
  if (action.type === 'add_to_cart' || action.type === 'buy_now') {
    const prefix =
      action.type === 'buy_now'
        ? isKm
          ? 'បន្តទិញឥឡូវ៖'
          : 'Continue Buy Now:'
        : isKm
        ? 'បន្តដាក់កន្ត្រក៖'
        : 'Continue Add to Bag:';
    return `${prefix} ${action.product.name} · ${action.size} · ${action.color.name}`;
  }
  if (action.type === 'open_variant') {
    return isKm
      ? `ទំនិញដែលបានជ្រើស៖ ${action.product.name}`
      : `Selected item: ${action.product.name}`;
  }
  if (action.type === 'checkout') {
    return isKm
      ? 'បន្តទៅកាន់ការទូទាត់ប្រាក់'
      : 'Continue to Checkout';
  }
  if (action.type === 'wishlist') {
    return isKm
      ? 'រក្សាទុកទំនិញក្នុងបញ្ជីចូលចិត្ត'
      : 'Save item to Wishlist';
  }
  return null;
}
