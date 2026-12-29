import {
  Address,
  CartItem,
  Category,
  DailyRevenuePoint,
  FaqItem,
  Order,
  Product,
  ProductColor,
  SizeKey,
  StoreSettings,
  UserProfile,
} from '../types';

export const SIZES: SizeKey[] = ['S', 'M', 'L', 'XL', 'XXL'];

export const DEFAULT_COLORS: ProductColor[] = [
  { id: 'gray', name: 'ប្រផេះ', hex: '#8E8E93' },
  { id: 'sage', name: 'បៃតងខ្ចី', hex: '#C2CEC6' },
  { id: 'blue', name: 'ខៀវ', hex: '#B6C6E2' },
  { id: 'sand', name: 'ត្នោតខ្ចី', hex: '#CBB8A5' },
];

export const EXTRA_COLOR_PALETTE: ProductColor[] = [
  { id: 'charcoal', name: 'ខ្មៅប្រផេះ', hex: '#444444' },
  { id: 'white', name: 'ស', hex: '#F3F3F1' },
  { id: 'crimson', name: 'ក្រហមក្រម៉ៅ', hex: '#A6192E' },
  { id: 'olive', name: 'អូលីវ', hex: '#6F7A61' },
  { id: 'navy', name: 'ខៀវចាស់', hex: '#2F3E5C' },
];

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'pants',
    name: 'ខោ',
    displayOrder: 1,
    visible: true,
    searchPlaceholder: 'ស្វែងរកខោ',
  },
  {
    id: 'hoodie',
    name: 'Hoodie',
    displayOrder: 2,
    visible: true,
    searchPlaceholder: 'ស្វែងរក Hoodie',
  },
  {
    id: 'shirt',
    name: 'អាវ',
    displayOrder: 3,
    visible: true,
    searchPlaceholder: 'ស្វែងរកអាវ',
  },
  {
    id: 'set',
    name: 'ឈុត',
    displayOrder: 4,
    visible: true,
    searchPlaceholder: 'ស្វែងរកឈុត',
  },
  {
    id: 'hat',
    name: 'មួក',
    displayOrder: 5,
    visible: true,
    searchPlaceholder: 'ស្វែងរកមួក',
  },
];

const defaultDescription =
  'ក្រណាត់ក្រាស់ ទន់ ស្រួលពាក់ ទម្រង់ធំទូលាយ សម្រាប់ប្រើប្រចាំថ្ងៃ។';

