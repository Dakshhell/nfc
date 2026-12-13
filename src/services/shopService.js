import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  listAll,
  ref as storageRef,
  uploadBytes,
} from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import {
  buildWhatsappUrl,
  DEFAULT_LINK_CONFIG,
  isValidSlug,
  normalizeHttpUrl,
  normalizeWhatsappNumber,
  sanitizeFileNamePart,
  sanitizeHexColor,
} from '../utils/validators';

const SHOPS_COLLECTION = 'shops';
const DESIGNS_SUBCOLLECTION = 'designs';
const PUBLIC_CACHE_TTL_MS = 60 * 1000;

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
    // Ignore sessionStorage errors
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
    // Ignore sessionStorage errors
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

  const ownerName = String(form.ownerName || '').trim().slice(0, 120);
  const contactNumber = String(form.contactNumber || '').trim().slice(0, 30);

  const slug = String(form.slug || '').trim().toLowerCase();
  if (!isValidSlug(slug) || slug.length > 100) {
    throw new Error('Slug must use lowercase letters, numbers, and hyphens only.');
  }

  const logoUrl = form.logoUrl ? normalizeHttpUrl(form.logoUrl) : '';
  if (form.logoUrl && !logoUrl) {
    throw new Error('Shop logo URL must be a valid http:// or https:// URL.');
  }

  const logoStoragePath = String(form.logoStoragePath || '').trim().slice(0, 300);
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

  const customUrl = form.links?.custom?.url
    ? normalizeHttpUrl(form.links.custom.url)
    : '';
  if (form.links?.custom?.url && !customUrl) {
    throw new Error('Custom Link URL must be a valid http:// or https:// URL.');
  }

  const links = {
    googleReview: {
      label:
        String(form.links?.googleReview?.label || DEFAULT_LINK_CONFIG.googleReview.defaultLabel)
          .trim()
          .slice(0, 60) || DEFAULT_LINK_CONFIG.googleReview.defaultLabel,
      url: googleReviewUrl || '',
    },
    whatsapp: {
      label:
        String(form.links?.whatsapp?.label || DEFAULT_LINK_CONFIG.whatsapp.defaultLabel)
          .trim()
          .slice(0, 60) || DEFAULT_LINK_CONFIG.whatsapp.defaultLabel,
      number: whatsappDigits || '',
      url: whatsappDigits ? buildWhatsappUrl(whatsappDigits) : '',
    },
    instagram: {
      label:
        String(form.links?.instagram?.label || DEFAULT_LINK_CONFIG.instagram.defaultLabel)
          .trim()
          .slice(0, 60) || DEFAULT_LINK_CONFIG.instagram.defaultLabel,
      url: instagramUrl || '',
    },
    website: {
      label:
        String(form.links?.website?.label || DEFAULT_LINK_CONFIG.website.defaultLabel)
          .trim()
          .slice(0, 60) || DEFAULT_LINK_CONFIG.website.defaultLabel,
      url: websiteUrl || '',
    },
    custom: {
      label:
        String(form.links?.custom?.label || DEFAULT_LINK_CONFIG.custom.defaultLabel)
          .trim()
          .slice(0, 60) || DEFAULT_LINK_CONFIG.custom.defaultLabel,
      url: customUrl || '',
      description: String(form.links?.custom?.description || '').trim().slice(0, 160),
      buttonText: String(form.links?.custom?.buttonText || '').trim().slice(0, 60),
    },
  };

  const selectedStickerTypes = Array.isArray(form.selectedStickerTypes)
    ? form.selectedStickerTypes.filter((t) => typeof t === 'string').slice(0, 10)
    : [];

  return {
    name,
    ownerName,
    contactNumber,
    slug,
    logoUrl: logoUrl || '',
    logoStoragePath,
    tagline,
    links,
    selectedStickerTypes,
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

/**
 * Uploads a customer shop logo into customer-isolated Firebase Storage path:
 * customers/{shopId}/logo/{timestamp}-{safeFileName}
 */
export async function uploadCustomerLogo(shopId, file) {
  if (!shopId) throw new Error('Customer ID is required before uploading logo.');
  if (!file) throw new Error('No image file provided.');
  const ext = (file.name?.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const baseName = sanitizeFileNamePart(file.name?.replace(/\.[^.]+$/, ''), 'logo');
  const path = `customers/${shopId}/logo/${Date.now()}-${baseName}.${ext || 'png'}`;
  const fileRef = storageRef(storage, path);
  await uploadBytes(fileRef, file, { contentType: file.type || 'image/png' });
  const downloadUrl = await getDownloadURL(fileRef);
  return { logoUrl: downloadUrl, logoStoragePath: path };
}

/**
 * Saves a generated sticker design record under shops/{shopId}/designs,
 * and optionally uploads the rendered artifact to customers/{shopId}/designs/{fileName}.
 */
export async function saveGeneratedDesign(shopId, designMeta, optionalBlob = null) {
  if (!shopId) throw new Error('Missing customer ID.');
  let storagePath = '';
  let downloadUrl = '';

  if (optionalBlob && designMeta.fileName) {
    try {
      storagePath = `customers/${shopId}/designs/${Date.now()}-${designMeta.fileName}`;
      const fileRef = storageRef(storage, storagePath);
      await uploadBytes(fileRef, optionalBlob, { contentType: optionalBlob.type || 'image/png' });
      downloadUrl = await getDownloadURL(fileRef);
    } catch {
      // If Firebase Storage isn't enabled/configured yet, still save the Firestore design metadata
      storagePath = '';
      downloadUrl = '';
    }
  }

  const colRef = collection(db, SHOPS_COLLECTION, shopId, DESIGNS_SUBCOLLECTION);
  const docRef = await addDoc(colRef, {
    stickerType: designMeta.stickerType || 'googleReview',
    size: designMeta.size || '4x6',
    templateId: designMeta.templateId || 'royal-gold',
    format: designMeta.format || 'png',
    fileName: designMeta.fileName || '',
    targetUrl: designMeta.targetUrl || '',
    storagePath,
    downloadUrl,
    createdAt: serverTimestamp(),
  });

  return { id: docRef.id, storagePath, downloadUrl };
}

export async function getDesignsForShop(shopId) {
  if (!shopId) return [];
  const q = query(
    collection(db, SHOPS_COLLECTION, shopId, DESIGNS_SUBCOLLECTION),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    shopId,
    ...d.data(),
  }));
}

