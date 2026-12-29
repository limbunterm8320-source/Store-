import React, { createContext, useContext } from 'react';

export type Lang = 'km' | 'en';

interface I18nContextValue {
  lang: Lang;
  t: (km: string, en: string) => string;
  trCategory: (name: string) => string;
  trColor: (name: string) => string;
  trDay: (day: string) => string;
  trProductName: (name: string) => string;
  trProductSubtitle: (subtitle?: string) => string;
  trProductDesc: (desc: string) => string;
  trPlaceholder: (text: string) => string;
  trPromoTitle: (title: string) => string;
  trPromoSubtitle: (subtitle: string) => string;
  trPromoCta: (cta: string) => string;
  trLabel: (label: string) => string;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
}

const CATEGORY_EN: Record<string, string> = {
  'ខោ': 'Pants',
  'អាវ': 'Shirts',
  'ឈុត': 'Sets',
  'មួក': 'Hats',
  'Hoodie': 'Hoodie',
};

const COLOR_EN: Record<string, string> = {
  'ប្រផេះ': 'Gray',
  'បៃតងខ្ចី': 'Sage',
  'ខៀវ': 'Blue',
  'ត្នោតខ្ចី': 'Sand',
  'ខ្មៅប្រផេះ': 'Charcoal',
  'ស': 'White',
  'ក្រហមក្រម៉ៅ': 'Crimson',
  'អូលីវ': 'Olive',
  'ខៀវចាស់': 'Navy',
};

const DAY_EN: Record<string, string> = {
  'ច': 'Mon',
  'អ': 'Tue',
  'ព': 'Wed',
  'ព្រ': 'Thu',
  'សុ': 'Fri',
  'ស': 'Sat',
  'អា': 'Sun',
};

const PRODUCT_NAME_EN: Record<string, string> = {
  'ខោជើងធំ': 'Wide-Leg Pants',
  'ខោ Cargo': 'Cargo Pants',
  'ខោ Jogger': 'Jogger Pants',
  'ខោខូវប៊យ': 'Denim Jeans',
  'អាវយឺត': 'Cotton T-Shirt',
  'អាវដៃវែង': 'Long Sleeve Shirt',
  'អាវ Polo': 'Polo Shirt',
  'អាវក្រៅ': 'Outer Jacket',
  'ឈុត Blazer': 'Blazer Set',
  'ឈុតកីឡា': 'Sport Set',
  'ឈុតធ្វើការ': 'Office Set',
  'ឈុតពិធី': 'Formal Set',
  'មួក Cap': 'Cap Hat',
  'មួក Bucket': 'Bucket Hat',
  'មួក Beanie': 'Beanie Hat',
  'មួកកន្តិប': 'Flat Cap',
};

const SUBTITLE_EN: Record<string, string> = {
  'មានច្រើនទំហំ': 'Multiple sizes',
  'ពណ៌ថ្មី': 'New colors',
  'ពេញនិយម': 'Popular',
};

