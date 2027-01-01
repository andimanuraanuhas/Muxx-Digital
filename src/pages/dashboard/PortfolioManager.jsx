import { useEffect, useState } from 'react';
import {
  Briefcase, Plus, Pencil, Trash2, Eye, EyeOff, Upload, Video,
  Globe, Image as ImageIcon, X, ExternalLink, Award, Palette, Code, PenTool, Film, Camera, Sparkles, Loader2, Star
} from 'lucide-react';
import {
  createProject,
  deleteProject,
  getAllProjects,
  MAX_HERO_FEATURED_PROJECTS,
  getServiceColor,
  mapServiceToCategory,
  updateProject,
} from '../../services/projectsService';
import { askGemini } from '../../ai';
import { getProjectGallery, parseVideoSource } from '../../utils/portfolioMedia';
import { fetchDriveFolderPhotos } from '../../services/albumsService';
import { supabase } from '../../supabase';
import { useModal } from '../../context/ModalContext';
import './PortfolioManager.css';

const MAX_PORTFOLIO_IMAGES = 10;
const MAX_VIDEO_MB = 100;
const LINKED_DRIVE_FOLDER_URL = 'https://drive.google.com/drive/folders/1DYVAAn_13VHio3wxh0QHSwDYhYEfoyy8';

const CATEGORY_MATERIAL_CONFIG = {
  'Graphic Design': {
    imageLabel: 'Design / Poster Upload or Image URL *',
    liveLabel: 'Original Post / Social Link (FB, IG, Behance) — Optional',
    livePlaceholder: 'https://facebook.com/... or https://instagram.com/...',
    showImage: true,
    showVideo: false,
    showLiveUrl: true,
  },
  'Logo & Brand Identity': {
    imageLabel: 'Logo Upload (PNG / SVG / WebP) or Image URL *',
    liveLabel: 'Original Post / Social Link (FB, IG, Behance) — Optional',
    livePlaceholder: 'https://facebook.com/... or https://instagram.com/...',
    showImage: true,
    showVideo: false,
    showLiveUrl: true,
  },
  'Photography': {
    imageLabel: 'Photo Upload or Image URL *',
    liveLabel: 'Original Post / Album Link (FB, IG, Drive) — Optional',
    livePlaceholder: 'https://facebook.com/... or https://instagram.com/...',
    showImage: true,
    showVideo: false,
    showLiveUrl: true,
  },
  'Video Editing': {
    imageLabel: 'Optional Cover Thumbnail Upload or URL',
    videoLabel: 'Video Link (YouTube, Shorts, Reel, Facebook, MP4) *',
    liveLabel: 'Original Social Post Link (FB, IG, YouTube, TikTok) — Optional',
    livePlaceholder: 'https://youtube.com/... or https://instagram.com/reel/...',
    showImage: true,
    showVideo: true,
    showLiveUrl: true,
  },
  'Videography': {
    imageLabel: 'Optional Cover Thumbnail Upload or URL',
    videoLabel: 'Video / Shoot Reel Link (YouTube, Reel, Facebook, MP4) *',
    liveLabel: 'Original Social Post Link (FB, IG, YouTube, TikTok) — Optional',
    livePlaceholder: 'https://facebook.com/... or https://instagram.com/reel/...',
    showImage: true,
    showVideo: true,
    showLiveUrl: true,
  },
  'Web Development': {
    imageLabel: 'Website Screenshot / Mockup Upload or Image URL',
    liveLabel: 'Live Website URL *',
    livePlaceholder: 'https://your-live-website.com',
    showImage: true,
    showVideo: false,
    showLiveUrl: true,
  },
  'UI/UX Design': {
    imageLabel: 'UI Mockup / Screen Upload or Image URL *',
    liveLabel: 'Figma / Interactive Prototype Link (optional)',
    livePlaceholder: 'https://figma.com/file/...',
    showImage: true,
    showVideo: false,
    showLiveUrl: true,
  },
};

