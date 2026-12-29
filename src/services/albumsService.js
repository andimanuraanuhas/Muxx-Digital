import { supabase } from '../supabase';
import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
} from './supabaseRecords';

const ALBUMS_COLLECTION = 'photoAlbums';
const LOCAL_ALBUMS_KEY = 'muxx_photo_albums';

export function extractDriveFolderId(urlOrId = '') {
  const input = String(urlOrId).trim();
  if (!input) return '';
  if (/^[a-zA-Z0-9_-]{18,}$/.test(input)) return input;

  const folderMatch = input.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) return folderMatch[1];

  const idParamMatch = input.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch) return idParamMatch[1];

  return '';
}

export function extractDriveFileId(url = '') {
  const input = String(url).trim();
  if (!input) return '';
  const dMatch = input.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (dMatch) return dMatch[1];
  const idMatch = input.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch) return idMatch[1];
  return '';
}

export function normalizePhotoEntry(raw, index = 0) {
  if (typeof raw === 'string') {
    const driveId = extractDriveFileId(raw);
    if (driveId) {
      return {
        id: driveId,
        name: `Photo-${index + 1}.jpg`,
        thumbUrl: `https://drive.google.com/thumbnail?id=${driveId}&sz=w900`,
        fullUrl: `https://drive.google.com/thumbnail?id=${driveId}&sz=w2000`,
        directDownloadUrl: `https://drive.usercontent.google.com/download?id=${driveId}&export=download&confirm=t`,
      };
    }
    return {
      id: `url-${index + 1}`,
      name: `Photo-${index + 1}.jpg`,
      thumbUrl: raw,
      fullUrl: raw,
      directDownloadUrl: raw,
    };
  }

  const id = raw.id || `photo-${index + 1}`;
  return {
    id,
    name: raw.name || `Photo-${index + 1}.jpg`,
    mimeType: raw.mimeType || 'image/jpeg',
    thumbUrl: raw.thumbUrl || `https://drive.google.com/thumbnail?id=${id}&sz=w900`,
    fullUrl: raw.fullUrl || `https://drive.google.com/thumbnail?id=${id}&sz=w2000`,
    directDownloadUrl: raw.directDownloadUrl || `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`,
  };
}

export function slugifyAlbumTitle(title = '') {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${base || 'album'}-${rand}`;
}

export async function fetchDriveFolderPhotos(driveUrl) {
  const folderId = extractDriveFolderId(driveUrl);
  if (!folderId) {
    throw new Error('Invalid Google Drive folder link. Paste a link like https://drive.google.com/drive/folders/...');
  }

  // 1. Try optional client-side API key if configured
  const clientApiKey = import.meta.env.VITE_GOOGLE_DRIVE_API_KEY;
  if (clientApiKey) {
    const q = encodeURIComponent(`'${folderId}' in parents and trashed = false and mimeType contains 'image/'`);
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=1000&fields=files(id,name,mimeType,size)&orderBy=name&key=${clientApiKey}`
    );
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.files) && json.files.length > 0) {
        return json.files.map((f, i) => normalizePhotoEntry(f, i));
      }
    }
  }

  // 2. Call Supabase Edge Function `drive-album`
  if (supabase) {
    const { data, error } = await supabase.functions.invoke('drive-album', {
      body: { folderId },
    });
    if (error) {
      const msg = String(error.message || '');
      if (msg.includes('404') || msg.includes('NOT_FOUND') || msg.includes('Failed to send a request')) {
        throw new Error(
          'Supabase Edge Function "drive-album" is not deployed yet. Run `npx supabase functions deploy drive-album --no-verify-jwt` in your terminal, or paste individual photo links below.'
        );
      }
    }
    if (!error && data?.files?.length > 0) {
      return data.files.map((f, i) => normalizePhotoEntry(f, i));
    }
  }

  throw new Error(
    'Could not auto-read photos from this Drive folder. Make sure the folder is shared as "Anyone with the link" (Viewer), or paste individual photo links below.'
  );
}

export function getEdgeDownloadUrl(photo) {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  if (supabaseUrl && photo?.id && !String(photo.id).startsWith('url-')) {
    return `${supabaseUrl}/functions/v1/drive-album?action=download&fileId=${encodeURIComponent(photo.id)}&name=${encodeURIComponent(photo.name || 'photo.jpg')}`;
  }
  return photo.directDownloadUrl || photo.fullUrl;
}

function readLocalAlbums() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_ALBUMS_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeLocalAlbums(list) {
  try {
    localStorage.setItem(LOCAL_ALBUMS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

export async function listAlbums() {
  try {
    const list = await listRecords(ALBUMS_COLLECTION);
    writeLocalAlbums(list);
    return list;
  } catch (err) {
    console.warn('Could not load albums from Supabase, using local cache:', err.message);
    return readLocalAlbums();
  }
}

export async function getAlbumBySlug(slug) {
  if (!slug) return null;
  try {
    const matches = await listRecords(ALBUMS_COLLECTION, { equals: { slug } });
    if (matches.length > 0) return matches[0];
  } catch (err) {
    console.warn('Album lookup fallback:', err.message);
  }
  return readLocalAlbums().find((a) => a.slug === slug || a.id === slug) || null;
}

export async function incrementAlbumViews(album) {
  if (!album?.id || !supabase || String(album.id).startsWith('local-')) return;
  try {
    const key = `muxx_album_viewed_${album.id}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    await supabase.functions.invoke('drive-album', {
      body: { action: 'view', id: album.id, slug: album.slug },
    });
  } catch {
    // ignore view tracking errors
  }
}

export async function createAlbum(albumData) {
  const payload = {
    ...albumData,
    slug: albumData.slug || slugifyAlbumTitle(albumData.title),
    active: albumData.active !== false,
    createdAt: new Date().toISOString(),
  };

  try {
    const created = await createRecord(ALBUMS_COLLECTION, payload);
    const current = readLocalAlbums();
    writeLocalAlbums([created, ...current]);
    return created;
  } catch (err) {
    console.warn('Saving album locally (run DB migration to sync to Supabase):', err.message);
    const fallback = { ...payload, id: `local-${Date.now()}` };
    writeLocalAlbums([fallback, ...readLocalAlbums()]);
    return fallback;
  }
}

export async function updateAlbum(id, updates) {
  try {
    const updated = await updateRecord(ALBUMS_COLLECTION, id, updates);
    const next = readLocalAlbums().map((a) => (a.id === id ? updated : a));
    writeLocalAlbums(next);
    return updated;
  } catch {
    const next = readLocalAlbums().map((a) => (a.id === id ? { ...a, ...updates } : a));
    writeLocalAlbums(next);
    return next.find((a) => a.id === id);
  }
}

export async function deleteAlbum(id) {
  try {
    await deleteRecord(ALBUMS_COLLECTION, id);
  } finally {
    writeLocalAlbums(readLocalAlbums().filter((a) => a.id !== id));
  }
}
