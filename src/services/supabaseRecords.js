import { getSupabase } from '../supabase';

const RECORDS_TABLE = 'app_records';

function mapRecord(row) {
  return { ...row.record, id: row.id };
}

export async function listRecords(collectionName, {
  ownerId,
  parentId,
  equals = {},
  orderBy = 'created_at',
  ascending = false,
} = {}) {
  let request = getSupabase()
    .from(RECORDS_TABLE)
    .select('id, record, created_at')
    .eq('collection_name', collectionName);

  if (ownerId) request = request.eq('owner_id', ownerId);
  if (parentId) request = request.eq('parent_id', parentId);
  Object.entries(equals).forEach(([field, value]) => {
    request = request.eq(`record->>${field}`, String(value));
  });
  if (orderBy) request = request.order(orderBy, { ascending });

  const { data, error } = await request;
  if (error) throw error;
  return (data || []).map(mapRecord);
}

export async function createRecord(collectionName, record, {
  ownerId,
  parentId,
} = {}) {
  const id = record.id ? String(record.id) : crypto.randomUUID();
  const row = {
    collection_name: collectionName,
    id,
    record: { ...record },
    ...(ownerId ? { owner_id: ownerId } : {}),
    ...(parentId ? { parent_id: parentId } : {}),
  };
  delete row.record.id;

  const { error } = await getSupabase()
    .from(RECORDS_TABLE)
    .insert(row);

  if (error) throw error;
  return { ...row.record, id };
}

export async function updateRecord(collectionName, id, updates) {
  const client = getSupabase();
  const { data: current, error: readError } = await client
    .from(RECORDS_TABLE)
    .select('record')
    .eq('collection_name', collectionName)
    .eq('id', String(id))
    .single();
  if (readError) throw readError;

  const { data, error } = await client
    .from(RECORDS_TABLE)
    .update({
      record: { ...current.record, ...updates },
      updated_at: new Date().toISOString(),
    })
    .eq('collection_name', collectionName)
    .eq('id', String(id))
    .select('id, record, created_at')
    .single();
  if (error) throw error;
  return mapRecord(data);
}

export async function deleteRecord(collectionName, id) {
  const { error } = await getSupabase()
    .from(RECORDS_TABLE)
    .delete()
    .eq('collection_name', collectionName)
    .eq('id', String(id));
  if (error) throw error;
}

export function subscribeToRecords(collectionName, onUpdate, onError, options = {}) {
  const client = getSupabase();
  let active = true;

  const refresh = async () => {
    try {
      const records = await listRecords(collectionName, options);
      if (active) await onUpdate(records);
    } catch (error) {
      if (active) onError?.(error);
    }
  };

  const channel = client
    .channel(`records-${collectionName}-${crypto.randomUUID()}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: RECORDS_TABLE,
      filter: `collection_name=eq.${collectionName}`,
    }, refresh)
    .subscribe((status, error) => {
      if (status === 'SUBSCRIBED') refresh();
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onError?.(error || new Error(`Realtime subscription failed for ${collectionName}.`));
      }
    });

  return () => {
    active = false;
    client.removeChannel(channel);
  };
}
