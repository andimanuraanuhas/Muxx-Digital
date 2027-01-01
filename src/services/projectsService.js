import {
  createRecord,
  deleteRecord,
  listRecords,
  subscribeToRecords,
  updateRecord,
} from './supabaseRecords';
import { getSupabase } from '../supabase';

const PROJECTS_COLLECTION = 'projects';
const LOCAL_STORAGE_KEY = 'muxx_projects';
const HOME_PROJECTS_CACHE_KEY = 'muxx_home_projects';
export const MAX_HERO_FEATURED_PROJECTS = 12;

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

function getProjectHeroImage(project) {
  return project.heroImageUrl || project.thumbnailUrl || project.galleryImages?.[0] || '';
}

function buildCachedHomeProjects(projects) {
  const allProjects = Array.isArray(projects) ? projects : [];
  const published = allProjects.filter((project) => project.publishedToPortfolio !== false);
  const portfolioProjects = (published.length ? published : DEFAULT_PROJECTS).slice(0, 6);
  const heroSelectionConfigured = allProjects.some((project) =>
    Object.prototype.hasOwnProperty.call(project, 'featuredOnHero')
  );
  const heroCandidates = heroSelectionConfigured
    ? published.filter((project) => project.featuredOnHero === true)
    : published;

  return {
    portfolioProjects,
    heroProjects: heroCandidates
      .filter((project) => Boolean(getProjectHeroImage(project)))
      .slice(0, MAX_HERO_FEATURED_PROJECTS),
  };
}

export function getInitialCachedHomeProjects() {
  try {
    const cached = localStorage.getItem(HOME_PROJECTS_CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed.portfolioProjects) && Array.isArray(parsed.heroProjects)) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn('Could not read cached homepage projects:', error);
  }

  return buildCachedHomeProjects(getInitialCachedProjects());
}

export async function getHomeProjects() {
  const client = getSupabase();
  const { data: projectMetadata, error: metadataError } = await client
    .from('app_records')
    .select('id, created_at, featuredOnHero:record->>featuredOnHero, publishedToPortfolio:record->>publishedToPortfolio')
    .eq('collection_name', PROJECTS_COLLECTION)
    .order('created_at', { ascending: false });

  if (metadataError) throw metadataError;
  if (!projectMetadata?.length) {
    return buildCachedHomeProjects(DEFAULT_PROJECTS);
  }

  const published = projectMetadata.filter((project) => project.publishedToPortfolio !== 'false');
  const selectionConfigured = projectMetadata.some((project) => project.featuredOnHero !== null);
  const heroProjects = (selectionConfigured
    ? published.filter((project) => project.featuredOnHero === 'true')
    : published
  ).slice(0, MAX_HERO_FEATURED_PROJECTS);
  const portfolioProjects = published.slice(0, 6);
  const projectIds = [...new Set([...heroProjects, ...portfolioProjects].map((project) => project.id))];

  if (!projectIds.length) {
    return buildCachedHomeProjects(DEFAULT_PROJECTS);
  }

  const { data: projectDetails, error: detailsError } = await client
    .from('app_records')
    .select('id, title:record->>title, service:record->>service, category:record->>category, color:record->>color, description:record->>description, heroImageUrl:record->>heroImageUrl')
    .eq('collection_name', PROJECTS_COLLECTION)
    .in('id', projectIds);

  if (detailsError) throw detailsError;

  const detailById = new Map((projectDetails || []).map((project) => [project.id, project]));
  const projectsMissingHeroImage = projectIds.filter((id) => !detailById.get(id)?.heroImageUrl);
  let legacyThumbnails = [];

  if (projectsMissingHeroImage.length) {
    const { data, error } = await client
      .from('app_records')
      .select('id, thumbnailUrl:record->>thumbnailUrl')
      .eq('collection_name', PROJECTS_COLLECTION)
      .in('id', projectsMissingHeroImage);

    if (error) throw error;
    legacyThumbnails = data || [];
  }

  const thumbnailById = new Map(legacyThumbnails.map((project) => [project.id, project.thumbnailUrl || '']));
  const homeProjectById = new Map(projectIds.map((id) => {
    const project = detailById.get(id);
    if (!project) return [id, null];
    const image = project.heroImageUrl || thumbnailById.get(id) || '';
    return [id, { ...project, heroImageUrl: image, thumbnailUrl: image }];
  }));
  const result = {
    portfolioProjects: portfolioProjects
      .map((project) => homeProjectById.get(project.id))
      .filter(Boolean),
    heroProjects: heroProjects
      .map((project) => homeProjectById.get(project.id))
      .filter((project) => project?.heroImageUrl),
  };

  try {
    localStorage.setItem(HOME_PROJECTS_CACHE_KEY, JSON.stringify(result));
  } catch (error) {
    console.warn('Could not cache homepage projects locally:', error);
  }

  return result;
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
