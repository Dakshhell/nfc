export const DEFAULT_ACCENT = '#D4AF37';

export const STICKER_TYPES = [
  { id: 'googleReview', label: 'Google Review', shortLabel: 'Google Review' },
  { id: 'instagram', label: 'Instagram', shortLabel: 'Instagram' },
  { id: 'whatsapp', label: 'WhatsApp', shortLabel: 'WhatsApp' },
  { id: 'combined', label: 'Combined Multi-Channel', shortLabel: 'Combined' },
  { id: 'custom', label: 'Custom Link', shortLabel: 'Custom' },
];

export const STICKER_SIZES = {
  '4x6': { id: '4x6', label: '4 × 6 in (Portrait)', widthPx: 1200, heightPx: 1800, widthIn: 4, heightIn: 6 },
  '6x6': { id: '6x6', label: '6 × 6 in (Square)', widthPx: 1800, heightPx: 1800, widthIn: 6, heightIn: 6 },
};

export const STICKER_TEMPLATES = [
  {
    id: 'royal-gold',
    name: 'Royal Gold Ribbon',
    description: 'Signature sweeping metallic gold curves on deep obsidian black.',
  },
  {
    id: 'modern-luxe',
    name: 'Modern Luxe Frame',
    description: 'Ornate gold border accents, dual-arc glow, and geometric framing.',
  },
];

export const DEFAULT_LINK_CONFIG = {
  googleReview: {
    key: 'googleReview',
    defaultLabel: 'Write a Review',
    title: 'Google Review',
  },
  whatsapp: {
    key: 'whatsapp',
    defaultLabel: 'Chat With Us',
    title: 'WhatsApp',
  },
  instagram: {
    key: 'instagram',
    defaultLabel: 'Follow Us',
    title: 'Instagram',
  },
  website: {
    key: 'website',
    defaultLabel: 'Visit Website',
    title: 'Website',
  },
  custom: {
    key: 'custom',
    defaultLabel: 'Open Link',
    title: 'Custom Link',
  },
};

export function generateSlug(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
}

export function isValidSlug(slug) {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(slug || ''));
}

export function normalizeHttpUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizeWhatsappNumber(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return null;
  }
  return digits;
}

export function buildWhatsappUrl(numberDigits) {
  if (!numberDigits) return '';
  const digits = String(numberDigits).replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return '';
  return `https://wa.me/${digits}`;
}

export function extractWhatsappDigitsFromUrl(urlOrNumber) {
  const str = String(urlOrNumber || '').trim();
  if (!str) return '';
  const match = str.match(/wa\.me\/(\d{7,15})/);
  if (match) return match[1];
  return str.replace(/\D/g, '');
}

export function sanitizeHexColor(raw) {
  const trimmed = String(raw || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  return DEFAULT_ACCENT;
}

export function resolveShopLinks(linksObj) {
  if (!linksObj || typeof linksObj !== 'object') return [];
  const order = ['googleReview', 'whatsapp', 'instagram', 'website', 'custom'];
  const resolved = [];

  for (const key of order) {
    if (resolved.length >= 5) break;
    const raw = linksObj[key];
    if (!raw) continue;

    const defaults = DEFAULT_LINK_CONFIG[key];
    let url = '';
    let label = defaults.defaultLabel;

    if (typeof raw === 'string') {
      url = key === 'whatsapp' ? buildWhatsappUrl(extractWhatsappDigitsFromUrl(raw)) : normalizeHttpUrl(raw) || '';
    } else if (typeof raw === 'object') {
      const customLabel = String(raw.label || '').trim();
      if (customLabel) label = customLabel.slice(0, 60);
      if (key === 'whatsapp') {
        const digits = raw.number ? normalizeWhatsappNumber(raw.number) : extractWhatsappDigitsFromUrl(raw.url);
        url = digits ? buildWhatsappUrl(digits) : '';
      } else {
        url = normalizeHttpUrl(raw.url) || '';
      }
    }

    if (url) {
      resolved.push({
        key,
        label,
        url,
      });
    }
  }

  return resolved;
}

export function sanitizeFileNamePart(name, fallback = 'Shop') {
  const cleaned = String(name || '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned.slice(0, 48) || fallback;
}

export function buildStickerFilename(shopName, stickerType, size, format) {
  const typeMap = {
    googleReview: 'GoogleReview',
    instagram: 'Instagram',
    whatsapp: 'WhatsApp',
    combined: 'Combined',
    custom: 'Custom',
  };
  const safeShop = sanitizeFileNamePart(shopName, 'BeastX_Shop');
  const typeLabel = typeMap[stickerType] || 'Sticker';
  const ext = String(format || 'png').toLowerCase();
  return `${safeShop}_${typeLabel}_${size}.${ext}`;
}
