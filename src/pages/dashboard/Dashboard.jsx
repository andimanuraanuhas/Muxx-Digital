import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban, Users, CheckCircle, TrendingUp, Sparkles,
  ArrowRight, Clock, Plus, Bot, Send, MessageSquare
} from 'lucide-react';
import { askGemini } from '../../ai';
import './Dashboard.css';

export default function Dashboard() {
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Quick stats
  const stats = [
    { label: 'Active Projects', value: '8', change: '+2 this week', icon: <FolderKanban size={22} />, color: 'purple' },
    { label: 'Total Clients', value: '34', change: '+4 new', icon: <Users size={22} />, color: 'cyan' },
    { label: 'Completed Jobs', value: '62', change: '100% on time', icon: <CheckCircle size={22} />, color: 'green' },
    { label: 'Estimated Revenue', value: '$12.4k', change: '+18% MoM', icon: <TrendingUp size={22} />, color: 'orange' },
  ];

  // Recent projects
  const [projects] = useState([
    { id: 1, name: 'Brand Redesign 2026', client: 'Apex Tech Inc.', category: 'Graphic Design', status: 'In Progress', deadline: 'Oct 24, 2026' },
    { id: 2, name: 'Fashion Brand Commercial', client: 'Velvet Streetwear', category: 'Video Editing', status: 'Review', deadline: 'Oct 22, 2026' },
    { id: 3, name: 'Modern SaaS Web App', client: 'CloudFlow Lanka', category: 'Web Development', status: 'In Progress', deadline: 'Nov 02, 2026' },
    { id: 4, name: 'Fitness App Wireframes', client: 'Pulse Gym', category: 'UI/UX Design', status: 'New', deadline: 'Oct 30, 2026' },
    { id: 5, name: 'Corporate Studio Shoot', client: 'Oasis Luxury', category: 'Photography', status: 'Completed', deadline: 'Oct 15, 2026' },
  ]);

  const handleAiAsk = async (query) => {
    const promptToAsk = query || aiPrompt;
    if (!promptToAsk.trim() || aiLoading) return;

    setAiLoading(true);
    setAiResponse('');
    try {
      const answer = await askGemini(promptToAsk, 'admin');
      setAiResponse(answer);
    } catch {
      setAiResponse('Failed to contact AI service. Please verify network or API keys.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="admin-overview-page">
      {/* Header Greeting */}
      <div className="overview-header">
        <div>
          <h1 className="overview-title">Welcome back, Manura 👋</h1>
          <p className="overview-subtitle">
            Here's what is happening across Muxx Digital today.
          </p>
        </div>
        <Link to="/dashboard/projects" className="btn btn-primary btn-sm">
          <Plus size={16} />
          <span>New Project</span>
        </Link>
      </div>

      {/* Metric Cards */}
      <div className="metrics-grid">
        {stats.map((s, idx) => (
          <div key={idx} className="metric-card glass-card">
            <div className="metric-top">
              <span className="metric-label">{s.label}</span>
              <div className={`metric-icon metric-icon-${s.color}`}>{s.icon}</div>
            </div>
            <div className="metric-value">{s.value}</div>
            <div className="metric-change">{s.change}</div>
          </div>
        ))}
      </div>

      {/* AI Assistant Banner */}
      <div className="admin-ai-card glass-card">
        <div className="admin-ai-header">
          <div className="admin-ai-title-wrap">
            <div className="ai-pulse-icon">
              <Bot size={20} />
            </div>
            <div>
              <h3>Muxx Executive AI Assistant</h3>
              <p>Generate creative concepts, proposals, and automate client communications.</p>
            </div>
          </div>
          <div className="ai-chips">
            <button
              onClick={() => {
                setAiPrompt('Suggest 3 creative marketing ideas for our video editing service');
                handleAiAsk('Suggest 3 creative marketing ideas for our video editing service');
              }}
              className="quick-chip"
            >
              <Sparkles size={12} /> Suggest Creative Ideas
            </button>
            <button
              onClick={() => {
                setAiPrompt('Draft a quick project proposal for web development with timeline');
                handleAiAsk('Draft a quick project proposal for web development with timeline');
              }}
              className="quick-chip"
            >
              📄 Draft Proposal
            </button>
            <button
              onClick={() => {
                setAiPrompt('Breakdown daily work schedule and priorities for today');
                handleAiAsk('Breakdown daily work schedule and priorities for today');
              }}
              className="quick-chip"
            >
              📅 Schedule Tasks
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAiAsk();
          }}
          className="admin-ai-input-row"
        >
          <input
            type="text"
            className="input-field admin-ai-input"
            placeholder="Ask AI: e.g., 'Suggest client email to follow up on logo approval'..."
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
          />
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={aiLoading || !aiPrompt.trim()}
          >
            {aiLoading ? <div className="spinner"></div> : <><Send size={14} /> Run AI</>}
          </button>
        </form>

        {aiResponse && (
          <div className="admin-ai-result animate-fade-in">
            <div className="result-badge">
              <Sparkles size={12} /> Gemini AI Result
            </div>
            <div className="result-text">{aiResponse}</div>
          </div>
        )}
      </div>

      {/* Two Column Layout: Projects + Inquiries */}
      <div className="overview-tables-grid">
        {/* Recent Projects */}
        <div className="projects-table-card glass-card">
          <div className="card-header-row">
            <h3>Recent Active Projects</h3>
            <Link to="/dashboard/projects" className="see-all-link">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Client</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Deadline</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td className="font-semibold">{p.name}</td>
                    <td className="text-muted-cell">{p.client}</td>
                    <td>
                      <span className="category-pill">{p.category}</span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          p.status === 'Completed'
                            ? 'badge-green'
                            : p.status === 'Review'
                            ? 'badge-orange'
                            : p.status === 'In Progress'
                            ? 'badge-cyan'
                            : 'badge-purple'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="text-muted-cell">
                      <div className="deadline-cell">
                        <Clock size={12} />
                        {p.deadline}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Inquiries Preview */}
        <div className="inquiries-preview-card glass-card">
          <div className="card-header-row">
            <h3>New Inquiries</h3>
            <Link to="/dashboard/messages" className="see-all-link">
              Inbox <ArrowRight size={14} />
            </Link>
          </div>
          <div className="inquiries-list">
            <div className="inquiry-item">
              <div className="inquiry-avatar">KL</div>
              <div className="inquiry-body">
                <div className="inquiry-name">Kasun Lakshan</div>
                <div className="inquiry-service">Web Development</div>
                <div className="inquiry-snippet">
                  "Hi! Need an e-commerce website for my clothing brand..."
                </div>
              </div>
            </div>

            <div className="inquiry-item">
              <div className="inquiry-avatar">TD</div>
              <div className="inquiry-body">
                <div className="inquiry-name">Tharindu Dilshan</div>
                <div className="inquiry-service">Video Editing</div>
                <div className="inquiry-snippet">
                  "We have 10 YouTube videos that need high retention editing..."
                </div>
              </div>
            </div>

            <div className="inquiry-item">
              <div className="inquiry-avatar">SM</div>
              <div className="inquiry-body">
                <div className="inquiry-name">Sara Miller</div>
                <div className="inquiry-service">UI/UX Design</div>
                <div className="inquiry-snippet">
                  "Looking for a redesign for our mobile banking application..."
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
