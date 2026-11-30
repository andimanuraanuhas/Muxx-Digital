import { useState, useEffect, useRef } from 'react';
import {
  Sparkles, Plus, Trash2, Globe, Eye, EyeOff, Image as ImageIcon,
  CheckCircle, RefreshCw, X, Upload, Crop, ZoomIn, RotateCcw, Sun
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import {
  getAllBrands,
  createBrand,
  updateBrand,
  deleteBrand,
  DEFAULT_BRANDS
} from '../../services/brandsService';
import './Brands.css';

export default function Brands() {
  const { confirm, toast } = useModal();
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New brand form
  const [newBrand, setNewBrand] = useState({
    name: '',
    logoUrl: '',
    logoText: '',
    symbol: '✦',
    color: '#a855f7',
    active: true
  });

  // Logo crop & highlight state
  const [rawLogoSrc, setRawLogoSrc] = useState('');
  const [cropZoom, setCropZoom] = useState(1);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const [logoTone, setLogoTone] = useState('bright'); // 'original' | 'bright' | 'white'
  const [draggingCrop, setDraggingCrop] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const cropImgRef = useRef(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getAllBrands();
      setBrands(data || DEFAULT_BRANDS);
    } catch (e) {
      console.warn('Failed to load brands:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        toast('Image must be under 4MB', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setRawLogoSrc(reader.result);
        setCropZoom(1);
        setCropOffset({ x: 0, y: 0 });
        setNewBrand(prev => ({
          ...prev,
          logoUrl: reader.result
        }));
        toast('Logo loaded! Crop & highlight below before saving.', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  // Auto-trim transparent or near-white outer padding from uploaded logo
  const handleAutoTrim = () => {
    const img = cropImgRef.current;
    if (!img || !img.naturalWidth) return;
    try {
      const off = document.createElement('canvas');
      off.width = img.naturalWidth;
      off.height = img.naturalHeight;
      const ctx = off.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const { data, width, height } = ctx.getImageData(0, 0, off.width, off.height);
      let minX = width, minY = height, maxX = -1, maxY = -1;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          const a = data[i + 3];
          if (a > 15) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX <= minX || maxY <= minY) return;
      const pad = 12;
      const sx = Math.max(0, minX - pad);
      const sy = Math.max(0, minY - pad);
      const sw = Math.min(width - sx, maxX - minX + 1 + pad * 2);
      const sh = Math.min(height - sy, maxY - minY + 1 + pad * 2);
      const out = document.createElement('canvas');
      out.width = sw;
      out.height = sh;
      out.getContext('2d').drawImage(off, sx, sy, sw, sh, 0, 0, sw, sh);
      const trimmed = out.toDataURL('image/png');
      setRawLogoSrc(trimmed);
      setCropZoom(1.08);
      setCropOffset({ x: 0, y: 0 });
      toast('Empty padding trimmed!', 'success');
    } catch {
      toast('Could not auto-trim external URL (use file upload for auto-trim).', 'info');
    }
  };

  // Render final cropped + highlighted PNG data URL
  const renderCroppedLogo = () => {
    const img = cropImgRef.current;
    if (!img || !img.naturalWidth) return newBrand.logoUrl;
    try {
      const W = 640;
      const H = 240;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, W, H);

      if (logoTone === 'bright') {
        ctx.filter = 'brightness(1.25) contrast(1.15) drop-shadow(0 4px 12px rgba(255,255,255,0.18))';
      } else if (logoTone === 'white') {
        ctx.filter = 'brightness(0) invert(1) drop-shadow(0 4px 12px rgba(255,255,255,0.22))';
      }

      const scaleBase = Math.min(W / img.naturalWidth, H / img.naturalHeight) * 0.85;
      const scale = scaleBase * cropZoom;
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const dx = (W - drawW) / 2 + cropOffset.x * (W / 340);
      const dy = (H - drawH) / 2 + cropOffset.y * (H / 130);
      ctx.drawImage(img, dx, dy, drawW, drawH);
      return canvas.toDataURL('image/png');
    } catch {
      return newBrand.logoUrl;
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newBrand.name.trim()) return;

    try {
      const finalLogoUrl = rawLogoSrc ? renderCroppedLogo() : newBrand.logoUrl;
      const created = await createBrand({ ...newBrand, logoUrl: finalLogoUrl });
      setBrands(prev => [created, ...prev]);
      setIsModalOpen(false);
      toast('Brand logo added and updated on website!', 'success');
      setRawLogoSrc('');
      setCropZoom(1);
      setCropOffset({ x: 0, y: 0 });
      setLogoTone('bright');
      setNewBrand({
        name: '',
        logoUrl: '',
        logoText: '',
        symbol: '✦',
        color: '#a855f7',
        active: true
      });
    } catch (err) {
      toast('Failed to add brand: ' + err.message, 'error');
    }
  };

  const handleToggleActive = async (id, currentActive) => {
    const nextState = !currentActive;
    setBrands(prev => prev.map(b => b.id === id ? { ...b, active: nextState } : b));
    await updateBrand(id, { active: nextState });
    toast(
      nextState ? 'Brand logo is now LIVE on website!' : 'Brand logo hidden from website.',
      nextState ? 'success' : 'info'
    );
  };

  const handleDelete = async (id, brandName) => {
    const ok = await confirm({
      title: 'Delete Brand Logo?',
      message: `Remove "${brandName}" from website marquee? This cannot be undone.`,
      confirmText: 'Delete Brand',
      cancelText: 'Keep',
      variant: 'danger'
    });

    if (ok) {
      setBrands(prev => prev.filter(b => b.id !== id));
      await deleteBrand(id);
      toast('Brand deleted successfully', 'success');
    }
  };

  return (
    <div className="admin-brands-page">
      {/* Header */}
      <div className="brands-page-header">
        <div>
          <h1 className="brands-title">Brand Logos Management</h1>
          <p className="brands-subtitle">
            Upload and manage client and partner brand logos displayed on the website's marquee.
          </p>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => setIsModalOpen(true)}
          id="add-brand-logo-btn"
        >
          <Plus size={16} />
          <span>Add Brand Logo</span>
        </button>
      </div>

      {/* Grid of brand logos */}
      <div className="brands-grid">
        {brands.map((brand) => (
          <div key={brand.id} className="brand-card glass-card">
            {/* Logo Preview Container */}
            <div className="brand-logo-display">
              {brand.logoUrl ? (
                <img
                  src={brand.logoUrl}
                  alt={brand.name}
                  className="brand-logo-img-render"
                />
              ) : (
                <div className="brand-logo-clean-text" style={{ borderColor: `${brand.color}33` }}>
                  <span className="brand-logo-glyph" style={{ color: brand.color }}>
                    {brand.symbol || '✦'}
                  </span>
                  <span className="brand-logo-wordmark">
                    {brand.logoText || (brand.name ? brand.name.toUpperCase() : 'BRAND')}
                  </span>
                </div>
              )}
            </div>

            {/* Info and Actions */}
            <div className="brand-info-row">
              <div>
                <h4 className="brand-card-name">{brand.name}</h4>
                <span className="brand-card-status">
                  {brand.active !== false ? '● Live on Website' : '○ Hidden'}
                </span>
              </div>

              <div className="brand-actions-wrap">
                <button
                  type="button"
                  className={`brand-toggle-btn ${brand.active !== false ? 'active' : 'inactive'}`}
                  onClick={() => handleToggleActive(brand.id, brand.active !== false)}
                  title={brand.active !== false ? 'Click to Hide from Web' : 'Click to Show on Web'}
                >
                  {brand.active !== false ? <Eye size={14} /> : <EyeOff size={14} />}
                  <span>{brand.active !== false ? 'Live' : 'Hidden'}</span>
                </button>

                <button
                  type="button"
                  className="brand-delete-btn"
                  onClick={() => handleDelete(brand.id, brand.name)}
                  title="Delete Brand"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Add Brand Logo */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card animate-scale-in" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Add Brand Logo</h2>
              <button
                className="modal-close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="modal-form">
              <div className="input-group">
                <label className="input-label">Brand Name *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Nike, Red Bull, Apex Tech"
                  value={newBrand.name}
                  onChange={(e) =>
                    setNewBrand({
                      ...newBrand,
                      name: e.target.value,
                      logoText: newBrand.logoText || e.target.value.toUpperCase()
                    })
                  }
                  required
                />
              </div>

              {/* Logo Image Upload or URL */}
              <div className="input-group">
                <label className="input-label">Upload Logo Image (PNG / SVG / WebP)</label>
                <div className="logo-upload-dropzone">
                  <input
                    type="file"
                    accept="image/*"
                    id="brand-file-input"
                    className="file-hidden-input"
                    onChange={handleImageFileChange}
                  />
                  <label htmlFor="brand-file-input" className="upload-dropzone-label">
                    <Upload size={22} className="upload-icon" />
                    <span>Choose logo file from your computer</span>
                    <small>Supports transparent PNG, SVG, JPG</small>
                  </label>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Or Image URL (Optional)</label>
                <input
                  type="url"
                  className="input-field"
                  placeholder="https://example.com/logo.png"
                  value={newBrand.logoUrl}
                  onChange={(e) => {
                    setNewBrand({ ...newBrand, logoUrl: e.target.value });
                    setRawLogoSrc(e.target.value);
                  }}
                />
              </div>

              {/* Interactive Crop & Highlight Studio when an image is loaded */}
              {newBrand.logoUrl && (
                <div className="brand-crop-studio">
                  <div className="brand-crop-header">
                    <span className="input-label" style={{ margin: 0 }}>
                      <Crop size={13} /> Crop &amp; Highlight Logo (Drag to position)
                    </span>
                    <div className="brand-crop-quick-btns">
                      <button type="button" className="brand-mini-btn" onClick={handleAutoTrim} title="Trim outer empty space">
                        ✂ Auto-Trim
                      </button>
                      <button
                        type="button"
                        className="brand-mini-btn"
                        onClick={() => { setCropZoom(1); setCropOffset({ x: 0, y: 0 }); }}
                        title="Reset position & zoom"
                      >
                        <RotateCcw size={12} /> Reset
                      </button>
                    </div>
                  </div>

                  <div
                    className="brand-crop-stage"
                    onMouseDown={(e) => {
                      setDraggingCrop(true);
                      dragStartRef.current = { x: e.clientX, y: e.clientY, ox: cropOffset.x, oy: cropOffset.y };
                    }}
                    onMouseMove={(e) => {
                      if (!draggingCrop) return;
                      setCropOffset({
                        x: dragStartRef.current.ox + (e.clientX - dragStartRef.current.x),
                        y: dragStartRef.current.oy + (e.clientY - dragStartRef.current.y),
                      });
                    }}
                    onMouseUp={() => setDraggingCrop(false)}
                    onMouseLeave={() => setDraggingCrop(false)}
                  >
                    <img
                      ref={cropImgRef}
                      src={rawLogoSrc || newBrand.logoUrl}
                      alt="Crop preview"
                      crossOrigin="anonymous"
                      draggable={false}
                      className={`brand-crop-img tone-${logoTone}`}
                      style={{
                        transform: `translate(${cropOffset.x}px, ${cropOffset.y}px) scale(${cropZoom})`,
                      }}
                    />
                    <div className="brand-crop-guide" />
                  </div>

                  <div className="brand-crop-controls">
                    <label className="brand-zoom-row">
                      <span><ZoomIn size={13} /> Zoom ({cropZoom.toFixed(2)}x)</span>
                      <input
                        type="range"
                        min="0.6"
                        max="3.5"
                        step="0.05"
                        value={cropZoom}
                        onChange={(e) => setCropZoom(parseFloat(e.target.value))}
                      />
                    </label>

                    <div className="brand-tone-row">
                      <span><Sun size={13} /> Highlight:</span>
                      {[
                        { id: 'bright', label: 'Bright & Crisp' },
                        { id: 'white', label: 'Pure White' },
                        { id: 'original', label: 'Original' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          className={`brand-tone-pill ${logoTone === t.id ? 'active' : ''}`}
                          onClick={() => setLogoTone(t.id)}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Preview if no image uploaded */}
              {!newBrand.logoUrl && (
                <>
                  <div className="form-row">
                    <div className="input-group">
                      <label className="input-label">Display Symbol</label>
                      <input
                        type="text"
                        className="input-field"
                        placeholder="e.g. ✦ or ⚡ or ▲"
                        value={newBrand.symbol}
                        onChange={(e) => setNewBrand({ ...newBrand, symbol: e.target.value })}
                      />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Brand Accent Color</label>
                      <input
                        type="color"
                        className="input-field color-picker-input"
                        value={newBrand.color}
                        onChange={(e) => setNewBrand({ ...newBrand, color: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="brand-preview-box">
                    <label className="input-label">Website Logo Preview</label>
                    <div className="brand-preview-canvas">
                      <div className="brand-logo-clean-text" style={{ borderColor: `${newBrand.color}44` }}>
                        <span className="brand-logo-glyph" style={{ color: newBrand.color }}>
                          {newBrand.symbol || '✦'}
                        </span>
                        <span className="brand-logo-wordmark">
                          {newBrand.logoText || (newBrand.name ? newBrand.name.toUpperCase() : 'PREVIEW')}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="modal-actions" style={{ marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save & Publish Logo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