function buildFallbackPortfolioDescription({ title, service, client, tags }) {
  const clientPart = client ? ` for ${client}` : '';
  const tagPart = tags.length > 0 ? ` featuring ${tags.slice(0, 3).join(', ')}` : '';
  switch (service) {
    case 'Logo & Brand Identity':
      return `Custom brand identity and distinctive logo system crafted${clientPart}${tagPart}, designed for crisp scalability across digital and print touchpoints.`;
    case 'Video Editing':
      return `High-impact commercial video edit and color-graded storytelling produced${clientPart}${tagPart}, paced for maximum audience engagement.`;
    case 'Videography':
      return `Cinematic on-location video production and visual direction captured${clientPart}${tagPart} with broadcast-grade framing and lighting.`;
    case 'Web Development':
      return `Modern, responsive web platform engineered${clientPart}${tagPart}, combining fast performance, clean architecture, and a conversion-focused UI.`;
    case 'UI/UX Design':
      return `User-centered interface and interactive design system crafted${clientPart}${tagPart} for effortless navigation and refined visual hierarchy.`;
    case 'Photography':
      return `High-resolution editorial and event photography captured${clientPart}${tagPart} with studio-grade color retouching and composition.`;
    default:
      return `Bespoke graphic design and visual campaign assets created${clientPart}${tagPart} to elevate brand presence and audience impact.`;
  }
}

const PORTFOLIO_CATEGORIES = [
  { value: 'Graphic Design', id: 'graphic', label: 'Graphic Design', icon: Palette },
  { value: 'Logo & Brand Identity', id: 'logos', label: 'Logos & Branding', icon: Award },
  { value: 'Video Editing', id: 'video', label: 'Video Editing', icon: Video },
  { value: 'Web Development', id: 'web', label: 'Web Development', icon: Code },
  { value: 'UI/UX Design', id: 'uiux', label: 'UI/UX Design', icon: PenTool },
  { value: 'Videography', id: 'videography', label: 'Videography', icon: Film },
  { value: 'Photography', id: 'photography', label: 'Photography', icon: Camera },
];