const sampleReviews = [
  {
    id: 'r1',
    author: 'សុភា',
    rating: 5,
    text: 'ក្រណាត់ល្អ ទន់ណាស់ សមនឹងតម្លៃ។ ដឹកជញ្ជូនរហ័សទាន់ចិត្ត។',
    date: '២ ថ្ងៃមុន',
  },
  {
    id: 'r2',
    author: 'ដារ៉ា',
    rating: 5,
    text: 'ទំហំ XL ពាក់សមល្អ ពណ៌ស្អាតដូចក្នុងរូប។',
    date: '១ សប្តាហ៍មុន',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  // Hoodie category (featured & exact PDF names)
  {
    id: 'statue-print-hoodie',
    name: 'Statue Print Hoodie',
    subtitle: 'មានច្រើនទំហំ',
    price: 90,
    categoryId: 'hoodie',
    description: defaultDescription,
    colors: DEFAULT_COLORS,
    stockBySize: { S: 4, M: 2, L: 7, XL: 8, XXL: 3 },
    isNew: true,
    isPopular: true,
    isDarkCard: true,
    styleCount: 3,
    reviews: sampleReviews,
  },
  {
    id: 'pullover',
    name: 'Pullover',
    subtitle: 'មានច្រើនទំហំ',
    price: 42,
    categoryId: 'hoodie',
    description: defaultDescription,
    colors: [DEFAULT_COLORS[0], DEFAULT_COLORS[2], DEFAULT_COLORS[3]],
    stockBySize: { S: 3, M: 5, L: 4, XL: 3, XXL: 1 },
    isPopular: true,
    isDarkCard: false,
    styleCount: 2,
    reviews: sampleReviews,
  },
  {
    id: 'rainbow',
    name: 'Rainbow',
    subtitle: 'ពណ៌ថ្មី',
    price: 48,
    categoryId: 'hoodie',
    description: 'Hoodie ពណ៌ថ្មីទាន់សម័យ ក្រណាត់កប្បាសទន់ស្រួលពាក់គ្រប់រដូវ។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 1, M: 2, L: 2, XL: 1, XXL: 1 },
    isNew: true,
    isPopular: true,
    isDarkCard: true,
    styleCount: 4,
    reviews: sampleReviews,
  },
  {
    id: 'statue-print-ombre-hoodie',
    name: 'Statue Print Ombre Hoodie',
    subtitle: 'មានច្រើនទំហំ',
    price: 68,
    categoryId: 'hoodie',
    description: 'ទម្រង់ទូលាយ បែប Streetwear ពណ៌ជម្រាលស្រស់ស្អាត។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 3, M: 4, L: 5, XL: 4, XXL: 2 },
    isNew: true,
    isPopular: true,
    styleCount: 3,
    reviews: sampleReviews,
  },
  {
    id: 'iconic-pullover',
    name: 'Iconic Pullover',
    subtitle: 'ពេញនិយម',
    price: 45,
    categoryId: 'hoodie',
    description: 'អាវ Pullover ទម្រង់បុរាណ រចនាបថសាមញ្ញ ពាក់បានគ្រប់ឱកាស។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 3, M: 4, L: 5, XL: 4, XXL: 2 },
    isPopular: true,
    isDarkCard: true,
    styleCount: 2,
    reviews: sampleReviews,
  },
  {
    id: 'vibe-pullover',
    name: 'Vibe Pullover',
    subtitle: 'ពណ៌ថ្មី',
    price: 39,
    categoryId: 'hoodie',
    description: 'ក្រណាត់ស្រាលល្មម ខ្យល់ចេញចូលល្អ ស័ក្តិសមនឹងអាកាសធាតុស្រុកយើង។',
    colors: [
      { id: 'white', name: 'ស', hex: '#F3F3F1' },
      DEFAULT_COLORS[0],
      DEFAULT_COLORS[1],
      DEFAULT_COLORS[3],
    ],
    stockBySize: { S: 0, M: 0, L: 3, XL: 0, XXL: 0 },
    isNew: true,
    isDarkCard: false,
    styleCount: 2,
    reviews: sampleReviews,
  },
  {
    id: 'ombre-hoodie',
    name: 'Ombre Hoodie',
    subtitle: 'មានច្រើនទំហំ',
    price: 52,
    categoryId: 'hoodie',
    description: 'Hoodie ពណ៌ Ombre ក្រណាត់ក្រាស់ ស្រួលបោកគក់ មិនរួញ។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 2, M: 3, L: 3, XL: 2, XXL: 1 },
    isPopular: true,
    styleCount: 2,
    reviews: sampleReviews,
  },

  // Pants category (ខោ) - PDF2 Page 18
  {
    id: 'pants-wide',
    name: 'ខោជើងធំ',
    price: 22,
    categoryId: 'pants',
    description: 'ខោជើងធំទម្រង់ស្អាត ក្រណាត់ធ្លាក់ទន់ ពាក់ស្រួលពេញមួយថ្ងៃ។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 4, M: 5, L: 4, XL: 3, XXL: 2 },
    isPopular: true,
  },
  {
    id: 'pants-cargo',
    name: 'ខោ Cargo',
    price: 28,
    categoryId: 'pants',
    description: 'ខោ Cargo ហោប៉ៅច្រើន ក្រណាត់មាំ ទាន់សម័យ។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 3, M: 6, L: 5, XL: 3, XXL: 1 },
    isNew: true,
    isPopular: true,
  },
  {
    id: 'pants-jogger',
    name: 'ខោ Jogger',
    price: 19,
    categoryId: 'pants',
    description: 'ខោ Jogger កៅស៊ូយឺត ងាយស្រួលដើរ និងហាត់ប្រាណ។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 5, M: 4, L: 4, XL: 3, XXL: 2 },
  },
  {
    id: 'pants-jeans',
    name: 'ខោខូវប៊យ',
    price: 32,
    categoryId: 'pants',
    description: 'ខោខូវប៊យក្រណាត់ Denim ក្រាស់ ពណ៌ធន់ មិនស្លេក។',
    colors: [DEFAULT_COLORS[2], DEFAULT_COLORS[0]],
    stockBySize: { S: 2, M: 4, L: 4, XL: 2, XXL: 1 },
    isNew: true,
  },

  // Shirts category (អាវ) - PDF2 Page 19
  {
    id: 'shirt-tshirt',
    name: 'អាវយឺត',
    price: 12,
    categoryId: 'shirt',
    description: 'អាវយឺតកប្បាស ១០០% ត្រជាក់ ស្រួលពាក់ប្រចាំថ្ងៃ។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 8, M: 10, L: 9, XL: 5, XXL: 4 },
    isPopular: true,
  },
  {
    id: 'shirt-longsleeve',
    name: 'អាវដៃវែង',
    price: 19,
    categoryId: 'shirt',
    description: 'អាវដៃវែងទម្រង់សមរម្យ ស័ក្តិសមទាំងការងារ និងដើរលេង។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 5, M: 6, L: 5, XL: 4, XXL: 2 },
    isNew: true,
  },
  {
    id: 'shirt-polo',
    name: 'អាវ Polo',
    price: 16,
    categoryId: 'shirt',
    description: 'អាវ Polo កអាវស្អាត ក្រណាត់ស្រូបញើសបានល្អ។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 4, M: 5, L: 4, XL: 4, XXL: 2 },
    isPopular: true,
  },
  {
    id: 'shirt-jacket',
    name: 'អាវក្រៅ',
    price: 35,
    categoryId: 'shirt',
    description: 'អាវក្រៅរដូវរងា និងការពារកម្តៅថ្ងៃ ដេរផ្ចិតផ្ចង់។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 2, M: 3, L: 4, XL: 3, XXL: 1 },
    isNew: true,
  },

  // Sets category (ឈុត) - PDF2 Page 20
  {
    id: 'set-blazer',
    name: 'ឈុត Blazer',
    price: 79,
    categoryId: 'set',
    description: 'ឈុត Blazer រចនាបថទំនើប សម្រាប់កម្មវិធីផ្លូវការ។',
    colors: [DEFAULT_COLORS[0], DEFAULT_COLORS[3]],
    stockBySize: { S: 1, M: 2, L: 2, XL: 1, XXL: 1 },
    isNew: true,
  },
  {
    id: 'set-sport',
    name: 'ឈុតកីឡា',
    price: 45,
    categoryId: 'set',
    description: 'ឈុតកីឡាទន់ស្រាល ស្ងួតរហ័ស ពាក់ហាត់ប្រាណបានល្អ។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 2, M: 3, L: 3, XL: 2, XXL: 1 },
    isPopular: true,
  },
  {
    id: 'set-office',
    name: 'ឈុតធ្វើការ',
    price: 65,
    categoryId: 'set',
    description: 'ឈុតធ្វើការសមរម្យ ទម្រង់ស្លាត ស្រួលពាក់ពេញមួយថ្ងៃ។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 2, M: 3, L: 3, XL: 2, XXL: 0 },
  },
  {
    id: 'set-formal',
    name: 'ឈុតពិធី',
    price: 95,
    categoryId: 'set',
    description: 'ឈុតពិធីប្រណីត ក្រណាត់គុណភាពខ្ពស់ ស័ក្តិសមគ្រប់កម្មវិធី។',
    colors: [DEFAULT_COLORS[0], DEFAULT_COLORS[3]],
    stockBySize: { S: 1, M: 2, L: 2, XL: 1, XXL: 1 },
    isPopular: true,
  },

  // Hats category (មួក) - PDF2 Page 21
  {
    id: 'hat-cap',
    name: 'មួក Cap',
    price: 9,
    categoryId: 'hat',
    description: 'មួក Cap ទម្រង់កោងស្អាត លៃតម្រូវទំហំបាន។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 4, M: 6, L: 5, XL: 2, XXL: 0 },
    isPopular: true,
  },
  {
    id: 'hat-bucket',
    name: 'មួក Bucket',
    price: 11,
    categoryId: 'hat',
    description: 'មួក Bucket ការពារកម្តៅថ្ងៃ បែប Minimalist។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 3, M: 4, L: 4, XL: 2, XXL: 0 },
    isNew: true,
  },
  {
    id: 'hat-beanie',
    name: 'មួក Beanie',
    price: 8,
    categoryId: 'hat',
    description: 'មួក Beanie ចាក់អំបោះទន់ ពាក់ស្រួលក្បាល។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 3, M: 4, L: 3, XL: 1, XXL: 0 },
  },
  {
    id: 'hat-flat',
    name: 'មួកកន្តិប',
    price: 10,
    categoryId: 'hat',
    description: 'មួកកន្តិបសាមញ្ញ ទម្ងន់ស្រាល ងាយយកតាមខ្លួន។',
    colors: DEFAULT_COLORS,
    stockBySize: { S: 2, M: 3, L: 3, XL: 1, XXL: 0 },
    isNew: true,
  },
];

export const INITIAL_CART: CartItem[] = [
  {
    id: 'c1',
    productId: 'statue-print-hoodie',
    name: 'Statue Print Hoodie',
    price: 90,
    size: 'XL',
    colorName: 'ប្រផេះ',
    colorHex: '#8E8E93',
    quantity: 1,
  },
  {
    id: 'c2',
    productId: 'vibe-pullover',
    name: 'Vibe Pullover',
    price: 39,
    size: 'L',
    colorName: 'ស',
    colorHex: '#F3F3F1',
    quantity: 1,
  },
];

export const INITIAL_WISHLIST_IDS: string[] = [
  'statue-print-hoodie',
  'vibe-pullover',
  'iconic-pullover',
  'ombre-hoodie',
];

export const INITIAL_ADDRESSES: Address[] = [
  {
    id: 'addr-home',
    label: 'ផ្ទះ',
    isDefault: true,
    receiverName: '[ឈ្មោះអ្នកទទួល]',
    phone: '[លេខទូរស័ព្ទ]',
    fullAddress: '[ផ្ទះ ផ្លូវ ខណ្ឌ ខេត្ត/ក្រុង]',
  },
  {
    id: 'addr-work',
    label: 'កន្លែងធ្វើការ',
    isDefault: false,
    receiverName: '[ឈ្មោះអ្នកទទួល]',
    phone: '[លេខទូរស័ព្ទ]',
    fullAddress: '[ផ្ទះ ផ្លូវ ខណ្ឌ ខេត្ត/ក្រុង]',
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: '1086',
    customerName: 'អតិថិជន A',
    customerPhone: '012 345 678',
    addressText: '[ផ្ទះ ផ្លូវ ខណ្ឌ ខេត្ត/ក្រុង]',
    items: [
      {
        productId: 'statue-print-hoodie',
        name: 'Statue Print Hoodie',
        size: 'XL',
        colorName: 'ប្រផេះ',
        quantity: 1,
        price: 90,
      },
      {
        productId: 'vibe-pullover',
        name: 'Vibe Pullover',
        size: 'L',
        colorName: 'ស',
        quantity: 1,
        price: 39,
      },
    ],
    subtotal: 129,
    deliveryFee: 1.5,
    discount: 0,
    total: 130.5,
    paymentMethod: 'KHQR',
    status: 'awaiting_payment',
    createdAt: 'ថ្ងៃនេះ 10:25',
    eta: '[ថ្ងៃ និងម៉ោង]',
    courierName: '[ឈ្មោះអ្នកដឹក]',
    courierPhone: '[លេខទូរស័ព្ទ]',
    timeline: {
      ordered: '10:25',
    },
  },
  {
    id: '1072',
    customerName: 'អតិថិជន B',
    customerPhone: '098 765 432',
    addressText: 'ផ្លូវ 271 ខណ្ឌទួលគោក ភ្នំពេញ',
    items: [
      {
        productId: 'iconic-pullover',
        name: 'Iconic Pullover',
        size: 'L',
        colorName: 'ប្រផេះ',
        quantity: 1,
        price: 45,
      },
    ],
    subtotal: 45,
    deliveryFee: 1.5,
    discount: 0,
    total: 46.5,
    paymentMethod: 'KHQR',
    status: 'shipping',
    createdAt: 'ម្សិលមិញ 14:10',
    eta: '[ថ្ងៃ និងម៉ោង]',
    courierName: '[ឈ្មោះអ្នកដឹក]',
    courierPhone: '[លេខទូរស័ព្ទ]',
    timeline: {
      ordered: '14:10',
      paid: '14:12',
      prepared: '15:05',
      shipping: 'អ្នកដឹកកំពុងធ្វើដំណើរ',
    },
  },
  {
    id: '1050',
    customerName: 'អតិថិជន C',
    customerPhone: '077 222 888',
    addressText: 'ផ្លូវ 310 ខណ្ឌបឹងកេងកង ភ្នំពេញ',
    items: [
      {
        productId: 'ombre-hoodie',
        name: 'Ombre Hoodie',
        size: 'M',
        colorName: 'ខៀវ',
        quantity: 1,
        price: 52,
      },
    ],
    subtotal: 52,
    deliveryFee: 1.5,
    discount: 0,
    total: 53.5,
    paymentMethod: 'KHQR',
    status: 'delivered',
    createdAt: '៣ ថ្ងៃមុន',
    timeline: {
      ordered: '09:15',
      paid: '09:17',
      prepared: '10:30',
      shipping: '11:20',
      delivered: '13:05',
    },
  },
  {
    id: '1085',
    customerName: 'អតិថិជន B',
    customerPhone: '098 112 334',
    addressText: 'ខណ្ឌចំការមន ភ្នំពេញ',
    items: [
      {
        productId: 'pants-wide',
        name: 'ខោជើងធំ',
        size: 'M',
        colorName: 'ប្រផេះ',
        quantity: 1,
        price: 20.5,
      },
    ],
    subtotal: 20.5,
    deliveryFee: 1.5,
    discount: 0,
    total: 22.0,
    paymentMethod: 'COD',
    status: 'shipping',
    createdAt: 'ថ្ងៃនេះ 08:40',
    timeline: {
      ordered: '08:40',
      prepared: '09:30',
      shipping: 'កំពុងដឹក',
    },
  },
  {
    id: '1084',
    customerName: 'អតិថិជន C',
    customerPhone: '085 667 889',
    addressText: 'ខណ្ឌសែនសុខ ភ្នំពេញ',
    items: [
      {
        productId: 'statue-print-hoodie',
        name: 'Statue Print Hoodie',
        size: 'L',
        colorName: 'ប្រផេះ',
        quantity: 1,
        price: 90,
      },
    ],
    subtotal: 90,
    deliveryFee: 1.5,
    discount: 0,
    total: 91.5,
    paymentMethod: 'KHQR',
    status: 'awaiting_payment',
    createdAt: 'ថ្ងៃនេះ 08:12',
    timeline: {
      ordered: '08:12',
    },
  },
];

export const INITIAL_USER: UserProfile = {
  name: '[ឈ្មោះអ្នកប្រើ]',
  phone: '[លេខទូរស័ព្ទ]',
  email: 'customer@krama.store',
  language: 'km',
  paymentPreference: 'KHQR',
  isLoggedIn: true,
};

export const DEFAULT_PRIMARY_COLOR = '#444444';
export const DEFAULT_ACCENT_COLOR = '#A6192E';

export const BRAND_COLOR_PRESETS: Array<{
  id: string;
  label: string;
  primary: string;
  accent: string;
}> = [
  { id: 'krama', label: 'KRAMA', primary: '#444444', accent: '#A6192E' },
  { id: 'navy', label: 'Navy', primary: '#1E2A3A', accent: '#B8892D' },
  { id: 'forest', label: 'Forest', primary: '#1F3A32', accent: '#C4622D' },
  { id: 'espresso', label: 'Espresso', primary: '#3A2E2A', accent: '#B34B32' },
  { id: 'cobalt', label: 'Cobalt', primary: '#1E293B', accent: '#2563EB' },
  { id: 'plum', label: 'Plum', primary: '#3B2335', accent: '#C2255C' },
];

export function isValidHexColor(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex.trim());
}

