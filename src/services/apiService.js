import { articlesData as SEED_ARTICLES } from '../data/articlesData';

/**
 * REVOX API Service
 * Tích hợp kết nối trực tiếp Backend REST API (Node.js & Express).
 * Tự động đồng bộ và có cơ chế fallback sang localStorage khi server offline.
 */

const DEFAULT_BACKEND_ORIGIN = 'https://revoxcartbackend-production.up.railway.app';
const rawApiUrl = (import.meta.env.VITE_API_URL || `${DEFAULT_BACKEND_ORIGIN}/api`).trim().replace(/\/+$/, '');
const API_BASE = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

const LEGACY_PRODUCTS_KEY = "revox_products_catalogue";

const STORAGE_KEYS = {
  CONSULTATIONS: "revox_consultations",
  QUOTES: "revox_quote_requests",
  CONTACTS: "revox_contact_messages",
  NEWSLETTER: "revox_newsletter_subs",
  PRODUCTS: "revox_dynamic_products",
  PRODUCT_PRICES: "revox_product_prices_cache",
  REVIEWS: "revox_customer_reviews",
  ARTICLES: "revox_dynamic_articles",
  CUSTOM_CATEGORIES: "revox_custom_product_categories",
  HIDDEN_CATEGORIES: "revox_hidden_product_categories"
};

const readPriceOverrides = () => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PRODUCT_PRICES);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const savePriceOverride = (productId, price) => {
  if (typeof window === 'undefined' || !productId) return;
  try {
    const map = readPriceOverrides();
    map[productId] = Number(price) > 0 ? Math.round(Number(price)) : 0;
    localStorage.setItem(STORAGE_KEYS.PRODUCT_PRICES, JSON.stringify(map));
  } catch {
    // ignore quota error
  }
};

const mergeRemotePrice = (item, fallbackPrice = undefined) => {
  const overrides = readPriceOverrides();
  const key = item?.id || item?._id;
  if (item && item.price !== undefined && item.price !== null) {
    return item;
  }
  if (fallbackPrice !== undefined) {
    return { ...item, price: fallbackPrice };
  }
  if (key && overrides[key] !== undefined) {
    return { ...item, price: overrides[key] };
  }
  return item;
};

export const ARTICLE_CATEGORY_OPTIONS = [
  { id: 'phuc-hoi-da', name: 'Phục hồi da nội thất' },
  { id: 'son-nhua', name: 'Sơn nhựa nội thất' },
  { id: 'doi-mau', name: 'Đổi màu khoang lái' },
  { id: 'garage', name: 'Cẩm nang Garage' },
  { id: 'dao-tao', name: 'Đào tạo nghề 3 tháng' },
  { id: 'vat-tu', name: 'Vật tư & Thiết bị' }
];

const ARTICLE_CATEGORY_NAME_MAP = ARTICLE_CATEGORY_OPTIONS.reduce((acc, item) => {
  acc[item.id] = item.name;
  return acc;
}, {});

export const PRODUCT_CATEGORY_OPTIONS = [
  { id: 'plastic', name: 'Sơn nhựa nội thất' },
  { id: 'leather', name: 'Phục hồi da nội thất' },
  { id: 'felt', name: 'Phục hồi nỉ' },
  { id: 'tools', name: 'Dụng cụ thi công' }
];

const CATEGORY_URL_SLUG_MAP = {
  plastic: 'son-nhua-noi-that',
  leather: 'phuc-hoi-da-noi-that',
  felt: 'phuc-hoi-ni',
  tools: 'dung-cu-thi-cong'
};

const URL_SLUG_TO_CATEGORY_ID = Object.entries(CATEGORY_URL_SLUG_MAP).reduce((acc, [id, slug]) => {
  acc[slug] = id;
  return acc;
}, {});

export const getCategorySlug = (categoryId) => {
  const cleaned = String(categoryId || '').trim();
  if (!cleaned || cleaned === 'all') return 'all';
  return CATEGORY_URL_SLUG_MAP[cleaned] || cleaned;
};

export const resolveCategoryFromUrl = (rawParam) => {
  const cleaned = String(rawParam || '').trim();
  if (!cleaned || cleaned === 'all') return 'all';
  const lower = cleaned.toLowerCase();
  if (URL_SLUG_TO_CATEGORY_ID[lower]) return URL_SLUG_TO_CATEGORY_ID[lower];
  return cleaned;
};

const LEGACY_CATEGORY_MAP = {
  care: 'leather',
  supplies: 'tools'
};

const CATEGORY_NAME_MAP = PRODUCT_CATEGORY_OPTIONS.reduce((acc, item) => {
  acc[item.id] = item.name;
  return acc;
}, {});

const slugifyCategoryId = (name = '') =>
  String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

const readCustomCategories = () => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_CATEGORIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && item.id && item.name)
      .map((item) => ({
        id: String(item.id).trim(),
        name: String(item.name).trim(),
        isCustom: true
      }));
  } catch {
    return [];
  }
};

const writeCustomCategories = (list) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_CATEGORIES, JSON.stringify(list));
  } catch {
    // ignore storage quota error
  }
  notifyProductsUpdated();
};

