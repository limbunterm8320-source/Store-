import { CustomFontEntry } from '../types';

export interface FontPreset {
  id: string;
  name: string;
  family: string;
  cssFamily: string;
  googleSpec?: string;
  category: 'serif' | 'sans' | 'display';
}

export const DEFAULT_LOGO_FONT = 'Rechgart Bold';

export const STORE_FONT_PRESETS: FontPreset[] = [
  {
    id: 'rechgart-bold',
    name: 'Rechgart Bold',
    family: 'Bodoni Moda',
    cssFamily: '"Rechgart Bold", "Rechgart", "Bodoni Moda", Georgia, serif',
    googleSpec: 'Bodoni+Moda:opsz,wght@6..96,700',
    category: 'serif',
  },
  {
    id: 'playfair-display',
    name: 'Playfair Display',
    family: 'Playfair Display',
    cssFamily: '"Playfair Display", Georgia, serif',
    googleSpec: 'Playfair+Display:wght@700',
    category: 'serif',
  },
  {
    id: 'cinzel',
    name: 'Cinzel',
    family: 'Cinzel',
    cssFamily: '"Cinzel", Georgia, serif',
    googleSpec: 'Cinzel:wght@700',
    category: 'serif',
  },
  {
    id: 'cormorant-garamond',
    name: 'Cormorant Garamond',
    family: 'Cormorant Garamond',
    cssFamily: '"Cormorant Garamond", Georgia, serif',
    googleSpec: 'Cormorant+Garamond:wght@700',
    category: 'serif',
  },
  {
    id: 'syne',
    name: 'Syne',
    family: 'Syne',
    cssFamily: '"Syne", "Plus Jakarta Sans", sans-serif',
    googleSpec: 'Syne:wght@700;800',
    category: 'display',
  },
  {
    id: 'space-grotesk',
    name: 'Space Grotesk',
    family: 'Space Grotesk',
    cssFamily: '"Space Grotesk", "Plus Jakarta Sans", sans-serif',
    googleSpec: 'Space+Grotesk:wght@700',
    category: 'sans',
  },
  {
    id: 'montserrat',
    name: 'Montserrat',
    family: 'Montserrat',
    cssFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
    googleSpec: 'Montserrat:wght@700;800',
    category: 'sans',
  },
  {
    id: 'bebas-neue',
    name: 'Bebas Neue',
    family: 'Bebas Neue',
    cssFamily: '"Bebas Neue", "Plus Jakarta Sans", sans-serif',
    googleSpec: 'Bebas+Neue',
    category: 'display',
  },
  {
    id: 'plus-jakarta-sans',
    name: 'Plus Jakarta Sans',
    family: 'Plus Jakarta Sans',
    cssFamily: '"Plus Jakarta Sans", "Kantumruy Pro", sans-serif',
    category: 'sans',
  },
  {
    id: 'kantumruy-pro',
    name: 'Kantumruy Pro',
    family: 'Kantumruy Pro',
    cssFamily: '"Kantumruy Pro", "Plus Jakarta Sans", sans-serif',
    category: 'sans',
  },
];

// Maximum data URL length allowed in Firestore for uploaded font files.
export const MAX_CLOUD_FONT_BYTES = 280000;

const loadedFontFaces = new Set<string>();

