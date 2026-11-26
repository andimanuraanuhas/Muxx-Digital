import { uploadPrivateFile } from './supabaseStorage';

const MAX_SLIP_SIZE = 5 * 1024 * 1024;

export async function uploadOrderSlip(file, userId) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please select a valid image of your payment slip.');
  }
  if (file.size > MAX_SLIP_SIZE) {
    throw new Error('The payment slip must be smaller than 5MB.');
  }

  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  return uploadPrivateFile(
    `payment-slips/${userId}/${Date.now()}-${safeFileName}`,
    file,
  );
}
