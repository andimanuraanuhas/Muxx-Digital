import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import JSZip from 'jszip';
import {
  Camera, Check, Download, Lock, CheckSquare, Square,
  ChevronLeft, ChevronRight, X, Sparkles, Loader2, Archive, Layers
} from 'lucide-react';
import { fetchDriveFolderPhotos, getAlbumBySlug, getEdgeDownloadUrl, incrementAlbumViews } from '../../services/albumsService';
import './AlbumGallery.css';

export default function AlbumGallery() {
  const { slug } = useParams();
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pinInput, setPinInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState('');
  const [downloadModalPhotos, setDownloadModalPhotos] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getAlbumBySlug(slug)
      .then((data) => {
        if (!active) return;
        setAlbum(data);
        if (data) {
          incrementAlbumViews(data);
          if (!data.pin) setUnlocked(true);

          // Auto-sync any newly added photos from the linked Google Drive folder
          if (data.driveUrl) {
            fetchDriveFolderPhotos(data.driveUrl)
              .then((freshPhotos) => {
                if (!active || !freshPhotos?.length) return;
                setAlbum((prev) => {
                  if (!prev) return prev;
                  const mergedMap = new Map((prev.photos || []).map((p) => [p.id, p]));
                  let added = false;
                  freshPhotos.forEach((p) => {
                    if (!mergedMap.has(p.id)) {
                      mergedMap.set(p.id, p);
                      added = true;
                    }
                  });
                  return added ? { ...prev, photos: Array.from(mergedMap.values()) } : prev;
                });
              })
              .catch(() => {
                // Keep saved album photos if Drive auto-sync fails
              });
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const photos = album?.photos || [];

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === photos.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(photos.map((p) => p.id)));
    }
  };

  const triggerSingleDownload = async (photo) => {
    const edgeUrl = getEdgeDownloadUrl(photo);
    try {
      const res = await fetch(edgeUrl);
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || ct.includes('text/html')) throw new Error('Proxy unavailable');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = photo.name || 'photo.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(photo.directDownloadUrl || photo.fullUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const downloadOneByOne = async (targetPhotos) => {
    if (!targetPhotos?.length || downloading) return;
    setDownloadModalPhotos(null);
    setDownloading(true);
    try {
      for (let i = 0; i < targetPhotos.length; i += 1) {
        setDownloadProgress(`Downloading ${i + 1} / ${targetPhotos.length}…`);
        await triggerSingleDownload(targetPhotos[i]);
        if (i < targetPhotos.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 450));
        }
      }
    } finally {
      setDownloading(false);
      setDownloadProgress('');
    }
  };

  const downloadBulkZip = async (targetPhotos) => {
    if (!targetPhotos?.length || downloading) return;
    setDownloadModalPhotos(null);
    setDownloading(true);
    const zip = new JSZip();
    let successCount = 0;

    try {
      for (let i = 0; i < targetPhotos.length; i += 1) {
        const photo = targetPhotos[i];
        setDownloadProgress(`Preparing ${i + 1} / ${targetPhotos.length}…`);
        try {
          const res = await fetch(getEdgeDownloadUrl(photo));
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (res.ok && !ct.includes('text/html')) {
            const blob = await res.blob();
            zip.file(photo.name || `Photo-${i + 1}.jpg`, blob);
            successCount += 1;
          }
        } catch {
          // skip failed individual item
        }
      }

      if (successCount === 0) {
        // Fallback: open direct Drive download if proxy isn't deployed yet
        targetPhotos.slice(0, 5).forEach((p) => {
          window.open(p.directDownloadUrl || p.fullUrl, '_blank', 'noopener,noreferrer');
        });
        return;
      }

      setDownloadProgress('Creating ZIP file…');
      const content = await zip.generateAsync({ type: 'blob' });
      const blobUrl = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${(album?.title || 'Muxx-Album').replace(/[^a-z0-9-_]+/gi, '-')}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } finally {
      setDownloading(false);
      setDownloadProgress('');
    }
  };

  const requestMultiDownload = (targetPhotos) => {
    if (!targetPhotos?.length || downloading) return;
    if (targetPhotos.length === 1) {
      triggerSingleDownload(targetPhotos[0]);
      return;
    }
    setDownloadModalPhotos(targetPhotos);
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === String(album?.pin || '').trim()) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('Incorrect PIN. Please check with MUXX Digital.');
    }
  };

  if (loading) {
    return (
      <div className="gallery-state-screen">
        <Loader2 size={32} className="gallery-spin" />
        <p>Loading your photo album…</p>
      </div>
    );
  }

  if (!album) {
    return (
      <div className="gallery-state-screen">
        <Camera size={44} />
        <h2>Album Not Found</h2>
        <p>This gallery link may have expired or been hidden.</p>
        <Link to="/" className="btn btn-primary">Go to MUXX Digital</Link>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="gallery-state-screen">
        <div className="gallery-pin-card glass-card">
          <div className="gallery-pin-icon"><Lock size={26} /></div>
          <h2>{album.title}</h2>
          <p>Enter the 4-digit PIN provided by MUXX Digital to view and download this album.</p>
          <form onSubmit={handlePinSubmit} className="gallery-pin-form">
            <input
              type="password"
              placeholder="Enter PIN"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              autoFocus
            />
            {pinError && <span className="gallery-pin-error">{pinError}</span>}
            <button type="submit" className="btn btn-primary btn-block">Unlock Album</button>
          </form>
        </div>
      </div>
    );
  }

  const selectedPhotos = photos.filter((p) => selectedIds.has(p.id));

  return (
    <div className="gallery-page">
      <div className="container">
        <header className="gallery-hero">
          <div className="section-badge">
            <Sparkles size={13} /> MUXX Digital Client Gallery
          </div>
          <h1 className="gallery-title">{album.title}</h1>
          {(album.clientName || album.eventDate) && (
            <p className="gallery-subtitle">
              {album.clientName}{album.clientName && album.eventDate ? ' · ' : ''}{album.eventDate} · {photos.length} Photos
            </p>
          )}

          <div className="gallery-toolbar">
            {!selectMode ? (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSelectMode(true)}
                disabled={photos.length === 0}
              >
                <CheckSquare size={15} />
                <span>Select Photos</span>
              </button>
            ) : (
              <>
                <button type="button" className="btn btn-outline btn-sm" onClick={selectAll}>
                  {selectedIds.size === photos.length ? <CheckSquare size={15} /> : <Square size={15} />}
                  <span>{selectedIds.size === photos.length ? 'Deselect All' : 'Select All'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSelectMode(false);
                    setSelectedIds(new Set());
                  }}
                >
                  <X size={15} />
                  <span>Cancel</span>
                </button>
              </>
            )}

            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={downloading || photos.length === 0}
              onClick={() => requestMultiDownload(photos)}
            >
              {downloading ? <Loader2 size={15} className="gallery-spin" /> : <Download size={15} />}
              <span>{downloading ? downloadProgress : `Download All (${photos.length})`}</span>
            </button>
          </div>
        </header>

        <div className={`gallery-grid ${selectMode ? 'is-select-mode' : ''}`}>
          {photos.map((photo, index) => {
            const isSelected = selectedIds.has(photo.id);
            return (
              <div
                key={photo.id}
                className={`gallery-item ${isSelected ? 'is-selected' : ''}`}
              >
                <img
                  src={photo.thumbUrl}
                  alt={photo.name}
                  loading="lazy"
                  onClick={() => (selectMode ? toggleSelect(photo.id) : setLightboxIdx(index))}
                />

                {(selectMode || isSelected) && (
                  <button
                    type="button"
                    className={`gallery-select-btn ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => toggleSelect(photo.id)}
                    aria-label={`Select ${photo.name}`}
                  >
                    {isSelected && <Check size={14} />}
                  </button>
                )}

                <button
                  type="button"
                  className="gallery-single-dl"
                  onClick={() => triggerSingleDownload(photo)}
                  aria-label={`Download ${photo.name}`}
                  title="Download this photo"
                >
                  <Download size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {selectedIds.size > 0 && (
        <div className="gallery-floating-bar">
          <div className="gallery-floating-inner glass-card">
            <span className="gallery-selected-count">
              <strong>{selectedIds.size}</strong> photo{selectedIds.size > 1 ? 's' : ''} selected
            </span>
            <div className="gallery-floating-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedIds(new Set())}
                disabled={downloading}
              >
                Clear
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => requestMultiDownload(selectedPhotos)}
                disabled={downloading}
              >
                {downloading ? <Loader2 size={15} className="gallery-spin" /> : <Download size={15} />}
                <span>{downloading ? downloadProgress : 'Download Selected'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {downloadModalPhotos && (
        <div className="gallery-dl-modal-backdrop" onClick={() => setDownloadModalPhotos(null)}>
          <div className="gallery-dl-modal glass-card" onClick={(e) => e.stopPropagation()}>
            <div className="gallery-dl-modal-header">
              <div>
                <h3>Download {downloadModalPhotos.length} Photos</h3>
                <p>Original full-resolution files · Choose your preferred method</p>
              </div>
              <button
                type="button"
                className="gallery-dl-close"
                onClick={() => setDownloadModalPhotos(null)}
                aria-label="Close download options"
              >
                <X size={18} />
              </button>
            </div>

            <div className="gallery-dl-options">
              <button
                type="button"
                className="gallery-dl-option"
                onClick={() => downloadOneByOne(downloadModalPhotos)}
              >
                <div className="gallery-dl-option-icon is-single">
                  <Layers size={22} />
                </div>
                <div className="gallery-dl-option-text">
                  <div className="gallery-dl-option-title">
                    <strong>Download One by One</strong>
                    <span className="gallery-dl-badge is-mobile">Recommended · Mobile Phones &amp; Tablets</span>
                  </div>
                  <span>Save each original photo directly to your gallery</span>
                </div>
              </button>

              <button
                type="button"
                className="gallery-dl-option"
                onClick={() => downloadBulkZip(downloadModalPhotos)}
              >
                <div className="gallery-dl-option-icon is-zip">
                  <Archive size={22} />
                </div>
                <div className="gallery-dl-option-text">
                  <div className="gallery-dl-option-title">
                    <strong>Download as ZIP (.zip)</strong>
                    <span className="gallery-dl-badge is-pc">Recommended · PC &amp; Laptops</span>
                  </div>
                  <span>All {downloadModalPhotos.length} original photos bundled in one file</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {lightboxIdx !== null && photos[lightboxIdx] && (
        <div className="gallery-lightbox" onClick={() => setLightboxIdx(null)}>
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close preview"
          >
            <X size={22} />
          </button>

          {lightboxIdx > 0 && (
            <button
              type="button"
              className="lightbox-nav prev"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(lightboxIdx - 1);
              }}
              aria-label="Previous photo"
            >
              <ChevronLeft size={26} />
            </button>
          )}

          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={photos[lightboxIdx].fullUrl} alt={photos[lightboxIdx].name} />
            <div className="lightbox-bar">
              <span>{photos[lightboxIdx].name}</span>
              <div className="lightbox-bar-actions">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => toggleSelect(photos[lightboxIdx].id)}
                >
                  {selectedIds.has(photos[lightboxIdx].id) ? 'Selected ✓' : 'Select'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => triggerSingleDownload(photos[lightboxIdx])}
                >
                  <Download size={14} /> Download
                </button>
              </div>
            </div>
          </div>

          {lightboxIdx < photos.length - 1 && (
            <button
              type="button"
              className="lightbox-nav next"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(lightboxIdx + 1);
              }}
              aria-label="Next photo"
            >
              <ChevronRight size={26} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
