import { getSupabase } from '../supabase';

const UPLOADS_BUCKET = 'user-uploads';

export async function uploadPrivateFile(path, file, { upsert = false } = {}) {
  const { data, error } = await getSupabase()
    .storage
    .from(UPLOADS_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      contentType: file.type || 'application/octet-stream',
      upsert,
    });
  if (error) throw error;
  return data.path;
}

export async function getPrivateFileUrl(path, expiresIn = 3600) {
  if (!path) return '';
  const { data, error } = await getSupabase()
    .storage
    .from(UPLOADS_BUCKET)
    .createSignedUrl(path, expiresIn);
  if (error) throw error;
  return data.signedUrl;
}

export async function getPrivateFileBlob(path, maxSize) {
  const { data, error } = await getSupabase()
    .storage
    .from(UPLOADS_BUCKET)
    .download(path);
  if (error) throw error;
  if (maxSize && data.size > maxSize) {
    throw new Error('The requested file is larger than the allowed download size.');
  }
  return data;
}
