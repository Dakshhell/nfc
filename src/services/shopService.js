import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  buildWhatsappUrl,
  DEFAULT_LINK_CONFIG,
  isValidSlug,
  normalizeHttpUrl,
  normalizeWhatsappNumber,
  sanitizeHexColor,
} from '../utils/validators';

const SHOPS_COLLECTION = 'shops';
const PUBLIC_CACHE_TTL_MS = 60 * 1000; // 60s cache to avoid duplicate reads on rapid reloads

export async function getAllShops() {
  const q = query(collection(db, SHOPS_COLLECTION), orderBy('updatedAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
}

export async function getActiveShopBySlug(slug) {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  if (!isValidSlug(cleanSlug)) return null;

  const cacheKey = `beastx_shop_${cleanSlug}`;
  try {
    const cachedRaw = sessionStorage.getItem(cacheKey);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (cached && Date.now() - cached.ts < PUBLIC_CACHE_TTL_MS) {
        return cached.data;
      }
    }
  } catch {
    // Ignore sessionStorage errors in restricted browsers
  }

  const q = query(
    collection(db, SHOPS_COLLECTION),
    where('slug', '==', cleanSlug),
    where('active', '==', true),
    limit(1)
  );
  const snapshot = await getDocs(q);
  const result = snapshot.empty
    ? null
    : {
        id: snapshot.docs[0].id,
        ...snapshot.docs[0].data(),
      };

  try {
    sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: result }));
  } catch {
    // Ignore sessionStorage quota/privacy errors
  }

  return result;
}

export async function isSlugTaken(slug, excludeShopId = null) {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  const q = query(collection(db, SHOPS_COLLECTION), where('slug', '==', cleanSlug), limit(5));
  const snapshot = await getDocs(q);
  return snapshot.docs.some((d) => d.id !== excludeShopId);
}

function buildValidatedPayload(form) {
  const name = String(form.name || '').trim();
  if (!name || name.length > 120) {
    throw new Error('Shop name is required (max 120 characters).');
  }

  const slug = String(form.slug || '').trim().toLowerCase();
  if (!isValidSlug(slug) || slug.length > 100) {
    throw new Error('Slug must use lowercase letters, numbers, and hyphens only.');
  }

  const logoUrl = form.logoUrl ? normalizeHttpUrl(form.logoUrl) : '';
  if (form.logoUrl && !logoUrl) {
    throw new Error('Shop logo URL must be a valid http:// or https:// URL.');
  }

  const tagline = String(form.tagline || '').trim().slice(0, 200);
  const address = String(form.address || '').trim().slice(0, 300);
  const accent = sanitizeHexColor(form.accent);

  const googleReviewUrl = form.links?.googleReview?.url
    ? normalizeHttpUrl(form.links.googleReview.url)
    : '';
  if (form.links?.googleReview?.url && !googleReviewUrl) {
    throw new Error('Google Review URL must be a valid http:// or https:// URL.');
  }

  const whatsappDigits = form.links?.whatsapp?.number
    ? normalizeWhatsappNumber(form.links.whatsapp.number)
    : '';
  if (form.links?.whatsapp?.number && !whatsappDigits) {
    throw new Error('WhatsApp number must contain 7 to 15 digits including country code.');
  }

  const instagramUrl = form.links?.instagram?.url
    ? normalizeHttpUrl(form.links.instagram.url)
    : '';
  if (form.links?.instagram?.url && !instagramUrl) {
    throw new Error('Instagram URL must be a valid http:// or https:// URL.');
  }

  const websiteUrl = form.links?.website?.url
    ? normalizeHttpUrl(form.links.website.url)
    : '';
  if (form.links?.website?.url && !websiteUrl) {
    throw new Error('Website URL must be a valid http:// or https:// URL.');
  }

  const links = {
    googleReview: {
      label: String(form.links?.googleReview?.label || DEFAULT_LINK_CONFIG.googleReview.defaultLabel).trim().slice(0, 60) || DEFAULT_LINK_CONFIG.googleReview.defaultLabel,
      url: googleReviewUrl || '',
    },
    whatsapp: {
      label: String(form.links?.whatsapp?.label || DEFAULT_LINK_CONFIG.whatsapp.defaultLabel).trim().slice(0, 60) || DEFAULT_LINK_CONFIG.whatsapp.defaultLabel,
      number: whatsappDigits || '',
      url: whatsappDigits ? buildWhatsappUrl(whatsappDigits) : '',
    },
    instagram: {
      label: String(form.links?.instagram?.label || DEFAULT_LINK_CONFIG.instagram.defaultLabel).trim().slice(0, 60) || DEFAULT_LINK_CONFIG.instagram.defaultLabel,
      url: instagramUrl || '',
    },
    website: {
      label: String(form.links?.website?.label || DEFAULT_LINK_CONFIG.website.defaultLabel).trim().slice(0, 60) || DEFAULT_LINK_CONFIG.website.defaultLabel,
      url: websiteUrl || '',
    },
  };

  return {
    name,
    slug,
    logoUrl: logoUrl || '',
    tagline,
    links,
    address,
    accent,
    active: Boolean(form.active),
  };
}

export async function createShop(form) {
  const payload = buildValidatedPayload(form);
  const taken = await isSlugTaken(payload.slug);
  if (taken) {
    throw new Error(`The slug "${payload.slug}" is already in use. Please choose another.`);
  }

  const docRef = await addDoc(collection(db, SHOPS_COLLECTION), {
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateShop(shopId, form) {
  if (!shopId) throw new Error('Missing shop ID.');
  const payload = buildValidatedPayload(form);
  const taken = await isSlugTaken(payload.slug, shopId);
  if (taken) {
    throw new Error(`The slug "${payload.slug}" is already in use by another shop.`);
  }

  const ref = doc(db, SHOPS_COLLECTION, shopId);
  await updateDoc(ref, {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleShopActive(shopId, nextActive) {
  if (!shopId) throw new Error('Missing shop ID.');
  const ref = doc(db, SHOPS_COLLECTION, shopId);
  await updateDoc(ref, {
    active: Boolean(nextActive),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteShop(shopId) {
  if (!shopId) throw new Error('Missing shop ID.');
  await deleteDoc(doc(db, SHOPS_COLLECTION, shopId));
}