function compressImageToDataUrl(file, maxDim = 1280, quality = 0.8) {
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
        resolve(canvas.toDataURL(isPng ? 'image/webp' : 'image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Could not read image'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

function compressImageSourceToDataUrl(source, maxDim = 480) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('Could not prepare the homepage image.'));
        return;
      }
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/webp', 0.7));
    };
    img.onerror = () => reject(new Error('Could not prepare the homepage image.'));
    img.src = source;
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
  const [galleryImages, setGalleryImages] = useState([]);
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [videoAspect, setVideoAspect] = useState('auto');
  const [liveUrl, setLiveUrl] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [description, setDescription] = useState('');
  const [published, setPublished] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [driveFiles, setDriveFiles] = useState([]);
  const [loadingDriveFolder, setLoadingDriveFolder] = useState(false);
  const [showDrivePicker, setShowDrivePicker] = useState(false);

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
    setGalleryImages([]);
    setHeroImageUrl('');
    setImageUrlInput('');
    setMediaUrl('');
    setVideoAspect('auto');
    setLiveUrl('');
    setTagsText('');
    setDescription('');
    setPublished(false);
    setShowDrivePicker(false);
  };

  const openEdit = (item) => {
    setEditingWork(item);
    setTitle(item.title || '');
    setClient(item.client || '');
    setService(item.service || 'Graphic Design');
    setGalleryImages(getProjectGallery(item).slice(0, MAX_PORTFOLIO_IMAGES));
    setHeroImageUrl(item.heroImageUrl || item.thumbnailUrl || getProjectGallery(item)[0] || '');
    setImageUrlInput('');
    setMediaUrl(item.mediaUrl || item.videoUrl || '');
    setVideoAspect(item.videoAspect || 'auto');
    setLiveUrl(item.liveUrl || item.projectUrl || '');
    setTagsText(Array.isArray(item.tags) ? item.tags.join(', ') : '');
    setDescription(item.description || '');
    setPublished(item.publishedToPortfolio !== false);
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    const remaining = MAX_PORTFOLIO_IMAGES - galleryImages.length;
    if (remaining <= 0) {
      toast(`Maximum ${MAX_PORTFOLIO_IMAGES} images allowed per work.`, 'info');
      return;
    }

    try {
      const selected = files.slice(0, remaining);
      const uploaded = await Promise.all(selected.map((file) => compressImageToDataUrl(file, 1080, 0.78)));
      if (!galleryImages.length) {
        setHeroImageUrl(await compressImageToDataUrl(selected[0], 480, 0.68));
      }
      setGalleryImages((prev) => [...prev, ...uploaded].slice(0, MAX_PORTFOLIO_IMAGES));
      toast(`${uploaded.length} image${uploaded.length > 1 ? 's' : ''} added!`, 'success');
    } catch (err) {
      toast(err.message || 'Could not load image.', 'error');
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    if (galleryImages.length >= MAX_PORTFOLIO_IMAGES) {
      toast(`Maximum ${MAX_PORTFOLIO_IMAGES} images allowed per work.`, 'info');
      return;
    }
    if (!galleryImages.length) setHeroImageUrl(url);
    setGalleryImages((prev) => [...prev, url]);
    setImageUrlInput('');
  };

  const handleLoadLinkedDriveFolder = async () => {
    setShowDrivePicker(true);
    setLoadingDriveFolder(true);
    try {
      const files = await fetchDriveFolderPhotos(LINKED_DRIVE_FOLDER_URL);
      setDriveFiles(files);
      if (files.length === 0) {
        toast('No files found in the linked Drive folder. Make sure it is shared as "Anyone with the link".', 'info');
      }
    } catch (err) {
      toast(err.message || 'Could not read linked Drive folder.', 'error');
    } finally {
      setLoadingDriveFolder(false);
    }
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const maxBytes = MAX_VIDEO_MB * 1024 * 1024;
    if (file.size > maxBytes) {
      toast(`Video is over ${MAX_VIDEO_MB} MB. Please compress it or paste a Google Drive / YouTube link.`, 'error');
      return;
    }

    if (supabase) {
      setUploadingVideo(true);
      try {
        const ext = (file.name.split('.').pop() || 'mp4').replace(/[^a-z0-9]/gi, '');
        const filePath = `videos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('portfolio-media')
          .upload(filePath, file, {
            contentType: file.type || 'video/mp4',
            upsert: false,
          });

        if (uploadError) {
          throw uploadError;
        }

        const { data: urlData } = supabase.storage
          .from('portfolio-media')
          .getPublicUrl(filePath);

        if (urlData?.publicUrl) {
          setMediaUrl(urlData.publicUrl);
          toast(`Video "${file.name}" uploaded!`, 'success');
          return;
        }
      } catch (err) {
        if (file.size <= 10 * 1024 * 1024) {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              setMediaUrl(reader.result);
              toast(`Video "${file.name}" loaded!`, 'success');
            }
          };
          reader.readAsDataURL(file);
          return;
        }
        toast(
          err?.message?.includes('Bucket') || err?.statusCode === '404'
            ? 'Run the portfolio-media storage SQL migration in Supabase Dashboard first, or paste a Google Drive / YouTube link.'
            : (err?.message || 'Video upload failed. You can paste a Google Drive / YouTube link instead.'),
          'error',
        );
        return;
      } finally {
        setUploadingVideo(false);
      }
    }
  };

  const handleGenerateAiDescription = async () => {
    if (!title.trim()) {
      toast('Enter a Project / Work Title first so AI can write a tailored description.', 'info');
      return;
    }
    const parsedTags = tagsText.split(',').map((t) => t.trim()).filter(Boolean);
    setGeneratingAi(true);
    try {
      const prompt = `Write a concise, polished 2-sentence portfolio case-study description (plain text only, no markdown, max 38 words) for a MUXX Digital project titled "${title.trim()}" in the "${service}" category${client.trim() ? ` for client "${client.trim()}"` : ''}${parsedTags.length ? ` with tags: ${parsedTags.join(', ')}` : ''}.`;
      const reply = await askGemini(prompt, 'admin');
      if (reply && !reply.includes('Muxx Admin AI Insight') && !reply.includes('Creative Project Concept')) {
        setDescription(reply.replace(/[*#`]/g, '').trim());
      } else {
        setDescription(buildFallbackPortfolioDescription({ title: title.trim(), service, client: client.trim(), tags: parsedTags }));
      }
      toast('AI description generated!', 'success');
    } catch {
      setDescription(buildFallbackPortfolioDescription({ title: title.trim(), service, client: client.trim(), tags: parsedTags }));
    } finally {
      setGeneratingAi(false);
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
      thumbnailUrl: galleryImages[0] || '',
      heroImageUrl: heroImageUrl || galleryImages[0] || '',
      galleryImages,
      mediaUrl: mediaUrl.trim(),
      videoAspect: videoAspect === 'auto' ? '' : videoAspect,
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

  const toggleHeroFeature = async (item) => {
    const next = item.featuredOnHero !== true;
    if (next && heroSelectedCount >= MAX_HERO_FEATURED_PROJECTS) {
      toast(`You can select up to ${MAX_HERO_FEATURED_PROJECTS} projects for the homepage hero.`, 'error');
      return;
    }

    try {
      const currentImage = item.heroImageUrl || item.thumbnailUrl || getProjectGallery(item)[0] || '';
      const optimizedHeroImage = next && currentImage
        ? item.heroImageUrl || (/^data:image\//i.test(currentImage)
          ? await compressImageSourceToDataUrl(currentImage)
          : currentImage)
        : item.heroImageUrl;
      await updateProject(item.id, {
        featuredOnHero: next,
        ...(optimizedHeroImage ? { heroImageUrl: optimizedHeroImage } : {}),
      });
      toast(next ? 'Added to homepage hero' : 'Removed from homepage hero', 'success');
      await loadWorks();
    } catch (error) {
      toast(error.message || 'Could not update homepage hero selection.', 'error');
    }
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
  const heroSelectedCount = works.filter((work) => work.featuredOnHero === true).length;
  const heroSelectionConfigured = works.some((work) =>
    Object.prototype.hasOwnProperty.call(work, 'featuredOnHero')
  );

  return (
    <div className="pm-page">
      <div className="pm-header">
        <div>
          <h1 className="pm-title">
            <Briefcase size={24} className="pm-title-icon" /> Portfolio Works
          </h1>
          <p className="pm-subtitle">
            Manage live portfolio work and choose up to twelve image projects for the animated homepage hero.
          </p>
        </div>
        <div className="pm-hero-summary" role="status">
          <Sparkles size={16} /> Homepage hero selection
          <strong>
            {heroSelectionConfigured
              ? `${heroSelectedCount} / ${MAX_HERO_FEATURED_PROJECTS}`
              : `Auto (up to ${MAX_HERO_FEATURED_PROJECTS})`}
          </strong>
          <span>Only published projects with a cover image appear there.</span>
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
            const isHeroFeatured = item.featuredOnHero === true;
            const canFeatureOnHero = isPublished && Boolean(getProjectGallery(item)[0]);
            return (
              <div key={item.id} className={`pm-card glass-card ${!isPublished ? 'is-hidden' : ''}`}>
                <div className="pm-thumb" style={{ background: `linear-gradient(135deg, ${item.color || '#a855f7'}22, ${item.color || '#a855f7'}44)` }}>
                  {getProjectGallery(item)[0] ? (
                    <img
                      src={getProjectGallery(item)[0]}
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
                  {isHeroFeatured && <span className="pm-hero-badge"><Star size={12} fill="currentColor" /> Hero</span>}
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
                      className={`pm-icon-btn pm-hero-toggle ${isHeroFeatured ? 'is-active' : ''}`}
                      onClick={() => toggleHeroFeature(item)}
                      disabled={!isHeroFeatured && (!canFeatureOnHero || heroSelectedCount >= MAX_HERO_FEATURED_PROJECTS)}
                      title={isHeroFeatured ? 'Remove from homepage hero' : 'Show in homepage hero'}
                      aria-label={isHeroFeatured ? `Remove ${item.title} from homepage hero` : `Show ${item.title} in homepage hero`}
                      aria-pressed={isHeroFeatured}
                    >
                      <Star size={15} fill={isHeroFeatured ? 'currentColor' : 'none'} />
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

      {modalOpen && (() => {
        const matConfig = CATEGORY_MATERIAL_CONFIG[service] || CATEGORY_MATERIAL_CONFIG['Graphic Design'];
        const previewCategory = mapServiceToCategory(service);
        const previewColor = getServiceColor(service);
        const previewTags = tagsText.split(',').map((t) => t.trim()).filter(Boolean);
        const detectedVideo = matConfig.showVideo ? parseVideoSource(mediaUrl) : { embedUrl: null, isDirect: false, label: '', isVertical: false };
        const effectiveRatio = videoAspect === 'auto' ? (detectedVideo.isVertical ? '9:16' : '16:9') : videoAspect;
        const isVerticalPreview = effectiveRatio === '9:16';

        return (
        <div className="pm-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="pm-modal pm-modal-wide glass-card" onClick={(e) => e.stopPropagation()}>
            <div className="pm-modal-header">
              <h2>{editingWork ? 'Edit Portfolio Work' : 'Add Work to Portfolio'}</h2>
              <button type="button" className="pm-icon-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="pm-modal-split">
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

                {matConfig.showVideo && (
                  <>
                    <div className="pm-field">
                      <div className="pm-label-with-action">
                        <label><Video size={13} /> {matConfig.videoLabel}</label>
                        {detectedVideo.label && (
                          <span className="pm-detected-badge">Detected: {detectedVideo.label}</span>
                        )}
                      </div>
                      <div className="pm-upload-row">
                        <label className="btn btn-outline btn-sm pm-upload-btn">
                          {uploadingVideo ? <Loader2 size={15} className="pm-spin" /> : <Upload size={15} />}
                          <span>{uploadingVideo ? 'Uploading…' : 'Upload Video (100MB)'}</span>
                          <input type="file" accept="video/*" hidden disabled={uploadingVideo} onChange={handleVideoUpload} />
                        </label>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm pm-upload-btn"
                          onClick={handleLoadLinkedDriveFolder}
                          disabled={loadingDriveFolder}
                        >
                          {loadingDriveFolder ? <Loader2 size={14} className="pm-spin" /> : <ExternalLink size={14} />}
                          <span>Pick from Drive Folder</span>
                        </button>
                      </div>
                      <div className="pm-upload-row" style={{ marginTop: '6px' }}>
                        <input
                          type="text"
                          placeholder="Or paste Google Drive, YouTube, Shorts, Reel, or MP4 link"
                          value={mediaUrl.startsWith('data:video/') ? 'Uploaded Video File (ready)' : mediaUrl}
                          onChange={(e) => setMediaUrl(e.target.value)}
                        />
                        {mediaUrl && (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMediaUrl('')}>
                            Clear
                          </button>
                        )}
                      </div>
                      {showDrivePicker && (
                        <div className="pm-drive-picker">
                          <div className="pm-drive-picker-head">
                            <span>Linked Drive Folder Files ({driveFiles.length})</span>
                            <button type="button" className="pm-clear-img" style={{ position: 'static' }} onClick={() => setShowDrivePicker(false)}>
                              Close
                            </button>
                          </div>
                          {loadingDriveFolder ? (
                            <div className="pm-drive-picker-empty">Loading files from Drive folder…</div>
                          ) : driveFiles.length === 0 ? (
                            <div className="pm-drive-picker-empty">
                              No files found. Upload files to your linked Drive folder and make sure sharing is &ldquo;Anyone with the link&rdquo;.
                            </div>
                          ) : (
                            <div className="pm-drive-picker-list">
                              {driveFiles.map((f) => (
                                <button
                                  key={f.id}
                                  type="button"
                                  className="pm-drive-file-item"
                                  onClick={() => {
                                    setMediaUrl(`https://drive.google.com/file/d/${f.id}/view`);
                                    setShowDrivePicker(false);
                                    toast(`Selected "${f.name}"`, 'success');
                                  }}
                                >
                                  <Video size={14} />
                                  <span>{f.name}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pm-field">
                      <label>Video Orientation / Aspect Ratio</label>
                      <div className="pm-ratio-pills">
                        {[
                          { id: 'auto', label: 'Auto Detect' },
                          { id: '16:9', label: '16:9 Landscape' },
                          { id: '9:16', label: '9:16 Portrait / Reel' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            className={`pm-ratio-pill ${videoAspect === opt.id ? 'is-active' : ''}`}
                            onClick={() => setVideoAspect(opt.id)}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {matConfig.showLiveUrl && (
                  <div className="pm-field">
                    <label><Globe size={13} /> {matConfig.liveLabel}</label>
                    <input
                      type="url"
                      placeholder={matConfig.livePlaceholder || 'https://...'}
                      value={liveUrl}
                      onChange={(e) => setLiveUrl(e.target.value)}
                    />
                  </div>
                )}

                {matConfig.showImage && (
                  <div className="pm-field">
                    <div className="pm-label-with-action">
                      <label><ImageIcon size={13} /> {matConfig.imageLabel}</label>
                      <span className="pm-img-count">{galleryImages.length} / {MAX_PORTFOLIO_IMAGES}</span>
                    </div>
                    <div className="pm-upload-row">
                      <label className="btn btn-outline btn-sm pm-upload-btn">
                        <Upload size={15} /> Upload Images
                        <input type="file" accept="image/*" multiple hidden onChange={handleImageUpload} />
                      </label>
                      <input
                        type="text"
                        placeholder="Or paste image URL & click Add"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                      />
                      {imageUrlInput.trim() && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddImageUrl}>
                          Add
                        </button>
                      )}
                    </div>
                    {galleryImages.length > 0 && (
                      <div className="pm-gallery-strip">
                        {galleryImages.map((src, idx) => (
                          <div key={idx} className="pm-gallery-thumb">
                            <img src={src} alt={`Upload ${idx + 1}`} />
                            <button
                              type="button"
                              className="pm-gallery-remove"
                              onClick={() => {
                                const nextImages = galleryImages.filter((_, imageIndex) => imageIndex !== idx);
                                setGalleryImages(nextImages);
                                if (idx === 0) setHeroImageUrl(nextImages[0] || '');
                              }}
                              aria-label="Remove image"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="pm-field">
                  <div className="pm-label-with-action">
                    <label>Description</label>
                    <button
                      type="button"
                      className="pm-ai-btn"
                      onClick={handleGenerateAiDescription}
                      disabled={generatingAi}
                    >
                      {generatingAi ? <Loader2 size={13} className="pm-spin" /> : <Sparkles size={13} />}
                      <span>{generatingAi ? 'Generating…' : 'Generate with AI'}</span>
                    </button>
                  </div>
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
                    {saving
                      ? 'Saving…'
                      : editingWork
                        ? 'Save Changes'
                        : published
                          ? 'Publish Work'
                          : 'Save as Draft'}
                  </button>
                </div>
              </form>

              {/* Live Website Card Preview */}
              <div className="pm-live-preview-pane">
                <div className="pm-preview-label">
                  <Eye size={13} /> Live Website Card Preview
                </div>
                <div className="pm-web-card-preview glass-card">
                  <div
                    className="pm-web-card-thumb"
                    style={{ background: `linear-gradient(135deg, ${previewColor}18, ${previewColor}32)` }}
                  >
                    {detectedVideo.embedUrl && galleryImages.length > 0 ? (
                      <div className={`pm-preview-video-box ${isVerticalPreview ? 'is-vertical' : 'is-landscape'}`}>
                        <img src={galleryImages[0]} alt={title || 'Cover'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    ) : detectedVideo.embedUrl && !detectedVideo.isDirect ? (
                      <div className={`pm-preview-video-box ${isVerticalPreview ? 'is-vertical' : 'is-landscape'}`}>
                        <iframe src={detectedVideo.embedUrl} title="Video preview" allowFullScreen />
                      </div>
                    ) : detectedVideo.isDirect ? (
                      <div className={`pm-preview-video-box ${isVerticalPreview ? 'is-vertical' : 'is-landscape'}`}>
                        <video src={detectedVideo.embedUrl} controls playsInline preload="metadata" />
                      </div>
                    ) : galleryImages.length > 0 ? (
                      <img
                        src={galleryImages[0]}
                        alt={title || 'Preview'}
                        className={previewCategory === 'logos' ? 'is-logo' : ''}
                      />
                    ) : (
                      <div className="pm-web-card-placeholder" style={{ color: previewColor }}>
                        <ImageIcon size={34} />
                        <span>{service}</span>
                      </div>
                    )}
                  </div>
                  <div className="pm-web-card-info">
                    <h4>{title.trim() || 'Your Project Title'}</h4>
                    <p>
                      {description.trim() || `Short summary of this ${service.toLowerCase()} work will appear here.`}
                    </p>
                    <div className="pm-web-card-tags">
                      {(previewTags.length > 0 ? previewTags : [service]).map((tag, idx) => (
                        <span key={idx} className="pm-web-card-tag">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
