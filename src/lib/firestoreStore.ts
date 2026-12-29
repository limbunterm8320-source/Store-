import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Address,
  AdminUserRecord,
  BrandAnimationConfig,
  CartItem,
  Category,
  CustomFontEntry,
  FooterConfig,
  FooterLinkConfig,
  Order,
  OrderStatus,
  Product,
  PromotionBanner,
  ScreenId,
  StoreSettings,
  UserProfile,
} from '../types';
import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_PRIMARY_COLOR,
  INITIAL_BRAND_ANIMATION,
  INITIAL_FOOTER,
  INITIAL_PROMOTION,
  SIZES,
  isValidHexColor,
} from '../data/seed';
import { DEFAULT_LOGO_FONT, MAX_CLOUD_FONT_BYTES } from '../data/fonts';
import { OperationType, db, handleFirestoreError } from './firebase';

const MAX_MEDIA_LENGTH = 450000;

function safeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').slice(0, 128);
  return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(val: string | undefined, max: number, fallback = ''): string {
  const s = (val ?? fallback).trim();
  return s.length > max ? s.slice(0, max) : s;
}

function safeMedia(val?: string): string | undefined {
  if (!val) return undefined;
  return val.length <= MAX_MEDIA_LENGTH ? val : undefined;
}

function safeHex(val: string | undefined, fallback: string): string {
  return val && isValidHexColor(val) ? val.trim() : fallback;
}

function clampNum(val: number, min: number, max: number, fallback = min): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

function sanitizeCategoryPayload(cat: Category) {
  const id = safeId(cat.id, 'cat');
  const payload = stripUndefined({
    id,
    name: clampStr(cat.name, 80, 'Category'),
    displayOrder: clampNum(Number(cat.displayOrder) || 0, 0, 1000, 0),
    visible: Boolean(cat.visible),
    imageUrl: safeMedia(cat.imageUrl),
    searchPlaceholder: clampStr(cat.searchPlaceholder, 120, 'Search'),
    updatedAt: serverTimestamp(),
  });
  return { id, payload };
}

function sanitizeProductPayload(prod: Product) {
  const id = safeId(prod.id, 'prod');
  const stockBySize: Record<string, number> = {};
  for (const s of SIZES) {
    stockBySize[s] = clampNum(Math.floor(Number(prod.stockBySize?.[s]) || 0), 0, 100000, 0);
  }
  const colors = (prod.colors?.length ? prod.colors : [{ id: 'gray', name: 'Gray', hex: '#8E8E93' }])
    .slice(0, 10)
    .map((c) => ({
      id: safeId(c.id || 'color', 'c'),
      name: clampStr(c.name, 60, 'Color'),
      hex: safeHex(c.hex, '#8E8E93'),
    }));

  const payload = stripUndefined({
    id,
    name: clampStr(prod.name, 120, 'Product'),
    subtitle: prod.subtitle ? clampStr(prod.subtitle, 120) : undefined,
    price: clampNum(Number(prod.price) || 0, 0, 100000, 0),
    categoryId: safeId(prod.categoryId || 'hoodie', 'cat'),
    description: clampStr(prod.description, 2000, ''),
    imageUrl: safeMedia(prod.imageUrl),
    colors,
    stockBySize,
    isNew: prod.isNew !== undefined ? Boolean(prod.isNew) : undefined,
    isPopular: prod.isPopular !== undefined ? Boolean(prod.isPopular) : undefined,
    isDarkCard: prod.isDarkCard !== undefined ? Boolean(prod.isDarkCard) : undefined,
    styleCount:
      prod.styleCount !== undefined
        ? clampNum(Number(prod.styleCount) || 0, 0, 100, 0)
        : undefined,
    updatedAt: serverTimestamp(),
  });
  return { id, payload };
}