const readHiddenCategories = () => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HIDDEN_CATEGORIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((id) => String(id).trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
};

const writeHiddenCategories = (ids) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.HIDDEN_CATEGORIES, JSON.stringify([...new Set(ids)]));
  } catch {
    // ignore storage quota error
  }
  notifyProductsUpdated();
};

const getAllProductCategories = (productList = null) => {
  const hiddenSet = new Set(readHiddenCategories());
  const byId = new Map();
  PRODUCT_CATEGORY_OPTIONS.forEach((cat) => {
    if (!hiddenSet.has(cat.id)) {
      byId.set(cat.id, { id: cat.id, name: cat.name, isCustom: false });
    }
  });
  readCustomCategories().forEach((cat) => {
    if (!hiddenSet.has(cat.id) && !byId.has(cat.id)) {
      byId.set(cat.id, { id: cat.id, name: cat.name, isCustom: true });
    }
  });
  const list = Array.isArray(productList) ? productList : [];
  list.forEach((p) => {
    const cid = String(p?.category || '').trim();
    const cname = String(p?.categoryName || '').trim();
    if (cid && cid !== 'all' && !LEGACY_CATEGORY_MAP[cid] && !hiddenSet.has(cid) && !byId.has(cid)) {
      byId.set(cid, { id: cid, name: cname || cid, isCustom: true });
    }
  });
  return Array.from(byId.values());
};

const resolveCategoryId = (rawCategory) => {
  const cleaned = String(rawCategory || '').trim();
  if (!cleaned) return 'leather';
  if (LEGACY_CATEGORY_MAP[cleaned]) return LEGACY_CATEGORY_MAP[cleaned];
  if (CATEGORY_NAME_MAP[cleaned]) return cleaned;
  return cleaned;
};

const resolveCategoryName = (categoryId, fallbackName = '') => {
  if (CATEGORY_NAME_MAP[categoryId]) return CATEGORY_NAME_MAP[categoryId];
  const custom = readCustomCategories().find((c) => c.id === categoryId);
  if (custom) return custom.name;
  return String(fallbackName || '').trim() || categoryId || 'Phục hồi da nội thất';
};

const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('revox_admin_token') : null;
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const notifyProductsUpdated = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('revox:products-updated'));
  }
};

const notifyReviewsUpdated = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('revox:reviews-updated'));
  }
};

const notifyArticlesUpdated = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('revox:articles-updated'));
  }
};

