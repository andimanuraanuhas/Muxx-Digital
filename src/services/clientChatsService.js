import { getSupabase } from '../supabase';
import { listRecords, subscribeToRecords } from './supabaseRecords';

const CLIENT_CHATS_COLLECTION = 'clientChats';
const CLIENT_CHAT_MESSAGES_COLLECTION = 'clientChatMessages';
const MAX_CHAT_MESSAGE_LENGTH = 2000;
const MAX_CHAT_MESSAGES = 100;

export function subscribeToClientChats(onUpdate, onError) {
  return subscribeToRecords(CLIENT_CHATS_COLLECTION, (chats) => {
    const sorted = [...chats].sort((a, b) => {
      const timeA = new Date(a.lastMessageAt || 0).getTime();
      const timeB = new Date(b.lastMessageAt || 0).getTime();
      return timeB - timeA;
    });
    onUpdate(sorted);
  }, onError);
}

export function subscribeToClientChatMessages(clientId, onUpdate, onError) {
  const unsubscribe = subscribeToRecords(
    CLIENT_CHAT_MESSAGES_COLLECTION,
    (messages) => onUpdate(messages.slice(-MAX_CHAT_MESSAGES)),
    onError,
    { parentId: clientId, ascending: true },
  );
  return unsubscribe;
}

export async function getClientChatMessages(clientId) {
  return listRecords(CLIENT_CHAT_MESSAGES_COLLECTION, {
    parentId: clientId,
    ascending: true,
  });
}

export async function sendClientChatMessage({ clientId, text }) {
  const messageText = text.trim();
  if (!messageText) throw new Error('Write a message before sending.');
  if (messageText.length > MAX_CHAT_MESSAGE_LENGTH) {
    throw new Error(`Messages must be ${MAX_CHAT_MESSAGE_LENGTH} characters or fewer.`);
  }
  if (!clientId) throw new Error('We could not identify this chat. Refresh and try again.');

  const { error } = await getSupabase().rpc('send_client_chat_message', {
    p_client_id: clientId,
    p_text: messageText,
  });
  if (error) throw error;
}