function sanitizeSettingsPayload(settings: StoreSettings) {
  const promo: PromotionBanner = settings.promotion || INITIAL_PROMOTION;
  const cleanPromo = stripUndefined({
    enabled: Boolean(promo.enabled),
    title: clampStr(promo.title, 120, ''),
    subtitle: clampStr(promo.subtitle, 240, ''),
    code: clampStr(promo.code, 40, ''),
    ctaLabel: clampStr(promo.ctaLabel, 60, ''),
    productId: clampStr(promo.productId, 128, ''),
    imageUrl: safeMedia(promo.imageUrl),
    theme:
      promo.theme === 'accent' || promo.theme === 'light' || promo.theme === 'primary'
        ? promo.theme
        : 'primary',
  });

  const cleanCustomFonts: CustomFontEntry[] = (settings.customFonts || [])
    .slice(0, 10)
    .filter((f) => {
      if (!f || !f.name || !f.value) return false;
      if (f.sourceType === 'upload') return f.value.length <= MAX_CLOUD_FONT_BYTES;
      return f.value.length <= 2000;
    })
    .map((f) => ({
      id: safeId(f.id || f.name, 'font'),
      name: clampStr(f.name, 60, 'Custom Font'),
      sourceType:
        f.sourceType === 'upload' || f.sourceType === 'url' ? f.sourceType : 'google',
      value: f.value.trim(),
    }));

  const rawFooter: FooterConfig = settings.footer || INITIAL_FOOTER;
  const allowedFooterScreens: ScreenId[] = [
    'home',
    'contact_store',
    'help_support',
    'my_orders',
    'wishlist',
    'account',
    'cart',
    'addresses',
  ];
  const cleanFooterLinks: FooterLinkConfig[] = (rawFooter.quickLinks || [])
    .slice(0, 6)
    .filter((l) => l && typeof l.label === 'string' && l.label.trim().length > 0)
    .map((l) => ({
      id: safeId(l.id || 'link', 'link'),
      label: clampStr(l.label, 60, 'Link'),
      screen: allowedFooterScreens.includes(l.screen) ? l.screen : 'contact_store',
    }));

  const cleanFooter = {
    enabled: Boolean(rawFooter.enabled),
    heading: clampStr(rawFooter.heading, 80, ''),
    aboutText: clampStr(rawFooter.aboutText, 600, ''),
    showQuickLinks: Boolean(rawFooter.showQuickLinks),
    quickLinks: cleanFooterLinks,
    showContact: Boolean(rawFooter.showContact),
    copyrightText: clampStr(rawFooter.copyrightText, 120, ''),
  };

  const rawAnim: BrandAnimationConfig =
    settings.brandAnimation || INITIAL_BRAND_ANIMATION;
  const cleanBrandAnimation: BrandAnimationConfig = {
    duckEnabled: Boolean(rawAnim.duckEnabled),
    duckSpeed:
      rawAnim.duckSpeed === 'slow' || rawAnim.duckSpeed === 'fast'
        ? rawAnim.duckSpeed
        : 'normal',
    duckColor:
      rawAnim.duckColor === 'white' || rawAnim.duckColor === 'accent'
        ? rawAnim.duckColor
        : 'yellow',
    nameAnimation:
      rawAnim.nameAnimation === 'none' ||
      rawAnim.nameAnimation === 'float' ||
      rawAnim.nameAnimation === 'wave' ||
      rawAnim.nameAnimation === 'glow'
        ? rawAnim.nameAnimation
        : 'shimmer',
  };

  return stripUndefined({
    storeName: clampStr(settings.storeName, 80, 'KRAMA'),
    tagline: clampStr(settings.tagline, 200, ''),
    khqrMerchantName: clampStr(settings.khqrMerchantName, 120, 'KRAMA STORE'),
    logoUrl: safeMedia(settings.logoUrl),
    logoFont: clampStr(settings.logoFont, 80, DEFAULT_LOGO_FONT),
    customFonts: cleanCustomFonts,
    brandAnimation: cleanBrandAnimation,
    loginLookbookUrl: safeMedia(settings.loginLookbookUrl) ?? '',
    khqrQrUrl: safeMedia(settings.khqrQrUrl),
    primaryColor: safeHex(settings.primaryColor, DEFAULT_PRIMARY_COLOR),
    accentColor: safeHex(settings.accentColor, DEFAULT_ACCENT_COLOR),
    promotion: cleanPromo,
    footer: cleanFooter,
    telegramUsername: clampStr(settings.telegramUsername, 120, ''),
    phone: clampStr(settings.phone, 60, ''),
    serviceHours: clampStr(settings.serviceHours, 160, ''),
    updatedAt: serverTimestamp(),
  });
}

