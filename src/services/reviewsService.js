import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
} from './supabaseRecords';

const REVIEWS_COLLECTION = 'reviews';

// Default initial showcase reviews when the backend has no review records
export const DEFAULT_REVIEWS = [
  {
    id: 'seed-1',
    name: 'Akindu Perera',
    role: 'CEO, TechVision LK',
    rating: 5,
    service: 'Web Development',
    review: 'Muxx Digital delivered our corporate web platform ahead of schedule! The sleek dark UI and responsiveness blew our team away. Highly recommended!',
    date: '2026-03-12',
    approved: true,
    avatar: 'AP'
  },
  {
    id: 'seed-2',
    name: 'Kavindi Senanayake',
    role: 'Founder, Velvet Streetwear',
    rating: 5,
    service: 'Video Editing',
    review: 'Their video editing skills transformed our clothing launch campaign completely. The motion graphics and cinematic pacing brought massive engagement on Instagram.',
    date: '2026-03-28',
    approved: true,
    avatar: 'KS'
  },
  {
    id: 'seed-3',
    name: 'David Silva',
    role: 'Marketing Director, EcoLanka',
    rating: 5,
    service: 'Graphic Design',
    review: 'Incredible brand identity work. From packaging to social templates, every detail aligns with our sustainable aesthetic. Truly top tier designers.',
    date: '2026-04-05',
    approved: true,
    avatar: 'DS'
  }
];

// Fetch approved reviews for the public website
export async function getApprovedReviews() {
  try {
    const list = await listRecords(REVIEWS_COLLECTION, { equals: { approved: true } });
    if (list.length) return list;
  } catch (err) {
    console.warn('Supabase reviews fetch failed, using fallback reviews:', err.message);
  }
  
  // Return local storage or defaults if the backend has no approved reviews
  try {
    const local = localStorage.getItem('muxx_reviews');
    if (local) {
      const parsed = JSON.parse(local);
      return parsed.filter(r => r.approved);
    }
  } catch (e) {}

  return DEFAULT_REVIEWS;
}

// Fetch all reviews for admin dashboard
export async function getAllReviews() {
  try {
    const list = await listRecords(REVIEWS_COLLECTION);
    if (list.length) return list;
  } catch (err) {
    console.warn('Supabase reviews fetch failed:', err.message);
  }

  // Fallback to local storage
  try {
    const local = localStorage.getItem('muxx_reviews');
    if (local) {
      return JSON.parse(local);
    }
  } catch (e) {}

  return DEFAULT_REVIEWS;
}

// Submit a new review from a client
export async function submitReview({ name, role, rating, service, review }) {
  const newReview = {
    name,
    role: role || 'Client',
    rating: Number(rating) || 5,
    service: service || 'General',
    review,
    approved: false, // requires admin approval before displaying on live site
    createdAt: new Date().toISOString(),
    avatar: name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
  };

  const savedReview = await createRecord(REVIEWS_COLLECTION, newReview);
  newReview.id = savedReview.id;

  // Also save to localStorage cache so it immediately persists locally
  try {
    const existing = JSON.parse(localStorage.getItem('muxx_reviews') || '[]');
    const updated = [newReview, ...existing.filter(r => r.id !== newReview.id)];
    localStorage.setItem('muxx_reviews', JSON.stringify(updated));
  } catch (e) {}

  return newReview;
}

// Admin toggle approval
export async function toggleReviewApproval(reviewId, currentStatus) {
  await updateRecord(REVIEWS_COLLECTION, reviewId, { approved: !currentStatus });

  // Update local storage
  try {
    const existing = JSON.parse(localStorage.getItem('muxx_reviews') || JSON.stringify(DEFAULT_REVIEWS));
    const updated = existing.map(r => r.id === reviewId ? { ...r, approved: !currentStatus } : r);
    localStorage.setItem('muxx_reviews', JSON.stringify(updated));
  } catch (e) {}
}

// Admin delete review
export async function deleteReview(reviewId) {
  await deleteRecord(REVIEWS_COLLECTION, reviewId);

  // Update local storage
  try {
    const existing = JSON.parse(localStorage.getItem('muxx_reviews') || JSON.stringify(DEFAULT_REVIEWS));
    const updated = existing.filter(r => r.id !== reviewId);
    localStorage.setItem('muxx_reviews', JSON.stringify(updated));
  } catch (e) {}
}
