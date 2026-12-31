export function parseVideoSource(url) {
  if (!url) return { type: null, embedUrl: null, isDirect: false, label: '', isVertical: false };

  const raw = String(url).trim();
  if (!raw) return { type: null, embedUrl: null, isDirect: false, label: '', isVertical: false };

  if (/^data:video\//i.test(raw)) {
    return { type: 'direct', embedUrl: raw, isDirect: true, label: 'Uploaded Video', isVertical: false };
  }

  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(raw)) {
    return { type: 'direct', embedUrl: raw, isDirect: true, label: 'Direct Video', isVertical: false };
  }

  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.replace('www.', '').toLowerCase();

    // Google Drive file link -> /preview embed
    if (host.includes('drive.google.com')) {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const id = fileMatch?.[1] || parsed.searchParams.get('id');
      if (id) {
        return {
          type: 'drive',
          embedUrl: `https://drive.google.com/file/d/${id}/preview`,
          isDirect: false,
          label: 'Google Drive Video',
          isVertical: false,
        };
      }
    }

    // YouTube & Shorts
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id) {
        return {
          type: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${id}`,
          isDirect: false,
          label: 'YouTube Video',
          isVertical: false,
        };
      }
    }

    if (host.includes('youtube.com')) {
      const isShorts = parsed.pathname.includes('/shorts/');
      const id =
        parsed.searchParams.get('v') ||
        parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1];
      if (id) {
        return {
          type: isShorts ? 'youtube-shorts' : 'youtube',
          embedUrl: `https://www.youtube.com/embed/${id}`,
          isDirect: false,
          label: isShorts ? 'YouTube Shorts (9:16)' : 'YouTube Video (16:9)',
          isVertical: isShorts,
        };
      }
    }

    if (host.includes('vimeo.com')) {
      const id = parsed.pathname.match(/(?:^|\/)(\d+)/)?.[1];
      if (id) {
        return {
          type: 'vimeo',
          embedUrl: `https://player.vimeo.com/video/${id}`,
          isDirect: false,
          label: 'Vimeo Video',
          isVertical: false,
        };
      }
    }

    if (host.includes('instagram.com')) {
      const isReel = parsed.pathname.includes('/reel/');
      return {
        type: 'instagram',
        embedUrl: `${parsed.origin}${parsed.pathname.replace(/\/$/, '')}/embed`,
        isDirect: false,
        label: isReel ? 'Instagram Reel (9:16)' : 'Instagram Post',
        isVertical: isReel,
      };
    }

    if (host.includes('facebook.com') || host === 'fb.watch') {
      const isReel = parsed.pathname.includes('/reel/');
      if (isReel || parsed.pathname.includes('/watch') || host === 'fb.watch') {
        return {
          type: 'facebook',
          embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(raw)}&show_text=false`,
          isDirect: false,
          label: isReel ? 'Facebook Reel (9:16)' : 'Facebook Video',
          isVertical: isReel,
        };
      }
      return {
        type: 'facebook',
        embedUrl: `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(raw)}&show_text=false&width=500`,
        isDirect: false,
        label: 'Facebook Post',
        isVertical: false,
      };
    }
  } catch {
    return { type: null, embedUrl: null, isDirect: false, label: '', isVertical: false };
  }

  return { type: null, embedUrl: null, isDirect: false, label: '', isVertical: false };
}

export function getProjectGallery(item) {
  const list = Array.isArray(item?.galleryImages) ? item.galleryImages.filter(Boolean) : [];
  if (list.length > 0) return list;
  if (item?.thumbnailUrl) return [item.thumbnailUrl];
  return [];
}