const DESC_EN: Record<string, string> = {
  'ក្រណាត់ក្រាស់ ទន់ ស្រួលពាក់ ទម្រង់ធំទូលាយ សម្រាប់ប្រើប្រចាំថ្ងៃ។':
    'Heavyweight soft cotton with a relaxed oversized fit for everyday wear.',
  'Hoodie ពណ៌ថ្មីទាន់សម័យ ក្រណាត់កប្បាសទន់ស្រួលពាក់គ្រប់រដូវ។':
    'Fresh seasonal colorway crafted from soft breathable cotton.',
  'ទម្រង់ទូលាយ បែប Streetwear ពណ៌ជម្រាលស្រស់ស្អាត។':
    'Relaxed streetwear silhouette with a smooth ombre dye finish.',
  'អាវ Pullover ទម្រង់បុរាណ រចនាបថសាមញ្ញ ពាក់បានគ្រប់ឱកាស។':
    'Classic pullover cut designed for effortless daily layering.',
  'ក្រណាត់ស្រាលល្មម ខ្យល់ចេញចូលល្អ ស័ក្តិសមនឹងអាកាសធាតុស្រុកយើង។':
    'Lightweight breathable fleece suited for warm tropical evenings.',
  'Hoodie ពណ៌ Ombre ក្រណាត់ក្រាស់ ស្រួលបោកគក់ មិនរួញ។':
    'Durable ombre hoodie that holds its shape wash after wash.',
  'ខោជើងធំទម្រង់ស្អាត ក្រណាត់ធ្លាក់ទន់ ពាក់ស្រួលពេញមួយថ្ងៃ។':
    'Clean wide-leg drape in soft breathable fabric for all-day comfort.',
  'ខោ Cargo ហោប៉ៅច្រើន ក្រណាត់មាំ ទាន់សម័យ។':
    'Utility cargo pants with structured pockets and durable twill.',
  'ខោ Jogger កៅស៊ូយឺត ងាយស្រួលដើរ និងហាត់ប្រាណ។':
    'Elasticated jogger fit built for effortless movement and training.',
  'ខោខូវប៊យក្រណាត់ Denim ក្រាស់ ពណ៌ធន់ មិនស្លេក។':
    'Heavyweight denim jeans with a lasting deep wash finish.',
  'អាវយឺតកប្បាស ១០០% ត្រជាក់ ស្រួលពាក់ប្រចាំថ្ងៃ។':
    '100% breathable cotton tee made for everyday rotation.',
  'អាវដៃវែងទម្រង់សមរម្យ ស័ក្តិសមទាំងការងារ និងដើរលេង។':
    'Tailored long-sleeve silhouette suited for both work and weekend.',
  'អាវ Polo កអាវស្អាត ក្រណាត់ស្រូបញើសបានល្អ។':
    'Crisp collared polo in moisture-wicking pique knit.',
  'អាវក្រៅរដូវរងា និងការពារកម្តៅថ្ងៃ ដេរផ្ចិតផ្ចង់។':
    'Structured outer layer offering wind and sun protection.',
  'ឈុត Blazer រចនាបថទំនើប សម្រាប់កម្មវិធីផ្លូវការ។':
    'Modern tailored blazer set crafted for formal occasions.',
  'ឈុតកីឡាទន់ស្រាល ស្ងួតរហ័ស ពាក់ហាត់ប្រាណបានល្អ។':
    'Lightweight quick-dry athletic set for active days.',
  'ឈុតធ្វើការសមរម្យ ទម្រង់ស្លាត ស្រួលពាក់ពេញមួយថ្ងៃ។':
    'Sleek office-ready matching set with comfortable stretch.',
  'ឈុតពិធីប្រណីត ក្រណាត់គុណភាពខ្ពស់ ស័ក្តិសមគ្រប់កម្មវិធី។':
    'Refined ceremonial set finished in premium suiting fabric.',
  'មួក Cap ទម្រង់កោងស្អាត លៃតម្រូវទំហំបាន។':
    'Curved-brim cap with an adjustable strap for a custom fit.',
  'មួក Bucket ការពារកម្តៅថ្ងៃ បែប Minimalist។':
    'Minimalist sun-shielding bucket hat in soft cotton canvas.',
  'មួក Beanie ចាក់អំបោះទន់ ពាក់ស្រួលក្បាល។':
    'Soft rib-knit beanie designed for a snug, comfortable feel.',
  'មួកកន្តិបសាមញ្ញ ទម្ងន់ស្រាល ងាយយកតាមខ្លួន។':
    'Lightweight classic flat cap that packs easily anywhere.',
};

const PLACEHOLDER_EN: Record<string, string> = {
  '[ឈ្មោះអ្នកប្រើ]': 'Guest User',
  '[លេខទូរស័ព្ទ]': 'Phone number',
  '[ឈ្មោះអ្នកទទួល]': 'Recipient Name',
  '[ផ្ទះ ផ្លូវ ខណ្ឌ ខេត្ត/ក្រុង]': 'House, Street, District, City',
  '[ឈ្មោះអ្នកដឹក]': 'Courier Name',
  '[ថ្ងៃ និងម៉ោង]': 'Today, 17:00',
  '[ម៉ោង]': 'Pending',
  '[ពាក្យស្លោកហាង]': 'Store tagline',
  '[@ឈ្មោះហាង]': '@krama_store',
  '[លេខហាង]': '012 345 678',
  '[ម៉ោងបើក]': '09:00 – 20:00',
  'ផ្ទះ': 'Home',
  'កន្លែងធ្វើការ': 'Work',
  'អាសយដ្ឋានថ្មី': 'New Address',
  'អតិថិជន A': 'Customer A',
  'អតិថិជន B': 'Customer B',
  'អតិថិជន C': 'Customer C',
  'អតិថិជនថ្មី': 'New Customer',
  'អ្នកដឹកកំពុងធ្វើដំណើរ': 'Courier is on the way',
  'កំពុងដឹក': 'In transit',
  'ប្រម៉ូសិនពិសេស': 'Special Promotion',
  'បញ្ចុះតម្លៃ 10% លើ Statue Print Hoodie': '10% off Statue Print Hoodie',
  'ទិញឥឡូវ': 'Shop Now',
  'សុភា': 'Sophea',
  'ដារ៉ា': 'Dara',
  '២ ថ្ងៃមុន': '2 days ago',
  '១ សប្តាហ៍មុន': '1 week ago',
  'ក្រណាត់ល្អ ទន់ណាស់ សមនឹងតម្លៃ។ ដឹកជញ្ជូនរហ័សទាន់ចិត្ត។':
    'Great soft fabric and well worth the price. Fast delivery too.',
  'ទំហំ XL ពាក់សមល្អ ពណ៌ស្អាតដូចក្នុងរូប។':
    'Size XL fits perfectly and the color matches the photos.',
};