function sanitizeUserPayload(uid: string, profile: UserProfile) {
  return stripUndefined({
    uid: safeId(uid, 'u'),
    name: clampStr(profile.name, 120, 'Customer'),
    phone: clampStr(profile.phone, 60, ''),
    email: clampStr(profile.email, 160, ''),
    avatarUrl: safeMedia(profile.avatarUrl),
    language: profile.language === 'en' ? 'en' : 'km',
    paymentPreference: profile.paymentPreference === 'COD' ? 'COD' : 'KHQR',
    updatedAt: serverTimestamp(),
  });
}

function sanitizeAddressPayload(uid: string, addr: Address) {
  const id = safeId(addr.id, 'addr');
  const payload = stripUndefined({
    id,
    ownerId: safeId(uid, 'u'),
    label: clampStr(addr.label, 60, 'Home'),
    isDefault: Boolean(addr.isDefault),
    receiverName: clampStr(addr.receiverName, 120, 'Customer'),
    phone: clampStr(addr.phone, 60, '-'),
    fullAddress: clampStr(addr.fullAddress, 300, '-'),
    updatedAt: serverTimestamp(),
  });
  return { id, payload };
}

function sanitizeCartItemPayload(uid: string, item: CartItem) {
  const id = safeId(item.id, 'ci');
  const payload = stripUndefined({
    id,
    ownerId: safeId(uid, 'u'),
    productId: safeId(item.productId, 'prod'),
    name: clampStr(item.name, 120, 'Item'),
    price: clampNum(Number(item.price) || 0, 0, 100000, 0),
    size: SIZES.includes(item.size) ? item.size : 'L',
    colorName: clampStr(item.colorName, 60, 'Gray'),
    colorHex: safeHex(item.colorHex, '#8E8E93'),
    quantity: clampNum(Math.floor(Number(item.quantity) || 1), 1, 99, 1),
    imageUrl: safeMedia(item.imageUrl),
    updatedAt: serverTimestamp(),
  });
  return { id, payload };
}