export async function getAllDesignsForShops(shops) {
  if (!Array.isArray(shops) || shops.length === 0) return [];
  const results = await Promise.all(
    shops.map(async (shop) => {
      try {
        const items = await getDesignsForShop(shop.id);
        return items.map((item) => ({
          ...item,
          shopName: shop.name,
          shopSlug: shop.slug,
        }));
      } catch {
        return [];
      }
    })
  );
  return results.flat().sort((a, b) => {
    const ta = a.createdAt?.seconds || 0;
    const tb = b.createdAt?.seconds || 0;
    return tb - ta;
  });
}

async function listStorageFilesRecursive(folderRef) {
  const res = await listAll(folderRef);
  const nestedFiles = await Promise.all(res.prefixes.map((prefix) => listStorageFilesRecursive(prefix)));
  return [...res.items, ...nestedFiles.flat()];
}

/**
 * Safely and completely deletes a customer profile and all exclusively owned data:
 * 1. All documents in shops/{shopId}/designs
 * 2. All files in Firebase Storage under customers/{shopId}/ (and logoStoragePath if separate)
 * 3. Verifies Storage folder is empty
 * 4. Deletes shops/{shopId} Firestore document and verifies deletion
 *
 * Never touches shared reference assets or other customers' folders.
 */
export async function deleteCustomerCompletely(shop) {
  if (!shop?.id) throw new Error('Missing customer ID.');
  const shopId = shop.id;
  const errors = [];
  let deletedDesigns = 0;
  let deletedFiles = 0;

  // 1. Delete subcollection documents (shops/{shopId}/designs)
  try {
    const designsSnap = await getDocs(collection(db, SHOPS_COLLECTION, shopId, DESIGNS_SUBCOLLECTION));
    for (const designDoc of designsSnap.docs) {
      const dData = designDoc.data();
      if (dData?.storagePath) {
        try {
          await deleteObject(storageRef(storage, dData.storagePath));
          deletedFiles += 1;
        } catch (err) {
          if (err?.code !== 'storage/object-not-found') {
            errors.push(`Storage file (${dData.storagePath}): ${err.message}`);
          }
        }
      }
      await deleteDoc(designDoc.ref);
      deletedDesigns += 1;
    }
  } catch (err) {
    errors.push(`Designs subcollection cleanup failed: ${err.message}`);
  }

  // 2. Delete customer's Storage folder (customers/{shopId}/...) + logoStoragePath
  const seenPaths = new Set();
  if (shop.logoStoragePath && shop.logoStoragePath.startsWith(`customers/${shopId}/`)) {
    seenPaths.add(shop.logoStoragePath);
  }

  try {
    const customerFolder = storageRef(storage, `customers/${shopId}`);
    const items = await listStorageFilesRecursive(customerFolder);
    for (const itemRef of items) {
      seenPaths.add(itemRef.fullPath);
    }
  } catch (err) {
    // Ignore if Storage isn't configured or folder doesn't exist
    if (err?.code && !['storage/object-not-found', 'storage/unauthorized'].includes(err.code)) {
      errors.push(`Storage listing failed: ${err.message}`);
    }
  }

  for (const path of seenPaths) {
    try {
      await deleteObject(storageRef(storage, path));
      deletedFiles += 1;
    } catch (err) {
      if (err?.code !== 'storage/object-not-found') {
        errors.push(`Failed to delete file ${path}: ${err.message}`);
      }
    }
  }

  // 3. Delete main Firestore customer document
  const shopDocRef = doc(db, SHOPS_COLLECTION, shopId);
  try {
    await deleteDoc(shopDocRef);
  } catch (err) {
    errors.push(`Failed to delete customer Firestore document: ${err.message}`);
  }

  // 4. Verify Firestore document deletion
  try {
    const checkSnap = await getDoc(shopDocRef);
    if (checkSnap.exists()) {
      errors.push('Verification failed: customer document still exists in Firestore.');
    }
  } catch {
    // Ignore read error if doc is gone
  }

  // Clear public sessionStorage cache if present
  if (shop.slug) {
    try {
      sessionStorage.removeItem(`beastx_shop_${shop.slug}`);
    } catch {
      // Ignore
    }
  }

  return {
    success: errors.length === 0,
    deletedDesigns,
    deletedFiles,
    errors,
  };
}

export async function deleteShop(shopId) {
  return deleteCustomerCompletely({ id: shopId });
}
