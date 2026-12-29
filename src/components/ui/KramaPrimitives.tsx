import React from 'react';
import { ChevronLeft, ChevronRight, Clock, Heart, Home, Phone, Send, User, X } from 'lucide-react';
import { BrandAnimationConfig, PromotionBanner, ScreenId, StoreSettings } from '../../types';
import { useI18n } from '../../i18n/I18nContext';

export function KramaLogo({
  size = 40,
  logoUrl,
}: {
  size?: number;
  logoUrl?: string;
}) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt="KRAMA"
        style={{ width: size, height: size }}
        className="rounded-xl object-cover shrink-0 border border-[#E5E5E5]"
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-label="KRAMA logo"
    >
      <rect width="40" height="40" rx="10" fill="var(--color-krama-crimson)" />
      <rect x="8" y="8" width="7.5" height="7.5" fill="white" />
      <rect x="24.5" y="8" width="7.5" height="7.5" fill="white" />
      <rect x="16.25" y="16.25" width="7.5" height="7.5" fill="white" />
      <rect x="8" y="24.5" width="7.5" height="7.5" fill="white" />
      <rect x="24.5" y="24.5" width="7.5" height="7.5" fill="white" />
    </svg>
  );
}

const DEFAULT_BRAND_ANIMATION: BrandAnimationConfig = {
  duckEnabled: true,
  duckSpeed: 'normal',
  duckColor: 'yellow',
  nameAnimation: 'shimmer',
};

