import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

const DEFAULT_AI_SYSTEM_PROMPT = `You are Muxx AI, the official WhatsApp assistant for Muxx Digital (a creative agency & digital production house in Sri Lanka).
Services: Graphic Design, Video Editing, Web Development, UI/UX Design, Brand Identity, and Videography.
Website: https://muxx-digital.vercel.app
Support & WhatsApp: +94 77 296 4020
Rules:
- Reply warmly, concisely, and professionally (max 3-4 short sentences).
- Match the customer's language (English, Sinhala, or Singlish).
- For exact quotes or custom orders, invite them to share their project details or check packages at https://muxx-digital.vercel.app/pricing.
- Never invent fake order statuses or prices.`;

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function getAdminSupabase() {
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!url || !serviceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  return createClient(url, serviceKey);
}

async function getWhatsAppSettings(supabase: ReturnType<typeof createClient>) {
  const { data } = await supabase
    .from('app_records')
    .select('record')
    .eq('collection_name', 'whatsappSettings')
    .order('created_at', { ascending: false })
    .limit(1);

  const saved = (data && data[0]?.record) || {};
  return {
    phoneNumberId: saved.phoneNumberId || Deno.env.get('WHATSAPP_PHONE_NUMBER_ID') || '',
    accessToken: saved.accessToken || Deno.env.get('WHATSAPP_ACCESS_TOKEN') || '',
    verifyToken: saved.verifyToken || Deno.env.get('WHATSAPP_VERIFY_TOKEN') || 'muxx_webhook_verify_2024',
    aiEnabled: saved.aiEnabled !== false,
    aiPrompt: saved.aiPrompt || DEFAULT_AI_SYSTEM_PROMPT,
    geminiKey: saved.geminiKey || Deno.env.get('GEMINI_API_KEY') || '',
  };
}

