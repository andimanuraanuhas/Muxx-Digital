// Supabase Edge Function: drive-album
// Fetches public Google Drive folder photo lists and proxies image downloads (avoids browser CORS).

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

function parseEmbeddedFolderHtml(html: string) {
  const files: Array<{ id: string; name: string; mimeType: string }> = [];
  const seen = new Set<string>();

  // Match entry blocks in Google Drive embeddedfolderview
  const entryRegex = /id="entry-([a-zA-Z0-9_-]{15,})"[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>/g;
  let match: RegExpExecArray | null;
  while ((match = entryRegex.exec(html)) !== null) {
    const id = match[1];
    const name = match[2].trim();
    if (!seen.has(id)) {
      seen.add(id);
      files.push({
        id,
        name: name || `Photo-${files.length + 1}.jpg`,
        mimeType: 'image/jpeg',
      });
    }
  }

  // Fallback: match /file/d/{id} links if embedded view structure differs
  if (files.length === 0) {
    const linkRegex = /\/file\/d\/([a-zA-Z0-9_-]{15,})/g;
    while ((match = linkRegex.exec(html)) !== null) {
      const id = match[1];
      if (!seen.has(id)) {
        seen.add(id);
        files.push({
          id,
          name: `Photo-${files.length + 1}.jpg`,
          mimeType: 'image/jpeg',
        });
      }
    }
  }

  return files;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const action = url.searchParams.get('action');

    // Proxy single file download so browser JSZip / <a download> works without CORS issues
    if (req.method === 'GET' && action === 'download') {
      const fileId = url.searchParams.get('fileId');
      const fileName = url.searchParams.get('name') || 'photo.jpg';
      if (!fileId) {
        return new Response(JSON.stringify({ error: 'Missing fileId' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const apiKey = Deno.env.get('GOOGLE_DRIVE_API_KEY');
      const candidateUrls = [
        ...(apiKey
          ? [`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&key=${apiKey}`]
          : []),
        `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`,
        `https://drive.google.com/uc?export=download&confirm=t&id=${encodeURIComponent(fileId)}`,
      ];

      let fileRes: Response | null = null;
      for (const targetUrl of candidateUrls) {
        const res = await fetch(targetUrl, {
          redirect: 'follow',
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; MuxxDigitalGallery/1.0)' },
        });
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && !ct.includes('text/html')) {
          fileRes = res;
          break;
        }
      }

      if (!fileRes) {
        return new Response(JSON.stringify({ error: 'Failed to download original file from Drive' }), {
          status: 502,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const contentType = fileRes.headers.get('content-type') || 'application/octet-stream';
      const body = await fileRes.arrayBuffer();
      return new Response(body, {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': contentType,
          'Content-Disposition': `attachment; filename="${fileName.replace(/"/g, '')}"`,
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    // List files in a public Google Drive folder OR track album view
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};

    if (body.action === 'view' && (body.id || body.slug)) {
      const supabaseUrl = Deno.env.get('SUPABASE_URL');
      const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
      if (supabaseUrl && serviceKey) {
        const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
        const adminClient = createClient(supabaseUrl, serviceKey);

        let query = adminClient
          .from('app_records')
          .select('id, record')
          .eq('collection_name', 'photoAlbums');

        if (body.id) {
          query = query.eq('id', body.id);
        } else {
          query = query.contains('record', { slug: body.slug });
        }

        const { data: rows } = await query.limit(1);
        const row = rows?.[0];
        if (row) {
          const nextViews = Number(row.record?.views || 0) + 1;
          const nextRecord = { ...row.record, views: nextViews };
          await adminClient
            .from('app_records')
            .update({ record: nextRecord })
            .eq('id', row.id);
          return new Response(JSON.stringify({ views: nextViews }), {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }
      return new Response(JSON.stringify({ ok: false }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const folderId = body.folderId || url.searchParams.get('folderId');

    if (!folderId) {
      return new Response(JSON.stringify({ error: 'Missing folderId' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const apiKey = Deno.env.get('GOOGLE_DRIVE_API_KEY');
    let files: Array<{ id: string; name: string; mimeType: string; size?: string }> = [];

    if (apiKey) {
      const q = encodeURIComponent(`'${folderId}' in parents and trashed = false and mimeType contains 'image/'`);
      const apiUrl = `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=1000&fields=files(id,name,mimeType,size)&orderBy=name&key=${apiKey}`;
      const apiRes = await fetch(apiUrl);
      if (apiRes.ok) {
        const json = await apiRes.json();
        files = (json.files || []).map((f: any) => ({
          id: f.id,
          name: f.name,
          mimeType: f.mimeType || 'image/jpeg',
          size: f.size,
        }));
      }
    }

    // Fallback to public embedded folder view if no API key or empty result
    if (files.length === 0) {
      const embedUrl = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#grid`;
      const embedRes = await fetch(embedUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MuxxDigitalGallery/1.0)',
        },
      });
      if (embedRes.ok) {
        const html = await embedRes.text();
        files = parseEmbeddedFolderHtml(html);
      }
    }

    const enriched = files.map((f) => ({
      ...f,
      thumbUrl: `https://drive.google.com/thumbnail?id=${f.id}&sz=w900`,
      fullUrl: `https://drive.google.com/thumbnail?id=${f.id}&sz=w2000`,
      directDownloadUrl: `https://drive.google.com/uc?export=download&id=${f.id}`,
    }));

    return new Response(JSON.stringify({ files: enriched }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
