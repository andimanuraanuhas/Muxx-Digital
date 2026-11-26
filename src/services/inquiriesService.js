import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
} from './supabaseRecords';

const INQUIRIES_COLLECTION = 'inquiries';

export async function submitContactInquiry(inquiryData) {
  const payload = {
    ...inquiryData,
    status: 'New',
    createdAt: new Date().toISOString()
  };

  const savedInquiry = await createRecord(INQUIRIES_COLLECTION, payload);
  payload.id = savedInquiry.id;
  return payload;
}

export async function getAllInquiries() {
  return listRecords(INQUIRIES_COLLECTION);
}

export async function updateInquiryStatus(id, newStatus) {
  await updateRecord(INQUIRIES_COLLECTION, id, { status: newStatus });
}

export async function deleteInquiry(id) {
  await deleteRecord(INQUIRIES_COLLECTION, id);
}