function safeFontFamilyName(raw: string): string {
  return raw.replace(/["'\\;{}<>]/g, '').trim().slice(0, 60) || 'CustomBrandFont';
}

function isSafeHttpsUrl(val: string): boolean {
  try {
    const parsed = new URL(val.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function ensureStylesheet(id: string, href: string) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(id) as HTMLLinkElement | null;
  if (existing) {
    if (existing.getAttribute('href') !== href) {
      existing.setAttribute('href', href);
    }
    return;
  }
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

export function loadPresetPreviewFonts() {
  if (typeof document === 'undefined') return;
  const specs = STORE_FONT_PRESETS.map((p) => p.googleSpec).filter(Boolean) as string[];
  if (!specs.length) return;
  const query = specs.map((s) => `family=${s}`).join('&');
  ensureStylesheet(
    'krama-font-presets-sheet',
    `https://fonts.googleapis.com/css2?${query}&display=swap`
  );
}

function loadGoogleFamily(familyName: string, linkId: string) {
  const safe = safeFontFamilyName(familyName);
  const encoded = encodeURIComponent(safe).replace(/%20/g, '+');
  ensureStylesheet(
    linkId,
    `https://fonts.googleapis.com/css2?family=${encoded}:wght@400;600;700;800&display=swap`
  );
}

export function registerCustomFont(font: CustomFontEntry) {
  if (typeof document === 'undefined') return;
  const safeName = safeFontFamilyName(font.name);
  const cacheKey = `${font.sourceType}:${safeName}:${font.value.slice(0, 120)}`;
  if (loadedFontFaces.has(cacheKey)) return;

  if (font.sourceType === 'google') {
    const family = safeFontFamilyName(font.value || font.name);
    loadGoogleFamily(family, `krama-custom-gf-${encodeURIComponent(font.id)}`);
    loadedFontFaces.add(cacheKey);
    return;
  }

  if (font.sourceType === 'url') {
    const url = font.value.trim();
    if (!isSafeHttpsUrl(url)) return;
    const isFontFile = /\.(woff2?|ttf|otf)(\?|#|$)/i.test(url);
    if (isFontFile) {
      if (typeof FontFace !== 'undefined') {
        const face = new FontFace(safeName, `url("${url}")`);
        face
          .load()
          .then((loaded) => {
            document.fonts.add(loaded);
          })
          .catch(() => {
            // Silently ignore unreachable font file URLs
          });
      }
    } else {
      ensureStylesheet(`krama-custom-url-${encodeURIComponent(font.id)}`, url);
    }
    loadedFontFaces.add(cacheKey);
    return;
  }

  if (font.sourceType === 'upload') {
    const src = font.value.trim();
    if (!src.startsWith('data:') || typeof FontFace === 'undefined') return;
    const face = new FontFace(safeName, `url("${src}")`);
    face
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
      })
      .catch(() => {
        // Silently ignore invalid font uploads
      });
    loadedFontFaces.add(cacheKey);
  }
}

export function resolveLogoFontFamily(
  fontName?: string,
  customFonts: CustomFontEntry[] = []
): string {
  const target = (fontName || DEFAULT_LOGO_FONT).trim();
  const preset = STORE_FONT_PRESETS.find(
    (p) => p.name.toLowerCase() === target.toLowerCase() || p.id === target
  );
  if (preset) return preset.cssFamily;

  const custom = customFonts.find(
    (f) => f.name.toLowerCase() === target.toLowerCase() || f.id === target
  );
  if (custom) {
    const family =
      custom.sourceType === 'google'
        ? safeFontFamilyName(custom.value || custom.name)
        : safeFontFamilyName(custom.name);
    return `"${family}", "Bodoni Moda", Georgia, serif`;
  }

  if (target) {
    const safe = safeFontFamilyName(target);
    return `"${safe}", "Bodoni Moda", Georgia, serif`;
  }

  return STORE_FONT_PRESETS[0].cssFamily;
}

export function applyLogoFont(
  fontName?: string,
  customFonts: CustomFontEntry[] = []
) {
  if (typeof document === 'undefined') return;

  // Register any custom fonts so previews and active display both resolve immediately
  for (const font of customFonts) {
    registerCustomFont(font);
  }

  const target = (fontName || DEFAULT_LOGO_FONT).trim();
  const preset = STORE_FONT_PRESETS.find(
    (p) => p.name.toLowerCase() === target.toLowerCase() || p.id === target
  );

  if (preset?.googleSpec) {
    ensureStylesheet(
      'krama-active-logo-font',
      `https://fonts.googleapis.com/css2?family=${preset.googleSpec}&display=swap`
    );
  } else if (!preset) {
    const custom = customFonts.find(
      (f) => f.name.toLowerCase() === target.toLowerCase() || f.id === target
    );
    if (!custom && target) {
      loadGoogleFamily(target, 'krama-active-logo-font');
    }
  }

  const cssFamily = resolveLogoFontFamily(target, customFonts);
  document.documentElement.style.setProperty('--font-logo', cssFamily);
}
