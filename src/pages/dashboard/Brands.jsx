import { useState, useEffect } from 'react';
import {
  Sparkles, Plus, Trash2, Globe, Eye, EyeOff, Image as ImageIcon,
  CheckCircle, RefreshCw, X, Upload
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
      if (file.size > 2 * 1024 * 1024) {
        toast('Image must be under 2MB', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewBrand(prev => ({
          ...prev,
          logoUrl: reader.result
        }));
        toast('Logo image loaded successfully!', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newBrand.name.trim()) return;

    try {
      const created = await createBrand(newBrand);
      setBrands(prev => [created, ...prev]);
      setIsModalOpen(false);
      toast('Brand logo added and updated on website!', 'success');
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
                  onChange={(e) => setNewBrand({ ...newBrand, logoUrl: e.target.value })}
                />
              </div>

              {/* Preview if no image uploaded */}
              {!newBrand.logoUrl && (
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
              )}

              {/* Live Preview Box */}
              <div className="brand-preview-box">
                <label className="input-label">Website Logo Preview</label>
                <div className="brand-preview-canvas">
                  {newBrand.logoUrl ? (
                    <img src={newBrand.logoUrl} alt="Preview" className="preview-img" />
                  ) : (
                    <div className="brand-logo-clean-text" style={{ borderColor: `${newBrand.color}44` }}>
                      <span className="brand-logo-glyph" style={{ color: newBrand.color }}>
                        {newBrand.symbol || '✦'}
                      </span>
                      <span className="brand-logo-wordmark">
                        {newBrand.logoText || (newBrand.name ? newBrand.name.toUpperCase() : 'PREVIEW')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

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
