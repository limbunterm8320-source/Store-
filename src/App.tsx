import { useEffect, useRef, useState } from 'react';
import {
  Address,
  AdminUserRecord,
  CartItem,
  Category,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductColor,
  ScreenId,
  SizeKey,
  StoreSettings,
  UserProfile,
} from './types';
import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_PRIMARY_COLOR,
  DELIVERY_FEE,
  darkenHex,
  INITIAL_BRAND_ANIMATION,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_PROMOTION,
  INITIAL_SETTINGS,
  isValidHexColor,
} from './data/seed';
import { applyLogoFont } from './data/fonts';
import { SizeGuideModal } from './components/ui/KramaPrimitives';
import {
  CategoryListScreen,
  FeaturedProductScreen,
  HomeScreen,
  Product360Screen,
  ProductModelScreen,
  VariantSheetModal,
} from './components/store/StorefrontScreens';
import {
  CartScreen,
  CheckoutReviewScreen,
  KhqrPaymentScreen,
  PaymentFailedScreen,
  PaymentSuccessScreen,
  WishlistScreen,
} from './components/store/CheckoutScreens';
import {
  AccountScreen,
  AddressesScreen,
  ContactStoreScreen,
  HelpSupportScreen,
  LoginScreen,
  MyOrdersScreen,
  OrderTrackingScreen,
} from './components/store/AccountScreens';
import {
  AdminCategoriesScreen,
  AdminCategoryFormScreen,
  AdminContactSettingsScreen,
  AdminDashboardScreen,
  AdminFooterSettingsScreen,
  AdminLoginScreen,
  AdminOrdersScreen,
  AdminProductFormScreen,
  AdminProductsScreen,
  AdminPromotionSettingsScreen,
  AdminStoreSettingsScreen,
  AdminUsersScreen,
} from './components/admin/AdminScreens';
import { I18nProvider, Lang } from './i18n/I18nContext';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import {
  auth,
  checkUserIsAdmin,
  loginWithEmailPassword,
  registerWithEmailPassword,
  sendResetPasswordEmail,
  signInWithGooglePopup,
  signOutFirebase,
  testConnection,
} from './lib/firebase';
import {
  AuthMode,
  PENDING_ACTION_STORAGE_KEY,
  PendingShoppingAction,
  canAccessAdminScreen,
  canPerformShoppingAction,
  formatPendingActionSummary,
  isAdminScreen,
  mapAdminAccessDeniedMessage,
  mapAuthErrorMessage,
  parsePendingAction,
  serializePendingAction,
} from './lib/authLogic';
import {
  adminDeleteUserDoc,
  adminSetRoleDoc,
  adminUpdateUserDoc,
  clearCartDocs,
  createOrderDoc,
  deleteAddressDoc,
  deleteCartItemDoc,
  deleteCategoryAndReassignBatch,
  deleteOrderDoc,
  deleteProductDoc,
  fetchAdminUsersAndAdmins,
  fetchPublicCatalog,
  fetchUserPrivateData,
  saveAddressDoc,
  saveCartItemDoc,
  saveCategoryDoc,
  saveProductDoc,
  saveSettingsDoc,
  saveUserProfileDoc,
  seedCatalogToFirestore,
  setWishlistDoc,
  syncUserLoginDoc,
  updateOrderDetailsDoc,
  updateOrderStatusDoc,
} from './lib/firestoreStore';

const STORAGE_KEY = 'krama_store_state_v1';

const GUEST_USER: UserProfile = {
  name: '',
  phone: '',
  email: '',
  language: 'km',
  paymentPreference: 'KHQR',
  isLoggedIn: false,
};

interface PersistedState {
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  wishlistIds: string[];
  orders: Order[];
  addresses: Address[];
  user: UserProfile;
  settings: StoreSettings;
}

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const lang: Lang = parsed.user?.language === 'en' ? 'en' : 'km';
      const paymentPref: PaymentMethod =
        parsed.user?.paymentPreference === 'COD' ? 'COD' : 'KHQR';
      return {
        categories: parsed.categories?.length ? parsed.categories : INITIAL_CATEGORIES,
        products: parsed.products?.length ? parsed.products : INITIAL_PRODUCTS,
        // Never restore private shopping state before Firebase Auth confirms a session
        cart: [],
        wishlistIds: [],
        orders: [],
        addresses: [],
        user: {
          ...GUEST_USER,
          language: lang,
          paymentPreference: paymentPref,
          isLoggedIn: false,
        },
        settings: {
          ...INITIAL_SETTINGS,
          ...(parsed.settings || {}),
          brandAnimation: {
            ...INITIAL_BRAND_ANIMATION,
            ...(parsed.settings?.brandAnimation || {}),
          },
          promotion: {
            ...INITIAL_PROMOTION,
            ...(parsed.settings?.promotion || {}),
          },
        },
      };
    }
  } catch {
    // Fallback to initial seed state if storage is unavailable
  }
  return {
    categories: INITIAL_CATEGORIES,
    products: INITIAL_PRODUCTS,
    cart: [],
    wishlistIds: [],
    orders: [],
    addresses: [],
    user: GUEST_USER,
    settings: INITIAL_SETTINGS,
  };
}

function loadPendingActionFromSession(): PendingShoppingAction | null {
  try {
    return parsePendingAction(
      window.sessionStorage.getItem(PENDING_ACTION_STORAGE_KEY)
    );
  } catch {
    return null;
  }
}

