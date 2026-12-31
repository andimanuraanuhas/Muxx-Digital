import { useEffect, useState } from 'react';
import {
  Briefcase, Plus, Pencil, Trash2, Eye, EyeOff, Upload, Video,
  Globe, Image as ImageIcon, X, ExternalLink, Award, Palette, Code, PenTool, Film, Camera
} from 'lucide-react';
import {
  createProject,
  deleteProject,
  getAllProjects,
  getServiceColor,
  mapServiceToCategory,
  updateProject,
} from '../../services/projectsService';
import { useModal } from '../../context/ModalContext';
import './PortfolioManager.css';

const PORTFOLIO_CATEGORIES = [
  { value: 'Graphic Design', id: 'graphic', label: 'Graphic Design', icon: Palette },
  { value: 'Logo & Brand Identity', id: 'logos', label: 'Logos & Branding', icon: Award },
  { value: 'Video Editing', id: 'video', label: 'Video Editing', icon: Video },
  { value: 'Web Development', id: 'web', label: 'Web Development', icon: Code },
  { value: 'UI/UX Design', id: 'uiux', label: 'UI/UX Design', icon: PenTool },
  { value: 'Videography', id: 'videography', label: 'Videography', icon: Film },
  { value: 'Photography', id: 'photography', label: 'Photography', icon: Camera },
];

