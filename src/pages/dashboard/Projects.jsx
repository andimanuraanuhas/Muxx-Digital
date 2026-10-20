import { useState, useEffect } from 'react';
import {
  FolderKanban, Plus, Search, Filter, Clock, CheckCircle,
  MoreVertical, Trash2, Edit3, X, User, DollarSign, Calendar
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import './Projects.css';

const INITIAL_PROJECTS = [
  {
    id: 1,
    title: 'Brand Identity & Guidelines 2026',
    client: 'Apex Tech Inc.',
    service: 'Graphic Design',
    status: 'In Progress',
    budget: '$850',
    deadline: '2026-10-24',
    progress: 65,
    description: 'Complete visual identity overhaul, logo kit, typography scale and packaging vectors.'
  },
  {
    id: 2,
    title: 'Autumn Collection Commercial Ad',
    client: 'Velvet Streetwear',
    service: 'Video Editing',
    status: 'Review',
    budget: '$1,200',
    deadline: '2026-10-22',
    progress: 90,
    description: '60s cinematic ad cut, high-energy beat sync, color grading, sound design.'
  },
  {
    id: 3,
    title: 'E-Commerce React Web App',
    client: 'CloudFlow Lanka',
    service: 'Web Development',
    status: 'In Progress',
    budget: '$2,400',
    deadline: '2026-11-05',
    progress: 40,
    description: 'Custom React online store with cart, payment gateway integration and fast CDN.'
  },
  {
    id: 4,
    title: 'Fitness Tracking iOS App UI/UX',
    client: 'Pulse Gym',
    service: 'UI/UX Design',
    status: 'New',
    budget: '$950',
    deadline: '2026-10-30',
    progress: 10,
    description: 'Figma wireframes, high-fidelity prototypes, workout logger screen flows.'
  },
  {
    id: 5,
    title: 'Beverage Product Studio Photography',
    client: 'Oasis Luxury Refreshment',
    service: 'Photography',
    status: 'Completed',
    budget: '$700',
    deadline: '2026-10-15',
    progress: 100,
    description: '25 retouched studio product shots for catalog and Instagram promotional campaign.'
  }
];

export default function Projects() {
  const { confirm, toast } = useModal();
  const [projects, setProjects] = useState(() => {
    const saved = localStorage.getItem('muxx_projects');
    return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
  });

  const [search, setSearch] = useState('');
  const [selectedService, setSelectedService] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New project state
  const [newProject, setNewProject] = useState({
    title: '',
    client: '',
    service: 'Graphic Design',
    status: 'New',
    budget: '$500',
    deadline: '',
    progress: 0,
    description: ''
  });

  useEffect(() => {
    localStorage.setItem('muxx_projects', JSON.stringify(projects));
  }, [projects]);

  const handleCreateProject = (e) => {
    e.preventDefault();
    if (!newProject.title.trim()) return;

    const created = {
      ...newProject,
      id: Date.now(),
      progress: Number(newProject.progress) || 0
    };

    setProjects([created, ...projects]);
    setIsModalOpen(false);
    toast('New project created successfully!', 'success');
    setNewProject({
      title: '',
      client: '',
      service: 'Graphic Design',
      status: 'New',
      budget: '$500',
      deadline: '',
      progress: 0,
      description: ''
    });
  };

  const handleStatusChange = (id, newStatus) => {
    setProjects(
      projects.map((p) =>
        p.id === id
          ? {
              ...p,
              status: newStatus,
              progress: newStatus === 'Completed' ? 100 : p.progress
            }
          : p
      )
    );
    toast(`Project status updated to ${newStatus}`, 'info');
  };

  const handleDeleteProject = async (id, projectTitle = 'this project') => {
    const ok = await confirm({
      title: 'Delete Project?',
      message: `Are you sure you want to delete "${projectTitle}" from the system? This action cannot be undone.`,
      confirmText: 'Delete Project',
      cancelText: 'Keep Project',
      variant: 'danger',
    });

    if (ok) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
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
          <select
            className="input-field filter-dropdown"
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
          >
            <option value="All">All Services</option>
            <option value="Graphic Design">Graphic Design</option>
            <option value="Video Editing">Video Editing</option>
            <option value="Web Development">Web Development</option>
            <option value="UI/UX Design">UI/UX Design</option>
            <option value="Photography">Photography</option>
          </select>

          <select
            className="input-field filter-dropdown"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="In Progress">In Progress</option>
            <option value="Review">Review</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="projects-cards-grid">
        {filteredProjects.map((p) => (
          <div key={p.id} className="project-manage-card glass-card">
            <div className="card-top-row">
              <span className="category-pill">{p.service}</span>
              <div className="status-selector-wrap">
                <select
                  value={p.status}
                  onChange={(e) => handleStatusChange(p.id, e.target.value)}
                  className={`status-select ${
                    p.status === 'Completed'
                      ? 'select-green'
                      : p.status === 'Review'
                      ? 'select-orange'
                      : p.status === 'In Progress'
                      ? 'select-cyan'
                      : 'select-purple'
                  }`}
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Review">Review</option>
                  <option value="Completed">Completed</option>
                </select>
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
                    <option value="Photography">Photography</option>
                  </select>
                </div>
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
