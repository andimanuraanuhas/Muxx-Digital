import { getSupabase } from '../supabase';
import {
  createRecord,
  deleteRecord,
  listRecords,
  subscribeToRecords,
  updateRecord,
} from './supabaseRecords';
import { getPrivateFileUrl } from './supabaseStorage';

const PACKAGES_COLLECTION = 'packages';
const SERVICES_COLLECTION = 'pricing_services';
const ORDERS_COLLECTION = 'package_orders';

const LOCAL_PACKAGES_KEY = 'muxx_packages';
const LOCAL_SERVICES_KEY = 'muxx_pricing_services';
const LOCAL_SERVICES_VERSION_KEY = 'muxx_pricing_services_version';
const SERVICES_RATE_CARD_VERSION = '2026-11-categories';
const LOCAL_ORDERS_KEY = 'muxx_package_orders';

// The 3 Monthly Teacher Plans extracted from your flyer designs
export const DEFAULT_PACKAGES = [
  {
    id: 'pkg-1',
    planId: 'PACKAGE 01',
    name: 'Basic Package',
    category: 'Teacher Plans',
    badge: 'Starter Choice',
    price: 6500,
    currency: 'LKR',
    period: 'Monthly Subscription',
    colorTheme: 'blue',
    accentColor: '#38bdf8',
    features: [
      { label: 'Post Designs', value: '4 Posts' },
      { label: 'Tute Cover Pages', value: '2 Covers' },
      { label: 'High Resolution Formats', value: 'PNG & Print PDF' },
      { label: 'Revision Cycles', value: '2 Included' },
      { label: 'Direct WhatsApp Support', value: 'Yes' }
    ],
    highlight: false,
    active: true
  },
  {
    id: 'pkg-2',
    planId: 'PACKAGE 02',
    name: 'Popular Package',
    category: 'Teacher Plans',
    badge: 'Most Popular',
    price: 8500,
    currency: 'LKR',
    period: 'Monthly Subscription',
    colorTheme: 'purple',
    accentColor: '#c084fc',
    features: [
      { label: 'Post Designs', value: '6 Posts' },
      { label: 'Tute Cover Pages', value: '2 Covers' },
      { label: 'Story & Status Resizes', value: 'Included' },
      { label: 'High Resolution Formats', value: 'PNG & Print PDF' },
      { label: 'Priority Revision Cycles', value: '3 Included' },
      { label: 'Dedicated Graphic Designer', value: 'Yes' }
    ],
    highlight: true,
    active: true
  },
  {
    id: 'pkg-3',
    planId: 'PACKAGE 03',
    name: 'Professional Package',
    category: 'Teacher Plans',
    badge: 'Pro Tier',
    price: 10500,
    currency: 'LKR',
    period: 'Monthly Subscription',
    colorTheme: 'red',
    accentColor: '#ef4444',
    features: [
      { label: 'Post Designs', value: '8 Posts' },
      { label: 'Tute Cover Pages', value: '3 Covers' },
      { label: 'Social Media Banner / Header', value: '1 Included' },
      { label: 'Story & Status Resizes', value: 'Included' },
      { label: 'Fast 24-48h Delivery', value: 'Guaranteed' },
      { label: 'Unlimited Revisions', value: 'Included' }
    ],
    highlight: false,
    active: true
  }
];