const FAQ_EN: Record<string, { question: string; answer: string }> = {
  faq1: {
    question: 'How do I pay with KHQR?',
    answer:
      'Add items to your bag, choose Bakong KHQR at checkout, and scan the QR code using Bakong or any supported Cambodian bank app.',
  },
  faq2: {
    question: 'How long does delivery take?',
    answer:
      'Phnom Penh orders arrive same-day or next business day. Provincial deliveries typically take 1 to 3 business days.',
  },
  faq3: {
    question: 'Can I exchange sizes?',
    answer:
      'Yes! Unworn, unwashed items can be exchanged for another size within 7 days of delivery.',
  },
};

export function translateFaq(
  faq: { id: string; question: string; answer: string },
  lang: Lang
) {
  if (lang === 'en' && FAQ_EN[faq.id]) {
    return FAQ_EN[faq.id];
  }
  return { question: faq.question, answer: faq.answer };
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'km',
  t: (km) => km,
  trCategory: (n) => n,
  trColor: (n) => n,
  trDay: (d) => d,
  trProductName: (n) => n,
  trProductSubtitle: (s) => s || '',
  trProductDesc: (d) => d,
  trPlaceholder: (p) => p,
  trPromoTitle: (s) => s,
  trPromoSubtitle: (s) => s,
  trPromoCta: (s) => s,
  trLabel: (s) => s,
  setLang: () => {},
  toggleLang: () => {},
});

export function I18nProvider({
  lang,
  setLang,
  children,
}: {
  lang: Lang;
  setLang: (lang: Lang) => void;
  children: React.ReactNode;
}) {
  const trPlaceholder = (text: string) =>
    lang === 'en' ? PLACEHOLDER_EN[text] || text : text;

  const value: I18nContextValue = {
    lang,
    setLang,
    toggleLang: () => setLang(lang === 'km' ? 'en' : 'km'),
    t: (km, en) => (lang === 'en' ? en : km),
    trCategory: (name) => (lang === 'en' ? CATEGORY_EN[name] || name : name),
    trColor: (name) => (lang === 'en' ? COLOR_EN[name] || name : name),
    trDay: (day) => (lang === 'en' ? DAY_EN[day] || day : day),
    trProductName: (name) =>
      lang === 'en' ? PRODUCT_NAME_EN[name] || name : name,
    trProductSubtitle: (subtitle) => {
      if (!subtitle) return '';
      return lang === 'en' ? SUBTITLE_EN[subtitle] || subtitle : subtitle;
    },
    trProductDesc: (desc) => (lang === 'en' ? DESC_EN[desc] || desc : desc),
    trPlaceholder,
    trPromoTitle: (title) => trPlaceholder(title),
    trPromoSubtitle: (subtitle) => trPlaceholder(subtitle),
    trPromoCta: (cta) => trPlaceholder(cta),
    trLabel: (label) => trPlaceholder(label),
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}

export function LanguageSwitchPill({
  className = '',
}: {
  className?: string;
}) {
  const { lang, setLang } = useI18n();
  return (
    <div
      className={`inline-flex items-center p-0.5 rounded-full bg-white border border-[#E5E5E5] shrink-0 ${className}`}
      role="group"
      aria-label="Language switch"
    >
      <button
        type="button"
        onClick={() => setLang('km')}
        className={`h-[30px] px-3 rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
          lang === 'km'
            ? 'bg-krama-charcoal text-white'
            : 'text-[#555555] hover:text-[#1A1A1A]'
        }`}
      >
        ខ្មែរ
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`h-[30px] px-3 rounded-full text-[12px] font-bold font-sans transition-colors cursor-pointer ${
          lang === 'en'
            ? 'bg-krama-charcoal text-white'
            : 'text-[#555555] hover:text-[#1A1A1A]'
        }`}
      >
        EN
      </button>
    </div>
  );
}