const formatVietnameseDate = (date = new Date()) => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day} Tháng ${month}, ${year}`;
};

const readLocalArticles = () => {
  if (typeof window === 'undefined') return [...SEED_ARTICLES];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ARTICLES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn('[REVOX API] Failed to read stored articles:', err.message);
  }
  return [...SEED_ARTICLES];
};

const writeLocalArticles = (list) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(list));
    notifyArticlesUpdated();
  } catch (err) {
    console.error('[REVOX API] Failed to persist articles to localStorage:', err.message);
    throw new Error('Dung lượng lưu trữ trình duyệt đã đầy. Hãy chọn ảnh bìa nhẹ hơn hoặc dùng đường dẫn URL ảnh.');
  }
};

const normalizeArticlePayload = (payload, existing = null, existingList = []) => {
  const title = String(payload?.title ?? existing?.title ?? '').trim();
  const category = ARTICLE_CATEGORY_NAME_MAP[payload?.category]
    ? payload.category
    : (existing?.category || 'phuc-hoi-da');
  const categoryName = String(payload?.categoryName || ARTICLE_CATEGORY_NAME_MAP[category] || 'Phục hồi da nội thất').trim();

  const existingIds = new Set(existingList.map((a) => a.id));
  let id = existing?.id || String(payload?.id || '').trim() || slugify(payload?.slug || title) || `bai-viet-${Date.now()}`;
  if (!existing && existingIds.has(id)) {
    let suffix = 2;
    while (existingIds.has(`${id}-${suffix}`)) suffix += 1;
    id = `${id}-${suffix}`;
  }
  const slug = String(payload?.slug || existing?.slug || id).trim() || id;

  const rawAuthor = payload?.author || existing?.author || {};
  const author = {
    name: String(rawAuthor.name || 'Đội Kỹ Thuật REVOX').trim(),
    role: String(rawAuthor.role || 'Chuyên Gia Phục Hồi Nội Thất Ô Tô').trim(),
    avatar: String(rawAuthor.avatar || '/images/about/about-02.jpg').trim()
  };

  const rawToc = Array.isArray(payload?.toc)
    ? payload.toc
    : (Array.isArray(existing?.toc) ? existing.toc : []);
  const toc = rawToc
    .map((item) => ({
      id: String(item?.id || '').trim(),
      title: String(item?.title || '').trim()
    }))
    .filter((item) => item.id && item.title);

  return {
    ...(existing || {}),
    id,
    slug,
    title,
    category,
    categoryName,
    isFeatured: payload?.isFeatured !== undefined ? Boolean(payload.isFeatured) : Boolean(existing?.isFeatured),
    publishedAt: String(payload?.publishedAt ?? existing?.publishedAt ?? formatVietnameseDate()).trim() || formatVietnameseDate(),
    readTime: String(payload?.readTime ?? existing?.readTime ?? '5 phút đọc').trim() || '5 phút đọc',
    views: String(payload?.views ?? existing?.views ?? 'Mới đăng').trim() || 'Mới đăng',
    image: String(payload?.image ?? existing?.image ?? '/images/blog/blog-04.jpg').trim() || '/images/blog/blog-04.jpg',
    summary: String(payload?.summary ?? existing?.summary ?? '').trim(),
    author,
    toc,
    contentHtml: String(payload?.contentHtml ?? existing?.contentHtml ?? '').trim(),
    updatedAt: new Date().toISOString()
  };
};

const safeCacheReviews = (list) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(list));
  } catch {
    try {
      const lightList = list.map((r) => ({
        ...r,
        media: Array.isArray(r.media) ? r.media.filter((m) => m.type !== 'video') : []
      }));
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(lightList));
    } catch {
      // ignore if still full
    }
  }
};

const slugify = (text = '') =>
  String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const getProductSlug = (product) => {
  if (!product) return '';
  const fromName = slugify(product.name || '');
  if (fromName) return fromName;
  return String(product.id || product._id || '').trim();
};

export const findProductByParam = (products, param) => {
  if (!Array.isArray(products) || !products.length || !param) return null;
  const raw = String(param).trim();
  const decoded = (() => {
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  })();
  const lower = decoded.toLowerCase();
  return (
    products.find((p) => p.id === decoded || p._id === decoded) ||
    products.find((p) => getProductSlug(p) === lower) ||
    products.find((p) => String(p.id || '').toLowerCase() === lower) ||
    null
  );
};

const generateUniqueProductId = (code, name, existingList) => {
  const existingIds = new Set(existingList.map((p) => p.id));
  const base = slugify(name || code) || `revox-${Date.now()}`;
  let candidate = base;
  let suffix = 2;
  while (existingIds.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return candidate;
};

const normalizeImagesList = (item) => {
  if (Array.isArray(item?.images) && item.images.length > 0) {
    return [...new Set(item.images.map((u) => String(u || '').trim()).filter(Boolean))];
  }
  const single = String(item?.imageUrl || item?.image || '').trim();
  return single ? [single] : [];
};

const META_COLOR_PREFIX = '__REVOX_COLOR__:';
const META_SPECS_PREFIX = '__REVOX_SPECS__:';
const META_NOTES_PREFIX = '__REVOX_NOTES__:';
const META_CAT_PREFIX = '__REVOX_CAT__:';

const isMetaFeature = (line) =>
  typeof line === 'string' &&
  (line.startsWith(META_COLOR_PREFIX) ||
    line.startsWith(META_SPECS_PREFIX) ||
    line.startsWith(META_NOTES_PREFIX) ||
    line.startsWith(META_CAT_PREFIX));

const unpackProductMeta = (item) => {
  const rawFeatures = Array.isArray(item?.features) ? item.features : [];
  let metaColor;
  let metaSpecs = '';
  let metaNotes = '';
  let metaCategoryId = '';
  let metaCategoryName = '';
  const cleanFeatures = [];

  for (const entry of rawFeatures) {
    const str = String(entry ?? '');
    if (str.startsWith(META_COLOR_PREFIX)) {
      const val = str.slice(META_COLOR_PREFIX.length).trim();
      metaColor = val === '1' || val === 'true';
    } else if (str.startsWith(META_SPECS_PREFIX)) {
      metaSpecs = str.slice(META_SPECS_PREFIX.length);
    } else if (str.startsWith(META_NOTES_PREFIX)) {
      metaNotes = str.slice(META_NOTES_PREFIX.length);
    } else if (str.startsWith(META_CAT_PREFIX)) {
      const rawCat = str.slice(META_CAT_PREFIX.length);
      const sepIdx = rawCat.indexOf('|');
      if (sepIdx > 0) {
        metaCategoryId = rawCat.slice(0, sepIdx).trim();
        metaCategoryName = rawCat.slice(sepIdx + 1).trim();
      } else if (rawCat.trim()) {
        metaCategoryId = rawCat.trim();
      }
    } else if (str.trim()) {
      cleanFeatures.push(str.trim());
    }
  }

  const baseSpecs = item?.specifications && typeof item.specifications === 'object' ? item.specifications : {};
  const resolvedColor =
    typeof metaColor === 'boolean'
      ? metaColor
      : typeof item?.hasColorPalette === 'boolean'
      ? item.hasColorPalette
      : typeof baseSpecs.hasColorPalette === 'boolean'
      ? baseSpecs.hasColorPalette
      : undefined;
  const resolvedSummary = metaSpecs || String(baseSpecs.summary || '').trim();
  const resolvedNotes = metaNotes || String(baseSpecs.notes || item?.notes || '').trim();

  return {
    cleanFeatures,
    hasColorPalette: resolvedColor,
    notes: resolvedNotes,
    metaCategoryId,
    metaCategoryName,
    specifications: {
      ...baseSpecs,
      summary: resolvedSummary,
      notes: resolvedNotes,
      ...(typeof resolvedColor === 'boolean' ? { hasColorPalette: resolvedColor } : {})
    }
  };
};

const normalizeCategoryOnItem = (item) => {
  const unpacked = unpackProductMeta(item);
  const category = resolveCategoryId(unpacked.metaCategoryId || item?.category);
  const categoryName = resolveCategoryName(category, unpacked.metaCategoryName || item?.categoryName);
  const images = normalizeImagesList(item);
  const parsedPrice = Number(String(item?.price ?? 0).replace(/[^\d.]/g, ''));
  const price = Number.isFinite(parsedPrice) && parsedPrice > 0 ? Math.round(parsedPrice) : 0;
  return {
    ...item,
    price,
    category,
    categoryName,
    images,
    imageUrl: images[0] || item?.imageUrl || '',
    features: unpacked.cleanFeatures,
    notes: unpacked.notes,
    ...(typeof unpacked.hasColorPalette === 'boolean' ? { hasColorPalette: unpacked.hasColorPalette } : {}),
    specifications: unpacked.specifications
  };
};

const readLocalProducts = () => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    // Dọn dẹp cache cũ chứa dữ liệu tĩnh (nếu có)
    if (localStorage.getItem(LEGACY_PRODUCTS_KEY)) {
      localStorage.removeItem(LEGACY_PRODUCTS_KEY);
    }
    const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeCategoryOnItem);
      }
    }
  } catch (err) {
    console.warn('[REVOX API] Failed to read stored products:', err.message);
  }
  return [];
};

const writeLocalProducts = (list) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(list));
    notifyProductsUpdated();
  } catch (err) {
    console.error('[REVOX API] Failed to persist products to localStorage:', err.message);
    throw new Error('Dung lượng lưu trữ trình duyệt đã đầy. Hãy chọn ảnh nhẹ hơn hoặc dùng đường dẫn URL ảnh.');
  }
};

const normalizeProductPayload = (payload, existing = null, existingList = []) => {
  const category = resolveCategoryId(payload.category ?? existing?.category);
  const code = (payload.code ?? existing?.code ?? '').trim();
  const name = (payload.name ?? existing?.name ?? '').trim();
  const id = existing?.id || payload.id || generateUniqueProductId(code, name, existingList);

  const rawFeatures = payload.features ?? existing?.features ?? [];
  const baseFeatures = (Array.isArray(rawFeatures)
    ? rawFeatures.map((f) => String(f).trim()).filter(Boolean)
    : String(rawFeatures)
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean)
  ).filter((line) => !isMetaFeature(line));

  const specs = payload.specifications || existing?.specifications || {};
  const resolvedHasColorPalette =
    typeof payload.hasColorPalette === 'boolean'
      ? payload.hasColorPalette
      : typeof specs.hasColorPalette === 'boolean'
      ? specs.hasColorPalette
      : typeof existing?.hasColorPalette === 'boolean'
      ? existing.hasColorPalette
      : existing?.specifications?.hasColorPalette;
  const resolvedSummary = (specs.summary ?? existing?.specifications?.summary ?? '').trim();
  const resolvedNotes = (payload.notes ?? specs.notes ?? existing?.notes ?? existing?.specifications?.notes ?? '').trim();

  const resolvedCategoryName = resolveCategoryName(category, payload.categoryName ?? existing?.categoryName);

  // Pack extended fields into features[] so backend MongoDB schema persists them reliably
  const features = [...baseFeatures];
  if (typeof resolvedHasColorPalette === 'boolean') {
    features.push(`${META_COLOR_PREFIX}${resolvedHasColorPalette ? '1' : '0'}`);
  }
  if (resolvedSummary) {
    features.push(`${META_SPECS_PREFIX}${resolvedSummary}`);
  }
  if (resolvedNotes) {
    features.push(`${META_NOTES_PREFIX}${resolvedNotes}`);
  }
  if (!CATEGORY_NAME_MAP[category]) {
    features.push(`${META_CAT_PREFIX}${category}|${resolvedCategoryName}`);
  }

  let images;
  if (Array.isArray(payload.images)) {
    images = [...new Set(payload.images.map((u) => String(u || '').trim()).filter(Boolean))];
  } else if (payload.imageUrl !== undefined) {
    const single = String(payload.imageUrl || '').trim();
    const prevRest = Array.isArray(existing?.images) ? existing.images.slice(1) : [];
    images = single ? [...new Set([single, ...prevRest])] : [];
  } else {
    images = normalizeImagesList(existing);
  }

  const rawPrice = payload.price !== undefined ? payload.price : existing?.price;
  const parsedPrice = Number(String(rawPrice ?? 0).replace(/[^\d.]/g, ''));
  const price = Number.isFinite(parsedPrice) && parsedPrice > 0 ? Math.round(parsedPrice) : 0;

  return {
    ...(existing || {}),
    id,
    code: code || id.toUpperCase(),
    name: name || 'Sản phẩm REVOX mới',
    price,
    category,
    categoryName: resolvedCategoryName,
    surfaceType: (payload.surfaceType ?? existing?.surfaceType ?? 'Nội thất ô tô').trim(),
    summary: (payload.summary ?? existing?.summary ?? '').trim(),
    description: (payload.description ?? existing?.description ?? payload.summary ?? '').trim(),
    features,
    application: (payload.application ?? existing?.application ?? '').trim(),
    notes: resolvedNotes,
    ...(typeof resolvedHasColorPalette === 'boolean' ? { hasColorPalette: resolvedHasColorPalette } : {}),
    specifications: {
      summary: resolvedSummary,
      notes: resolvedNotes,
      capacity: (specs.capacity ?? '').trim(),
      base: (specs.base ?? '').trim(),
      coverage: (specs.coverage ?? '').trim(),
      cureTime: (specs.cureTime ?? '').trim(),
      storage: (specs.storage ?? '').trim(),
      ...(typeof resolvedHasColorPalette === 'boolean' ? { hasColorPalette: resolvedHasColorPalette } : {})
    },
    images,
    imageUrl: images[0] || '',
    isFeatured: Boolean(payload.isFeatured ?? existing?.isFeatured ?? false),
    updatedAt: new Date().toISOString()
  };
};

export const apiService = {
  /**
   * 1. Gửi yêu cầu tư vấn nhanh (Popup / Hero)
   */
  async submitConsultation(payload) {
    try {
      const res = await fetch(`${API_BASE}/consultations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        return data;
      }
    } catch (err) {
      console.warn('[REVOX API] Backend offline, fallback to localStorage:', err.message);
    }

    // Fallback localStorage
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.CONSULTATIONS) || "[]");
    const record = {
      id: "CNS-" + Date.now(),
      createdAt: new Date().toISOString(),
      status: "pending",
      ...payload
    };
    existing.unshift(record);
    localStorage.setItem(STORAGE_KEYS.CONSULTATIONS, JSON.stringify(existing));
    return {
      success: true,
      message: "Yêu cầu tư vấn của bạn đã được tiếp nhận thành công. Chuyên viên REVOX sẽ liên hệ lại trong vòng 15 phút!",
      data: record
    };
  },

  /**
   * Lấy danh sách yêu cầu tư vấn (dành cho Admin)
   */
  async getConsultations(status = '') {
    try {
      const url = status ? `${API_BASE}/consultations?status=${status}` : `${API_BASE}/consultations`;
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        return json.data || [];
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback getConsultations to localStorage');
    }
    const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.CONSULTATIONS) || "[]");
    return status ? local.filter(i => i.status === status) : local;
  },

  /**
   * Cập nhật trạng thái xử lý yêu cầu tư vấn
   */
  async updateConsultationStatus(id, status, adminNotes = '') {
    try {
      const res = await fetch(`${API_BASE}/consultations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes })
      });
      if (res.ok) return await res.json();
    } catch (err) {
      console.warn('[REVOX API] Fallback update to localStorage');
    }
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.CONSULTATIONS) || "[]");
    const idx = existing.findIndex(i => i.id === id);
    if (idx !== -1) {
      existing[idx].status = status;
      if (adminNotes) existing[idx].adminNotes = adminNotes;
      localStorage.setItem(STORAGE_KEYS.CONSULTATIONS, JSON.stringify(existing));
    }
    return { success: true };
  },

  /**
   * Xóa yêu cầu tư vấn (dành cho Admin)
   */
  async deleteConsultation(id) {
    try {
      const res = await fetch(`${API_BASE}/consultations/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) return await res.json();
    } catch (err) {
      console.warn('[REVOX API] Fallback deleteConsultation to localStorage');
    }
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.CONSULTATIONS) || "[]");
    const filtered = existing.filter((i) => i.id !== id && i._id !== id);
    localStorage.setItem(STORAGE_KEYS.CONSULTATIONS, JSON.stringify(filtered));
    return { success: true };
  },

  /**
   * 2. Gửi yêu cầu báo giá chuyên sâu
   */
  async submitQuoteRequest(payload) {
    try {
      const res = await fetch(`${API_BASE}/quotes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('[REVOX API] Backend offline, fallback to localStorage:', err.message);
    }

    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUOTES) || "[]");
    const record = {
      id: "QUO-" + Date.now(),
      createdAt: new Date().toISOString(),
      status: "pending",
      ...payload
    };
    existing.unshift(record);
    localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify(existing));
    return {
      success: true,
      message: "Hệ thống REVOX đã ghi nhận yêu cầu báo giá của bạn. Bảng báo giá chi tiết sẽ được gửi qua Zalo/Email trong 15 phút!",
      data: record
    };
  },

  /**
   * Lấy danh sách báo giá / đơn hàng giỏ hàng (dành cho Admin)
   */
  async getQuotes(status = '') {
    try {
      const url = status ? `${API_BASE}/quotes?status=${status}` : `${API_BASE}/quotes`;
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        const list = Array.isArray(json.data) ? json.data : [];
        try {
          localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify(list));
        } catch {
          // ignore
        }
        return list;
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback getQuotes');
    }
    const local = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUOTES) || "[]");
    return status ? local.filter(i => i.status === status) : local;
  },

  /**
   * Cập nhật trạng thái đơn hàng / báo giá (Admin)
   */
  async updateQuoteStatus(id, status) {
    try {
      const res = await fetch(`${API_BASE}/quotes/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const json = await res.json();
        return { success: true, data: json.data };
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback updateQuoteStatus:', err.message);
    }
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUOTES) || "[]");
    const updated = existing.map((q) => ((q.id === id || q._id === id) ? { ...q, status } : q));
    localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify(updated));
    return { success: true };
  },

  /**
   * Xóa đơn hàng / báo giá (Admin)
   */
  async deleteQuote(id) {
    try {
      const res = await fetch(`${API_BASE}/quotes/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) return { success: true };
    } catch (err) {
      console.warn('[REVOX API] Fallback deleteQuote:', err.message);
    }
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUOTES) || "[]");
    const filtered = existing.filter((q) => q.id !== id && q._id !== id);
    localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify(filtered));
    return { success: true };
  },

  /**
   * 3. Gửi form liên hệ từ trang Liên Hệ
   */
  async submitContact(payload) {
    try {
      const res = await fetch(`${API_BASE}/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback contact');
    }

    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.CONTACTS) || "[]");
    const record = {
      id: "CNT-" + Date.now(),
      createdAt: new Date().toISOString(),
      ...payload
    };
    existing.unshift(record);
    localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(existing));
    return {
      success: true,
      message: "Cảm ơn bạn đã gửi tin nhắn. REVOX sẽ phản hồi sớm nhất có thể!",
      data: record
    };
  },

  /**
   * 4. Đăng ký nhận tin tức & tài liệu kỹ thuật
   */
  async subscribeNewsletter(email) {
    try {
      const res = await fetch(`${API_BASE}/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback newsletter');
    }

    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.NEWSLETTER) || "[]");
    if (existing.includes(email)) {
      return { success: true, message: "Email này đã được đăng ký nhận bản tin REVOX trước đó." };
    }
    existing.push(email);
    localStorage.setItem(STORAGE_KEYS.NEWSLETTER, JSON.stringify(existing));
    return { success: true, message: "Đăng ký thành công! REVOX đã gửi tài liệu kỹ thuật vào hòm thư của bạn." };
  },

  /**
   * 5. Lấy số liệu thống kê Admin
   */
  async getAdminStats() {
    try {
      const res = await fetch(`${API_BASE}/admin/stats`);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback admin stats');
    }
    return {
      totalConsultations: 0,
      pendingConsultations: 0,
      totalQuotes: 0,
      pendingQuotes: 0,
      recentActivity: []
    };
  },

  /**
   * 6. Đăng nhập Quản trị viên
   */
  async login(email, password) {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('revox_admin_token', data.token);
        localStorage.setItem('revox_admin_user', JSON.stringify(data.user));
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('revox:auth-changed'));
        }
        return data;
      }
      return data;
    } catch (err) {
      console.warn('[REVOX API] Backend offline, login unavailable');
      return { success: false, error: 'Không thể kết nối đến máy chủ backend.' };
    }
  },

  /**
   * 7. Đăng ký tài khoản Quản trị viên
   */
  async register(email, password, fullName) {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, fullName })
      });
      return await res.json();
    } catch (err) {
      return { success: false, error: 'Không thể kết nối đến máy chủ backend.' };
    }
  },

  getCurrentUser() {
    try {
      const raw = localStorage.getItem('revox_admin_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  logout() {
    localStorage.removeItem('revox_admin_token');
    localStorage.removeItem('revox_admin_user');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('revox:auth-changed'));
    }
  },

  /**
   * 8. Quản lý sản phẩm (CRUD) - Kết nối REST API & tự động fallback localStorage
   */
  getProductsSync() {
    return readLocalProducts();
  },

  getProductCategoryOptions(productList = null) {
    const list = Array.isArray(productList) ? productList : readLocalProducts();
    return getAllProductCategories(list);
  },

  addCustomProductCategory(name) {
    const cleanName = String(name || '').normalize('NFC').trim();
    if (!cleanName) {
      throw new Error('Vui lòng nhập tên danh mục sản phẩm.');
    }
    const baseSlug = slugifyCategoryId(cleanName) || `nhom-${Date.now()}`;
    const hidden = readHiddenCategories();
    const defaultMatch = PRODUCT_CATEGORY_OPTIONS.find(
      (c) => c.name.toLowerCase() === cleanName.toLowerCase() || c.id === baseSlug
    );
    if (defaultMatch && hidden.includes(defaultMatch.id)) {
      writeHiddenCategories(hidden.filter((id) => id !== defaultMatch.id));
      return { id: defaultMatch.id, name: defaultMatch.name, isCustom: false };
    }
    const existingAll = getAllProductCategories(readLocalProducts());
    const dupByName = existingAll.find(
      (c) => c.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (dupByName) {
      return dupByName;
    }
    let id = baseSlug;
    let suffix = 2;
    while (existingAll.some((c) => c.id === id)) {
      id = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    if (hidden.includes(id)) {
      writeHiddenCategories(hidden.filter((hid) => hid !== id));
    }
    const newCat = { id, name: cleanName, isCustom: true };
    const nextCustom = [...readCustomCategories().filter((c) => c.id !== id), newCat];
    writeCustomCategories(nextCustom);
    return newCat;
  },

  deleteProductCategory(categoryId) {
    const targetId = String(categoryId || '').trim();
    if (!targetId) return false;
    const allCurrent = getAllProductCategories(readLocalProducts());
    if (allCurrent.length <= 1) {
      throw new Error('Cần giữ lại ít nhất 1 danh mục sản phẩm.');
    }
    const nextCustom = readCustomCategories().filter((c) => c.id !== targetId);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEYS.CUSTOM_CATEGORIES, JSON.stringify(nextCustom));
      } catch {
        // ignore
      }
    }
    const hidden = readHiddenCategories();
    if (!hidden.includes(targetId)) {
      writeHiddenCategories([...hidden, targetId]);
    } else {
      notifyProductsUpdated();
    }
    return true;
  },

  getDynamicCategories(productList = null) {
    const list = Array.isArray(productList) ? productList : readLocalProducts();
    const allCats = getAllProductCategories(list);
    return [
      { id: 'all', name: 'Tất cả sản phẩm', count: list.length },
      ...allCats.map((cat) => ({
        id: cat.id,
        name: cat.name,
        isCustom: Boolean(cat.isCustom),
        count: list.filter((p) => resolveCategoryId(p.category) === cat.id).length
      }))
    ];
  },

  async getProducts() {
    try {
      const res = await fetch(`${API_BASE}/products`);
      if (res.ok) {
        const json = await res.json();
        const remoteList = Array.isArray(json) ? json : (Array.isArray(json.data) ? json.data : null);
        if (remoteList !== null) {
          const normalizedList = remoteList.map((item) => normalizeCategoryOnItem(mergeRemotePrice(item)));
          try {
            localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(normalizedList));
          } catch {
            // ignore cache quota error
          }
          notifyProductsUpdated();
          return normalizedList;
        }
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback getProducts to localStorage:', err.message);
    }
    return readLocalProducts();
  },

  async createProduct(payload) {
    const current = readLocalProducts();
    const newProduct = normalizeProductPayload(payload, null, current);

    try {
      let res = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newProduct)
      });
      if (!res.ok && !CATEGORY_NAME_MAP[newProduct.category]) {
        res = await fetch(`${API_BASE}/products`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ ...newProduct, category: 'leather' })
        });
      }
      if (res.ok) {
        const json = await res.json();
        const rawCreated = json.data || newProduct;
        const created = normalizeCategoryOnItem(mergeRemotePrice(rawCreated, newProduct.price));
        savePriceOverride(created.id, created.price);
        const nextList = [created, ...current.filter((p) => p.id !== created.id)];
        writeLocalProducts(nextList);
        return { success: true, source: 'api', data: created };
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback createProduct to localStorage:', err.message);
    }

    savePriceOverride(newProduct.id, newProduct.price);
    const nextList = [newProduct, ...current];
    writeLocalProducts(nextList);
    return { success: true, source: 'local', data: newProduct };
  },

  async updateProduct(id, payload) {
    const current = readLocalProducts();
    const existing = current.find((p) => p.id === id || p._id === id);
    const updatedProduct = normalizeProductPayload(payload, existing || { id }, current);

    try {
      let res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedProduct)
      });
      if (!res.ok && !CATEGORY_NAME_MAP[updatedProduct.category]) {
        res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify({ ...updatedProduct, category: 'leather' })
        });
      }
      if (res.ok) {
        const json = await res.json();
        const rawSaved = json.data || updatedProduct;
        const saved = normalizeCategoryOnItem(mergeRemotePrice(rawSaved, updatedProduct.price));
        savePriceOverride(saved.id || id, saved.price);
        const nextList = current.map((p) => (p.id === id || p._id === id) ? saved : p);
        writeLocalProducts(nextList);
        return { success: true, source: 'api', data: saved };
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback updateProduct to localStorage:', err.message);
    }

    savePriceOverride(updatedProduct.id || id, updatedProduct.price);
    const nextList = current.map((p) => (p.id === id || p._id === id) ? updatedProduct : p);
    writeLocalProducts(nextList);
    return { success: true, source: 'local', data: updatedProduct };
  },

  async deleteProduct(id) {
    const current = readLocalProducts();
    let syncedApi = false;

    try {
      const res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) syncedApi = true;
    } catch (err) {
      console.warn('[REVOX API] Fallback deleteProduct to localStorage:', err.message);
    }

    const nextList = current.filter((p) => p.id !== id && p._id !== id);
    writeLocalProducts(nextList);
    return { success: true, source: syncedApi ? 'api' : 'local', data: nextList };
  },

  /**
   * 9. Đánh giá từ khách hàng & đối tác (Công khai - bất kỳ ai cũng gửi được)
   */
  getReviewsSync() {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.REVIEWS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  async getReviews() {
    try {
      const res = await fetch(`${API_BASE}/reviews`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        const remoteList = Array.isArray(json) ? json : (Array.isArray(json.data) ? json.data : null);
        if (remoteList !== null) {
          safeCacheReviews(remoteList);
          return remoteList;
        }
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback getReviews to localStorage:', err.message);
    }
    return this.getReviewsSync();
  },

  async submitReview(payload) {
    const cleanMedia = Array.isArray(payload?.media)
      ? payload.media
          .slice(0, 6)
          .map((item) => {
            if (!item || !item.url) return null;
            return {
              type: item.type === 'video' ? 'video' : 'image',
              url: String(item.url)
            };
          })
          .filter(Boolean)
      : [];

    const cleanReview = {
      id: `REV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      author: String(payload?.author || '').trim(),
      role: String(payload?.role || '').trim() || 'Khách hàng REVOX',
      carTagged: String(payload?.carTagged || '').trim() || 'Khách hàng REVOX',
      rating: Math.min(5, Math.max(1, Math.round(Number(payload?.rating) || 5))),
      quote: String(payload?.quote || '').trim(),
      media: cleanMedia,
      createdAt: new Date().toISOString()
    };

    const currentLocal = this.getReviewsSync();
    try {
      const res = await fetch(`${API_BASE}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cleanReview)
      });
      if (res.ok) {
        const json = await res.json();
        const saved = json.data || cleanReview;
        const nextList = [saved, ...currentLocal.filter((r) => r.id !== saved.id && r._id !== saved._id)];
        safeCacheReviews(nextList);
        notifyReviewsUpdated();
        return { success: true, source: 'api', data: saved, message: json.message || 'Cảm ơn bạn đã gửi đánh giá!' };
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback submitReview to localStorage:', err.message);
    }

    const nextList = [cleanReview, ...currentLocal];
    safeCacheReviews(nextList);
    notifyReviewsUpdated();
    return {
      success: true,
      source: 'local',
      data: cleanReview,
      message: 'Cảm ơn bạn đã gửi đánh giá cho REVOX!'
    };
  },

  async deleteReview(id) {
    const currentLocal = this.getReviewsSync();
    let syncedApi = false;

    try {
      const res = await fetch(`${API_BASE}/reviews/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) syncedApi = true;
    } catch (err) {
      console.warn('[REVOX API] Fallback deleteReview to localStorage:', err.message);
    }

    const nextList = currentLocal.filter((r) => r.id !== id && r._id !== id);
    safeCacheReviews(nextList);
    notifyReviewsUpdated();
    return { success: true, source: syncedApi ? 'api' : 'local', data: nextList };
  },

  /**
   * 10. Quản lý bài viết Blog / Kiến thức (Admin CRUD + Live Sync)
   */
  getArticlesSync() {
    return readLocalArticles();
  },

  async getArticles() {
    try {
      const res = await fetch(`${API_BASE}/articles`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        const remoteList = Array.isArray(json) ? json : (Array.isArray(json.data) ? json.data : null);
        if (remoteList && remoteList.length > 0) {
          writeLocalArticles(remoteList);
          return remoteList;
        }
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback getArticles to localStorage:', err.message);
    }
    return readLocalArticles();
  },

  async createArticle(payload) {
    const current = readLocalArticles();
    const newArticle = normalizeArticlePayload(payload, null, current);

    try {
      const res = await fetch(`${API_BASE}/articles`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newArticle)
      });
      if (res.ok) {
        const json = await res.json();
        const saved = json.data || newArticle;
        const nextList = [saved, ...current.filter((a) => a.id !== saved.id && a._id !== saved._id)];
        writeLocalArticles(nextList);
        return { success: true, source: 'api', data: saved };
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback createArticle to localStorage:', err.message);
    }

    const nextList = [newArticle, ...current];
    writeLocalArticles(nextList);
    return { success: true, source: 'local', data: newArticle };
  },

  async updateArticle(id, payload) {
    const current = readLocalArticles();
    const existing = current.find((a) => a.id === id || a._id === id || a.slug === id);
    const updatedArticle = normalizeArticlePayload(payload, existing || { id }, current);

    try {
      const res = await fetch(`${API_BASE}/articles/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedArticle)
      });
      if (res.ok) {
        const json = await res.json();
        const saved = json.data || updatedArticle;
        const nextList = current.map((a) => (a.id === id || a._id === id || a.slug === id) ? saved : a);
        writeLocalArticles(nextList);
        return { success: true, source: 'api', data: saved };
      }
    } catch (err) {
      console.warn('[REVOX API] Fallback updateArticle to localStorage:', err.message);
    }

    const nextList = current.map((a) => (a.id === id || a._id === id || a.slug === id) ? updatedArticle : a);
    writeLocalArticles(nextList);
    return { success: true, source: 'local', data: updatedArticle };
  },

  async deleteArticle(id) {
    const current = readLocalArticles();
    let syncedApi = false;

    try {
      const res = await fetch(`${API_BASE}/articles/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) syncedApi = true;
    } catch (err) {
      console.warn('[REVOX API] Fallback deleteArticle to localStorage:', err.message);
    }

    const nextList = current.filter((a) => a.id !== id && a._id !== id && a.slug !== id);
    writeLocalArticles(nextList);
    return { success: true, source: syncedApi ? 'api' : 'local', data: nextList };
  }
};