// Individual Services Pricing (Can be bought standalone or added to Cart)
export const DEFAULT_INDIVIDUAL_SERVICES = [
  {
    id: 'srv-instagram-reel',
    name: 'Instagram Reel',
    category: 'Video',
    price: 3000,
    currency: 'LKR',
    deliveryTime: '48 Hours',
    description: '45 sec video reel for Instagram.',
    icon: 'Video',
    popular: true,
    active: true
  },
  {
    id: 'srv-instagram-post',
    name: 'Instagram Post',
    category: 'Flyers',
    price: 1500,
    currency: 'LKR',
    deliveryTime: '24 Hours',
    description: 'Custom Instagram post design.',
    icon: 'Palette',
    popular: false,
    active: true
  },
  {
    id: 'srv-instagram-carousel',
    name: 'Instagram Carousel',
    category: 'Flyers',
    price: 2500,
    currency: 'LKR',
    deliveryTime: '48 Hours',
    description: 'Multi-slide Instagram carousel design.',
    icon: 'Layout',
    popular: false,
    active: true
  },
  {
    id: 'srv-logo',
    name: 'Logo Design',
    category: 'Logo & Branding',
    price: 5000,
    currency: 'LKR',
    deliveryTime: '3-5 Days',
    description: 'Custom logo design with final production-ready files.',
    icon: 'Sparkles',
    popular: true,
    active: true
  },
  {
    id: 'srv-brand-kit',
    name: 'Brand Kit',
    category: 'Logo & Branding',
    price: 15000,
    currency: 'LKR',
    deliveryTime: '5-7 Days',
    description: 'Logo, colours, fonts and a complete style guide.',
    icon: 'Layers',
    popular: true,
    active: true
  },
  {
    id: 'srv-packaging',
    name: 'Packaging Design',
    category: 'Logo & Branding',
    price: 2000,
    currency: 'LKR',
    deliveryTime: '2-3 Days',
    description: 'Custom product packaging design.',
    icon: 'Package',
    popular: false,
    active: true
  },
  {
    id: 'srv-event-highlight',
    name: 'Event Highlight Video',
    category: 'Video',
    price: 5000,
    currency: 'LKR',
    deliveryTime: '3-5 Days',
    description: 'Edited event highlight video.',
    icon: 'Film',
    popular: false,
    active: true
  },
  {
    id: 'srv-social-post',
    name: 'Social Media Post Design',
    category: 'Flyers',
    price: 1500,
    currency: 'LKR',
    deliveryTime: '24 Hours',
    description: 'Custom social media post design for digital or print use.',
    icon: 'Palette',
    popular: false,
    active: true
  },
  {
    id: 'srv-thumbnail',
    name: 'Thumbnail Design',
    category: 'Flyers',
    price: 1000,
    currency: 'LKR',
    deliveryTime: '24 Hours',
    description: 'High-impact video thumbnail design.',
    icon: 'Image',
    popular: false,
    active: true
  },
  {
    id: 'srv-tiktok-video',
    name: 'TikTok Video',
    category: 'Video',
    price: 3000,
    currency: 'LKR',
    deliveryTime: '48 Hours',
    description: '45 sec short-form TikTok video.',
    icon: 'Video',
    popular: true,
    active: true
  },
  {
    id: 'srv-facebook-post',
    name: 'Facebook Post',
    category: 'Flyers',
    price: 1500,
    currency: 'LKR',
    deliveryTime: '24 Hours',
    description: 'Custom Facebook post design.',
    icon: 'Palette',
    popular: false,
    active: true
  },
  {
    id: 'srv-facebook-reel',
    name: 'Facebook Reel',
    category: 'Video',
    price: 3000,
    currency: 'LKR',
    deliveryTime: '48 Hours',
    description: '45 sec video reel for Facebook.',
    icon: 'Video',
    popular: false,
    active: true
  },
  {
    id: 'srv-website',
    name: 'Website Design',
    category: 'Digital',
    price: 30000,
    currency: 'LKR',
    deliveryTime: '7-14 Days',
    description: 'Custom responsive website design.',
    icon: 'Globe',
    popular: true,
    active: true
  }
];

// Bank Account details for client direct deposit
export const BANK_DETAILS = {
  bankName: 'Commercial Bank of Ceylon',
  accountName: 'MUXX DIGITAL',
  accountNumber: '8012345678',
  branch: 'City Branch',
  contactPhone: '+94 77 296 4020',
  website: 'www.muxx.digital'
};

// Helper to get local cached or default synchronously for instant 0ms rendering
export function getInitialCachedPackages() {
  try {
    const local = localStorage.getItem(LOCAL_PACKAGES_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter(p => p.active !== false);
      }
    }
  } catch (e) {}
  return DEFAULT_PACKAGES;
}

export function getInitialCachedServices() {
  try {
    const cacheVersion = localStorage.getItem(LOCAL_SERVICES_VERSION_KEY);
    if (cacheVersion !== SERVICES_RATE_CARD_VERSION) {
      localStorage.setItem(LOCAL_SERVICES_VERSION_KEY, SERVICES_RATE_CARD_VERSION);
      localStorage.setItem(LOCAL_SERVICES_KEY, JSON.stringify(DEFAULT_INDIVIDUAL_SERVICES));
      return DEFAULT_INDIVIDUAL_SERVICES;
    }
    const local = localStorage.getItem(LOCAL_SERVICES_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter(s => s.active !== false);
      }
    }
  } catch (e) {}
  return DEFAULT_INDIVIDUAL_SERVICES;
}

// ----------------- PACKAGES REAL-TIME SUBSCRIPTION & METHODS -----------------

export function subscribeToPackages(onUpdate) {
  const cached = getInitialCachedPackages();
  onUpdate(cached);
  return subscribeToRecords(PACKAGES_COLLECTION, (list) => {
    const activeList = list.length
      ? list.filter((pkg) => pkg.active !== false)
      : cached;
    try {
      localStorage.setItem(LOCAL_PACKAGES_KEY, JSON.stringify(list));
    } catch (error) {
      console.warn('Could not cache packages locally:', error);
    }
    onUpdate(activeList);
  }, (error) => console.error('Realtime packages subscription failed:', error));
}