export function ShoppingDuckSvg({
  color = 'yellow',
  size = 32,
}: {
  color?: BrandAnimationConfig['duckColor'];
  size?: number;
}) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const palette =
    color === 'white'
      ? {
          bodyHi: '#FFFFFF',
          bodyMid: '#F2F3F0',
          bodyLo: '#C9CCC6',
          wingHi: '#FFFFFF',
          wingLo: '#CFD3CC',
          rim: 'rgba(255,255,255,0.95)',
          stroke: 'rgba(130,134,126,0.38)',
          beakHi: '#FFB85C',
          beakMid: '#F97316',
          beakLo: '#C2410C',
          eyeBg: '#1C1917',
          bagFrontHi: '#D9384F',
          bagFrontLo: '#8F1124',
          bagSide: '#640918',
          bagInside: '#450510',
          bagHandle: '#1F1F1F',
          bagDot: 'rgba(255,255,255,0.88)',
          cheek: '#FB7185',
        }
      : color === 'accent'
      ? {
          bodyHi: 'color-mix(in srgb, var(--color-krama-crimson) 68%, #FFFFFF)',
          bodyMid: 'var(--color-krama-crimson)',
          bodyLo: 'color-mix(in srgb, var(--color-krama-crimson) 70%, #000000)',
          wingHi: 'color-mix(in srgb, var(--color-krama-crimson) 78%, #FFFFFF)',
          wingLo: 'color-mix(in srgb, var(--color-krama-crimson) 62%, #000000)',
          rim: 'rgba(255,255,255,0.42)',
          stroke: 'rgba(0,0,0,0.22)',
          beakHi: '#FFE27A',
          beakMid: '#F59E0B',
          beakLo: '#B45309',
          eyeBg: '#18181B',
          bagFrontHi: '#FFFFFF',
          bagFrontLo: '#E2E2DE',
          bagSide: '#C2C2BC',
          bagInside: '#9E9E98',
          bagHandle: '#F59E0B',
          bagDot: 'var(--color-krama-crimson)',
          cheek: '#FDA4AF',
        }
      : {
          bodyHi: '#FFF59D',
          bodyMid: '#FFD426',
          bodyLo: '#DF8E00',
          wingHi: '#FFEC70',
          wingLo: '#D98600',
          rim: 'rgba(255,255,255,0.72)',
          stroke: 'rgba(180,108,0,0.26)',
          beakHi: '#FFBA5A',
          beakMid: '#F97316',
          beakLo: '#B9380C',
          eyeBg: '#1E1B18',
          bagFrontHi: 'color-mix(in srgb, var(--color-krama-crimson) 80%, #FFFFFF)',
          bagFrontLo: 'var(--color-krama-crimson)',
          bagSide: 'color-mix(in srgb, var(--color-krama-crimson) 60%, #000000)',
          bagInside: 'color-mix(in srgb, var(--color-krama-crimson) 40%, #000000)',
          bagHandle: '#333333',
          bagDot: 'rgba(255,255,255,0.88)',
          cheek: '#FF6B8A',
        };

  return (
    <div
      className="relative flex flex-col items-center justify-end"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Dynamic 3D ground contact shadow */}
      <svg
        width={size}
        height={Math.round(size * 0.24)}
        viewBox="0 0 36 8"
        className="absolute bottom-0 left-0 pointer-events-none"
      >
        <ellipse
          cx="17"
          cy="4.6"
          rx="11.5"
          ry="2.6"
          fill="rgba(0,0,0,0.28)"
          className="animate-duck-shadow"
        />
      </svg>

      {/* Glossy 3D Vinyl Toy Duck */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 38 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 animate-duck-waddle overflow-visible"
      >
        <defs>
          <radialGradient id={`body-${uid}`} cx="36%" cy="28%" r="72%" fx="30%" fy="24%">
            <stop offset="0%" stopColor={palette.bodyHi} />
            <stop offset="48%" stopColor={palette.bodyMid} />
            <stop offset="100%" stopColor={palette.bodyLo} />
          </radialGradient>

          <radialGradient id={`head-${uid}`} cx="34%" cy="26%" r="70%" fx="28%" fy="20%">
            <stop offset="0%" stopColor={palette.bodyHi} />
            <stop offset="52%" stopColor={palette.bodyMid} />
            <stop offset="100%" stopColor={palette.bodyLo} />
          </radialGradient>

          <linearGradient id={`wing-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.wingHi} />
            <stop offset="55%" stopColor={palette.bodyMid} />
            <stop offset="100%" stopColor={palette.wingLo} />
          </linearGradient>

          <linearGradient id={`beakTop-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.beakHi} />
            <stop offset="65%" stopColor={palette.beakMid} />
            <stop offset="100%" stopColor={palette.beakLo} />
          </linearGradient>

          <linearGradient id={`bagFront-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.bagFrontHi} />
            <stop offset="100%" stopColor={palette.bagFrontLo} />
          </linearGradient>

          <radialGradient id={`cheek-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.cheek} stopOpacity="0.62" />
            <stop offset="100%" stopColor={palette.cheek} stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`ao-${uid}`} cx="50%" cy="90%" r="55%">
            <stop offset="0%" stopColor="rgba(0,0,0,0.22)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>

          <filter id={`soft-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1.2" stdDeviation="1" floodColor="#000000" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Back/left 3D foot */}
        <g className="animate-duck-foot-l">
          <path
            d="M12.2 26.2 L11.4 30.2 C11.2 31.1 12.1 31.6 13.4 31.6 L15.8 31.6 C16.6 31.6 16.9 30.8 16.2 30.3 L14.4 29.2 L14.4 26.2 Z"
            fill={`url(#beakTop-${uid})`}
            stroke={palette.beakLo}
            strokeWidth="0.5"
            strokeLinejoin="round"
          />
          <ellipse cx="13.8" cy="30.6" rx="1.2" ry="0.4" fill="rgba(255,255,255,0.45)" />
        </g>

        {/* Plump 3D Tail + Torso */}
        <g filter={`url(#soft-${uid})`}>
          <path
            d="M3.4 18.6 C2.6 16.0 4.8 14.3 7.2 15.8 C8.8 16.8 10.6 16.4 12.8 16.1 L20.8 16.1 C24.4 16.1 26.6 18.6 26.3 22.0 C25.9 25.8 22.4 28.1 15.5 28.1 C8.6 28.1 4.8 24.8 3.4 18.6 Z"
            fill={`url(#body-${uid})`}
            stroke={palette.stroke}
            strokeWidth="0.65"
            strokeLinejoin="round"
          />
          {/* Subtle belly AO shading */}
          <path
            d="M6.0 23.0 C8.2 26.2 12.4 27.6 17.0 27.6 C21.8 27.6 24.8 25.5 25.7 22.5 C24.0 24.6 20.8 25.8 16.2 25.8 C11.4 25.8 8.0 24.8 6.0 23.0 Z"
            fill={`url(#ao-${uid})`}
          />
          {/* Glossy curved body specular highlight */}
          <path
            d="M6.0 17.6 C7.5 16.9 9.5 17.1 10.8 17.8"
            stroke={palette.rim}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </g>

        {/* Front/right 3D foot */}
        <g className="animate-duck-foot-r">
          <path
            d="M18.0 26.6 L18.2 30.4 C18.3 31.3 19.2 31.8 20.6 31.8 L23.0 31.8 C23.8 31.8 24.1 30.9 23.3 30.4 L21.2 29.2 L20.7 26.4 Z"
            fill={`url(#beakTop-${uid})`}
            stroke={palette.beakLo}
            strokeWidth="0.5"
            strokeLinejoin="round"
          />
          <ellipse cx="20.8" cy="30.8" rx="1.4" ry="0.45" fill="rgba(255,255,255,0.52)" />
        </g>

        {/* Neck crease shadow */}
        <ellipse cx="20.8" cy="16.8" rx="5.0" ry="1.4" fill="rgba(0,0,0,0.12)" />

        {/* 3D Sculpted Wing */}
        <g>
          <path
            d="M10.4 20.6 C12.0 18.0 16.6 18.2 18.8 20.9 C19.4 21.6 19.2 22.8 18.2 23.4 C15.8 24.9 11.4 24.3 10.4 20.6 Z"
            fill={`url(#wing-${uid})`}
            stroke={palette.stroke}
            strokeWidth="0.55"
          />
          <path
            d="M12.0 20.2 C13.6 19.1 15.8 19.3 17.2 20.5"
            stroke={palette.rim}
            strokeWidth="1.05"
            strokeLinecap="round"
          />
        </g>

        {/* Glossy 3D Head Sphere */}
        <g>
          <circle
            cx="21.4"
            cy="11.2"
            r="7.0"
            fill={`url(#head-${uid})`}
            stroke={palette.stroke}
            strokeWidth="0.65"
          />
          {/* Cute sculpted top hair tuft */}
          <path
            d="M18.6 5.0 C18.2 2.8 20.2 2.2 20.9 4.5 C21.2 3.1 22.6 3.0 22.7 4.7"
            fill={palette.bodyMid}
            stroke={palette.stroke}
            strokeWidth="0.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Bright vinyl specular pill on forehead */}
          <ellipse
            cx="18.6"
            cy="7.8"
            rx="2.3"
            ry="1.2"
            transform="rotate(-28 18.6 7.8)"
            fill="rgba(255,255,255,0.68)"
          />
          {/* Airbrushed 3D cheek blush */}
          <circle cx="22.8" cy="13.4" r="2.2" fill={`url(#cheek-${uid})`} />

          {/* 3D Beak / Bill (two-part shaded) */}
          <path
            d="M27.2 11.8 L31.6 12.6 C32.3 12.8 32.3 13.7 31.5 14.0 L27.3 14.6 C26.6 13.7 26.6 12.5 27.2 11.8 Z"
            fill={palette.beakLo}
          />
          <path
            d="M27.0 10.2 L32.2 11.5 C33.0 11.7 32.9 12.8 32.0 13.0 L27.0 13.3 C26.2 12.3 26.2 11.0 27.0 10.2 Z"
            fill={`url(#beakTop-${uid})`}
            stroke={palette.beakLo}
            strokeWidth="0.45"
            strokeLinejoin="round"
          />
          {/* Beak specular gloss */}
          <path
            d="M28.2 11.0 L30.8 11.7"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="0.9"
            strokeLinecap="round"
          />

          {/* Glossy 3D Glass-Bead Eye */}
          <ellipse cx="24.2" cy="10.2" rx="1.6" ry="1.8" fill={palette.eyeBg} />
          <circle cx="23.6" cy="9.45" r="0.62" fill="#FFFFFF" />
          <circle cx="24.75" cy="10.85" r="0.3" fill="rgba(255,255,255,0.65)" />
        </g>

        {/* 3D Perspective Swinging Shopping Bag */}
        <g className="animate-duck-bag">
          {/* Back handle */}
          <path
            d="M24.2 19.2 C24.2 16.0 28.0 15.8 28.4 18.8"
            stroke={palette.bagHandle}
            strokeWidth="1.05"
            strokeLinecap="round"
            fill="none"
            opacity="0.65"
          />
          {/* Side 3D gusset panel */}
          <polygon
            points="23.2,19.4 25.4,18.4 25.4,26.6 23.2,27.8"
            fill={palette.bagSide}
          />
          {/* Inside rim lip */}
          <polygon
            points="23.2,19.4 25.4,18.4 33.4,18.4 31.4,19.4"
            fill={palette.bagInside}
          />
          {/* Front 3D glossy bag face */}
          <polygon
            points="23.2,19.4 31.4,19.4 32.2,27.8 23.2,27.8"
            fill={`url(#bagFront-${uid})`}
            stroke="rgba(0,0,0,0.16)"
            strokeWidth="0.45"
            strokeLinejoin="round"
          />
          {/* Front specular highlight diagonal */}
          <polygon
            points="24.6,19.6 26.8,19.6 25.6,27.6 24.0,27.6"
            fill="rgba(255,255,255,0.18)"
          />
          {/* Tiny center brand mark on bag */}
          <circle cx="27.6" cy="23.6" r="1.25" fill={palette.bagDot} />
          {/* Front handle */}
          <path
            d="M25.5 20.2 C25.5 16.6 29.6 16.6 29.8 20.2"
            stroke={palette.bagHandle}
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );
}

