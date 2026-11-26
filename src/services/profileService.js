import { getSupabase } from '../supabase';
import { getPrivateFileUrl } from './supabaseStorage';

async function hydrateProfile(data) {
  const profile = {
    ...data.data,
    email: data.email,
    role: data.role,
  };
  const photoPath = profile.profilePhotoUrl || '';
  profile.profilePhotoPath = photoPath && !photoPath.startsWith('http') ? photoPath : '';
  if (profile.profilePhotoPath) {
    profile.profilePhotoUrl = await getPrivateFileUrl(profile.profilePhotoPath);
  }
  return profile;
}

export async function listCustomerProfiles() {
  const { data, error } = await getSupabase()
    .from('profiles')
    .select('id, email, role, data, created_at')
    .eq('role', 'customer')
    .order('created_at', { ascending: false });
  if (error) throw error;

  return (data || []).map((row) => ({
    id: row.id,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
    ...row.data,
    name: row.data?.name || `${row.data?.firstName || ''} ${row.data?.lastName || ''}`.trim() || row.email || 'Client',
  }));
}

export async function getUserProfile(userId) {
  const { data, error } = await getSupabase()
    .from('profiles')
    .select('id, email, role, data')
    .eq('id', userId)
    .single();
  if (error) throw error;

  return hydrateProfile(data);
}

export async function updateUserProfile(userId, updates) {
  const client = getSupabase();
  const { data: current, error: readError } = await client
    .from('profiles')
    .select('data')
    .eq('id', userId)
    .single();
  if (readError) throw readError;

  const normalizedUpdates = { ...updates };
  if (normalizedUpdates.profilePhotoUrl?.startsWith('http')) {
    normalizedUpdates.profilePhotoUrl = current.data.profilePhotoUrl || '';
  }

  const { data, error } = await client
    .from('profiles')
    .update({ data: { ...current.data, ...normalizedUpdates }, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select('id, email, role, data')
    .single();
  if (error) throw error;

  return hydrateProfile(data);
}