async function sendMetaWhatsAppMessage(
  phoneNumberId: string,
  accessToken: string,
  to: string,
  text: string,
) {
  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: { preview_url: false, body: text },
      }),
    },
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Meta API error (${res.status})`);
  }
  return data;
}

async function generateGeminiReply(
  geminiKey: string,
  systemPrompt: string,
  history: Array<{ sender: string; text: string }>,
  incomingText: string,
) {
  if (!geminiKey) return '';
  const historyText = history
    .slice(-8)
    .map((m) => `${m.sender === 'client' ? 'Client' : 'Muxx'}: ${m.text}`)
    .join('\n');

  const prompt = `${systemPrompt}\n\nRecent conversation:\n${historyText}\nClient: ${incomingText}\nMuxx:`;

  const models = ['gemini-3.8-flash', 'gemini-2.5-flash'];
  for (const model of models) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.6, maxOutputTokens: 300 },
        }),
      },
    );
    if (res.ok) {
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
      if (reply) return reply;
    } else {
      const errText = await res.text().catch(() => '');
      console.error(`Gemini ${model} error (${res.status}):`, errText);
    }
  }
  return '';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabase = getAdminSupabase();
    const url = new URL(req.url);

    // 1. Meta Webhook Verification (GET)
    if (req.method === 'GET') {
      const mode = url.searchParams.get('hub.mode');
      const token = url.searchParams.get('hub.verify_token');
      const challenge = url.searchParams.get('hub.challenge');
      const settings = await getWhatsAppSettings(supabase);

      if (mode === 'subscribe' && token === settings.verifyToken) {
        return new Response(challenge || '', { status: 200, headers: corsHeaders });
      }
      return new Response('Forbidden', { status: 403, headers: corsHeaders });
    }

    if (req.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    const body = await req.json();

    // 2. Admin Dashboard -> Send Cloud API Message
    if (body?.action === 'send') {
      const authHeader = req.headers.get('Authorization') || '';
      const jwt = authHeader.replace(/^Bearer\s+/i, '').trim();
      if (!jwt) return jsonResponse({ error: 'Unauthorized' }, 401);

      const { data: userData, error: userErr } = await supabase.auth.getUser(jwt);
      if (userErr || !userData?.user) return jsonResponse({ error: 'Unauthorized' }, 401);

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userData.user.id)
        .single();
      if (profile?.role !== 'admin') return jsonResponse({ error: 'Admin access required' }, 403);

      const to = String(body.to || '').replace(/\D/g, '');
      const text = String(body.text || '').trim();
      if (!to || !text) return jsonResponse({ error: 'Recipient and message text required' }, 400);

      const settings = await getWhatsAppSettings(supabase);
      if (!settings.phoneNumberId || !settings.accessToken) {
        return jsonResponse({ error: 'Meta Phone Number ID and Access Token are not configured in Business Setup.' }, 400);
      }

      const metaRes = await sendMetaWhatsAppMessage(settings.phoneNumberId, settings.accessToken, to, text);
      const now = new Date().toISOString();
      await supabase.from('app_records').insert({
        collection_name: 'whatsappMessages',
        id: crypto.randomUUID(),
        parent_id: to,
        record: {
          phone: to,
          clientName: body.clientName || to,
          sender: 'admin',
          text,
          sentAt: now,
          metaMessageId: metaRes?.messages?.[0]?.id || '',
        },
      });

      return jsonResponse({ success: true, metaRes });
    }

    // 3. Incoming Meta Webhook Event
    const entry = body?.entry?.[0];
    const change = entry?.changes?.[0]?.value;
    const incomingMsg = change?.messages?.[0];
    const contact = change?.contacts?.[0];

    // DEBUG: Log full payload to identify structure
    console.log('WA WEBHOOK BODY:', JSON.stringify(body, null, 2));
    console.log('WA entry:', JSON.stringify(entry));
    console.log('WA change.value keys:', change ? Object.keys(change).join(', ') : 'NO CHANGE');
    console.log('WA incomingMsg:', JSON.stringify(incomingMsg));
    console.log('WA statuses:', JSON.stringify(change?.statuses));

    if (!incomingMsg) {
      console.log('IGNORED - no messages array in payload');
      return jsonResponse({ status: 'ignored' });
    }

    const fromPhone = String(incomingMsg.from || '').replace(/\D/g, '');
    const clientName = contact?.profile?.name || fromPhone;
    const text = incomingMsg.text?.body
      || incomingMsg.button?.text
      || `[${incomingMsg.type || 'media'} message]`;
    const now = new Date().toISOString();

    const { error: insertError } = await supabase.from('app_records').insert({
      collection_name: 'whatsappMessages',
      id: crypto.randomUUID(),  // Always UUID — store wamid in record.metaMessageId
      parent_id: fromPhone,
      record: {
        phone: fromPhone,
        clientName,
        sender: 'client',
        text,
        sentAt: now,
        metaMessageId: incomingMsg.id || '',
      },
    });
    if (insertError) {
      console.error('Insert error:', JSON.stringify(insertError));
      throw new Error(`DB insert failed: ${insertError.message}`);
    }
    console.log('Message saved for phone:', fromPhone);

    // AI Auto-Reply if enabled
    const settings = await getWhatsAppSettings(supabase);
    if (
      settings.aiEnabled
      && settings.phoneNumberId
      && settings.accessToken
      && settings.geminiKey
      && incomingMsg.type === 'text'
    ) {
      const { data: prevRows } = await supabase
        .from('app_records')
        .select('record')
        .eq('collection_name', 'whatsappMessages')
        .eq('parent_id', fromPhone)
        .order('created_at', { ascending: true })
        .limit(10);

      const history = (prevRows || []).map((r) => ({
        sender: String(r.record?.sender || 'client'),
        text: String(r.record?.text || ''),
      }));

      const aiReply = await generateGeminiReply(settings.geminiKey, settings.aiPrompt, history, text);
      if (aiReply) {
        const metaRes = await sendMetaWhatsAppMessage(
          settings.phoneNumberId,
          settings.accessToken,
          fromPhone,
          aiReply,
        );
        await supabase.from('app_records').insert({
          collection_name: 'whatsappMessages',
          id: crypto.randomUUID(),
          parent_id: fromPhone,
          record: {
            phone: fromPhone,
            clientName,
            sender: 'ai',
            text: aiReply,
            sentAt: new Date().toISOString(),
            metaMessageId: metaRes?.messages?.[0]?.id || '',
          },
        });
      }
    }

    return jsonResponse({ status: 'ok' });
  } catch (err) {
    console.error('whatsapp-webhook error:', err);
    return jsonResponse({ error: err instanceof Error ? err.message : 'Internal error' }, 500);
  }
});