function savePendingActionToSession(action: PendingShoppingAction | null) {
  try {
    const serialized = serializePendingAction(action);
    if (serialized) {
      window.sessionStorage.setItem(PENDING_ACTION_STORAGE_KEY, serialized);
    } else {
      window.sessionStorage.removeItem(PENDING_ACTION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  const [store, setStore] = useState<PersistedState>(() => loadState());

  // Navigation stack
  const [screen, setScreen] = useState<ScreenId>('home');
  const [history, setHistory] = useState<ScreenId[]>([]);

  // Active context IDs
  const [activeCategoryId, setActiveCategoryId] = useState('hoodie');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProductId, setActiveProductId] = useState('statue-print-hoodie');
  const [activeOrderId, setActiveOrderId] = useState('1086');
  const [selectedAddressId, setSelectedAddressId] = useState(
    () => store.addresses[0]?.id || 'addr-home'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('KHQR');
  const [khqrInitialExpired, setKhqrInitialExpired] = useState(false);

  // Promo code state
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  // Admin editing context
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  // Global modals & toast
  const [variantSheet, setVariantSheet] = useState<{
    open: boolean;
    product: Product | null;
    mode: 'cart' | 'buy_now';
  }>({ open: false, product: null, mode: 'cart' });
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Firebase Auth & Firestore sync state
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isAdminSignedIn, setIsAdminSignedIn] = useState(false);
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [hasCloudCatalog, setHasCloudCatalog] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);

  // Auth UI state & preserved pending shopping action
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingShoppingAction | null>(
    () => loadPendingActionFromSession()
  );
  const pendingActionRef = useRef<PendingShoppingAction | null>(pendingAction);
  const pendingAuthRedirectRef = useRef<ScreenId | null>(null);
  const pendingRegistrationNameRef = useRef<string | null>(null);

  // Separate Admin Login state & attempt lock
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [isAdminAuthSubmitting, setIsAdminAuthSubmitting] = useState(false);
  const adminAuthAttemptRef = useRef(false);

  const isAuthenticated = Boolean(firebaseUser);

  const updatePendingAction = (next: PendingShoppingAction | null) => {
    pendingActionRef.current = next;
    setPendingAction(next);
    savePendingActionToSession(next);
  };

  useEffect(() => {
    try {
      // Persist only public catalog & UI language/payment preference; never fake auth/orders
      const safeToCache = {
        categories: store.categories,
        products: store.products,
        settings: store.settings,
        user: {
          ...GUEST_USER,
          language: store.user.language,
          paymentPreference: store.user.paymentPreference,
          isLoggedIn: false,
        },
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeToCache));
    } catch {
      // Ignore quota errors
    }
  }, [store]);

  useEffect(() => {
    const primary = isValidHexColor(store.settings.primaryColor || '')
      ? (store.settings.primaryColor as string)
      : DEFAULT_PRIMARY_COLOR;
    const accent = isValidHexColor(store.settings.accentColor || '')
      ? (store.settings.accentColor as string)
      : DEFAULT_ACCENT_COLOR;
    const root = document.documentElement.style;
    root.setProperty('--color-krama-charcoal', primary);
    root.setProperty('--color-krama-charcoal-hover', darkenHex(primary, 0.18));
    root.setProperty('--color-krama-crimson', accent);
    root.setProperty('--color-krama-crimson-hover', darkenHex(accent, 0.18));
  }, [store.settings.primaryColor, store.settings.accentColor]);

  useEffect(() => {
    applyLogoFont(store.settings.logoFont, store.settings.customFonts);
  }, [store.settings.logoFont, store.settings.customFonts]);

  const lang: Lang = store.user.language === 'en' ? 'en' : 'km';
  const tr = (km: string, en: string) => (lang === 'en' ? en : km);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  // Startup Firestore connectivity check + public catalog fetch (one-time)
  useEffect(() => {
    void testConnection();
    let cancelled = false;
    fetchPublicCatalog()
      .then((catalog) => {
        if (cancelled) return;
        const foundAny =
          catalog.categories.length > 0 ||
          catalog.products.length > 0 ||
          Boolean(catalog.settings);
        setHasCloudCatalog(foundAny);
        if (foundAny) {
          setStore((prev) => ({
            ...prev,
            categories: catalog.categories.length
              ? catalog.categories
              : prev.categories,
            products: catalog.products.length
              ? catalog.products
              : prev.products,
            settings: catalog.settings
              ? {
                  ...prev.settings,
                  ...catalog.settings,
                  brandAnimation: {
                    ...INITIAL_BRAND_ANIMATION,
                    ...(catalog.settings.brandAnimation ||
                      prev.settings.brandAnimation ||
                      {}),
                  },
                  promotion: {
                    ...INITIAL_PROMOTION,
                    ...(catalog.settings.promotion || prev.settings.promotion || {}),
                  },
                }
              : prev.settings,
          }));
        }
      })
      .catch((err) => {
        console.warn('Public catalog fetch skipped:', err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadAdminUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const list = await fetchAdminUsersAndAdmins();
      setAdminUsers(list);
    } catch (err) {
      console.warn('Admin users fetch skipped:', err);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const openAuthScreen = (mode: AuthMode = 'login', redirectTo?: ScreenId) => {
    setAuthMode(mode);
    setAuthError(null);
    if (redirectTo) {
      pendingAuthRedirectRef.current = redirectTo;
    }
    if (screen !== 'login') {
      setHistory((prev) => [...prev.slice(-15), screen]);
    }
    setScreen('login');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const requireAuthForAction = (
    action: PendingShoppingAction,
    mode: AuthMode = 'login'
  ) => {
    updatePendingAction(action);
    setAuthMode(mode);
    setAuthError(null);
    pendingAuthRedirectRef.current = null;
    showToast(
      tr(
        'សូមចូលគណនី ឬចុះឈ្មោះ ដើម្បីបន្តទិញទំនិញ',
        'Please sign in or register to continue shopping'
      )
    );
    if (screen !== 'login') {
      setHistory((prev) => [...prev.slice(-15), screen]);
    }
    setScreen('login');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const mergeCartItem = (
    baseCart: CartItem[],
    product: Product,
    size: SizeKey,
    color: ProductColor
  ): { nextCart: CartItem[]; updatedItem: CartItem } => {
    const existing = baseCart.find(
      (i) =>
        i.productId === product.id &&
        i.size === size &&
        i.colorName === color.name
    );
    const updatedItem: CartItem = existing
      ? { ...existing, quantity: existing.quantity + 1 }
      : {
          id: `ci-${Date.now()}`,
          productId: product.id,
          name: product.name,
          price: product.price,
          size,
          colorName: color.name,
          colorHex: color.hex,
          quantity: 1,
          imageUrl: product.imageUrl,
        };
    const nextCart = existing
      ? baseCart.map((i) => (i.id === existing.id ? updatedItem : i))
      : [...baseCart, updatedItem];
    return { nextCart, updatedItem };
  };

  const executePendingAction = (
    fbUser: FirebaseUser,
    loadedCart: CartItem[],
    loadedWishlist: string[],
    accountStatus?: 'active' | 'suspended',
    isAdminFlag = false
  ): boolean => {
    const action = pendingActionRef.current;
    if (!action) return false;
    // Consume atomically so duplicate auth callbacks cannot replay it
    updatePendingAction(null);

    const access = canPerformShoppingAction(true, accountStatus, isAdminFlag);
    if (
      !access.allowed &&
      (action.type === 'add_to_cart' ||
        action.type === 'buy_now' ||
        action.type === 'checkout')
    ) {
      showToast(
        tr(
          'គណនីរបស់អ្នកត្រូវបានផ្អាក មិនអាចបញ្ជាទិញបានទេ',
          'Your account is suspended and cannot place orders'
        )
      );
      setHistory([]);
      setScreen('home');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return true;
    }

    if (action.type === 'add_to_cart' || action.type === 'buy_now') {
      const { nextCart, updatedItem } = mergeCartItem(
        loadedCart,
        action.product,
        action.size,
        action.color
      );
      setStore((prev) => ({ ...prev, cart: nextCart }));
      saveCartItemDoc(fbUser.uid, updatedItem).catch(handleCloudWriteError);
      setActiveProductId(action.product.id);
      if (action.type === 'buy_now') {
        setHistory(['home', 'cart']);
        setScreen('checkout_review');
      } else {
        showToast(
          tr(
            `បានដាក់ «${action.product.name}» ក្នុងកន្ត្រក`,
            `Added "${action.product.name}" to cart`
          )
        );
        const dest: ScreenId =
          action.returnScreen && action.returnScreen !== 'login'
            ? action.returnScreen
            : 'home';
        setHistory(dest === 'home' ? [] : ['home']);
        setScreen(dest);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
      return true;
    }

    if (action.type === 'open_variant') {
      const dest: ScreenId =
        action.returnScreen && action.returnScreen !== 'login'
          ? action.returnScreen
          : 'home';
      setActiveProductId(action.product.id);
      setHistory(dest === 'home' ? [] : ['home']);
      setScreen(dest);
      setVariantSheet({
        open: true,
        product: action.product,
        mode: action.mode,
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
      return true;
    }

    if (action.type === 'checkout') {
      setHistory(['home', 'cart']);
      setScreen('checkout_review');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return true;
    }

    if (action.type === 'wishlist') {
      const exists = loadedWishlist.includes(action.productId);
      const nextWishlist = exists
        ? loadedWishlist.filter((id) => id !== action.productId)
        : [action.productId, ...loadedWishlist];
      setStore((prev) => ({ ...prev, wishlistIds: nextWishlist }));
      setWishlistDoc(fbUser.uid, action.productId, !exists).catch(
        handleCloudWriteError
      );
      showToast(
        !exists
          ? tr('បានរក្សាទុកក្នុងបញ្ជីចូលចិត្ត', 'Saved to wishlist')
          : tr('បានដកចេញពីបញ្ជីចូលចិត្ត', 'Removed from wishlist')
      );
      const dest: ScreenId =
        action.returnScreen && action.returnScreen !== 'login'
          ? action.returnScreen
          : 'home';
      setHistory(dest === 'home' ? [] : ['home']);
      setScreen(dest);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return true;
    }

    return false;
  };

  // Firebase Auth listener + private data fetch + login record sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);
      if (!fbUser) {
        setIsAdminSignedIn(false);
        setAdminUsers([]);
        setPromoCode('');
        setDiscount(0);
        setStore((prev) => ({
          ...prev,
          user: {
            ...GUEST_USER,
            language: prev.user.language,
            paymentPreference: prev.user.paymentPreference,
            isLoggedIn: false,
          },
          addresses: [],
          cart: [],
          wishlistIds: [],
          orders: [],
        }));
        return;
      }

      if (adminAuthAttemptRef.current) {
        const adminFlag = await checkUserIsAdmin(fbUser);
        setIsAdminSignedIn(adminFlag);
        return;
      }

      const preferredName =
        pendingRegistrationNameRef.current || fbUser.displayName || '';

      try {
        await syncUserLoginDoc(fbUser.uid, {
          name: preferredName,
          email: fbUser.email || '',
          avatarUrl: fbUser.photoURL || undefined,
          language: store.user.language === 'en' ? 'en' : 'km',
          paymentPreference: store.user.paymentPreference === 'COD' ? 'COD' : 'KHQR',
        });
      } catch (err) {
        console.warn('Login sync skipped:', err);
      }

      const adminFlag = await checkUserIsAdmin(fbUser);
      setIsAdminSignedIn(adminFlag);

      let loadedCart: CartItem[] = [];
      let loadedWishlist: string[] = [];
      let loadedAccountStatus: 'active' | 'suspended' | undefined = 'active';
      try {
        const priv = await fetchUserPrivateData(fbUser.uid, adminFlag);
        loadedCart = priv.cart;
        loadedWishlist = priv.wishlistIds;
        loadedAccountStatus = priv.profile?.accountStatus || 'active';
        if (priv.addresses.length) {
          const defaultAddr =
            priv.addresses.find((a) => a.isDefault) || priv.addresses[0];
          setSelectedAddressId(defaultAddr.id);
        }
        setStore((prev) => ({
          ...prev,
          user: priv.profile
            ? {
                ...priv.profile,
                name:
                  pendingRegistrationNameRef.current ||
                  priv.profile.name ||
                  fbUser.displayName ||
                  'Customer',
                email: priv.profile.email || fbUser.email || '',
                avatarUrl: priv.profile.avatarUrl || fbUser.photoURL || undefined,
                isLoggedIn: true,
              }
            : {
                ...GUEST_USER,
                language: prev.user.language,
                paymentPreference: prev.user.paymentPreference,
                name: preferredName || fbUser.email?.split('@')[0] || 'Customer',
                email: fbUser.email || '',
                avatarUrl: fbUser.photoURL || undefined,
                isLoggedIn: true,
              },
          addresses: priv.addresses,
          cart: priv.cart,
          wishlistIds: priv.wishlistIds,
          orders: priv.orders,
        }));
        if (priv.profile?.paymentPreference) {
          setPaymentMethod(priv.profile.paymentPreference);
        }
      } catch (err) {
        console.warn('User data fetch skipped:', err);
      } finally {
        pendingRegistrationNameRef.current = null;
      }

      if (adminFlag) {
        void loadAdminUsers();
      }

      // Resume saved shopping action or pending redirect after login/register
      const handledPending = executePendingAction(
        fbUser,
        loadedCart,
        loadedWishlist,
        loadedAccountStatus,
        adminFlag
      );
      if (!handledPending && pendingAuthRedirectRef.current) {
        const target = pendingAuthRedirectRef.current;
        pendingAuthRedirectRef.current = null;
        if (target === 'admin_dashboard' && !adminFlag) {
          setHistory([]);
          setScreen('home');
        } else {
          setHistory(target === 'home' ? [] : ['home']);
          setScreen(target);
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    });
    return unsubscribe;
  }, []);

  const handleCloudWriteError = (err: unknown) => {
    console.warn('Firestore write failed:', err);
    showToast(
      tr(
        'មិនអាចរក្សាទុកទៅ Database បានទេ',
        'Could not save change to database'
      )
    );
  };

  const handleEmailLogin = async (email: string, password: string) => {
    setAuthError(null);
    setIsAuthSubmitting(true);
    try {
      await loginWithEmailPassword(email, password);
      showToast(tr('បានចូលគណនីដោយជោគជ័យ', 'Signed in successfully'));
      if (!pendingActionRef.current && !pendingAuthRedirectRef.current) {
        pendingAuthRedirectRef.current = 'home';
      }
    } catch (err) {
      setAuthError(mapAuthErrorMessage(err, lang));
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleEmailRegister = async (
    name: string,
    email: string,
    password: string
  ) => {
    setAuthError(null);
    setIsAuthSubmitting(true);
    pendingRegistrationNameRef.current = name.trim();
    try {
      const fbUser = await registerWithEmailPassword(name, email, password);
      await syncUserLoginDoc(fbUser.uid, {
        name: name.trim(),
        email: fbUser.email || email.trim(),
        language: lang,
        paymentPreference: paymentMethod,
      }).catch(handleCloudWriteError);
      showToast(
        tr('បានបង្កើតគណនីដោយជោគជ័យ', 'Account created successfully')
      );
      if (!pendingActionRef.current && !pendingAuthRedirectRef.current) {
        pendingAuthRedirectRef.current = 'home';
      }
    } catch (err) {
      pendingRegistrationNameRef.current = null;
      setAuthError(mapAuthErrorMessage(err, lang));
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleResetPassword = async (email: string) => {
    setAuthError(null);
    setIsAuthSubmitting(true);
    try {
      await sendResetPasswordEmail(email);
      showToast(
        tr(
          'បានផ្ញើតំណប្តូរពាក្យសម្ងាត់ទៅអ៊ីមែលរបស់អ្នក',
          'Password reset link sent to your email'
        )
      );
    } catch (err) {
      setAuthError(mapAuthErrorMessage(err, lang));
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleGoogleSignIn = async (redirectTo?: ScreenId) => {
    setAuthError(null);
    setIsAuthSubmitting(true);
    if (redirectTo && !pendingActionRef.current) {
      pendingAuthRedirectRef.current = redirectTo;
    }
    try {
      await signInWithGooglePopup();
      showToast(tr('បានចូលគណនី Google ជោគជ័យ', 'Signed in with Google'));
    } catch (err) {
      if (redirectTo && !pendingActionRef.current) {
        pendingAuthRedirectRef.current = null;
      }
      console.warn('Google sign-in cancelled/failed:', err);
      setAuthError(mapAuthErrorMessage(err, lang));
      showToast(mapAuthErrorMessage(err, lang));
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const verifyAndEnterAdmin = async (fbUser: FirebaseUser) => {
    if (!fbUser.emailVerified) {
      setIsAdminSignedIn(false);
      setAdminUsers([]);
      await signOutFirebase().catch(() => {});
      setAdminAuthError(mapAdminAccessDeniedMessage('unverified', lang));
      return;
    }

    const adminFlag = await checkUserIsAdmin(fbUser);
    if (!adminFlag) {
      setIsAdminSignedIn(false);
      setAdminUsers([]);
      await signOutFirebase().catch(() => {});
      setAdminAuthError(mapAdminAccessDeniedMessage('not_admin', lang));
      return;
    }

    setIsAdminSignedIn(true);
    setAdminAuthError(null);
    setFirebaseUser(fbUser);
    setAuthReady(true);

    try {
      const priv = await fetchUserPrivateData(fbUser.uid, true);
      setStore((prev) => ({
        ...prev,
        user: priv.profile
          ? {
              ...priv.profile,
              email: priv.profile.email || fbUser.email || '',
              avatarUrl: priv.profile.avatarUrl || fbUser.photoURL || undefined,
              isLoggedIn: true,
            }
          : {
              ...GUEST_USER,
              language: prev.user.language,
              paymentPreference: prev.user.paymentPreference,
              name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Admin',
              email: fbUser.email || '',
              avatarUrl: fbUser.photoURL || undefined,
              isLoggedIn: true,
            },
        addresses: priv.addresses,
        cart: priv.cart,
        wishlistIds: priv.wishlistIds,
        orders: priv.orders,
      }));
    } catch (err) {
      console.warn('Admin data fetch skipped:', err);
    }

    void loadAdminUsers();
    showToast(tr('បានចូល KRAMA Admin ដោយជោគជ័យ', 'Signed in to Admin Dashboard'));
    setHistory([]);
    setScreen('admin_dashboard');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleAdminEmailLogin = async (email: string, password: string) => {
    setAdminAuthError(null);
    setIsAdminAuthSubmitting(true);
    adminAuthAttemptRef.current = true;
    try {
      const fbUser = await loginWithEmailPassword(email, password);
      await verifyAndEnterAdmin(fbUser);
    } catch (err) {
      setAdminAuthError(mapAuthErrorMessage(err, lang));
    } finally {
      adminAuthAttemptRef.current = false;
      setIsAdminAuthSubmitting(false);
    }
  };

  const handleAdminResetPassword = async (email: string) => {
    setAdminAuthError(null);
    setIsAdminAuthSubmitting(true);
    try {
      await sendResetPasswordEmail(email);
      showToast(
        tr(
          'បានផ្ញើតំណប្តូរពាក្យសម្ងាត់ទៅអ៊ីមែល Admin របស់អ្នក',
          'Password reset link sent to your Admin email'
        )
      );
    } catch (err) {
      setAdminAuthError(mapAuthErrorMessage(err, lang));
    } finally {
      setIsAdminAuthSubmitting(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      updatePendingAction(null);
      pendingAuthRedirectRef.current = null;
      setAdminAuthError(null);
      await signOutFirebase();
      setIsAdminSignedIn(false);
      setAdminUsers([]);
      showToast(tr('បានចាកចេញពីគណនី', 'Signed out successfully'));
      setHistory([]);
      setScreen('home');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (err) {
      console.warn('Sign-out failed:', err);
    }
  };

  const handleSeedCatalog = async () => {
    if (!authReady || !isAdminSignedIn) {
      showToast(
        tr('សូមចូល Google Admin ជាមុន', 'Please sign in as Admin first')
      );
      return;
    }
    setIsSyncingCloud(true);
    try {
      await seedCatalogToFirestore({
        categories: store.categories,
        products: store.products,
        settings: store.settings,
      });
      setHasCloudCatalog(true);
      showToast(
        tr(
          'បានបង្ហោះទិន្នន័យហាងទៅ Firestore រួចរាល់',
          'Store catalog uploaded to Firestore'
        )
      );
    } catch (err) {
      handleCloudWriteError(err);
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const navigate = (next: ScreenId, options?: { resetHistory?: boolean }) => {
    if (isAdminScreen(next)) {
      const adminAccess = canAccessAdminScreen(
        next,
        authReady,
        isAuthenticated,
        isAdminSignedIn
      );
      if (!adminAccess.allowed) {
        if (adminAccess.reason === 'forbidden') {
          setAdminAuthError(mapAdminAccessDeniedMessage('not_admin', lang));
        }
        setScreen('admin_login');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
    }
    const protectedCustomerScreens: ScreenId[] = [
      'account',
      'my_orders',
      'order_tracking',
      'addresses',
      'checkout_review',
      'khqr_payment',
      'payment_success',
      'payment_failed',
    ];
    if (protectedCustomerScreens.includes(next) && !isAuthenticated) {
      if (next === 'checkout_review') {
        requireAuthForAction({ type: 'checkout', returnScreen: 'cart' }, 'login');
      } else {
        openAuthScreen('login', next);
      }
      return;
    }
    if (options?.resetHistory) {
      setHistory([]);
    } else if (next !== screen) {
      setHistory((prev) => [...prev.slice(-15), screen]);
    }
    if (next === 'khqr_payment') {
      setKhqrInitialExpired(false);
    }
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const goBack = (fallback: ScreenId = 'home') => {
    setHistory((prev) => {
      if (prev.length === 0) {
        setScreen(fallback);
        return prev;
      }
      const nextStack = [...prev];
      const target = nextStack.pop() || fallback;
      setScreen(target);
      return nextStack;
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const activeProduct =
    store.products.find((p) => p.id === activeProductId) || store.products[0];
  const activeCategory =
    store.categories.find((c) => c.id === activeCategoryId) ||
    store.categories[0];
  const activeOrder =
    store.orders.find((o) => o.id === activeOrderId) || store.orders[0];
  const totalCartCount = store.cart.reduce((sum, i) => sum + i.quantity, 0);

  // Cart & wishlist helpers
  const addItemToCart = (
    product: Product,
    size: SizeKey,
    color: ProductColor
  ) => {
    const { nextCart, updatedItem } = mergeCartItem(
      store.cart,
      product,
      size,
      color
    );
    setStore((prev) => ({
      ...prev,
      cart: nextCart,
    }));

    if (firebaseUser) {
      saveCartItemDoc(firebaseUser.uid, updatedItem).catch(handleCloudWriteError);
    }
  };

  const handleConfirmVariant = (
    product: Product,
    size: SizeKey,
    color: ProductColor,
    mode: 'cart' | 'buy_now'
  ) => {
    if (!isAuthenticated) {
      setVariantSheet({ open: false, product: null, mode: 'cart' });
      requireAuthForAction(
        {
          type: mode === 'buy_now' ? 'buy_now' : 'add_to_cart',
          product,
          size,
          color,
          returnScreen: screen,
        },
        'login'
      );
      return;
    }
    const access = canPerformShoppingAction(
      isAuthenticated,
      store.user.accountStatus,
      isAdminSignedIn
    );
    if (!access.allowed) {
      setVariantSheet({ open: false, product: null, mode: 'cart' });
      showToast(
        tr(
          'គណនីរបស់អ្នកត្រូវបានផ្អាក មិនអាចបញ្ជាទិញបានទេ',
          'Your account is suspended and cannot place orders'
        )
      );
      return;
    }

    addItemToCart(product, size, color);
    setVariantSheet({ open: false, product: null, mode: 'cart' });
    if (mode === 'buy_now') {
      navigate('checkout_review');
    } else {
      showToast(
        tr(
          `បានដាក់ «${product.name}» ក្នុងកន្ត្រក`,
          `Added "${product.name}" to cart`
        )
      );
    }
  };

  const handleToggleWishlist = (productId: string) => {
    if (!isAuthenticated) {
      requireAuthForAction(
        { type: 'wishlist', productId, returnScreen: screen },
        'login'
      );
      return;
    }
    const exists = store.wishlistIds.includes(productId);
    const next = exists
      ? store.wishlistIds.filter((id) => id !== productId)
      : [productId, ...store.wishlistIds];
    setStore((prev) => ({ ...prev, wishlistIds: next }));
    if (firebaseUser) {
      setWishlistDoc(firebaseUser.uid, productId, !exists).catch(
        handleCloudWriteError
      );
    }
  };

  const handleApplyPromo = (code: string) => {
    const normalized = code.trim().toUpperCase();
    const subtotal = store.cart.reduce((s, i) => s + i.price * i.quantity, 0);
    if (!normalized) {
      setPromoCode('');
      setDiscount(0);
      return;
    }
    if (normalized === 'KRAMA10' || normalized === 'SAVE10') {
      setPromoCode(normalized);
      setDiscount(Number((subtotal * 0.1).toFixed(2)));
      showToast(tr('បានប្រើកូដបញ្ចុះតម្លៃ 10%', 'Applied 10% promo code'));
    } else {
      showToast(
        tr(
          'លេខកូដមិនត្រឹមត្រូវ (សាកល្បង KRAMA10)',
          'Invalid promo code (try KRAMA10)'
        )
      );
    }
  };

  const handleCreateOrderFromCheckout = (total: number) => {
    const access = canPerformShoppingAction(
      isAuthenticated,
      store.user.accountStatus,
      isAdminSignedIn
    );
    if (!access.allowed) {
      if (access.reason === 'auth_required') {
        requireAuthForAction({ type: 'checkout', returnScreen: 'cart' }, 'login');
      } else {
        showToast(
          tr(
            'គណនីរបស់អ្នកត្រូវបានផ្អាក មិនអាចបញ្ជាទិញបានទេ',
            'Your account is suspended and cannot place orders'
          )
        );
      }
      return;
    }
    if (store.cart.length === 0) {
      showToast(tr('កន្ត្រកទំនិញរបស់អ្នកទទេ', 'Your bag is empty'));
      navigate('cart');
      return;
    }
    const address =
      store.addresses.find((a) => a.id === selectedAddressId) ||
      store.addresses.find((a) => a.isDefault) ||
      store.addresses[0];
    if (!address) {
      showToast(
        tr(
          'សូមបន្ថែមអាសយដ្ឋានដឹកជញ្ជូនជាមុនសិន',
          'Please add a shipping address first'
        )
      );
      navigate('addresses');
      return;
    }
    const subtotal = store.cart.reduce((s, i) => s + i.price * i.quantity, 0);
    const nextNum =
      Math.max(1086, ...store.orders.map((o) => Number(o.id) || 0)) + 1;
    const nowTime = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newOrder: Order = {
      id: String(nextNum),
      customerName:
        store.user.name && !store.user.name.startsWith('[')
          ? store.user.name
          : address.receiverName || 'Customer',
      customerPhone: address.phone || store.user.phone || '-',
      addressText: address.fullAddress || '-',
      items: store.cart.map((i) => ({
        productId: i.productId,
        name: i.name,
        size: i.size,
        colorName: i.colorName,
        quantity: i.quantity,
        price: i.price,
      })),
      subtotal,
      deliveryFee: DELIVERY_FEE,
      discount,
      total,
      paymentMethod,
      status: paymentMethod === 'KHQR' ? 'awaiting_payment' : 'preparing',
      createdAt: `ថ្ងៃនេះ ${nowTime}`,
      eta: 'ថ្ងៃនេះ 17:00',
      courierName: 'សុខ វិបុល',
      courierPhone: '012 889 900',
      timeline: {
        ordered: nowTime,
      },
    };

    const clearedIds = store.cart.map((i) => i.id);
    setStore((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      cart: [],
    }));
    setPromoCode('');
    setDiscount(0);
    setActiveOrderId(newOrder.id);

    if (firebaseUser) {
      createOrderDoc(firebaseUser.uid, newOrder).catch(handleCloudWriteError);
      clearCartDocs(firebaseUser.uid, clearedIds).catch(handleCloudWriteError);
    }

    if (paymentMethod === 'KHQR') {
      setKhqrInitialExpired(false);
      navigate('khqr_payment');
    } else {
      navigate('payment_success');
    }
  };

  const handlePaymentSuccess = (orderId: string) => {
    const nowTime = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const targetOrder = store.orders.find((o) => o.id === orderId);
    const nextTimeline = targetOrder
      ? { ...targetOrder.timeline, paid: nowTime }
      : { paid: nowTime };
    setStore((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'paid',
              timeline: nextTimeline,
            }
          : o
      ),
    }));
    if (firebaseUser && targetOrder) {
      updateOrderStatusDoc(orderId, 'paid', nextTimeline).catch(
        handleCloudWriteError
      );
    }
    setActiveOrderId(orderId);
    navigate('payment_success');
  };

  const handleUpdateOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    const nowTime = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const targetOrder = store.orders.find((o) => o.id === orderId);
    const nextTimeline = targetOrder ? { ...targetOrder.timeline } : {};
    if (nextStatus === 'paid') nextTimeline.paid = nowTime;
    if (nextStatus === 'preparing') nextTimeline.prepared = nowTime;
    if (nextStatus === 'shipping') nextTimeline.shipping = nowTime;
    if (nextStatus === 'delivered') nextTimeline.delivered = nowTime;

    setStore((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: nextStatus, timeline: nextTimeline }
          : o
      ),
    }));
    if (isAdminSignedIn && targetOrder) {
      updateOrderStatusDoc(orderId, nextStatus, nextTimeline).catch(
        handleCloudWriteError
      );
    }
    showToast(
      tr(`បានធ្វើបច្ចុប្បន្នភាព #${orderId}`, `Updated order #${orderId}`)
    );
  };

  const handleSwitchProduct = () => {
    const idx = store.products.findIndex((p) => p.id === activeProductId);
    const next = store.products[(idx + 1) % store.products.length];
    if (next) setActiveProductId(next.id);
  };

  const renderScreen = () => {
    if (isAdminScreen(screen)) {
      const adminAccess = canAccessAdminScreen(
        screen,
        authReady,
        isAuthenticated,
        isAdminSignedIn
      );
      if (!adminAccess.allowed) {
        return (
          <AdminLoginScreen
            settings={store.settings}
            currentUserEmail={firebaseUser?.email || null}
            currentUserIsAdmin={isAdminSignedIn}
            isSubmitting={isAdminAuthSubmitting}
            authError={
              adminAuthError ||
              (adminAccess.reason === 'forbidden'
                ? mapAdminAccessDeniedMessage('not_admin', lang)
                : null)
            }
            onClearError={() => setAdminAuthError(null)}
            onEmailLogin={handleAdminEmailLogin}
            onResetPassword={handleAdminResetPassword}
            onSwitchAccount={() => void handleGoogleSignOut()}
            onOpenDashboard={() => navigate('admin_dashboard', { resetHistory: true })}
            onBackToStore={() => {
              setAdminAuthError(null);
              navigate('home', { resetHistory: true });
            }}
          />
        );
      }
    }

    switch (screen) {
      case 'home':
        return (
          <HomeScreen
            settings={store.settings}
            categories={store.categories}
            products={store.products}
            activeCategoryId={activeCategoryId}
            searchQuery={searchQuery}
            cartCount={totalCartCount}
            isAuthenticated={isAuthenticated}
            onOpenAuth={(mode) => openAuthScreen(mode, 'home')}
            onSearchChange={setSearchQuery}
            onSelectCategory={setActiveCategoryId}
            onOpenCategoryPage={(catId) => {
              setActiveCategoryId(catId);
              navigate('category_list');
            }}
            onOpenProduct={(id, target = 'featured_product') => {
              setActiveProductId(id);
              navigate(target);
            }}
            onQuickBuy={(product, mode) =>
              setVariantSheet({ open: true, product, mode })
            }
            onNavigate={(s) => navigate(s)}
          />
        );

      case 'featured_product':
        return (
          <FeaturedProductScreen
            product={activeProduct}
            recommendations={store.products.filter(
              (p) =>
                p.id !== activeProduct.id &&
                (p.id === 'iconic-pullover' || p.id === 'vibe-pullover')
            )}
            isWishlisted={store.wishlistIds.includes(activeProduct.id)}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={(id) => {
              setActiveProductId(id);
              navigate('featured_product');
            }}
            onOpen360={() => navigate('product_360')}
            onOpenModelView={() => navigate('product_model')}
            onOpenVariantSheet={(mode, target) =>
              setVariantSheet({
                open: true,
                product: target || activeProduct,
                mode,
              })
            }
            onBack={() => goBack('home')}
          />
        );

      case 'product_360':
        return (
          <Product360Screen
            product={activeProduct}
            onBack={() => goBack('featured_product')}
            onSwitchProduct={handleSwitchProduct}
            onOpenVariantSheet={(mode) =>
              setVariantSheet({ open: true, product: activeProduct, mode })
            }
          />
        );

      case 'product_model':
        return (
          <ProductModelScreen
            product={activeProduct}
            allProducts={store.products}
            onSelectProduct={setActiveProductId}
            onOpenSizeGuide={() => setSizeGuideOpen(true)}
            onAddToCart={(size, color) => {
              if (!isAuthenticated) {
                requireAuthForAction(
                  {
                    type: 'add_to_cart',
                    product: activeProduct,
                    size,
                    color,
                    returnScreen: 'product_model',
                  },
                  'login'
                );
                return;
              }
              addItemToCart(activeProduct, size, color);
              showToast(
                tr(
                  `បានដាក់ «${activeProduct.name}» ក្នុងកន្ត្រក`,
                  `Added "${activeProduct.name}" to cart`
                )
              );
            }}
            onBuyNow={(size, color) => {
              if (!isAuthenticated) {
                requireAuthForAction(
                  {
                    type: 'buy_now',
                    product: activeProduct,
                    size,
                    color,
                    returnScreen: 'product_model',
                  },
                  'login'
                );
                return;
              }
              addItemToCart(activeProduct, size, color);
              navigate('checkout_review');
            }}
            onBack={() => goBack('featured_product')}
            onSwitchProduct={handleSwitchProduct}
          />
        );

      case 'category_list':
        return (
          <CategoryListScreen
            category={activeCategory}
            products={store.products}
            wishlistIds={store.wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={(id) => {
              setActiveProductId(id);
              navigate('featured_product');
            }}
            onQuickAdd={(product) =>
              setVariantSheet({ open: true, product, mode: 'cart' })
            }
            onBack={() => goBack('home')}
          />
        );

      case 'cart':
        return (
          <CartScreen
            cart={store.cart}
            promoCode={promoCode}
            discount={discount}
            onApplyPromo={handleApplyPromo}
            onUpdateQty={(itemId, delta) => {
              const target = store.cart.find((i) => i.id === itemId);
              const nextQty = target ? Math.max(0, target.quantity + delta) : 0;
              setStore((prev) => ({
                ...prev,
                cart: prev.cart
                  .map((i) =>
                    i.id === itemId
                      ? { ...i, quantity: Math.max(0, i.quantity + delta) }
                      : i
                  )
                  .filter((i) => i.quantity > 0),
              }));
              if (firebaseUser && target) {
                if (nextQty === 0) {
                  deleteCartItemDoc(firebaseUser.uid, itemId).catch(
                    handleCloudWriteError
                  );
                } else {
                  saveCartItemDoc(firebaseUser.uid, {
                    ...target,
                    quantity: nextQty,
                  }).catch(handleCloudWriteError);
                }
              }
            }}
            onRemoveItem={(itemId) => {
              setStore((prev) => ({
                ...prev,
                cart: prev.cart.filter((i) => i.id !== itemId),
              }));
              if (firebaseUser) {
                deleteCartItemDoc(firebaseUser.uid, itemId).catch(
                  handleCloudWriteError
                );
              }
            }}
            onProceedCheckout={() => {
              if (!isAuthenticated) {
                requireAuthForAction(
                  { type: 'checkout', returnScreen: 'cart' },
                  'login'
                );
                return;
              }
              navigate('checkout_review');
            }}
            onContinueShopping={() => navigate('home', { resetHistory: true })}
            onBack={() => goBack('home')}
          />
        );

      case 'wishlist':
        return (
          <WishlistScreen
            products={store.products}
            wishlistIds={store.wishlistIds}
            categories={store.categories}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={(id) => {
              setActiveProductId(id);
              navigate('featured_product');
            }}
            onAddToCart={(product) =>
              setVariantSheet({ open: true, product, mode: 'cart' })
            }
            onBack={() => goBack('home')}
          />
        );

      case 'checkout_review':
        return (
          <CheckoutReviewScreen
            cart={store.cart}
            discount={discount}
            addresses={store.addresses}
            selectedAddressId={selectedAddressId}
            paymentMethod={paymentMethod}
            onChangeAddress={() => navigate('addresses')}
            onTogglePaymentMethod={setPaymentMethod}
            onConfirmOrder={handleCreateOrderFromCheckout}
            onBack={() => goBack('cart')}
          />
        );

      case 'khqr_payment':
        return (
          <KhqrPaymentScreen
            order={activeOrder}
            settings={store.settings}
            initialExpired={khqrInitialExpired}
            onSaveQr={() => {
              if (store.settings.khqrQrUrl) {
                const a = document.createElement('a');
                a.href = store.settings.khqrQrUrl;
                a.download = `${store.settings.storeName}-KHQR-${activeOrder.id}.png`;
                document.body.appendChild(a);
                a.click();
                a.remove();
              }
              showToast(
                tr('បានរក្សាទុក QR រូបភាពរួចរាល់', 'KHQR image saved')
              );
            }}
            onPaymentSuccess={handlePaymentSuccess}
            onPaymentFailed={() => navigate('payment_failed')}
            onBack={() => goBack('checkout_review')}
          />
        );

      case 'payment_success':
        return (
          <PaymentSuccessScreen
            order={activeOrder}
            onTrackOrder={(orderId) => {
              setActiveOrderId(orderId);
              navigate('order_tracking');
            }}
            onContinueShopping={() => navigate('home', { resetHistory: true })}
          />
        );

      case 'payment_failed':
        return (
          <PaymentFailedScreen
            amount={activeOrder.total}
            onRetry={() => {
              setKhqrInitialExpired(false);
              navigate('khqr_payment');
            }}
            onContactStore={() => navigate('contact_store')}
          />
        );

      case 'login':
        return (
          <LoginScreen
            settings={store.settings}
            initialMode={authMode}
            pendingSummary={formatPendingActionSummary(pendingAction, lang)}
            isSubmitting={isAuthSubmitting}
            authError={authError}
            onClearError={() => setAuthError(null)}
            onEmailLogin={handleEmailLogin}
            onEmailRegister={handleEmailRegister}
            onResetPassword={handleResetPassword}
            onGoogleLogin={() => void handleGoogleSignIn()}
            onSwitchToAdmin={() => navigate('admin_login')}
            onBackToStore={() => {
              setAuthError(null);
              pendingAuthRedirectRef.current = null;
              goBack('home');
            }}
          />
        );

      case 'account':
        return (
          <AccountScreen
            user={store.user}
            orders={store.orders}
            wishlistCount={store.wishlistIds.length}
            addressCount={store.addresses.length}
            onUpdateUser={(patch) => {
              const nextUser = { ...store.user, ...patch };
              setStore((prev) => ({ ...prev, user: nextUser }));
              if (firebaseUser) {
                saveUserProfileDoc(firebaseUser.uid, nextUser).catch(
                  handleCloudWriteError
                );
              }
            }}
            onNavigate={(s) => navigate(s)}
            onLogout={() => void handleGoogleSignOut()}
            onToggleLanguage={() => {
              const next: Lang = lang === 'km' ? 'en' : 'km';
              const nextUser = { ...store.user, language: next };
              setStore((prev) => ({ ...prev, user: nextUser }));
              if (firebaseUser) {
                saveUserProfileDoc(firebaseUser.uid, nextUser).catch(
                  handleCloudWriteError
                );
              }
              showToast(
                next === 'en' ? 'Switched to English' : 'បានប្តូរទៅភាសាខ្មែរ'
              );
            }}
            onTogglePaymentPref={() => {
              const next: PaymentMethod =
                store.user.paymentPreference === 'KHQR' ? 'COD' : 'KHQR';
              const nextUser = { ...store.user, paymentPreference: next };
              setPaymentMethod(next);
              setStore((prev) => ({ ...prev, user: nextUser }));
              if (firebaseUser) {
                saveUserProfileDoc(firebaseUser.uid, nextUser).catch(
                  handleCloudWriteError
                );
              }
              showToast(
                next === 'KHQR'
                  ? tr('វិធីបង់ប្រាក់៖ Bakong KHQR', 'Payment: Bakong KHQR')
                  : tr(
                      'វិធីបង់ប្រាក់៖ បង់ពេលទទួល',
                      'Payment: Cash on Delivery'
                    )
              );
            }}
          />
        );

      case 'my_orders':
        return (
          <MyOrdersScreen
            orders={store.orders}
            onPayNow={(orderId) => {
              setActiveOrderId(orderId);
              setKhqrInitialExpired(false);
              navigate('khqr_payment');
            }}
            onTrackOrder={(orderId) => {
              setActiveOrderId(orderId);
              navigate('order_tracking');
            }}
            onReorder={(order) => {
              order.items.forEach((item) => {
                const prod = store.products.find((p) => p.id === item.productId);
                if (prod) {
                  addItemToCart(prod, item.size, {
                    id: 're',
                    name: item.colorName,
                    hex: '#8E8E93',
                  });
                }
              });
              showToast(
                tr('បានដាក់ទំនិញក្នុងកន្ត្រកឡើងវិញ', 'Items added back to cart')
              );
              navigate('cart');
            }}
            onBack={() => navigate('account')}
          />
        );

      case 'order_tracking':
        return (
          <OrderTrackingScreen
            order={activeOrder}
            onHelp={() => navigate('help_support')}
            onCallCourier={(phone) =>
              showToast(
                tr(`កំពុងហៅទៅអ្នកដឹក៖ ${phone}`, `Calling courier: ${phone}`)
              )
            }
            onBack={() => navigate('my_orders')}
          />
        );

      case 'addresses':
        return (
          <AddressesScreen
            addresses={store.addresses}
            onSaveAddress={(addr) => {
              setStore((prev) => {
                const exists = prev.addresses.some((a) => a.id === addr.id);
                return {
                  ...prev,
                  addresses: exists
                    ? prev.addresses.map((a) => (a.id === addr.id ? addr : a))
                    : [...prev.addresses, addr],
                };
              });
              if (firebaseUser) {
                saveAddressDoc(firebaseUser.uid, addr).catch(
                  handleCloudWriteError
                );
              }
              showToast(tr('បានរក្សាទុកអាសយដ្ឋាន', 'Address saved'));
            }}
            onDeleteAddress={(id) => {
              setStore((prev) => ({
                ...prev,
                addresses: prev.addresses.filter((a) => a.id !== id),
              }));
              if (firebaseUser) {
                deleteAddressDoc(firebaseUser.uid, id).catch(
                  handleCloudWriteError
                );
              }
              showToast(tr('បានលុបអាសយដ្ឋាន', 'Address deleted'));
            }}
            onSelectDefault={(id) => {
              setSelectedAddressId(id);
              const nextAddresses = store.addresses.map((a) => ({
                ...a,
                isDefault: a.id === id,
              }));
              setStore((prev) => ({ ...prev, addresses: nextAddresses }));
              if (firebaseUser) {
                nextAddresses.forEach((a) => {
                  saveAddressDoc(firebaseUser.uid, a).catch(
                    handleCloudWriteError
                  );
                });
              }
              showToast(
                tr('បានជ្រើសជាអាសយដ្ឋានលំនាំដើម', 'Set as default address')
              );
            }}
            onBack={() => goBack('account')}
          />
        );

      case 'help_support':
        return (
          <HelpSupportScreen
            settings={store.settings}
            onSendMessage={() =>
              showToast(
                tr(
                  'បានផ្ញើសាររបស់អ្នក! ហាងនឹងឆ្លើយតបឆាប់ៗ',
                  'Message sent! The store will reply shortly.'
                )
              )
            }
            onNotify={showToast}
            onBack={() => goBack('account')}
          />
        );

      case 'contact_store':
        return (
          <ContactStoreScreen
            settings={store.settings}
            onNotify={showToast}
            onBack={() => goBack('home')}
          />
        );

      /* ==================== ADMIN SUITE ==================== */
      case 'admin_login':
        return (
          <AdminLoginScreen
            settings={store.settings}
            currentUserEmail={firebaseUser?.email || null}
            currentUserIsAdmin={isAdminSignedIn}
            isSubmitting={isAdminAuthSubmitting}
            authError={adminAuthError}
            onClearError={() => setAdminAuthError(null)}
            onEmailLogin={handleAdminEmailLogin}
            onResetPassword={handleAdminResetPassword}
            onSwitchAccount={() => void handleGoogleSignOut()}
            onOpenDashboard={() => navigate('admin_dashboard', { resetHistory: true })}
            onBackToStore={() => {
              setAdminAuthError(null);
              navigate('home', { resetHistory: true });
            }}
          />
        );

      case 'admin_dashboard':
        return (
          <AdminDashboardScreen
            settings={store.settings}
            products={store.products}
            orders={store.orders}
            adminEmail={firebaseUser?.email || null}
            isAdminSignedIn={isAdminSignedIn}
            usersCount={adminUsers.length}
            onGoogleSignIn={() => void handleGoogleSignIn('admin_dashboard')}
            onNavigate={(s) => {
              if (s === 'admin_users' && isAdminSignedIn) void loadAdminUsers();
              navigate(s);
            }}
            onEditProduct={(id) => {
              setEditingProductId(id);
              navigate('admin_product_form');
            }}
          />
        );

      case 'admin_orders':
        return (
          <AdminOrdersScreen
            orders={store.orders}
            onUpdateStatus={handleUpdateOrderStatus}
            onUpdateOrderDetails={(orderId, patch) => {
              const nowTime = new Date().toLocaleTimeString('en-GB', {
                hour: '2-digit',
                minute: '2-digit',
              });
              const target = store.orders.find((o) => o.id === orderId);
              const nextTimeline = target ? { ...target.timeline } : {};
              if (patch.status === 'paid' && !nextTimeline.paid) nextTimeline.paid = nowTime;
              if (patch.status === 'preparing' && !nextTimeline.prepared) nextTimeline.prepared = nowTime;
              if (patch.status === 'shipping' && !nextTimeline.shipping) nextTimeline.shipping = nowTime;
              if (patch.status === 'delivered' && !nextTimeline.delivered) nextTimeline.delivered = nowTime;
              setStore((prev) => ({
                ...prev,
                orders: prev.orders.map((o) =>
                  o.id === orderId
                    ? { ...o, ...patch, timeline: nextTimeline }
                    : o
                ),
              }));
              if (isAdminSignedIn) {
                updateOrderDetailsDoc(orderId, { ...patch, timeline: nextTimeline }).catch(
                  handleCloudWriteError
                );
              }
              showToast(
                tr(`បានរក្សាទុក #${orderId}`, `Updated order #${orderId}`)
              );
            }}
            onDeleteOrder={(orderId) => {
              setStore((prev) => ({
                ...prev,
                orders: prev.orders.filter((o) => o.id !== orderId),
              }));
              if (isAdminSignedIn) {
                deleteOrderDoc(orderId).catch(handleCloudWriteError);
              }
              showToast(
                tr(`បានលុបការបញ្ជាទិញ #${orderId}`, `Deleted order #${orderId}`)
              );
            }}
            onNavigate={(s) => navigate(s)}
          />
        );

      case 'admin_products':
        return (
          <AdminProductsScreen
            products={store.products}
            onAddProduct={() => {
              setEditingProductId(null);
              navigate('admin_product_form');
            }}
            onEditProduct={(id) => {
              setEditingProductId(id);
              navigate('admin_product_form');
            }}
            onOpenCategories={() => navigate('admin_categories')}
            onNavigate={(s) => navigate(s)}
          />
        );

      case 'admin_product_form':
        return (
          <AdminProductFormScreen
            product={
              editingProductId
                ? store.products.find((p) => p.id === editingProductId) || null
                : null
            }
            categories={store.categories}
            onSave={(prod) => {
              setStore((prev) => {
                const exists = prev.products.some((p) => p.id === prod.id);
                return {
                  ...prev,
                  products: exists
                    ? prev.products.map((p) => (p.id === prod.id ? prod : p))
                    : [prod, ...prev.products],
                };
              });
              if (isAdminSignedIn) {
                saveProductDoc(prod).catch(handleCloudWriteError);
              }
              showToast(tr('បានរក្សាទុកផលិតផល', 'Product saved'));
              navigate('admin_products');
            }}
            onDelete={(productId) => {
              setStore((prev) => ({
                ...prev,
                products: prev.products.filter((p) => p.id !== productId),
              }));
              if (isAdminSignedIn) {
                deleteProductDoc(productId).catch(handleCloudWriteError);
              }
              showToast(tr('បានលុបផលិតផល', 'Product deleted'));
              navigate('admin_products');
            }}
            onCancel={() => navigate('admin_products')}
          />
        );

      case 'admin_users':
        return (
          <AdminUsersScreen
            users={adminUsers}
            orders={store.orders}
            currentAdminUid={firebaseUser?.uid || null}
            isAdminSignedIn={isAdminSignedIn}
            isLoading={isLoadingUsers}
            onGoogleSignIn={() => void handleGoogleSignIn('admin_users')}
            onRefresh={() => void loadAdminUsers()}
            onUpdateUser={(uid, patch) => {
              setAdminUsers((prev) =>
                prev.map((u) => (u.uid === uid ? { ...u, ...patch } : u))
              );
              if (isAdminSignedIn) {
                adminUpdateUserDoc(uid, patch).catch(handleCloudWriteError);
              }
              showToast(
                tr('បានធ្វើបច្ចុប្បន្នភាពគណនីអ្នកប្រើ', 'User updated')
              );
            }}
            onSetAdminRole={(uid, email, grantAdmin) => {
              setAdminUsers((prev) =>
                prev.map((u) =>
                  u.uid === uid ? { ...u, isAdmin: grantAdmin } : u
                )
              );
              if (isAdminSignedIn) {
                adminSetRoleDoc(uid, email, grantAdmin).catch(
                  handleCloudWriteError
                );
              }
              showToast(
                grantAdmin
                  ? tr('បានតំឡើងជា Admin រួចរាល់', 'Granted Admin access')
                  : tr('បានដកសិទ្ធិ Admin រួចរាល់', 'Revoked Admin access')
              );
            }}
            onDeleteUser={(uid) => {
              setAdminUsers((prev) => prev.filter((u) => u.uid !== uid));
              if (isAdminSignedIn) {
                adminDeleteUserDoc(uid).catch(handleCloudWriteError);
              }
              showToast(
                tr('បានលុបគណនីចេញពីបញ្ជី', 'User record deleted')
              );
            }}
            onBack={() => navigate('admin_dashboard')}
          />
        );

      case 'admin_categories':
        return (
          <AdminCategoriesScreen
            categories={store.categories}
            products={store.products}
            onAddCategory={() => {
              setEditingCategoryId(null);
              navigate('admin_category_form');
            }}
            onEditCategory={(id) => {
              setEditingCategoryId(id);
              navigate('admin_category_form');
            }}
            onDeleteCategoryAndReassign={(deleteId, reassignToId) => {
              const affected = store.products.filter(
                (p) => p.categoryId === deleteId
              );
              setStore((prev) => ({
                ...prev,
                products: prev.products.map((p) =>
                  p.categoryId === deleteId
                    ? { ...p, categoryId: reassignToId }
                    : p
                ),
                categories: prev.categories.filter((c) => c.id !== deleteId),
              }));
              if (activeCategoryId === deleteId) {
                setActiveCategoryId(reassignToId);
              }
              if (isAdminSignedIn) {
                deleteCategoryAndReassignBatch(
                  deleteId,
                  reassignToId,
                  affected
                ).catch(handleCloudWriteError);
              }
              showToast(
                tr(
                  'បានផ្លាស់ផលិតផល និងលុបប្រភេទ',
                  'Products reassigned and category deleted'
                )
              );
            }}
            onBack={() => navigate('admin_products')}
          />
        );

      case 'admin_category_form':
        return (
          <AdminCategoryFormScreen
            category={
              editingCategoryId
                ? store.categories.find((c) => c.id === editingCategoryId) ||
                  null
                : null
            }
            defaultOrder={store.categories.length + 1}
            onSave={(cat) => {
              setStore((prev) => {
                const exists = prev.categories.some((c) => c.id === cat.id);
                return {
                  ...prev,
                  categories: exists
                    ? prev.categories.map((c) => (c.id === cat.id ? cat : c))
                    : [...prev.categories, cat],
                };
              });
              if (isAdminSignedIn) {
                saveCategoryDoc(cat).catch(handleCloudWriteError);
              }
              showToast(tr('បានរក្សាទុកប្រភេទ', 'Category saved'));
              navigate('admin_categories');
            }}
            onCancel={() => navigate('admin_categories')}
          />
        );

      case 'admin_settings':
        return (
          <AdminStoreSettingsScreen
            settings={store.settings}
            cloudEmail={firebaseUser?.email || null}
            isAdminSignedIn={isAdminSignedIn}
            hasCloudCatalog={hasCloudCatalog}
            isSyncingCloud={isSyncingCloud}
            onGoogleSignIn={() => void handleGoogleSignIn()}
            onGoogleSignOut={() => void handleGoogleSignOut()}
            onSeedCatalog={() => void handleSeedCatalog()}
            onSave={(patch) => {
              const nextSettings = { ...store.settings, ...patch };
              setStore((prev) => ({ ...prev, settings: nextSettings }));
              if (isAdminSignedIn) {
                saveSettingsDoc(nextSettings).catch(handleCloudWriteError);
              }
              showToast(tr('បានរក្សាទុកការកំណត់ហាង', 'Store settings saved'));
              navigate('admin_dashboard');
            }}
            onOpenPromotionSettings={() => navigate('admin_promotion_settings')}
            onOpenFooterSettings={() => navigate('admin_footer_settings')}
            onOpenContactSettings={() => navigate('admin_contact_settings')}
            onCancel={() => navigate('admin_dashboard')}
          />
        );

      case 'admin_footer_settings':
        return (
          <AdminFooterSettingsScreen
            settings={store.settings}
            onSave={(footer) => {
              const nextSettings = { ...store.settings, footer };
              setStore((prev) => ({ ...prev, settings: nextSettings }));
              if (isAdminSignedIn) {
                saveSettingsDoc(nextSettings).catch(handleCloudWriteError);
              }
              showToast(
                tr('បានរក្សាទុក Footer / អំពីយើង', 'Footer / About Us saved')
              );
              navigate('admin_settings');
            }}
            onOpenContactSettings={() => navigate('admin_contact_settings')}
            onCancel={() => navigate('admin_settings')}
          />
        );

      case 'admin_promotion_settings':
        return (
          <AdminPromotionSettingsScreen
            promotion={store.settings.promotion || INITIAL_PROMOTION}
            products={store.products}
            onSave={(promo) => {
              const nextSettings = { ...store.settings, promotion: promo };
              setStore((prev) => ({ ...prev, settings: nextSettings }));
              if (isAdminSignedIn) {
                saveSettingsDoc(nextSettings).catch(handleCloudWriteError);
              }
              showToast(tr('បានរក្សាទុកផ្ទាំង Promotion', 'Promotion saved'));
              navigate('admin_settings');
            }}
            onCancel={() => navigate('admin_settings')}
          />
        );

      case 'admin_contact_settings':
        return (
          <AdminContactSettingsScreen
            settings={store.settings}
            onSave={(patch) => {
              const nextSettings = { ...store.settings, ...patch };
              setStore((prev) => ({ ...prev, settings: nextSettings }));
              if (isAdminSignedIn) {
                saveSettingsDoc(nextSettings).catch(handleCloudWriteError);
              }
              showToast(
                tr('បានរក្សាទុកព័ត៌មានទំនាក់ទំនង', 'Contact info saved')
              );
              navigate('admin_settings');
            }}
            onCancel={() => navigate('admin_settings')}
          />
        );
    }
  };

  return (
    <I18nProvider
      lang={lang}
      setLang={(next) =>
        setStore((prev) => ({
          ...prev,
          user: { ...prev.user, language: next },
        }))
      }
    >
      <div className="min-h-screen bg-[#ECECE9] flex justify-center">
        {/* Authentic Mobile-First KRAMA Frame */}
        <main className="relative w-full sm:max-w-[430px] min-h-screen bg-[#F9F9F9] sm:shadow-[0_0_50px_rgba(0,0,0,0.06)] sm:border-x sm:border-[#E2E2E0]">
          <div key={screen} className="animate-page-enter">
            {renderScreen()}
          </div>

          {/* Toast Feedback */}
          {toast && (
            <div className="fixed top-4 left-1/2 z-[60] max-w-[360px] w-[calc(100%-32px)] rounded-full bg-[#1A1A1A] text-white px-5 py-3 text-[13px] font-medium text-center shadow-lg animate-toast-in">
              {toast}
            </div>
          )}
        </main>

        {/* Global Variant Selection Bottom Sheet (PDF1 Page 1) */}
        <VariantSheetModal
          open={variantSheet.open}
          product={variantSheet.product}
          mode={variantSheet.mode}
          onClose={() =>
            setVariantSheet({ open: false, product: null, mode: 'cart' })
          }
          onOpenSizeGuide={() => setSizeGuideOpen(true)}
          onConfirm={handleConfirmVariant}
        />

        {/* Global Size Guide Modal */}
        <SizeGuideModal
          open={sizeGuideOpen}
          onClose={() => setSizeGuideOpen(false)}
        />
      </div>
    </I18nProvider>
  );
}
