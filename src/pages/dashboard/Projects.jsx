import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  FolderKanban, Plus, Search, Filter, Clock, CheckCircle,
  MoreVertical, Trash2, Edit3, X, User, DollarSign, Calendar,
  Globe, Eye, EyeOff, ChevronDown, Check
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import { 
  getAllProjects, 
  createProject, 
  updateProject, 
  deleteProject as removeProjectService,
  subscribeToProjects,
  getInitialCachedProjects,
  DEFAULT_PROJECTS 
} from '../../services/projectsService';
import './Projects.css';

const SERVICE_FILTER_OPTIONS = [
  { value: 'All', label: 'All Services' },
  { value: 'Graphic Design', label: 'Graphic Design' },
  { value: 'Video Editing', label: 'Video Editing' },
  { value: 'Web Development', label: 'Web Development' },
  { value: 'UI/UX Design', label: 'UI/UX Design' },
  { value: 'Videography', label: 'Videography' },
];

const STATUS_FILTER_OPTIONS = [
  { value: 'All', label: 'All Statuses' },
  { value: 'New', label: 'New' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Review', label: 'Review' },
  { value: 'Completed', label: 'Completed' },
];

const PROJECT_STATUS_OPTIONS = STATUS_FILTER_OPTIONS.filter((option) => option.value !== 'All');

function ProjectFilterPicker({ id, label, value, options, onChange, compact = false, triggerClassName = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const firstOptionRef = useRef(null);
  const selectedOption = options.find((option) => option.value === value) || options[0];

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstOptionRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
    };
  }, [isOpen]);

  const closePicker = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className={`project-filter-select ${compact ? 'project-filter-select-compact' : ''}`}>
      <button
        ref={triggerRef}
        type="button"
        className={`input-field filter-dropdown ${compact ? 'compact' : ''} ${triggerClassName}`}
        aria-label={`${label}: ${selectedOption.label}. ${compact ? 'Change status' : 'Change filter'}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <span className="project-filter-copy">
          {!compact && <span className="project-filter-label">{label}</span>}
          <span className="project-filter-value">{selectedOption.label}</span>
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {isOpen && createPortal(
        <div
          className="project-filter-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) closePicker();
          }}
        >
          <section
            className="project-filter-dialog glass-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-filter-title`}
          >
            <div className="project-filter-handle" aria-hidden="true" />
            <header className="project-filter-dialog-header">
              <div>
                <span className="project-filter-eyebrow">{compact ? 'UPDATE PROJECT' : 'PROJECT FILTER'}</span>
                <h2 id={`${id}-filter-title`}>
                  {compact ? 'Change project status' : `Filter by ${label.toLowerCase()}`}
                </h2>
              </div>
              <button
                type="button"
                className="project-filter-close"
                onClick={closePicker}
                aria-label="Close filter options"
              >
                <X size={18} />
              </button>
            </header>
            <div className="project-filter-options" role="listbox" aria-label={`${label} options`}>
              {options.map((option, index) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    ref={index === 0 ? firstOptionRef : undefined}
                    type="button"
                    className={`project-filter-option ${isSelected ? 'selected' : ''}`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(option.value);
                      closePicker();
                    }}
                  >
                    <span>{option.label}</span>
                    <span className="project-filter-check">
                      {isSelected && <Check size={16} aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>,
        document.body,
      )}
    </div>
  );
}

