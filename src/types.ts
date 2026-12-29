export type SizeKey = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface ProductColor {
  id: string;
  name: string;
  hex: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle?: string;
  price: number;
  categoryId: string;
  description: string;
  imageUrl?: string;
  colors: ProductColor[];
  stockBySize: Record<SizeKey, number>;
  isNew?: boolean;
  isPopular?: boolean;
  isDarkCard?: boolean;
  styleCount?: number;
  reviews?: ProductReview[];
}

export interface Category {
  id: string;
  name: string;
  displayOrder: number;
  visible: boolean;
  imageUrl?: string;
  searchPlaceholder: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  size: SizeKey;
  colorName: string;
  colorHex: string;
  quantity: number;
  imageUrl?: string;
}

export type PaymentMethod = 'KHQR' | 'COD';

export type OrderStatus =
  | 'awaiting_payment'
  | 'paid'
  | 'preparing'
  | 'shipping'
  | 'delivered';

export interface OrderItemSummary {
  productId: string;
  name: string;
  size: SizeKey;
  colorName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  addressText: string;
  items: OrderItemSummary[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  eta?: string;
  courierName?: string;
  courierPhone?: string;
  timeline: {
    ordered?: string;
    paid?: string;
    prepared?: string;
    shipping?: string;
    delivered?: string;
  };
}

export interface Address {
  id: string;
  label: string;
  isDefault?: boolean;
  receiverName: string;
  phone: string;
  fullAddress: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  avatarUrl?: string;
  language: 'km' | 'en';
  paymentPreference: PaymentMethod;
  accountStatus?: 'active' | 'suspended';
  isLoggedIn: boolean;
}

export interface AdminUserRecord {
  uid: string;
  name: string;
  phone: string;
  email: string;
  avatarUrl?: string;
  language: 'km' | 'en';
  paymentPreference: PaymentMethod;
  accountStatus: 'active' | 'suspended';
  isAdmin: boolean;
  lastLoginAt?: string;
  updatedAt?: string;
}

export interface PromotionBanner {
  enabled: boolean;
  title: string;
  subtitle: string;
  code: string;
  ctaLabel: string;
  productId: string;
  imageUrl?: string;
  theme?: 'primary' | 'accent' | 'light';
}

export interface CustomFontEntry {
  id: string;
  name: string;
  sourceType: 'google' | 'upload' | 'url';
  value: string;
}

export interface FooterLinkConfig {
  id: string;
  label: string;
  screen: ScreenId;
}

export interface FooterConfig {
  enabled: boolean;
  heading: string;
  aboutText: string;
  showQuickLinks: boolean;
  quickLinks: FooterLinkConfig[];
  showContact: boolean;
  copyrightText: string;
}

export interface BrandAnimationConfig {
  duckEnabled: boolean;
  duckSpeed: 'slow' | 'normal' | 'fast';
  duckColor: 'yellow' | 'white' | 'accent';
  nameAnimation: 'none' | 'shimmer' | 'float' | 'wave' | 'glow';
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  khqrMerchantName: string;
  logoUrl?: string;
  logoFont?: string;
  customFonts?: CustomFontEntry[];
  brandAnimation?: BrandAnimationConfig;
  loginLookbookUrl?: string;
  khqrQrUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  promotion?: PromotionBanner;
  footer?: FooterConfig;
  telegramUsername: string;
  phone: string;
  serviceHours: string;
}

export interface DailyRevenuePoint {
  day: string;
  amount: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export type ScreenId =
  | 'home'
  | 'featured_product'
  | 'product_360'
  | 'product_model'
  | 'category_list'
  | 'cart'
  | 'wishlist'
  | 'checkout_review'
  | 'khqr_payment'
  | 'payment_success'
  | 'payment_failed'
  | 'login'
  | 'account'
  | 'my_orders'
  | 'order_tracking'
  | 'addresses'
  | 'help_support'
  | 'contact_store'
  | 'admin_login'
  | 'admin_dashboard'
  | 'admin_orders'
  | 'admin_products'
  | 'admin_product_form'
  | 'admin_categories'
  | 'admin_category_form'
  | 'admin_settings'
  | 'admin_contact_settings'
  | 'admin_promotion_settings'
  | 'admin_footer_settings'
  | 'admin_users';
