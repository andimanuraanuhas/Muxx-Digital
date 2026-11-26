import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
} from './supabaseRecords';

const BRANDS_COLLECTION = 'brands';
const LOCAL_STORAGE_KEY = 'muxx_brands';

// Initial realistic brand logos seed with clean SVG emblems/wordmarks
export const DEFAULT_BRANDS = [
  {
    id: 'brand-1',
    name: 'Apex Tech Inc.',
    logoUrl: '',
    logoText: 'APEX TECH',
    symbol: '▲',
    color: '#a855f7',
    active: true
  },
  {
    id: 'brand-2',
    name: 'Velvet Streetwear',
    logoUrl: '',
    logoText: 'VELVET',
    symbol: '✦',
    color: '#22d3ee',
    active: true
  },
  {
    id: 'brand-3',
    name: 'CloudFlow Lanka',
    logoUrl: '',
    logoText: 'CLOUDFLOW',
    symbol: '☁',
    color: '#34d399',
    active: true
  },
  {
    id: 'brand-4',
    name: 'Pulse Gym',
    logoUrl: '',
    logoText: 'PULSE',
    symbol: '⚡',
    color: '#f472b6',
    active: true
  },
  {
    id: 'brand-5',
    name: 'Oasis Luxury Drinks',
    logoUrl: '',
    logoText: 'OASIS',
    symbol: '◈',
    color: '#fb923c',
    active: true
  },
  {
    id: 'brand-6',
    name: 'TechVision LK',
    logoUrl: '',
    logoText: 'TECHVISION',
    symbol: '◉',
    color: '#60a5fa',
    active: true
  },
  {
    id: 'brand-7',
    name: 'Aura Colombo',
    logoUrl: '',
    logoText: 'AURA',
    symbol: '❖',
    color: '#c084fc',
    active: true
  },
  {
    id: 'brand-8',
    name: 'EcoLanka Naturals',
    logoUrl: '',
    logoText: 'ECOLANKA',
    symbol: '✿',
    color: '#34d399',
    active: true
  }
];

// Fetch active brand logos for public Website Marquee
export async function getActiveBrands() {
  try {
    const list = await listRecords(BRANDS_COLLECTION);
    if (list.length) {
      return list.filter(b => b.active !== false);
    }
  } catch (err) {
    console.warn('Supabase brands fetch error, fallback to localStorage:', err.message);
  }

  try {
    const local = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      return parsed.filter(b => b.active !== false);
    }
  } catch (e) {}

  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_BRANDS));
  return DEFAULT_BRANDS;
}

// Fetch all brands (for Admin Management)
export async function getAllBrands() {
  try {
    const list = await listRecords(BRANDS_COLLECTION);
    if (list.length) return list;
  } catch (err) {
    console.warn('Supabase getAllBrands error:', err.message);
  }

  try {
    const local = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (local) {
      return JSON.parse(local);
    }
  } catch (e) {}

  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_BRANDS));
  return DEFAULT_BRANDS;
}

// Add new brand logo
export async function createBrand(brandData) {
  const payload = {
    name: brandData.name,
    logoUrl: brandData.logoUrl || '',
    logoText: brandData.logoText || (brandData.name ? brandData.name.toUpperCase() : 'BRAND'),
    symbol: brandData.symbol || '✦',
    color: brandData.color || '#a855f7',
    active: brandData.active ?? true,
    createdAt: new Date().toISOString()
  };

  const savedBrand = await createRecord(BRANDS_COLLECTION, payload);
  payload.id = savedBrand.id;

  try {
    const all = await getAllBrands();
    const updated = [payload, ...all.filter(b => b.id !== payload.id)];
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {}

  return payload;
}

// Update brand
export async function updateBrand(id, updates) {
  await updateRecord(BRANDS_COLLECTION, id, updates);

  try {
    const all = await getAllBrands();
    const updated = all.map(b => b.id === id ? { ...b, ...updates } : b);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {}
}

// Delete brand
export async function deleteBrand(id) {
  await deleteRecord(BRANDS_COLLECTION, id);

  try {
    const all = await getAllBrands();
    const updated = all.filter(b => b.id !== id);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {}
}
