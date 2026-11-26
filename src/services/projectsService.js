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
    id: 'proj-1',
    title: 'Brand Identity & Guidelines 2026',
    client: 'Apex Tech Inc.',
    service: 'Graphic Design',
    category: 'graphic',
    status: 'Completed',
    publishedToPortfolio: true,
    budget: '$850',
    deadline: '2026-10-24',
    progress: 100,
    color: '#a855f7',
    tags: ['Branding', 'Logo Design', 'Guidelines'],
    description: 'Complete visual identity overhaul, logo kit, typography scale and packaging vectors for Apex Tech Inc.'
  },
  {
    id: 'proj-2',
    title: 'Autumn Collection Commercial Ad',
    client: 'Velvet Streetwear',
    service: 'Video Editing',
    category: 'video',
    status: 'Completed',
    publishedToPortfolio: true,
    budget: '$1,200',
    deadline: '2026-10-22',
    progress: 100,
    color: '#22d3ee',
    tags: ['Motion Graphics', 'Commercial Cut', 'Color Grading'],
    description: '60s cinematic streetwear campaign video with heavy bass sync, custom motion titles, and cinematic color grade.'
  },
  {
    id: 'proj-3',
    title: 'E-Commerce React Web App',
    client: 'CloudFlow Lanka',
    service: 'Web Development',
    category: 'web',
    status: 'Completed',
    publishedToPortfolio: true,
    budget: '$2,400',
    deadline: '2026-11-05',
    progress: 100,
    color: '#34d399',
    tags: ['React', 'Online Store', 'Stripe'],
    description: 'Custom React digital commerce platform with interactive shopping bag, fast checkout and responsive dark layout.'
  },
  {
    id: 'proj-4',
    title: 'Fitness Tracking iOS App UI/UX',
    client: 'Pulse Gym',
    service: 'UI/UX Design',
    category: 'uiux',
    status: 'Completed',
    publishedToPortfolio: true,
    budget: '$950',
    deadline: '2026-10-30',
    progress: 100,
    color: '#f472b6',
    tags: ['Mobile App', 'Figma', 'Prototypes'],
    description: 'Modern wellness and workout logger mobile UI with dark glass aesthetic and comprehensive user journey maps.'
  },
  {
    id: 'proj-6',
    title: 'Cinematic Fashion Brand Story',
    client: 'Aura Colombo',
    service: 'Videography',
    category: 'videography',
    status: 'Completed',
    publishedToPortfolio: true,
    budget: '$1,800',
    deadline: '2026-11-12',
    progress: 100,
    color: '#c084fc',
    tags: ['Videography', '4K Commercial', 'Directing'],
    description: 'Commercial brand narrative shot on Sony Cinema Line capturing urban night aesthetics and artisan tailoring.'
  }
];

export function mapServiceToCategory(service) {
  switch (service) {
    case 'Graphic Design': return 'graphic';
    case 'Video Editing': return 'video';
    case 'Web Development': return 'web';
    case 'UI/UX Design': return 'uiux';
    case 'Videography': return 'videography';
    default: return 'graphic';
  }
}

export function getServiceColor(service) {
  switch (service) {
    case 'Graphic Design': return '#a855f7';
    case 'Video Editing': return '#22d3ee';
    case 'Web Development': return '#34d399';
    case 'UI/UX Design': return '#f472b6';
    case 'Videography': return '#c084fc';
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
  const category = mapServiceToCategory(projectData.service);
  const color = getServiceColor(projectData.service);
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