export default function Projects() {
  const { confirm, toast } = useModal();
  const [projects, setProjects] = useState(() => getInitialCachedProjects());
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedService, setSelectedService] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New project state
  const [newProject, setNewProject] = useState({
    title: '',
    client: '',
    service: 'Graphic Design',
    status: 'In Progress',
    budget: '$500',
    deadline: '',
    progress: 50,
    description: '',
    mediaUrl: '',
    thumbnailUrl: '',
    publishedToPortfolio: true
  });

  const loadAll = async () => {
    try {
      setLoading(true);
      const data = await getAllProjects();
      setProjects(data || DEFAULT_PROJECTS);
    } catch (err) {
      console.warn('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    const unsubscribe = subscribeToProjects((updatedProjects) => {
      if (Array.isArray(updatedProjects)) {
        setProjects(updatedProjects);
        setLoading(false);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.title.trim()) return;

    try {
      const created = await createProject({
        ...newProject,
        progress: Number(newProject.progress) || 0
      });
      setProjects(prev => [created, ...prev]);
      setIsModalOpen(false);
      toast('New project created and published successfully!', 'success');
      setNewProject({
        title: '',
        client: '',
        service: 'Graphic Design',
        status: 'In Progress',
        budget: '$500',
        deadline: '',
        progress: 50,
        description: '',
        mediaUrl: '',
        thumbnailUrl: '',
        publishedToPortfolio: true
      });
    } catch (err) {
      toast('Failed to create project: ' + err.message, 'error');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    const updates = {
      status: newStatus,
      progress: newStatus === 'Completed' ? 100 : undefined
    };
    setProjects(prev =>
      prev.map(p =>
        p.id === id ? { ...p, status: newStatus, progress: newStatus === 'Completed' ? 100 : p.progress } : p
      )
    );
    await updateProject(id, updates);
    toast(`Project status updated to ${newStatus}`, 'info');
  };

  const handleTogglePublish = async (id, currentPublished) => {
    const nextState = !currentPublished;
    setProjects(prev =>
      prev.map(p => (p.id === id ? { ...p, publishedToPortfolio: nextState } : p))
    );
    await updateProject(id, { publishedToPortfolio: nextState });
    toast(
      nextState
        ? 'Project published to public Portfolio page!'
        : 'Project hidden from public Portfolio.',
      nextState ? 'success' : 'info'
    );
  };

  const handleDeleteProject = async (id, projectTitle = 'this project') => {
    const ok = await confirm({
      title: 'Delete Project?',
      message: `Are you sure you want to delete "${projectTitle}" from the system and website portfolio? This action cannot be undone.`,
      confirmText: 'Delete Project',
      cancelText: 'Keep Project',
      variant: 'danger',
    });

    if (ok) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      await removeProjectService(id);
      toast('Project deleted successfully', 'success');
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.client.toLowerCase().includes(search.toLowerCase());
    const matchesService =
      selectedService === 'All' || p.service === selectedService;
    const matchesStatus =
      selectedStatus === 'All' || p.status === selectedStatus;
    return matchesSearch && matchesService && matchesStatus;
  });

  return (
    <div className="admin-projects-page">
      {/* Top action header */}
      <div className="projects-header">
        <div>
          <h1 className="projects-page-title">Project Management</h1>
          <p className="projects-page-subtitle">
            Track, assign, and manage all client creative workflows.
          </p>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => setIsModalOpen(true)}
          id="open-add-project-modal"
        >
          <Plus size={16} />
          <span>Add Project</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="projects-filter-bar glass-card">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="input-field search-input"
            placeholder="Search by project title or client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-selects">
          <ProjectFilterPicker
            id="service"
            label="Service"
            value={selectedService}
            options={SERVICE_FILTER_OPTIONS}
            onChange={setSelectedService}
          />
          <ProjectFilterPicker
            id="status"
            label="Status"
            value={selectedStatus}
            options={STATUS_FILTER_OPTIONS}
            onChange={setSelectedStatus}
          />
        </div>
      </div>

      {/* Projects Grid */}
      <div className="projects-cards-grid">
        {filteredProjects.map((p) => (
          <div key={p.id} className="project-manage-card glass-card">
            <div className="card-top-row">
              <span className="category-pill">{p.service}</span>
              <div className="status-selector-wrap">
                {/* Publish to Website Portfolio toggle */}
                <button
                  type="button"
                  className={`publish-toggle-btn ${p.publishedToPortfolio !== false ? 'published' : 'draft'}`}
                  onClick={() => handleTogglePublish(p.id, p.publishedToPortfolio !== false)}
                  title={p.publishedToPortfolio !== false ? 'Published on Website Portfolio (Click to Hide)' : 'Hidden from Website Portfolio (Click to Publish)'}
                >
                  <Globe size={13} />
                  <span>{p.publishedToPortfolio !== false ? 'Published' : 'Hidden'}</span>
                </button>

                <ProjectFilterPicker
                  id={`project-${p.id}-status`}
                  label="Status"
                  value={p.status}
                  options={PROJECT_STATUS_OPTIONS}
                  onChange={(newStatus) => { void handleStatusChange(p.id, newStatus); }}
                  compact
                  triggerClassName={`status-select ${
                    p.status === 'Completed'
                      ? 'select-green'
                      : p.status === 'Review'
                      ? 'select-orange'
                      : p.status === 'In Progress'
                      ? 'select-cyan'
                      : 'select-purple'
                  }`}
                />
                <button
                  className="delete-project-btn"
                  onClick={() => handleDeleteProject(p.id, p.title)}
                  title="Delete project"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <h3 className="project-card-title">{p.title}</h3>
            <p className="project-card-desc">{p.description}</p>

            {/* Meta details */}
            <div className="project-meta-list">
              <div className="project-meta-item">
                <User size={13} />
                <span>{p.client}</span>
              </div>
              <div className="project-meta-item">
                <DollarSign size={13} />
                <span>{p.budget}</span>
              </div>
              <div className="project-meta-item">
                <Calendar size={13} />
                <span>{p.deadline || 'No deadline'}</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="project-progress-wrap">
              <div className="progress-labels">
                <span>Completion</span>
                <span>{p.progress}%</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${p.progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="empty-state-card glass-card">
          <FolderKanban size={48} className="empty-icon" />
          <h3>No projects match your filter</h3>
          <p>Try searching for a different keyword or create a new project.</p>
        </div>
      )}

      {/* Add Project Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card animate-scale-in">
            <div className="modal-header">
              <h2>Add New Project</h2>
              <button
                className="modal-close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="modal-form">
              <div className="input-group">
                <label className="input-label">Project Title</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Luxury Restaurant Website"
                  value={newProject.title}
                  onChange={(e) =>
                    setNewProject({ ...newProject, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Client Name</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g., Dilshan Fernando"
                    value={newProject.client}
                    onChange={(e) =>
                      setNewProject({ ...newProject, client: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Service Type</label>
                  <select
                    className="input-field"
                    value={newProject.service}
                    onChange={(e) =>
                      setNewProject({ ...newProject, service: e.target.value })
                    }
                  >
                    <option value="Graphic Design">Graphic Design</option>
                    <option value="Video Editing">Video Editing</option>
                    <option value="Web Development">Web Development</option>
                    <option value="UI/UX Design">UI/UX Design</option>
                    <option value="Videography">Videography</option>
                  </select>
                </div>
              </div>

              <div className="input-group checkbox-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '4px 0' }}>
                <input
                  type="checkbox"
                  id="published-to-portfolio-checkbox"
                  checked={newProject.publishedToPortfolio !== false}
                  onChange={(e) => setNewProject({ ...newProject, publishedToPortfolio: e.target.checked })}
                  style={{ width: '16px', height: '16px', accentColor: '#9333ea', cursor: 'pointer' }}
                />
                <label htmlFor="published-to-portfolio-checkbox" style={{ fontSize: '13px', color: '#f1f5f9', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Globe size={14} color="#34d399" />
                  <span>Publish to public website portfolio automatically</span>
                </label>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Budget ($)</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="$500"
                    value={newProject.budget}
                    onChange={(e) =>
                      setNewProject({ ...newProject, budget: e.target.value })
                    }
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Deadline</label>
                  <input
                    type="date"
                    className="input-field"
                    value={newProject.deadline}
                    onChange={(e) =>
                      setNewProject({ ...newProject, deadline: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Initial Progress (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="input-field"
                  value={newProject.progress}
                  onChange={(e) =>
                    setNewProject({ ...newProject, progress: e.target.value })
                  }
                />
              </div>

              {newProject.service === 'Video Editing' || newProject.service === 'Videography' ? (
                <>
                  <div className="input-group">
                    <label className="input-label">Portfolio Video Link</label>
                    <input
                      type="url"
                      className="input-field"
                      placeholder="YouTube, Vimeo, Instagram, Facebook or direct MP4 link"
                      value={newProject.mediaUrl}
                      onChange={(e) =>
                        setNewProject({ ...newProject, mediaUrl: e.target.value.trim() })
                      }
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Thumbnail / Cover Image URL (optional)</label>
                    <input
                      type="url"
                      className="input-field"
                      placeholder="https://..."
                      value={newProject.thumbnailUrl}
                      onChange={(e) =>
                        setNewProject({ ...newProject, thumbnailUrl: e.target.value.trim() })
                      }
                    />
                  </div>
                </>
              ) : null}

              <div className="input-group">
                <label className="input-label">Project Scope / Notes</label>
                <textarea
                  className="input-field textarea-field"
                  placeholder="Notes, deliverables, and specifications..."
                  value={newProject.description}
                  onChange={(e) =>
                    setNewProject({
                      ...newProject,
                      description: e.target.value
                    })
                  }
                ></textarea>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