export function darkenHex(hex: string, amount = 0.16): string {
  const clean = isValidHexColor(hex) ? hex.trim().slice(1) : '444444';
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - amount)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export const INITIAL_PROMOTION = {
  enabled: true,
  title: 'ប្រម៉ូសិនពិសេស',
  subtitle: 'បញ្ចុះតម្លៃ 10% លើ Statue Print Hoodie',
  code: 'KRAMA10',
  ctaLabel: 'ទិញឥឡូវ',
  productId: 'statue-print-hoodie',
  theme: 'primary' as const,
};

export const INITIAL_FOOTER = {
  enabled: true,
  heading: '',
  aboutText: '',
  showQuickLinks: true,
  quickLinks: [
    { id: 'link-contact', label: 'ទំនាក់ទំនងហាង', screen: 'contact_store' as const },
    { id: 'link-help', label: 'ជំនួយ និងសំណួរ', screen: 'help_support' as const },
    { id: 'link-orders', label: 'ការបញ្ជាទិញ', screen: 'my_orders' as const },
    { id: 'link-saved', label: 'បញ្ជីចូលចិត្ត', screen: 'wishlist' as const },
  ],
  showContact: true,
  copyrightText: '',
};

export const INITIAL_BRAND_ANIMATION = {
  duckEnabled: true,
  duckSpeed: 'normal' as const,
  duckColor: 'yellow' as const,
  nameAnimation: 'shimmer' as const,
};