export async function getActivePackages() {
  const cached = getInitialCachedPackages();
  try {
    const list = await listRecords(PACKAGES_COLLECTION);
    if (list.length) {
      const activeList = list.filter(p => p.active !== false);
      try {
        localStorage.setItem(LOCAL_PACKAGES_KEY, JSON.stringify(list));
      } catch (e) {}
      return activeList.length > 0 ? activeList : cached;
    }
  } catch (err) {
    console.warn('Supabase packages fetch failed:', err.message);
  }
  return cached;
}

export async function getAllPackages() {
  // Read local storage first for instant response
  let localList = null;
  try {
    const local = localStorage.getItem(LOCAL_PACKAGES_KEY);
    if (local) localList = JSON.parse(local);
  } catch (e) {}

  try {
    const list = await listRecords(PACKAGES_COLLECTION);
    if (list.length) {
      try {
        localStorage.setItem(LOCAL_PACKAGES_KEY, JSON.stringify(list));
      } catch (e) {}
      return list;
    }
  } catch (err) {
    console.warn('Supabase getAllPackages failed:', err.message);
  }

  if (localList && localList.length > 0) return localList;
  localStorage.setItem(LOCAL_PACKAGES_KEY, JSON.stringify(DEFAULT_PACKAGES));
  return DEFAULT_PACKAGES;
}

export async function createPackage(pkgData) {
  const payload = {
    ...pkgData,
    price: Number(pkgData.price) || 0,
    active: pkgData.active ?? true,
    createdAt: new Date().toISOString()
  };
  const saved = await createRecord(PACKAGES_COLLECTION, payload);
  Object.assign(payload, saved);
  const all = await getAllPackages();
  localStorage.setItem(LOCAL_PACKAGES_KEY, JSON.stringify([payload, ...all.filter((pkg) => pkg.id !== payload.id)]));
  return payload;
}

export async function updatePackage(id, updates) {
  await updateRecord(PACKAGES_COLLECTION, id, updates);
  const all = await getAllPackages();
  localStorage.setItem(LOCAL_PACKAGES_KEY, JSON.stringify(
    all.map((pkg) => (pkg.id === id ? { ...pkg, ...updates } : pkg)),
  ));
}

export async function deletePackage(id) {
  await deleteRecord(PACKAGES_COLLECTION, id);
  const all = await getAllPackages();
  localStorage.setItem(LOCAL_PACKAGES_KEY, JSON.stringify(all.filter((pkg) => pkg.id !== id)));
}

// ----------------- INDIVIDUAL SERVICES REAL-TIME SUBSCRIPTION & METHODS -----------------

export function subscribeToIndividualServices(onUpdate) {
  const cached = getInitialCachedServices();
  onUpdate(cached);
  return subscribeToRecords(SERVICES_COLLECTION, (list) => {
    const activeList = list.length
      ? list.filter((service) => service.active !== false)
      : cached;
    try {
      localStorage.setItem(LOCAL_SERVICES_KEY, JSON.stringify(list));
    } catch (error) {
      console.warn('Could not cache services locally:', error);
    }
    onUpdate(activeList);
  }, (error) => console.error('Realtime services subscription failed:', error));
}

export async function getActiveIndividualServices() {
  const cached = getInitialCachedServices();
  try {
    const list = await listRecords(SERVICES_COLLECTION);
    if (list.length) {
      const activeList = list.filter(s => s.active !== false);
      try {
        localStorage.setItem(LOCAL_SERVICES_KEY, JSON.stringify(list));
      } catch (e) {}
      return activeList.length > 0 ? activeList : cached;
    }
  } catch (err) {
    console.warn('Supabase services fetch failed:', err.message);
  }
  return cached;
}

export async function getAllIndividualServices() {
  // Read local storage first for instant response
  let localList = null;
  try {
    const local = localStorage.getItem(LOCAL_SERVICES_KEY);
    if (local) localList = JSON.parse(local);
  } catch (e) {}

  try {
    const list = await listRecords(SERVICES_COLLECTION);
    if (list.length) {
      try {
        localStorage.setItem(LOCAL_SERVICES_KEY, JSON.stringify(list));
      } catch (e) {}
      return list;
    }
  } catch (err) {
    console.warn('Supabase getAllIndividualServices failed:', err.message);
  }

  if (localList && localList.length > 0) return localList;
  localStorage.setItem(LOCAL_SERVICES_KEY, JSON.stringify(DEFAULT_INDIVIDUAL_SERVICES));
  return DEFAULT_INDIVIDUAL_SERVICES;
}