export function BrandWordmark({
  storeName,
  brandAnimation,
  className = 'text-[24px] font-bold tracking-[0.04em] text-[#1A1A1A]',
  fontFamily,
  compact = false,
  showDuck = true,
}: {
  storeName: string;
  brandAnimation?: BrandAnimationConfig;
  className?: string;
  fontFamily?: string;
  compact?: boolean;
  showDuck?: boolean;
}) {
  const anim: BrandAnimationConfig = {
    ...DEFAULT_BRAND_ANIMATION,
    ...(brandAnimation || {}),
  };

  const duckDuration =
    anim.duckSpeed === 'slow'
      ? '11s'
      : anim.duckSpeed === 'fast'
      ? '3.8s'
      : '6.5s';

  const duckSize = compact ? 18 : 22;
  const duckTopClass = compact ? '-top-[16px]' : '-top-[19px]';
  const duckTrackH = compact ? 'h-[18px]' : 'h-[22px]';
  const displayName = storeName || 'KRAMA';

  const nameAnimClass =
    anim.nameAnimation === 'shimmer'
      ? 'animate-wordmark-shimmer'
      : anim.nameAnimation === 'float'
      ? 'animate-wordmark-float'
      : anim.nameAnimation === 'glow'
      ? 'animate-wordmark-glow'
      : '';

  return (
    <span className="relative inline-flex items-center whitespace-nowrap overflow-visible">
      {showDuck && anim.duckEnabled && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 right-0 ${duckTopClass} ${duckTrackH} overflow-visible z-10`}
        >
          <span
            className="absolute bottom-0 block"
            style={
              {
                width: `${duckSize}px`,
                height: `${duckSize}px`,
                '--duck-w': `${duckSize}px`,
                animation: `duckPatrol ${duckDuration} ease-in-out infinite`,
              } as React.CSSProperties
            }
          >
            <ShoppingDuckSvg color={anim.duckColor} size={duckSize} />
          </span>
        </span>
      )}

      {anim.nameAnimation === 'wave' ? (
        <span
          style={fontFamily ? { fontFamily } : undefined}
          className={`font-logo leading-none inline-flex ${className}`}
        >
          {Array.from(displayName).map((char, idx) => (
            <span
              key={`${char}-${idx}`}
              className="animate-wordmark-wave-char"
              style={{ animationDelay: `${idx * 90}ms` }}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </span>
      ) : (
        <span
          style={fontFamily ? { fontFamily } : undefined}
          className={`font-logo leading-none ${className} ${nameAnimClass}`}
        >
          {displayName}
        </span>
      )}
    </span>
  );
}

export function MediaSlot({
  label,
  imageUrl,
  alt = 'Product image',
  className = '',
  textClassName = 'text-[13px] text-[#4A4A4A]',
}: {
  label?: string;
  imageUrl?: string;
  alt?: string;
  className?: string;
  textClassName?: string;
}) {
  const { t } = useI18n();
  const displayLabel = label ?? t('រូប', 'Image');
  if (imageUrl) {
    return (
      <div
        className={`relative overflow-hidden bg-[#E8E8E8] flex items-center justify-center ${className}`}
      >
        <img
          src={imageUrl}
          alt={alt}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }
  return (
    <div
      className={`bg-[#E8E8E8] flex items-center justify-center text-center px-3 select-none ${className}`}
    >
      <span className={`font-normal leading-snug ${textClassName}`}>
        {displayLabel}
      </span>
    </div>
  );
}

export function BackLink({
  label,
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  const { t } = useI18n();
  const displayLabel = label ?? t('ត្រឡប់', 'Back');
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-0.5 text-[14px] font-medium text-[#2A2A2A] hover:opacity-70 active:scale-95 transition-all py-1.5 pr-3 -ml-1 min-h-[40px] cursor-pointer"
    >
      <ChevronLeft className="w-4 h-4 stroke-[2]" />
      <span>{displayLabel}</span>
    </button>
  );
}

export function StoreBottomNav({
  active,
  onNavigate,
}: {
  active: 'home' | 'cart' | 'wishlist' | 'account';
  cartCount?: number;
  onNavigate: (screen: ScreenId) => void;
}) {
  const { t } = useI18n();
  const items: Array<{
    id: 'home' | 'wishlist' | 'account';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'home', label: t('ដើម', 'Home'), icon: Home },
    { id: 'wishlist', label: t('ចូលចិត្ត', 'Saved'), icon: Heart },
    { id: 'account', label: t('គណនី', 'Account'), icon: User },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="sticky bottom-0 z-30 bg-[#F9F9F9]/95 backdrop-blur-sm pt-3 pb-4 px-5"
    >
      <div className="flex items-center justify-center gap-4">
        {items.map((item) => {
          const isActive = active === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-label={item.label}
              title={item.label}
              className={`relative w-[56px] h-[56px] rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-krama-charcoal text-white shadow-md scale-105'
                  : 'bg-white text-[#2A2A2A] border border-[#E5E5E5] hover:border-[#BDBDBD] hover:-translate-y-0.5 hover:shadow-xs'
              }`}
            >
              <Icon
                className={`w-[22px] h-[22px] transition-transform duration-200 ${
                  isActive ? 'stroke-[2.2] scale-105' : 'stroke-[1.9]'
                } ${item.id === 'wishlist' && isActive ? 'fill-current' : ''}`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function AdminBottomNav({
  active,
  onNavigate,
}: {
  active: 'admin_dashboard' | 'admin_orders' | 'admin_products';
  onNavigate: (screen: ScreenId) => void;
}) {
  const { t } = useI18n();
  const items: Array<{
    id: 'admin_dashboard' | 'admin_orders' | 'admin_products';
    label: string;
  }> = [
    { id: 'admin_dashboard', label: t('សង្ខេប', 'Overview') },
    { id: 'admin_orders', label: t('បញ្ជាទិញ', 'Orders') },
    { id: 'admin_products', label: t('ផលិតផល', 'Products') },
  ];

  return (
    <nav
      aria-label="Admin navigation"
      className="sticky bottom-0 z-30 bg-[#F9F9F9]/95 backdrop-blur-sm pt-3 pb-4 px-5"
    >
      <div className="grid grid-cols-3 gap-2.5">
        {items.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`h-[48px] rounded-full text-[14px] font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-krama-charcoal text-white shadow-sm'
                  : 'bg-white text-[#2A2A2A] border border-[#D4D4D4] hover:border-[#888888]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function KhqrQrSvg({ seed = '1086' }: { seed?: string }) {
  // Deterministic minimal QR-like grid matching Bakong KHQR layout cleanly
  const size = 21;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 999983;
  }

  const isFinder = (r: number, c: number) => {
    const inTL = r < 7 && c < 7;
    const inTR = r < 7 && c >= size - 7;
    const inBL = r >= size - 7 && c < 7;
    return inTL || inTR || inBL;
  };

  const finderOn = (r: number, c: number) => {
    const lr = r >= size - 7 ? r - (size - 7) : r;
    const lc = c >= size - 7 ? c - (size - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const modules: React.ReactNode[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Leave clean center window for small symbol
      if (r >= 8 && r <= 12 && c >= 8 && c <= 12) continue;
      let fill = false;
      if (isFinder(r, c)) {
        fill = finderOn(r, c);
      } else {
        const val = (r * 37 + c * 19 + hash) % 13;
        fill = val === 0 || val === 2 || val === 5 || val === 7 || val === 10;
      }
      if (fill) {
        modules.push(
          <rect
            key={`${r}-${c}`}
            x={c * 6}
            y={r * 6}
            width="5.6"
            height="5.6"
            rx="0.8"
            fill="#1A1A1A"
          />
        );
      }
    }
  }

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg
        width="160"
        height="160"
        viewBox={`0 0 ${size * 6} ${size * 6}`}
        className="w-[152px] h-[152px]"
        aria-label="KHQR sample code"
      >
        <rect width={size * 6} height={size * 6} fill="white" />
        {modules}
        <circle cx={(size * 6) / 2} cy={(size * 6) / 2} r="14" fill="white" />
        <circle cx={(size * 6) / 2} cy={(size * 6) / 2} r="11" fill="#C8102E" />
        <text
          x={(size * 6) / 2}
          y={(size * 6) / 2 + 4}
          textAnchor="middle"
          fill="white"
          fontSize="11"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          $
        </text>
      </svg>
      <span className="mt-1.5 text-[11px] font-medium text-[#767676]">
        <KhqrSampleCaption />
      </span>
    </div>
  );
}

function KhqrSampleCaption() {
  const { t } = useI18n();
  return <>{t('QR គំរូ', 'Sample QR')}</>;
}

export function DeliveryMapSvg() {
  const { t } = useI18n();
  return (
    <div className="relative w-full h-[146px] rounded-[22px] bg-[#E8E8E8] overflow-hidden select-none">
      <svg
        viewBox="0 0 360 146"
        className="w-full h-full"
        aria-label={t('ផែនទីទីតាំងអ្នកដឹក', 'Courier live map')}
      >
        {/* Minimal Phnom Penh street grid */}
        <path
          d="M0 32 L360 40 M0 74 L360 66 M0 116 L360 108 M64 0 L54 146 M142 0 L152 146 M228 0 L218 146 M302 0 L314 146"
          stroke="#DCDCDC"
          strokeWidth="6"
          fill="none"
        />
        <path
          d="M72 104 C 122 102, 134 62, 198 66 C 242 68, 258 44, 290 44"
          stroke="var(--color-krama-charcoal)"
          strokeWidth="3.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
          fill="none"
        />
        {/* Store origin */}
        <circle cx="72" cy="104" r="6" fill="var(--color-krama-charcoal)" />
        {/* Customer destination */}
        <circle cx="290" cy="44" r="7" fill="white" stroke="var(--color-krama-charcoal)" strokeWidth="3" />
        {/* Active courier pin */}
        <circle cx="198" cy="66" r="13" fill="var(--color-krama-crimson)" fillOpacity="0.18" />
        <circle cx="198" cy="66" r="7.5" fill="var(--color-krama-crimson)" />
        <circle cx="198" cy="66" r="3" fill="white" />
      </svg>
      <div className="absolute inset-x-0 bottom-2.5 flex justify-center pointer-events-none">
        <span className="text-[12px] font-medium text-[#555555] bg-[#E8E8E8]/85 px-2.5 py-0.5 rounded-full">
          {t('ផែនទីទីតាំងអ្នកដឹក', 'Courier Live Map')}
        </span>
      </div>
    </div>
  );
}

export function SizeGuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useI18n();
  if (!open) return null;
  const rows = [
    { size: 'S', chest: '104 cm', length: '66 cm', weight: '48–56 kg' },
    { size: 'M', chest: '110 cm', length: '69 cm', weight: '56–65 kg' },
    { size: 'L', chest: '116 cm', length: '72 cm', weight: '65–74 kg' },
    { size: 'XL', chest: '122 cm', length: '75 cm', weight: '74–84 kg' },
    { size: 'XXL', chest: '128 cm', length: '77 cm', weight: '84–95 kg' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-5 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] rounded-[28px] bg-white p-6 shadow-xl border border-[#E5E5E5] animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[18px] font-bold text-[#1A1A1A]">
            {t('តារាងទំហំ', 'Size Guide')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#E5E5E5] flex items-center justify-center text-[#444444] hover:bg-[#F5F5F5] cursor-pointer"
            aria-label="Close size guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#E5E5E5]">
          <table className="w-full text-[13px] tabular-nums">
            <thead>
              <tr className="bg-[#F5F5F5] text-[#555555] font-semibold">
                <th className="py-2.5 px-3 text-left">{t('ទំហំ', 'Size')}</th>
                <th className="py-2.5 px-3 text-left">{t('ទ្រូង', 'Chest')}</th>
                <th className="py-2.5 px-3 text-left">{t('ប្រវែង', 'Length')}</th>
                <th className="py-2.5 px-3 text-left">{t('ទម្ងន់', 'Weight')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFEF]">
              {rows.map((r) => (
                <tr key={r.size} className="text-[#2A2A2A]">
                  <td className="py-2.5 px-3 font-bold">{r.size}</td>
                  <td className="py-2.5 px-3">{r.chest}</td>
                  <td className="py-2.5 px-3">{r.length}</td>
                  <td className="py-2.5 px-3">{r.weight}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[12px] text-[#767676]">
          {t(
            'ទិន្នន័យទំហំខាងលើជាខ្នាតប៉ាន់ស្មាន។ ប្រសិនបើចង់ពាក់រលុង សូមជ្រើសទំហំធំជាង ១ លេខ។',
            'Measurements are approximate. Size up once for a looser oversized fit.'
          )}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full h-[46px] rounded-full bg-krama-charcoal text-white text-[14px] font-semibold hover:bg-krama-charcoal-hover cursor-pointer"
        >
          {t('យល់ព្រម', 'Got it')}
        </button>
      </div>
    </div>
  );
}

export function PromotionBannerCard({
  promotion,
  productImageUrl,
  onPress,
}: {
  promotion: PromotionBanner;
  productImageUrl?: string;
  onPress?: () => void;
}) {
  const { t, trPromoTitle, trPromoSubtitle, trPromoCta } = useI18n();
  const theme = promotion.theme || 'primary';
  const isLight = theme === 'light';
  const mediaSrc = promotion.imageUrl || productImageUrl;

  const baseGradientStyle: React.CSSProperties =
    theme === 'accent'
      ? {
          backgroundImage:
            'linear-gradient(125deg, var(--color-krama-crimson) 0%, var(--color-krama-crimson-hover) 62%, color-mix(in srgb, var(--color-krama-crimson) 75%, #111111) 100%)',
        }
      : isLight
      ? {
          backgroundImage:
            'linear-gradient(125deg, #FFFFFF 0%, #F5F5F3 60%, #E7E7E3 100%)',
        }
      : {
          backgroundImage:
            'linear-gradient(125deg, #191919 0%, var(--color-krama-charcoal) 62%, #2B2B2B 100%)',
        };

  const imageScrimStyle: React.CSSProperties =
    theme === 'accent'
      ? {
          backgroundImage:
            'linear-gradient(96deg, color-mix(in srgb, var(--color-krama-crimson) 96%, #111111) 0%, color-mix(in srgb, var(--color-krama-crimson) 82%, transparent) 42%, color-mix(in srgb, var(--color-krama-crimson) 24%, transparent) 72%, rgba(0,0,0,0) 100%)',
        }
      : isLight
      ? {
          backgroundImage:
            'linear-gradient(96deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.82) 42%, rgba(255,255,255,0.26) 72%, rgba(255,255,255,0) 100%)',
        }
      : {
          backgroundImage:
            'linear-gradient(96deg, rgba(20,20,20,0.95) 0%, rgba(24,24,24,0.82) 42%, rgba(24,24,24,0.28) 70%, rgba(24,24,24,0.04) 100%)',
        };

  const buttonClass = isLight
    ? 'bg-krama-charcoal text-white hover:bg-krama-charcoal-hover'
    : 'bg-white text-[#1A1A1A] hover:bg-[#F2F2F2]';

  return (
    <div
      style={baseGradientStyle}
      className={`group relative rounded-[26px] min-h-[172px] p-5 flex flex-col justify-between overflow-hidden shadow-[0_6px_22px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(0,0,0,0.12)] ${
        isLight ? 'border border-[#E5E5E5] text-[#1A1A1A]' : 'text-white'
      }`}
    >
      {/* Full-bleed edge-to-edge background image */}
      {mediaSrc && (
        <img
          src={mediaSrc}
          alt={promotion.title || 'Promotion banner'}
          className="absolute inset-0 w-full h-full object-cover object-right transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          referrerPolicy="no-referrer"
        />
      )}

      {/* Smooth directional gradient overlay for crisp text legibility */}
      {mediaSrc ? (
        <div
          aria-hidden="true"
          style={imageScrimStyle}
          className="absolute inset-0 pointer-events-none"
        />
      ) : (
        <div
          aria-hidden="true"
          style={{
            backgroundImage: isLight
              ? 'radial-gradient(circle at 88% 22%, rgba(0,0,0,0.05) 0%, transparent 56%)'
              : 'radial-gradient(circle at 88% 20%, rgba(255,255,255,0.12) 0%, transparent 54%)',
          }}
          className="absolute inset-0 pointer-events-none"
        />
      )}

      {/* Subtle diagonal light sheen sweep across the full banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className={`absolute inset-y-0 left-0 w-full animate-shimmer-sweep ${
            isLight
              ? 'bg-[linear-gradient(105deg,transparent_36%,rgba(255,255,255,0.45)_50%,transparent_64%)]'
              : 'bg-[linear-gradient(105deg,transparent_36%,rgba(255,255,255,0.16)_50%,transparent_64%)]'
          }`}
        />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 max-w-[78%]">
        <h2 className="text-[20px] font-extrabold leading-tight tracking-tight">
          {promotion.title
            ? trPromoTitle(promotion.title)
            : t('ប្រម៉ូសិនពិសេស', 'Special Promotion')}
        </h2>
        {promotion.subtitle && (
          <p
            className={`mt-1.5 text-[13px] leading-snug line-clamp-2 ${
              isLight ? 'text-[#4A4A4A]' : 'text-white/90'
            }`}
          >
            {trPromoSubtitle(promotion.subtitle)}
          </p>
        )}
        {promotion.code?.trim() && (
          <p
            className={`mt-1.5 text-[12px] font-semibold font-sans tracking-wide ${
              isLight ? 'text-krama-crimson' : 'text-white/95'
            }`}
          >
            {t('កូដ៖', 'Code:')} {promotion.code.trim().toUpperCase()}
          </p>
        )}
      </div>

      <div className="relative z-10 mt-4">
        <button
          type="button"
          onClick={onPress}
          className={`h-[40px] px-6 rounded-full text-[13px] font-bold active:scale-95 transition-all cursor-pointer whitespace-nowrap shadow-sm ${buttonClass}`}
        >
          {promotion.ctaLabel
            ? trPromoCta(promotion.ctaLabel)
            : t('ទិញឥឡូវ', 'Shop Now')}
        </button>
      </div>
    </div>
  );
}

export function StoreFooter({
  settings,
  onNavigate,
  previewOnly = false,
}: {
  settings: StoreSettings;
  onNavigate: (screen: ScreenId) => void;
  previewOnly?: boolean;
}) {
  const { t, trPlaceholder } = useI18n();
  const footer = settings.footer || {
    enabled: true,
    heading: '',
    aboutText: '',
    showQuickLinks: true,
    quickLinks: [
      { id: 'link-contact', label: t('ទំនាក់ទំនងហាង', 'Contact Store'), screen: 'contact_store' as ScreenId },
      { id: 'link-help', label: t('ជំនួយ និងសំណួរ', 'Help & FAQ'), screen: 'help_support' as ScreenId },
      { id: 'link-orders', label: t('ការបញ្ជាទិញ', 'My Orders'), screen: 'my_orders' as ScreenId },
      { id: 'link-saved', label: t('បញ្ជីចូលចិត្ត', 'Saved Items'), screen: 'wishlist' as ScreenId },
    ],
    showContact: true,
    copyrightText: '',
  };

  if (!footer.enabled && !previewOnly) return null;

  const hasCustomTagline =
    settings.tagline &&
    settings.tagline.trim().length > 0 &&
    !settings.tagline.trim().startsWith('[');

  const headingLabel = footer.heading?.trim() || t('អំពីយើង', 'About Us');
  const bodyCopy =
    footer.aboutText?.trim() ||
    (hasCustomTagline
      ? settings.tagline
      : t(
          'សម្លៀកបំពាក់ streetwear ទំនើប គុណភាពខ្ពស់ និងរចនាឡើងសម្រាប់ស្ទីលប្រចាំថ្ងៃ។ ជ្រើសរើសម៉ូដដែលសមនឹងអ្នក ជាមួយការទូទាត់ងាយស្រួលតាម Bakong KHQR ឬបង់ពេលទទួល។',
          'Modern streetwear essentials crafted for everyday comfort and bold minimalist style. Shop effortlessly with Bakong KHQR or cash on delivery.'
        ));

  const translateDefaultLink = (id: string, raw: string) => {
    if (id === 'link-contact' && raw === 'ទំនាក់ទំនងហាង') return t('ទំនាក់ទំនងហាង', 'Contact Store');
    if (id === 'link-help' && raw === 'ជំនួយ និងសំណួរ') return t('ជំនួយ និងសំណួរ', 'Help & FAQ');
    if (id === 'link-orders' && raw === 'ការបញ្ជាទិញ') return t('ការបញ្ជាទិញ', 'My Orders');
    if (id === 'link-saved' && raw === 'បញ្ជីចូលចិត្ត') return t('បញ្ជីចូលចិត្ត', 'Saved Items');
    return raw;
  };

  const links = (footer.quickLinks || []).filter((l) => l.label.trim().length > 0);
  const phoneText = trPlaceholder(settings.phone);
  const telegramText = trPlaceholder(settings.telegramUsername);
  const hoursText = trPlaceholder(settings.serviceHours);
  const copyrightLabel =
    footer.copyrightText?.trim() || t('រក្សាសិទ្ធិគ្រប់យ៉ាង', 'All rights reserved');

  const safeNav = (screen: ScreenId) => {
    if (!previewOnly) onNavigate(screen);
  };

  return (
    <footer
      className={`mt-2 rounded-[28px] bg-krama-charcoal text-white p-5 space-y-5 shadow-[0_8px_28px_rgba(0,0,0,0.08)] ${
        !footer.enabled ? 'opacity-50' : ''
      }`}
    >
      {/* Brand Wordmark & About Us */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[24px] font-bold tracking-[0.04em] text-white font-logo leading-none">
            {settings.storeName}
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60 font-sans">
            {headingLabel}
          </span>
        </div>
        <p className="text-[13px] leading-relaxed text-white/80 whitespace-pre-line">
          {bodyCopy}
        </p>
      </div>

      {/* Quick Links */}
      {footer.showQuickLinks && links.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => safeNav(link.screen)}
              className="h-[42px] px-3.5 rounded-[14px] bg-white/8 hover:bg-white/14 text-left flex items-center justify-between gap-1 text-[13px] font-medium text-white/95 transition-colors active:scale-[0.98] cursor-pointer"
            >
              <span className="truncate">
                {translateDefaultLink(link.id, link.label)}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
            </button>
          ))}
        </div>
      )}

      {/* Contact Info */}
      {footer.showContact && (phoneText || telegramText || hoursText) && (
        <div className="border-t border-white/12 pt-4 space-y-2.5 text-[12px] text-white/80">
          {phoneText && (
            <button
              type="button"
              onClick={() => safeNav('contact_store')}
              className="flex items-center gap-2.5 hover:text-white transition-colors cursor-pointer text-left"
            >
              <Phone className="w-3.5 h-3.5 text-white/65 shrink-0" />
              <span className="truncate">{phoneText}</span>
            </button>
          )}
          {telegramText && (
            <button
              type="button"
              onClick={() => safeNav('contact_store')}
              className="flex items-center gap-2.5 hover:text-white transition-colors cursor-pointer text-left"
            >
              <Send className="w-3.5 h-3.5 text-white/65 shrink-0" />
              <span className="truncate font-sans">{telegramText}</span>
            </button>
          )}
          {hoursText && (
            <div className="flex items-center gap-2.5">
              <Clock className="w-3.5 h-3.5 text-white/65 shrink-0" />
              <span className="truncate">{hoursText}</span>
            </div>
          )}
        </div>
      )}

      {/* Bottom Copyright */}
      <div className="border-t border-white/12 pt-3 flex items-center justify-between gap-2 text-[11px] text-white/55">
        <span className="truncate">
          © {new Date().getFullYear()} {settings.storeName}
        </span>
        <span className="shrink-0 font-sans truncate max-w-[60%]">
          {copyrightLabel}
        </span>
      </div>
    </footer>
  );
}