function sanitizeOrderCreatePayload(uid: string, order: Order) {
  const id = safeId(order.id, 'ord');
  const items = order.items.slice(0, 50).map((it) => ({
    productId: safeId(it.productId, 'prod'),
    name: clampStr(it.name, 120, 'Item'),
    size: SIZES.includes(it.size) ? it.size : 'L',
    colorName: clampStr(it.colorName, 60, 'Gray'),
    quantity: clampNum(Math.floor(Number(it.quantity) || 1), 1, 99, 1),
    price: clampNum(Number(it.price) || 0, 0, 100000, 0),
  }));

  const payload = stripUndefined({
    id,
    ownerId: safeId(uid, 'u'),
    customerName: clampStr(order.customerName, 120, 'Customer'),
    customerPhone: clampStr(order.customerPhone, 60, '-'),
    addressText: clampStr(order.addressText, 300, '-'),
    items,
    subtotal: clampNum(Number(order.subtotal) || 0, 0, 500000, 0),
    deliveryFee: clampNum(Number(order.deliveryFee) || 0, 0, 1000, 0),
    discount: clampNum(Number(order.discount) || 0, 0, 500000, 0),
    total: clampNum(Number(order.total) || 0, 0, 500000, 0),
    paymentMethod: order.paymentMethod === 'COD' ? 'COD' : 'KHQR',
    status: order.paymentMethod === 'COD' ? 'preparing' : 'awaiting_payment',
    createdAtLabel: clampStr(order.createdAt, 80, 'Today'),
    eta: order.eta ? clampStr(order.eta, 80) : undefined,
    courierName: order.courierName ? clampStr(order.courierName, 120) : undefined,
    courierPhone: order.courierPhone ? clampStr(order.courierPhone, 60) : undefined,
    timeline: stripUndefined({ ...order.timeline }),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id, payload };
}

// ==================== PUBLIC CATALOG READS ====================
export async function fetchPublicCatalog(): Promise<{
  categories: Category[];
  products: Product[];
  settings: StoreSettings | null;
}> {
  let categories: Category[] = [];
  let products: Product[] = [];
  let settings: StoreSettings | null = null;

  try {
    const catSnap = await getDocs(
      query(collection(db, 'categories'), limit(50))
    );
    categories = catSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          name: String(data.name || ''),
          displayOrder: Number(data.displayOrder ?? 0),
          visible: Boolean(data.visible),
          imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
          searchPlaceholder: String(data.searchPlaceholder || ''),
        } as Category;
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }

  try {
    const prodSnap = await getDocs(
      query(collection(db, 'products'), limit(100))
    );
    products = prodSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        name: String(data.name || ''),
        subtitle: data.subtitle ? String(data.subtitle) : undefined,
        price: Number(data.price ?? 0),
        categoryId: String(data.categoryId || 'hoodie'),
        description: String(data.description || ''),
        imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
        colors: Array.isArray(data.colors) ? data.colors : [],
        stockBySize: data.stockBySize || { S: 0, M: 0, L: 0, XL: 0, XXL: 0 },
        isNew: Boolean(data.isNew),
        isPopular: Boolean(data.isPopular),
        isDarkCard: Boolean(data.isDarkCard),
        styleCount: typeof data.styleCount === 'number' ? data.styleCount : undefined,
      } as Product;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }

  try {
    const setSnap = await getDoc(doc(db, 'settings', 'store'));
    if (setSnap.exists()) {
      const data = setSnap.data();
      settings = {
        storeName: String(data.storeName || 'KRAMA'),
        tagline: String(data.tagline || ''),
        khqrMerchantName: String(data.khqrMerchantName || 'KRAMA STORE'),
        logoUrl: data.logoUrl ? String(data.logoUrl) : undefined,
        logoFont: data.logoFont ? String(data.logoFont) : DEFAULT_LOGO_FONT,
        customFonts: Array.isArray(data.customFonts)
          ? (data.customFonts as CustomFontEntry[]).slice(0, 10)
          : [],
        brandAnimation: data.brandAnimation
          ? {
              ...INITIAL_BRAND_ANIMATION,
              ...data.brandAnimation,
            }
          : INITIAL_BRAND_ANIMATION,
        loginLookbookUrl: data.loginLookbookUrl ? String(data.loginLookbookUrl) : undefined,
        khqrQrUrl: data.khqrQrUrl ? String(data.khqrQrUrl) : undefined,
        primaryColor: data.primaryColor ? String(data.primaryColor) : DEFAULT_PRIMARY_COLOR,
        accentColor: data.accentColor ? String(data.accentColor) : DEFAULT_ACCENT_COLOR,
        promotion: data.promotion
          ? {
              ...INITIAL_PROMOTION,
              ...data.promotion,
            }
          : INITIAL_PROMOTION,
        footer: data.footer
          ? {
              ...INITIAL_FOOTER,
              ...data.footer,
              quickLinks: Array.isArray(data.footer.quickLinks)
                ? (data.footer.quickLinks as FooterLinkConfig[]).slice(0, 6)
                : INITIAL_FOOTER.quickLinks,
            }
          : INITIAL_FOOTER,
        telegramUsername: String(data.telegramUsername || ''),
        phone: String(data.phone || ''),
        serviceHours: String(data.serviceHours || ''),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/store');
  }

  return { categories, products, settings };
}

// ==================== ADMIN CATALOG WRITES ====================
export async function saveCategoryDoc(category: Category): Promise<void> {
  const { id, payload } = sanitizeCategoryPayload(category);
  try {
    await setDoc(doc(db, 'categories', id), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${id}`);
  }
}

export async function saveProductDoc(product: Product): Promise<void> {
  const { id, payload } = sanitizeProductPayload(product);
  try {
    await setDoc(doc(db, 'products', id), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${id}`);
  }
}

export async function deleteCategoryAndReassignBatch(
  deleteId: string,
  reassignToId: string,
  affectedProducts: Product[]
): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const p of affectedProducts) {
      const updated = { ...p, categoryId: reassignToId };
      const { id, payload } = sanitizeProductPayload(updated);
      batch.set(doc(db, 'products', id), payload, { merge: true });
    }
    batch.delete(doc(db, 'categories', safeId(deleteId, 'cat')));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${deleteId}`);
  }
}

export async function saveSettingsDoc(settings: StoreSettings): Promise<void> {
  const payload = sanitizeSettingsPayload(settings);
  try {
    await setDoc(doc(db, 'settings', 'store'), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/store');
  }
}

export async function seedCatalogToFirestore(data: {
  categories: Category[];
  products: Product[];
  settings: StoreSettings;
}): Promise<void> {
  try {
    // 1. Write categories first so product create rules' exists() check succeeds
    const catBatch = writeBatch(db);
    for (const c of data.categories) {
      const { id, payload } = sanitizeCategoryPayload(c);
      catBatch.set(doc(db, 'categories', id), payload);
    }
    await catBatch.commit();

    // 2. Write products in chunks of <= 20
    const prodBatch = writeBatch(db);
    for (const p of data.products) {
      const { id, payload } = sanitizeProductPayload(p);
      prodBatch.set(doc(db, 'products', id), payload);
    }
    await prodBatch.commit();

    // 3. Write store settings
    await setDoc(doc(db, 'settings', 'store'), sanitizeSettingsPayload(data.settings));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'catalog_seed');
  }
}

// ==================== USER PRIVATE DATA ====================
function mapOrderDoc(id: string, data: Record<string, unknown>): Order {
  return {
    id: String(data.id || id),
    customerName: String(data.customerName || ''),
    customerPhone: String(data.customerPhone || ''),
    addressText: String(data.addressText || ''),
    items: Array.isArray(data.items) ? (data.items as Order['items']) : [],
    subtotal: Number(data.subtotal ?? 0),
    deliveryFee: Number(data.deliveryFee ?? 0),
    discount: Number(data.discount ?? 0),
    total: Number(data.total ?? 0),
    paymentMethod: data.paymentMethod === 'COD' ? 'COD' : 'KHQR',
    status: (data.status as OrderStatus) || 'awaiting_payment',
    createdAt: String(data.createdAtLabel || ''),
    eta: data.eta ? String(data.eta) : undefined,
    courierName: data.courierName ? String(data.courierName) : undefined,
    courierPhone: data.courierPhone ? String(data.courierPhone) : undefined,
    timeline: (data.timeline as Order['timeline']) || {},
  };
}

export async function fetchUserPrivateData(
  uid: string,
  isAdminUser: boolean
): Promise<{
  profile: UserProfile | null;
  addresses: Address[];
  cart: CartItem[];
  wishlistIds: string[];
  orders: Order[];
}> {
  let profile: UserProfile | null = null;
  let addresses: Address[] = [];
  let cart: CartItem[] = [];
  let wishlistIds: string[] = [];
  let orders: Order[] = [];

  try {
    const uSnap = await getDoc(doc(db, 'users', uid));
    if (uSnap.exists()) {
      const d = uSnap.data();
      profile = {
        name: String(d.name || ''),
        phone: String(d.phone || ''),
        email: String(d.email || ''),
        avatarUrl: d.avatarUrl ? String(d.avatarUrl) : undefined,
        language: d.language === 'en' ? 'en' : 'km',
        paymentPreference: d.paymentPreference === 'COD' ? 'COD' : 'KHQR',
        accountStatus: d.accountStatus === 'suspended' ? 'suspended' : 'active',
        isLoggedIn: true,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }

  try {
    const addrSnap = await getDocs(query(collection(db, 'users', uid, 'addresses'), limit(30)));
    addresses = addrSnap.docs.map((d) => {
      const x = d.data();
      return {
        id: String(x.id || d.id),
        label: String(x.label || ''),
        isDefault: Boolean(x.isDefault),
        receiverName: String(x.receiverName || ''),
        phone: String(x.phone || ''),
        fullAddress: String(x.fullAddress || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/addresses`);
  }

  try {
    const cartSnap = await getDocs(query(collection(db, 'users', uid, 'cart'), limit(50)));
    cart = cartSnap.docs.map((d) => {
      const x = d.data();
      return {
        id: String(x.id || d.id),
        productId: String(x.productId || ''),
        name: String(x.name || ''),
        price: Number(x.price ?? 0),
        size: x.size,
        colorName: String(x.colorName || ''),
        colorHex: String(x.colorHex || '#8E8E93'),
        quantity: Number(x.quantity ?? 1),
        imageUrl: x.imageUrl ? String(x.imageUrl) : undefined,
      } as CartItem;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/cart`);
  }

  try {
    const wishSnap = await getDocs(query(collection(db, 'users', uid, 'wishlist'), limit(100)));
    wishlistIds = wishSnap.docs.map((d) => String(d.data().productId || d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/wishlist`);
  }

  try {
    const ordersQ = isAdminUser
      ? query(collection(db, 'orders'), limit(100))
      : query(collection(db, 'orders'), where('ownerId', '==', uid), limit(50));
    const ordersSnap = await getDocs(ordersQ);
    orders = ordersSnap.docs
      .map((d) => mapOrderDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }

  return { profile, addresses, cart, wishlistIds, orders };
}

export async function saveUserProfileDoc(uid: string, profile: UserProfile): Promise<void> {
  try {
    await setDoc(doc(db, 'users', uid), sanitizeUserPayload(uid, profile), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function syncUserLoginDoc(
  uid: string,
  info: {
    name: string;
    email: string;
    avatarUrl?: string;
    language: 'km' | 'en';
    paymentPreference: 'KHQR' | 'COD';
  }
): Promise<void> {
  const ref = doc(db, 'users', safeId(uid, 'u'));
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const updatePayload = stripUndefined({
        name: clampStr(
          info.name.trim() || undefined,
          120,
          String(existingSnap.data().name || 'Customer')
        ),
        email: clampStr(info.email, 160, String(existingSnap.data().email || '')),
        avatarUrl: safeMedia(info.avatarUrl),
        lastLoginAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(ref, updatePayload);
    } else {
      const createPayload = stripUndefined({
        uid: safeId(uid, 'u'),
        name: clampStr(info.name.trim() || undefined, 120, 'Customer'),
        phone: '',
        email: clampStr(info.email, 160, ''),
        avatarUrl: safeMedia(info.avatarUrl),
        language: info.language === 'en' ? 'en' : 'km',
        paymentPreference: info.paymentPreference === 'COD' ? 'COD' : 'KHQR',
        accountStatus: 'active',
        lastLoginAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await setDoc(ref, createPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

function formatFirestoreDate(val: unknown): string | undefined {
  if (!val) return undefined;
  try {
    const maybeTs = val as { toDate?: () => Date };
    const date = typeof maybeTs.toDate === 'function' ? maybeTs.toDate() : null;
    if (!date) return undefined;
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return undefined;
  }
}

export async function fetchAdminUsersAndAdmins(): Promise<AdminUserRecord[]> {
  let adminUids = new Set<string>();
  try {
    const adminSnap = await getDocs(query(collection(db, 'admins'), limit(50)));
    adminUids = new Set(adminSnap.docs.map((d) => d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }

  try {
    const usersSnap = await getDocs(query(collection(db, 'users'), limit(100)));
    const rows: Array<{ record: AdminUserRecord; sortMs: number }> = usersSnap.docs.map((d) => {
      const x = d.data();
      const email = String(x.email || '');
      const isOwnerAdmin = email.toLowerCase() === 'limbunterm213@gmail.com';
      const ts = (x.lastLoginAt || x.updatedAt) as { toMillis?: () => number } | undefined;
      const sortMs = typeof ts?.toMillis === 'function' ? ts.toMillis() : 0;
      return {
        sortMs,
        record: {
          uid: String(x.uid || d.id),
          name: String(x.name || 'Customer'),
          phone: String(x.phone || ''),
          email,
          avatarUrl: x.avatarUrl ? String(x.avatarUrl) : undefined,
          language: x.language === 'en' ? 'en' : 'km',
          paymentPreference: x.paymentPreference === 'COD' ? 'COD' : 'KHQR',
          accountStatus: x.accountStatus === 'suspended' ? 'suspended' : 'active',
          isAdmin: isOwnerAdmin || adminUids.has(d.id),
          lastLoginAt: formatFirestoreDate(x.lastLoginAt),
          updatedAt: formatFirestoreDate(x.updatedAt),
        },
      };
    });
    return rows.sort((a, b) => b.sortMs - a.sortMs).map((r) => r.record);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function adminUpdateUserDoc(
  targetUid: string,
  patch: {
    name?: string;
    phone?: string;
    language?: 'km' | 'en';
    paymentPreference?: 'KHQR' | 'COD';
    accountStatus?: 'active' | 'suspended';
  }
): Promise<void> {
  const id = safeId(targetUid, 'u');
  const payload = stripUndefined({
    name: patch.name !== undefined ? clampStr(patch.name, 120, 'Customer') : undefined,
    phone: patch.phone !== undefined ? clampStr(patch.phone, 60, '') : undefined,
    language: patch.language,
    paymentPreference: patch.paymentPreference,
    accountStatus: patch.accountStatus,
    updatedAt: serverTimestamp(),
  });
  try {
    await updateDoc(doc(db, 'users', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${id}`);
  }
}

export async function adminSetRoleDoc(
  targetUid: string,
  email: string,
  grantAdmin: boolean
): Promise<void> {
  const id = safeId(targetUid, 'u');
  const ref = doc(db, 'admins', id);
  try {
    if (grantAdmin) {
      await setDoc(ref, {
        email: clampStr(email, 160, 'admin@example.com'),
        role: 'admin',
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      grantAdmin ? OperationType.CREATE : OperationType.DELETE,
      `admins/${id}`
    );
  }
}

export async function adminDeleteUserDoc(targetUid: string): Promise<void> {
  const id = safeId(targetUid, 'u');
  try {
    await deleteDoc(doc(db, 'users', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${id}`);
  }
}

export async function deleteProductDoc(productId: string): Promise<void> {
  const id = safeId(productId, 'prod');
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
  }
}

export async function deleteOrderDoc(orderId: string): Promise<void> {
  const id = safeId(orderId, 'ord');
  try {
    await deleteDoc(doc(db, 'orders', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${id}`);
  }
}

export async function updateOrderDetailsDoc(
  orderId: string,
  patch: {
    status: OrderStatus;
    timeline: Order['timeline'];
    eta?: string;
    courierName?: string;
    courierPhone?: string;
  }
): Promise<void> {
  const id = safeId(orderId, 'ord');
  const payload = stripUndefined({
    status: patch.status,
    timeline: stripUndefined({ ...patch.timeline }),
    eta: patch.eta !== undefined ? clampStr(patch.eta, 80, '') : undefined,
    courierName: patch.courierName !== undefined ? clampStr(patch.courierName, 120, '') : undefined,
    courierPhone: patch.courierPhone !== undefined ? clampStr(patch.courierPhone, 60, '') : undefined,
    updatedAt: serverTimestamp(),
  });
  try {
    await updateDoc(doc(db, 'orders', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
  }
}

export async function saveAddressDoc(uid: string, addr: Address): Promise<void> {
  const { id, payload } = sanitizeAddressPayload(uid, addr);
  try {
    await setDoc(doc(db, 'users', uid, 'addresses', id), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/addresses/${id}`);
  }
}

export async function deleteAddressDoc(uid: string, addressId: string): Promise<void> {
  const id = safeId(addressId, 'addr');
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/addresses/${id}`);
  }
}

export async function saveCartItemDoc(uid: string, item: CartItem): Promise<void> {
  const { id, payload } = sanitizeCartItemPayload(uid, item);
  try {
    await setDoc(doc(db, 'users', uid, 'cart', id), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/cart/${id}`);
  }
}

export async function deleteCartItemDoc(uid: string, itemId: string): Promise<void> {
  const id = safeId(itemId, 'ci');
  try {
    await deleteDoc(doc(db, 'users', uid, 'cart', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/cart/${id}`);
  }
}

export async function clearCartDocs(uid: string, itemIds: string[]): Promise<void> {
  if (!itemIds.length) return;
  try {
    const batch = writeBatch(db);
    for (const rawId of itemIds) {
      batch.delete(doc(db, 'users', uid, 'cart', safeId(rawId, 'ci')));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/cart`);
  }
}

export async function setWishlistDoc(
  uid: string,
  productId: string,
  saved: boolean
): Promise<void> {
  const pid = safeId(productId, 'prod');
  const ref = doc(db, 'users', uid, 'wishlist', pid);
  try {
    if (saved) {
      await setDoc(ref, {
        productId: pid,
        ownerId: safeId(uid, 'u'),
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      saved ? OperationType.CREATE : OperationType.DELETE,
      `users/${uid}/wishlist/${pid}`
    );
  }
}

export async function createOrderDoc(uid: string, order: Order): Promise<void> {
  const { id, payload } = sanitizeOrderCreatePayload(uid, order);
  try {
    await setDoc(doc(db, 'orders', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
  }
}

export async function updateOrderStatusDoc(
  orderId: string,
  status: OrderStatus,
  timeline: Order['timeline']
): Promise<void> {
  const id = safeId(orderId, 'ord');
  try {
    await updateDoc(doc(db, 'orders', id), {
      status,
      timeline: stripUndefined({ ...timeline }),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
  }
}
