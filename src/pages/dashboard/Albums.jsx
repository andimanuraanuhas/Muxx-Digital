import { useEffect, useState } from 'react';
import {
  Camera, Plus, Link2, Copy, Check, ExternalLink, Trash2,
  RefreshCw, Lock, Eye, EyeOff, FolderOpen, MessageCircle, Images, X, Pencil
} from 'lucide-react';
import {
  createAlbum,
  deleteAlbum,
  extractDriveFolderId,
  fetchDriveFolderPhotos,
  listAlbums,
  normalizePhotoEntry,
  updateAlbum,
} from '../../services/albumsService';
import './Albums.css';

export default function Albums() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState(null);
  const [syncingId, setSyncingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Form state
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [driveUrl, setDriveUrl] = useState('');
  const [pin, setPin] = useState('');
  const [manualLinks, setManualLinks] = useState('');
  const [photos, setPhotos] = useState([]);
  const [fetchingDrive, setFetchingDrive] = useState(false);
  const [driveError, setDriveError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadAlbums = async () => {
    setLoading(true);
    try {
      const data = await listAlbums();
      setAlbums(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlbums();
  }, []);

  const resetForm = () => {
    setEditingAlbum(null);
    setTitle('');
    setClientName('');
    setEventDate('');
    setDriveUrl('');
    setPin('');
    setManualLinks('');
    setPhotos([]);
    setDriveError('');
  };

  const openEditModal = (album) => {
    setEditingAlbum(album);
    setTitle(album.title || '');
    setClientName(album.clientName || '');
    setEventDate(album.eventDate || '');
    setDriveUrl(album.driveUrl || '');
    setPin(album.pin || '');
    setManualLinks('');
    setPhotos(Array.isArray(album.photos) ? album.photos : []);
    setDriveError('');
    setModalOpen(true);
  };

  const handleLoadFromDrive = async () => {
    setDriveError('');
    if (!driveUrl.trim()) {
      setDriveError('Please paste a Google Drive folder link first.');
      return;
    }
    setFetchingDrive(true);
    try {
      const fetched = await fetchDriveFolderPhotos(driveUrl.trim());
      setPhotos(fetched);
      if (fetched.length === 0) {
        setDriveError('No images found in this Drive folder.');
      }
    } catch (err) {
      setDriveError(err.message || 'Could not load Drive folder.');
    } finally {
      setFetchingDrive(false);
    }
  };

  const handleSaveAlbum = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setDriveError('Please enter an album title.');
      return;
    }

    const extraPhotos = manualLinks
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, i) => normalizePhotoEntry(line, photos.length + i));

    const combinedPhotos = [...photos, ...extraPhotos];
    if (combinedPhotos.length === 0) {
      setDriveError('Load photos from a Google Drive folder or paste photo links before creating the album.');
      return;
    }

    setSaving(true);
    try {
      if (editingAlbum) {
        await updateAlbum(editingAlbum.id, {
          title: title.trim(),
          clientName: clientName.trim(),
          eventDate: eventDate.trim(),
          driveUrl: driveUrl.trim(),
          driveFolderId: extractDriveFolderId(driveUrl.trim()),
          pin: pin.trim(),
          photos: combinedPhotos,
          coverUrl: combinedPhotos[0]?.thumbUrl || editingAlbum.coverUrl || '',
        });
      } else {
        await createAlbum({
          title: title.trim(),
          clientName: clientName.trim(),
          eventDate: eventDate.trim(),
          driveUrl: driveUrl.trim(),
          driveFolderId: extractDriveFolderId(driveUrl.trim()),
          pin: pin.trim(),
          photos: combinedPhotos,
          coverUrl: combinedPhotos[0]?.thumbUrl || '',
          active: true,
        });
      }
      resetForm();
      setModalOpen(false);
      await loadAlbums();
    } finally {
      setSaving(false);
    }
  };

  const getShareUrl = (album) => `${window.location.origin}/album/${album.slug || album.id}`;

  const copyLink = async (album) => {
    const url = getShareUrl(album);
    await navigator.clipboard.writeText(url);
    setCopiedId(album.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const shareOnWhatsApp = (album) => {
    const url = getShareUrl(album);
    const pinLine = album.pin ? `\nPIN: *${album.pin}*` : '';
    const msg = `Hi${album.clientName ? ` ${album.clientName}` : ''}! 📸\n\nYour *${album.title}* photo album is ready!\nView & download your photos (single or bulk ZIP) here:\n${url}${pinLine}\n\n— MUXX Digital Studio`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const toggleActive = async (album) => {
    await updateAlbum(album.id, { active: album.active === false });
    await loadAlbums();
  };

  const handleSyncDrive = async (album) => {
    if (!album.driveUrl || syncingId) return;
    setSyncingId(album.id);
    try {
      const fresh = await fetchDriveFolderPhotos(album.driveUrl);
      if (fresh.length > 0) {
        const existingMap = new Map((album.photos || []).map((p) => [p.id, p]));
        fresh.forEach((p) => existingMap.set(p.id, p));
        const merged = Array.from(existingMap.values());
        await updateAlbum(album.id, {
          photos: merged,
          coverUrl: merged[0]?.thumbUrl || album.coverUrl || '',
        });
        await loadAlbums();
      }
    } catch {
      // keep existing photos if Drive folder check fails
    } finally {
      setSyncingId(null);
    }
  };

  const handleDelete = async (album) => {
    if (!window.confirm(`Delete album "${album.title}"?`)) return;
    await deleteAlbum(album.id);
    await loadAlbums();
  };

  return (
    <div className="albums-page">
      <div className="albums-header">
        <div>
          <h1 className="albums-title">
            <Camera size={24} className="albums-title-icon" /> Client Photo Albums
          </h1>
          <p className="albums-subtitle">
            Paste a Google Drive album folder link and generate a clean client gallery link with single &amp; bulk ZIP download.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
        >
          <Plus size={17} /> New Photo Album
        </button>
      </div>

      {loading ? (
        <div className="albums-loading glass-card">Loading albums…</div>
      ) : albums.length === 0 ? (
        <div className="albums-empty glass-card">
          <Images size={44} className="albums-empty-icon" />
          <h3>No Photo Albums Yet</h3>
          <p>Upload your shoot to Google Drive, share the folder as &ldquo;Anyone with the link&rdquo;, and create a client gallery link in seconds.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
          >
            <Plus size={16} /> Create First Album
          </button>
        </div>
      ) : (
        <div className="albums-grid">
          {albums.map((album) => {
            const shareUrl = getShareUrl(album);
            const isActive = album.active !== false;
            const count = album.photos?.length || 0;
            return (
              <div key={album.id} className={`album-card glass-card ${!isActive ? 'album-inactive' : ''}`}>
                <div className="album-cover-wrap">
                  {album.coverUrl ? (
                    <img src={album.coverUrl} alt={album.title} className="album-cover-img" />
                  ) : (
                    <div className="album-cover-placeholder">
                      <Camera size={32} />
                    </div>
                  )}
                  <span className="album-count-pill">{count} Photos</span>
                  <span className="album-views-pill">
                    <Eye size={11} /> {Number(album.views || 0)} Views
                  </span>
                  {album.pin && (
                    <span className="album-pin-pill">
                      <Lock size={11} /> PIN: {album.pin}
                    </span>
                  )}
                </div>

                <div className="album-body">
                  <div className="album-meta-row">
                    <h3 className="album-card-title">{album.title}</h3>
                    <span className={`album-status-badge ${isActive ? 'is-live' : 'is-hidden'}`}>
                      {isActive ? 'Live' : 'Hidden'}
                    </span>
                  </div>
                  {(album.clientName || album.eventDate) && (
                    <p className="album-client-line">
                      {album.clientName}{album.clientName && album.eventDate ? ' · ' : ''}{album.eventDate}
                    </p>
                  )}

                  <div className="album-link-box">
                    <Link2 size={14} className="album-link-icon" />
                    <span className="album-link-text">{shareUrl}</span>
                    <button
                      type="button"
                      className="album-copy-btn"
                      onClick={() => copyLink(album)}
                      title="Copy client link"
                    >
                      {copiedId === album.id ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>

                  <div className="album-actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => shareOnWhatsApp(album)}
                    >
                      <MessageCircle size={14} /> Send WhatsApp
                    </button>
                    <a
                      href={`/album/${album.slug || album.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline"
                    >
                      <ExternalLink size={14} /> Open
                    </a>
                    <button
                      type="button"
                      className="album-icon-btn"
                      onClick={() => openEditModal(album)}
                      title="Edit album"
                    >
                      <Pencil size={15} />
                    </button>
                    {album.driveUrl && (
                      <button
                        type="button"
                        className="album-icon-btn"
                        onClick={() => handleSyncDrive(album)}
                        disabled={syncingId === album.id}
                        title="Sync new photos from Drive"
                      >
                        <RefreshCw size={15} className={syncingId === album.id ? 'album-spin' : ''} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="album-icon-btn"
                      onClick={() => toggleActive(album)}
                      title={isActive ? 'Hide album' : 'Show album'}
                    >
                      {isActive ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button
                      type="button"
                      className="album-icon-btn danger"
                      onClick={() => handleDelete(album)}
                      title="Delete album"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="album-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="album-modal glass-card" onClick={(e) => e.stopPropagation()}>
            <div className="album-modal-header">
              <h2>{editingAlbum ? 'Edit Photo Album' : 'Create Client Photo Album'}</h2>
              <button type="button" className="album-icon-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveAlbum} className="album-form">
              <div className="album-form-row">
                <div className="album-field">
                  <label>Album Title *</label>
                  <input
                    type="text"
                    placeholder="e.g. Kavindu & Nethmi Wedding"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="album-field">
                  <label>Client Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Kavindu Perera"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                  />
                </div>
              </div>

              <div className="album-form-row">
                <div className="album-field">
                  <label>Event Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Dec 2026"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
                <div className="album-field">
                  <label>Optional PIN (Privacy)</label>
                  <input
                    type="text"
                    placeholder="e.g. 2026 (leave blank for public)"
                    value={pin}
                    maxLength={8}
                    onChange={(e) => setPin(e.target.value)}
                  />
                </div>
              </div>

              <div className="album-field">
                <label>Google Drive Folder Link (Share as &ldquo;Anyone with the link&rdquo;)</label>
                <div className="album-drive-input-row">
                  <input
                    type="url"
                    placeholder="https://drive.google.com/drive/folders/..."
                    value={driveUrl}
                    onChange={(e) => setDriveUrl(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={handleLoadFromDrive}
                    disabled={fetchingDrive}
                  >
                    {fetchingDrive ? <RefreshCw size={15} className="spin" /> : <FolderOpen size={15} />}
                    <span>{fetchingDrive ? 'Loading…' : 'Load Photos'}</span>
                  </button>
                </div>
              </div>

              {driveError && <div className="album-error-banner">{driveError}</div>}

              {photos.length > 0 && (
                <div className="album-preview-strip">
                  <div className="album-preview-label">
                    Loaded {photos.length} photos from Google Drive
                  </div>
                  <div className="album-preview-thumbs">
                    {photos.slice(0, 8).map((p) => (
                      <img key={p.id} src={p.thumbUrl} alt={p.name} />
                    ))}
                    {photos.length > 8 && (
                      <span className="album-more-badge">+{photos.length - 8}</span>
                    )}
                  </div>
                </div>
              )}

              <div className="album-field">
                <label>Or Paste Individual Photo / Drive File Links (1 per line, optional)</label>
                <textarea
                  rows={3}
                  placeholder="https://drive.google.com/file/d/..."
                  value={manualLinks}
                  onChange={(e) => setManualLinks(e.target.value)}
                />
              </div>

              <div className="album-modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving
                    ? (editingAlbum ? 'Saving…' : 'Creating…')
                    : (editingAlbum ? 'Save Album Changes' : 'Generate Client Album Link')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
