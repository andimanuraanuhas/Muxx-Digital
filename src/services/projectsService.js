import {
  createRecord,
  deleteRecord,
  listRecords,
  subscribeToRecords,
  updateRecord,
} from './supabaseRecords';

const PROJECTS_COLLECTION = 'projects';
const LOCAL_STORAGE_KEY = 'muxx_projects';

// Default initial projects seed
export const DEFAULT_PROJECTS = [
  {
    id: 'verified-mandaram',
    title: 'Mandaram (මන්දාරම්)',
    service: 'Graphic Design & Event Visuals',
    category: 'graphic',
    publishedToPortfolio: true,
    color: '#a855f7',
    tags: ['Event Branding', 'Campaign Graphics', 'Concert Visuals'],
    description: 'Event branding, promotional campaign graphics, and visual production for live concert promotions.'
  },
  {
    id: 'verified-tropical-ritual',
    title: 'Tropical Ritual (Waveform Events)',
    service: 'Graphic Design & Branding',
    category: 'graphic',
    publishedToPortfolio: true,
    color: '#22d3ee',
    tags: ['Event Flyer', 'Visual Identity', 'Waveform Events'],
    description: 'High-energy rave event promotional flyer and visual identity for Tropical Ritual on 21 June 2026 at The Traveling Bruncher.'
  },
  {
    id: 'verified-podcast-production',
    title: 'Podcast Shooting & Production',
    service: 'Videography & Video Editing',
    category: 'videography',
    publishedToPortfolio: true,
    color: '#34d399',
    tags: ['Multi-Camera', 'Studio Setup', 'Post-Production'],
    description: 'Multi-camera podcast shooting, studio visual setup, audio-video syncing, and post-production editing.'
  }
];

export function mapServiceToCategory(service) {
  switch (service) {
    case 'Graphic Design': return 'graphic';
    case 'Logo & Brand Identity':
    case 'Logo Design': return 'logos';
    case 'Video Editing': return 'video';
    case 'Web Development': return 'web';
    case 'UI/UX Design': return 'uiux';
    case 'Videography': return 'videography';
    case 'Photography': return 'photography';
    default: return 'graphic';
  }
}

export function getServiceColor(service) {
  switch (service) {
    case 'Graphic Design': return '#a855f7';
    case 'Logo & Brand Identity':
    case 'Logo Design': return '#fbbf24';
    case 'Video Editing': return '#22d3ee';
    case 'Web Development': return '#34d399';
    case 'UI/UX Design': return '#f472b6';
    case 'Videography': return '#fb923c';
    case 'Photography': return '#38bdf8';
    default: return '#a855f7';
  }
}

export function getInitialCachedProjects() {
  try {
    const local = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return DEFAULT_PROJECTS;
}

export function subscribeToProjects(onUpdate) {
  onUpdate(getInitialCachedProjects());
  return subscribeToRecords(PROJECTS_COLLECTION, (list) => {
    const projects = list.length ? list : getInitialCachedProjects();
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(projects));
    } catch (error) {
      console.warn('Could not cache projects locally:', error);
    }
    onUpdate(projects);
  }, (error) => {
    console.error('Realtime projects subscription failed:', error);
  });
}

// Fetch all projects (for admin dashboard)
export async function getAllProjects() {
  try {
    const list = await listRecords(PROJECTS_COLLECTION);
    if (list.length) return list;
  } catch (err) {
    console.warn('Supabase projects fetch failed, checking localStorage:', err.message);
  }

  try {
    const local = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (local) {
      return JSON.parse(local);
    }
  } catch (e) {}

  // Seed default projects to localStorage
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_PROJECTS));
  return DEFAULT_PROJECTS;
}

// Fetch published projects for public Portfolio
export async function getPortfolioProjects() {
  const all = await getAllProjects();
  return all.filter(p => p.publishedToPortfolio !== false);
}

// Add new project
export async function createProject(projectData) {
  const category = projectData.category || mapServiceToCategory(projectData.service);
  const color = projectData.color || getServiceColor(projectData.service);
  const payload = {
    ...projectData,
    category,
    color,
    publishedToPortfolio: projectData.publishedToPortfolio ?? true,
    createdAt: new Date().toISOString()
  };

  const savedProject = await createRecord(PROJECTS_COLLECTION, payload);
  payload.id = savedProject.id;

  // Update local storage
  try {
    const all = await getAllProjects();
    const updated = [payload, ...all.filter(p => p.id !== payload.id)];
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {}

  return payload;
}

// Update project (e.g. toggle publishedToPortfolio, status, etc.)
export async function updateProject(id, updates) {
  const cleanUpdates = Object.fromEntries(
    Object.entries(updates).filter(([, value]) => value !== undefined)
  );

  await updateRecord(PROJECTS_COLLECTION, id, cleanUpdates);

  try {
    const all = await getAllProjects();
    const updated = all.map(p => p.id === id ? { ...p, ...cleanUpdates } : p);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {}
}

// Delete project
export async function deleteProject(id) {
  await deleteRecord(PROJECTS_COLLECTION, id);

  try {
    const all = await getAllProjects();
    const updated = all.filter(p => p.id !== id);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {}
}