export async function createIndividualService(serviceData) {
  const payload = {
    ...serviceData,
    price: Number(serviceData.price) || 0,
    active: serviceData.active ?? true,
    createdAt: new Date().toISOString()
  };

  const saved = await createRecord(SERVICES_COLLECTION, payload);
  Object.assign(payload, saved);
  const all = await getAllIndividualServices();
  localStorage.setItem(LOCAL_SERVICES_KEY, JSON.stringify([payload, ...all.filter((service) => service.id !== payload.id)]));
  return payload;
}

export async function updateIndividualService(id, updates) {
  await updateRecord(SERVICES_COLLECTION, id, updates);
  const all = await getAllIndividualServices();
  localStorage.setItem(LOCAL_SERVICES_KEY, JSON.stringify(
    all.map((service) => (service.id === id ? { ...service, ...updates } : service)),
  ));
}

export async function deleteIndividualService(id) {
  await deleteRecord(SERVICES_COLLECTION, id);
  const all = await getAllIndividualServices();
  localStorage.setItem(LOCAL_SERVICES_KEY, JSON.stringify(all.filter((service) => service.id !== id)));
}

// ----------------- CART & ORDERS METHODS -----------------

export async function submitPackageOrder(orderData) {
  const { data: { user: currentUser }, error: authError } = await getSupabase().auth.getUser();
  if (authError) throw authError;
  if (!currentUser) {
    throw new Error('Please sign in before placing an order.');
  }
  const amount = Number(orderData.amount);
  if (!Number.isInteger(amount) || amount < 2) {
    throw new Error('The order total must be a whole amount of at least LKR 2.');
  }
  const advanceAmount = Math.ceil(amount / 2);

  const payload = {
    ...orderData,
    userId: currentUser.id,
    amount,
    advanceAmount,
    balanceAmount: amount - advanceAmount,
    advancePaymentStatus: 'Pending Verification',
    balancePaymentStatus: 'Not Due',
    advanceSlipUrl: orderData.slipUrl,
    advanceSubmittedAt: new Date().toISOString(),
    previewApproved: false,
    revisionStatus: 'None',
    status: 'Pending Verification',
    submittedAt: new Date().toISOString()
  };

  const { data: savedOrder, error: submitError } = await getSupabase().rpc('submit_package_order', {
    p_order: payload,
  });
  if (submitError) throw submitError;
  payload.id = savedOrder.id;

  try {
    const existing = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify([payload, ...existing]));
  } catch (e) {}

  return payload;
}

export async function getAllPackageOrders() {
  try {
    const orders = await listRecords(ORDERS_COLLECTION);
    if (orders.length) return await Promise.all(orders.map(hydrateOrder));
  } catch (err) {
    console.warn('Supabase get orders failed:', err.message);
  }

  try {
    return JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
  } catch (e) {
    return [];
  }
}

export function subscribeToAllPackageOrders(onUpdate, onError) {
  return subscribeToRecords(ORDERS_COLLECTION, async (records) => {
    const orders = await Promise.all(records.map(hydrateOrder));
    const sortedOrders = orders.sort((first, second) => {
      const firstDate = new Date(first.submittedAt || 0).getTime();
      const secondDate = new Date(second.submittedAt || 0).getTime();
      return secondDate - firstDate;
    });
    onUpdate(sortedOrders);
  }, onError);
}

export function subscribeToCustomerPackageOrders(userId, onUpdate, onError) {
  return subscribeToRecords(ORDERS_COLLECTION, async (records) => {
    const orders = await Promise.all(records.map(hydrateOrder));
    const sortedOrders = orders
      .sort((first, second) => {
        const firstDate = new Date(first.submittedAt || 0).getTime();
        const secondDate = new Date(second.submittedAt || 0).getTime();
        return secondDate - firstDate;
      });
    onUpdate(sortedOrders);
  }, onError, { ownerId: userId });
}

export async function updateOrderStatus(orderId, newStatus) {
  await updateRecord(ORDERS_COLLECTION, orderId, { status: newStatus });

  try {
    const existing = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
    const updated = existing.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updated));
  } catch (e) {}
}

async function hydrateOrder(order) {
  const fileFields = ['slipUrl', 'advanceSlipUrl', 'balanceSlipUrl'];
  const signedFiles = await Promise.all(fileFields.map(async (field) => {
    const path = order[field];
    if (!path || path.startsWith('http')) return [field, path];
    try {
      return [field, await getPrivateFileUrl(path)];
    } catch (error) {
      console.warn(`Could not sign ${field} for order ${order.id}:`, error.message);
      return [field, ''];
    }
  }));
  return { ...order, ...Object.fromEntries(signedFiles) };
}