function compressImageToDataUrl(file, maxDim = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const isPng = file.type === 'image/png' || file.type === 'image/webp';
        resolve(canvas.toDataURL(isPng ? 'image/webp' : 'image/jpeg', 0.86));
      };
      img.onerror = () => reject(new Error('Could not read image'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export default function PortfolioManager() {
  const { toast } = useModal();
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWork, setEditingWork] = useState(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [service, setService] = useState('Graphic Design');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [description, setDescription] = useState('');
  const [published, setPublished] = useState(true);

  const loadWorks = async () => {
    setLoading(true);
    try {
      const list = await getAllProjects();
      setWorks(Array.isArray(list) ? list : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorks();
  }, []);

  const resetForm = () => {
    setEditingWork(null);
    setTitle('');
    setClient('');
    setService('Graphic Design');
    setThumbnailUrl('');
    setMediaUrl('');
    setLiveUrl('');
    setTagsText('');
    setDescription('');
    setPublished(true);
  };

  const openEdit = (item) => {
    setEditingWork(item);
    setTitle(item.title || '');
    setClient(item.client || '');
    setService(item.service || 'Graphic Design');
    setThumbnailUrl(item.thumbnailUrl || '');
    setMediaUrl(item.mediaUrl || item.videoUrl || '');
    setLiveUrl(item.liveUrl || item.projectUrl || '');
    setTagsText(Array.isArray(item.tags) ? item.tags.join(', ') : '');
    setDescription(item.description || '');
    setPublished(item.publishedToPortfolio !== false);
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setThumbnailUrl(dataUrl);
      toast('Image ready! Save to publish.', 'success');
    } catch (err) {
      toast(err.message || 'Could not load image.', 'error');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast('Please enter a project title.', 'error');
      return;
    }

    const category = mapServiceToCategory(service);
    const color = getServiceColor(service);
    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      client: client.trim(),
      service,
      category,
      color,
      thumbnailUrl: thumbnailUrl.trim(),
      mediaUrl: mediaUrl.trim(),
      liveUrl: liveUrl.trim(),
      tags: tags.length > 0 ? tags : [service],
      description: description.trim() || `${service} work by MUXX Digital.`,
      publishedToPortfolio: published,
      status: editingWork?.status || 'Completed',
    };

    setSaving(true);
    try {
      if (editingWork) {
        await updateProject(editingWork.id, payload);
        toast('Portfolio work updated!', 'success');
      } else {
        await createProject(payload);
        toast('Added to Portfolio!', 'success');
      }
      resetForm();
      setModalOpen(false);
      await loadWorks();
    } catch (err) {
      toast(err.message || 'Could not save portfolio work.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item) => {
    const next = item.publishedToPortfolio === false;
    await updateProject(item.id, { publishedToPortfolio: next });
    toast(next ? 'Published to website Portfolio' : 'Hidden from website Portfolio', 'info');
    await loadWorks();
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}" from Portfolio?`)) return;
    await deleteProject(item.id);
    toast('Removed from Portfolio.', 'info');
    await loadWorks();
  };

  const filtered = activeFilter === 'all'
    ? works
    : works.filter((w) => w.category === activeFilter || mapServiceToCategory(w.service) === activeFilter);

  return (
    <div className="pm-page">
      <div className="pm-header">
        <div>
          <h1 className="pm-title">
            <Briefcase size={24} className="pm-title-icon" /> Portfolio Works
          </h1>
          <p className="pm-subtitle">
            Upload and manage your completed Videos, Web Projects, Graphic Designs, Logos, and Photography shown on the live website.
          </p>
        </div>
        <div className="pm-header-actions">
          <a href="/portfolio" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
            <ExternalLink size={15} /> View Live Portfolio
          </a>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
          >
            <Plus size={17} /> Add Work
          </button>
        </div>
      </div>

      <div className="pm-filters">
        <button
          type="button"
          className={`pm-filter-chip ${activeFilter === 'all' ? 'is-active' : ''}`}
          onClick={() => setActiveFilter('all')}
        >
          All ({works.length})
        </button>
        {PORTFOLIO_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const count = works.filter((w) => w.category === cat.id || mapServiceToCategory(w.service) === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              className={`pm-filter-chip ${activeFilter === cat.id ? 'is-active' : ''}`}
              onClick={() => setActiveFilter(cat.id)}
            >
              <Icon size={14} /> {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="pm-empty glass-card">Loading portfolio works…</div>
      ) : filtered.length === 0 ? (
        <div className="pm-empty glass-card">
          <Briefcase size={42} className="pm-empty-icon" />
          <h3>No Portfolio Works Here Yet</h3>
          <p>Click &ldquo;Add Work&rdquo; to upload your videos, websites, designs, logos, or photography.</p>
        </div>
      ) : (
        <div className="pm-grid">
          {filtered.map((item) => {
            const isPublished = item.publishedToPortfolio !== false;
            return (
              <div key={item.id} className={`pm-card glass-card ${!isPublished ? 'is-hidden' : ''}`}>
                <div className="pm-thumb" style={{ background: `linear-gradient(135deg, ${item.color || '#a855f7'}22, ${item.color || '#a855f7'}44)` }}>
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className={item.category === 'logos' ? 'is-logo' : ''}
                    />
                  ) : (
                    <div className="pm-thumb-placeholder">
                      {(item.mediaUrl || item.videoUrl) ? <Video size={32} /> : <ImageIcon size={32} />}
                      <span>{(item.mediaUrl || item.videoUrl) ? 'Video Link Attached' : item.service}</span>
                    </div>
                  )}
                  <span className={`pm-status-pill ${isPublished ? 'is-live' : 'is-draft'}`}>
                    {isPublished ? 'Live' : 'Hidden'}
                  </span>
                </div>

                <div className="pm-card-body">
                  <div className="pm-card-cat">{item.service}</div>
                  <h3>{item.title}</h3>
                  {item.client && <div className="pm-card-client">Client: {item.client}</div>}
                  <p>{item.description}</p>

                  <div className="pm-card-actions">
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => openEdit(item)}>
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="pm-icon-btn"
                      onClick={() => togglePublish(item)}
                      title={isPublished ? 'Hide from Portfolio' : 'Publish to Portfolio'}
                    >
                      {isPublished ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button
                      type="button"
                      className="pm-icon-btn danger"
                      onClick={() => handleDelete(item)}
                      title="Delete work"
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
        <div className="pm-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="pm-modal glass-card" onClick={(e) => e.stopPropagation()}>
            <div className="pm-modal-header">
              <h2>{editingWork ? 'Edit Portfolio Work' : 'Add Work to Portfolio'}</h2>
              <button type="button" className="pm-icon-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="pm-form">
              <div className="pm-form-row">
                <div className="pm-field">
                  <label>Project / Work Title *</label>
                  <input
                    type="text"
                    placeholder="e.g. Apex Tech Rebrand Logo / E-Commerce Site"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="pm-field">
                  <label>Category *</label>
                  <select value={service} onChange={(e) => setService(e.target.value)}>
                    {PORTFOLIO_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.value}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pm-form-row">
                <div className="pm-field">
                  <label>Client / Brand Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Waveform Events"
                    value={client}
                    onChange={(e) => setClient(e.target.value)}
                  />
                </div>
                <div className="pm-field">
                  <label>Tags (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Logo Design, Branding, 2026"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                  />
                </div>
              </div>

              <div className="pm-field">
                <label>Image / Design / Logo Upload or Image URL</label>
                <div className="pm-upload-row">
                  <label className="btn btn-outline btn-sm pm-upload-btn">
                    <Upload size={15} /> Upload Image
                    <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
                  </label>
                  <input
                    type="text"
                    placeholder="Or paste image URL (https://...)"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                  />
                </div>
                {thumbnailUrl && (
                  <div className="pm-img-preview">
                    <img src={thumbnailUrl} alt="Preview" />
                    <button type="button" className="pm-clear-img" onClick={() => setThumbnailUrl('')}>
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="pm-form-row">
                <div className="pm-field">
                  <label><Video size={13} /> Video Link (YouTube, Reel, Facebook, MP4)</label>
                  <input
                    type="url"
                    placeholder="https://youtube.com/watch?v=... or reel link"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                  />
                </div>
                <div className="pm-field">
                  <label><Globe size={13} /> Live Website / Project Link</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                  />
                </div>
              </div>

              <div className="pm-field">
                <label>Description</label>
                <textarea
                  rows={3}
                  placeholder="Short summary of what you designed, built, or shot…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <label className="pm-checkbox-row">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                <span>Publish on live website Portfolio immediately</span>
              </label>

              <div className="pm-modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editingWork ? 'Save Changes' : 'Publish Work'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