export const INITIAL_SETTINGS: StoreSettings = {
  storeName: 'KRAMA',
  tagline: '[ពាក្យស្លោកហាង]',
  khqrMerchantName: 'KRAMA STORE',
  primaryColor: DEFAULT_PRIMARY_COLOR,
  accentColor: DEFAULT_ACCENT_COLOR,
  brandAnimation: INITIAL_BRAND_ANIMATION,
  promotion: INITIAL_PROMOTION,
  footer: INITIAL_FOOTER,
  telegramUsername: '[@ឈ្មោះហាង]',
  phone: '[លេខហាង]',
  serviceHours: '[ម៉ោងបើក]',
};

export const WEEKLY_REVENUE: DailyRevenuePoint[] = [
  { day: 'ច', amount: 260 },
  { day: 'អ', amount: 390 },
  { day: 'ព', amount: 310 },
  { day: 'ព្រ', amount: 460 },
  { day: 'សុ', amount: 540 },
  { day: 'ស', amount: 680 },
  { day: 'អា', amount: 600 },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq1',
    question: 'បង់ប្រាក់តាម KHQR ដូចម្តេច?',
    answer:
      'សូមជ្រើសរើសទំនិញ ចុចបង់ប្រាក់តាម Bakong KHQR រួចស្កេន QR ដោយកម្មវិធី Bakong ឬ App ធនាគារណាមួយនៅកម្ពុជា។',
  },
  {
    id: 'faq2',
    question: 'ដឹកប៉ុន្មានថ្ងៃ?',
    answer:
      'ក្នុងរាជធានីភ្នំពេញដឹកជញ្ជូនដល់ក្នុងថ្ងៃ ឬ ១ ថ្ងៃធ្វើការ។ សម្រាប់បណ្តាខេត្តចំណាយពេល ១ ទៅ ៣ ថ្ងៃ។',
  },
  {
    id: 'faq3',
    question: 'អាចប្តូរទំហំបានទេ?',
    answer:
      'បាន! អ្នកអាចប្តូរទំហំបានក្នុងរយៈពេល ៧ ថ្ងៃ បន្ទាប់ពីទទួលទំនិញ ដោយទំនិញនៅថ្មី និងមិនទាន់បោកគក់។',
  },
];

export const DELIVERY_FEE = 1.5;

export function getTotalStock(product: Product): number {
  return SIZES.reduce((sum, sz) => sum + (product.stockBySize[sz] || 0), 0);
}

export function formatMoney(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatMoneyShort(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}
