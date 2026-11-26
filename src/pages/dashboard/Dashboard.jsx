import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban, Users, CheckSquare, TrendingUp, Sparkles,
  ArrowRight, Clock, Plus, Bot, Send, MessageSquare,
  Package, AlertCircle, Star, RefreshCw, CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { askGemini } from '../../ai';
import { getAllProjects } from '../../services/projectsService';
import { getAllPackageOrders } from '../../services/packagesService';
import { getAllInquiries } from '../../services/inquiriesService';
import { getAllReviews } from '../../services/reviewsService';
import { listRecords } from '../../services/supabaseRecords';
import './Dashboard.css';

function formatLkr(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString('en-LK')}`;
}

function getOrderBadgeClass(status = '') {
  const lower = status.toLowerCase();
  if (lower.includes('completed') || lower.includes('released')) return 'badge-green';
  if (lower.includes('rejected')) return 'badge-red';
  if (lower.includes('pending') || lower.includes('revision')) return 'badge-orange';
  if (lower.includes('awaiting') || lower.includes('due')) return 'badge-cyan';
  return 'badge-purple';
}

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'CL'
  );
}

export default function Dashboard() {
  const { userProfile } = useAuth();
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const [loadingData, setLoadingData] = useState(true);
  const [projects, setProjects] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [clients, setClients] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [reviews, setReviews] = useState([]);

  const loadDashboardData = async () => {
    setLoadingData(true);
    try {
      const [
        projectsRes,
        ordersRes,
        inquiriesRes,
        clientsRes,
        tasksRes,
        reviewsRes,
      ] = await Promise.allSettled([
        getAllProjects(),
        getAllPackageOrders(),
        getAllInquiries(),
        listRecords('clients'),
        listRecords('tasks'),
        getAllReviews(),
      ]);

      if (projectsRes.status === 'fulfilled') setProjects(projectsRes.value || []);
      if (ordersRes.status === 'fulfilled') setOrders(ordersRes.value || []);
      if (inquiriesRes.status === 'fulfilled') setInquiries(inquiriesRes.value || []);
      if (clientsRes.status === 'fulfilled') setClients(clientsRes.value || []);
      if (tasksRes.status === 'fulfilled') setTasks(tasksRes.value || []);
      if (reviewsRes.status === 'fulfilled') setReviews(reviewsRes.value || []);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    void loadDashboardData();
  }, []);

  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, order) => {
      if (order.status === 'Completed' || order.balancePaymentStatus === 'Verified') {
        return sum + (Number(order.amount) || 0);
      }
      if (order.advancePaymentStatus === 'Verified') {
        return sum + (Number(order.advanceAmount) || 0);
      }
      return sum;
    }, 0);

    const pendingPaymentOrders = orders.filter(
      (o) =>
        o.advancePaymentStatus === 'Pending Verification' ||
        o.balancePaymentStatus === 'Pending Verification'
    );
    const revisionOrders = orders.filter((o) => o.revisionStatus === 'Requested');
    const activeOrders = orders.filter(
      (o) => o.status !== 'Completed' && o.status !== 'Released by Admin'
    );

    const activeProjects = projects.filter((p) => p.status !== 'Completed');
    const completedProjects = projects.filter((p) => p.status === 'Completed');

    const newInquiries = inquiries.filter((i) => !i.status || i.status === 'New');
    const pendingReviews = reviews.filter((r) => r.approved === false);
    const openTasks = tasks.filter((t) => t.column !== 'Done');

    return {
      totalRevenue,
      pendingPaymentOrders,
      revisionOrders,
      activeOrders,
      activeProjects,
      completedProjects,
      newInquiries,
      pendingReviews,
      openTasks,
    };
  }, [orders, projects, inquiries, reviews, tasks]);

  const taskSummary = useMemo(() => {
    const cols = ['To Do', 'In Progress', 'In Review', 'Done'];
    return cols.map((col) => ({
      label: col,
      count: tasks.filter((t) => t.column === col).length,
    }));
  }, [tasks]);

  const adminFirstName =
    userProfile?.firstName || userProfile?.name?.split(' ')[0] || 'Manura';

  const todayLabel = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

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

  const attentionItems = [
    metrics.pendingPaymentOrders.length > 0 && {
      key: 'payments',
      label: `${metrics.pendingPaymentOrders.length} Payment Slip${metrics.pendingPaymentOrders.length > 1 ? 's' : ''} to Verify`,
      to: '/dashboard/orders',
      tone: 'orange',
      icon: <Package size={15} />,
    },
    metrics.revisionOrders.length > 0 && {
      key: 'revisions',
      label: `${metrics.revisionOrders.length} Revision Request${metrics.revisionOrders.length > 1 ? 's' : ''}`,
      to: '/dashboard/orders',
      tone: 'purple',
      icon: <AlertCircle size={15} />,
    },
    metrics.newInquiries.length > 0 && {
      key: 'inquiries',
      label: `${metrics.newInquiries.length} New Inquir${metrics.newInquiries.length > 1 ? 'ies' : 'y'}`,
      to: '/dashboard/messages',
      tone: 'cyan',
      icon: <MessageSquare size={15} />,
    },
    metrics.pendingReviews.length > 0 && {
      key: 'reviews',
      label: `${metrics.pendingReviews.length} Review${metrics.pendingReviews.length > 1 ? 's' : ''} Awaiting Approval`,
      to: '/dashboard/reviews',
      tone: 'green',
      icon: <Star size={15} />,
    },
  ].filter(Boolean);

  return (
    <div className="admin-overview-page">
      {/* Executive Header */}
      <div className="overview-header glass-card">
        <div className="overview-header-info">
          <span className="overview-date-pill">{todayLabel}</span>
          <h1 className="overview-title">Welcome back, {adminFirstName}</h1>
          <p className="overview-subtitle">
            Live command center for Muxx Digital orders, projects, clients, and inquiries.
          </p>
        </div>

        <div className="overview-header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadDashboardData}
            disabled={loadingData}
            title="Refresh live data"
          >
            <RefreshCw size={15} className={loadingData ? 'spin-icon' : ''} />
            <span>Refresh</span>
          </button>
          <Link to="/dashboard/orders" className="btn btn-secondary btn-sm">
            <Package size={15} />
            <span>Orders</span>
          </Link>
          <Link to="/dashboard/projects" className="btn btn-primary btn-sm">
            <Plus size={15} />
            <span>New Project</span>
          </Link>
        </div>
      </div>

      {/* Action Center / Attention Strip */}
      <div className="attention-strip">
        {attentionItems.length > 0 ? (
          attentionItems.map((item) => (
            <Link
              key={item.key}
              to={item.to}
              className={`attention-pill attention-${item.tone}`}
            >
              {item.icon}
              <span>{item.label}</span>
              <ArrowRight size={13} />
            </Link>
          ))
        ) : (
          <div className="attention-pill attention-clear">
            <CheckCircle2 size={15} />
            <span>All caught up — no pending verifications or unread inquiries.</span>
          </div>
        )}
      </div>

      {/* Live Metric Cards */}
      <div className="metrics-grid">
        <Link to="/dashboard/packages" className="metric-card glass-card metric-link-card">
          <div className="metric-top">
            <span className="metric-label">Collected Revenue</span>
            <div className="metric-icon metric-icon-orange">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="metric-value">{formatLkr(metrics.totalRevenue)}</div>
          <div className="metric-change">
            {orders.length} total order{orders.length === 1 ? '' : 's'} · {metrics.activeOrders.length} active
          </div>
        </Link>

        <Link to="/dashboard/projects" className="metric-card glass-card metric-link-card">
          <div className="metric-top">
            <span className="metric-label">Portfolio Projects</span>
            <div className="metric-icon metric-icon-purple">
              <FolderKanban size={20} />
            </div>
          </div>
          <div className="metric-value">{projects.length}</div>
          <div className="metric-change">
            {metrics.completedProjects.length} completed · {metrics.activeProjects.length} in progress
          </div>
        </Link>

        <Link to="/dashboard/clients" className="metric-card glass-card metric-link-card">
          <div className="metric-top">
            <span className="metric-label">Clients</span>
            <div className="metric-icon metric-icon-cyan">
              <Users size={20} />
            </div>
          </div>
          <div className="metric-value">{clients.length}</div>
          <div className="metric-change">
            {inquiries.length} total inquir{inquiries.length === 1 ? 'y' : 'ies'}
          </div>
        </Link>

        <Link to="/dashboard/tasks" className="metric-card glass-card metric-link-card">
          <div className="metric-top">
            <span className="metric-label">Open Tasks</span>
            <div className="metric-icon metric-icon-green">
              <CheckSquare size={20} />
            </div>
          </div>
          <div className="metric-value">{metrics.openTasks.length}</div>
          <div className="metric-change">
            {tasks.length} total on production board
          </div>
        </Link>
      </div>

      {/* Main 2-Column Live Workspace Grid */}
      <div className="overview-tables-grid">
        {/* Left Column: Orders & Projects */}
        <div className="overview-left-stack">
          {/* Recent Package Orders */}
          <div className="projects-table-card glass-card">
            <div className="card-header-row">
              <h3>Recent Package Orders</h3>
              <Link to="/dashboard/orders" className="see-all-link">
                Manage Orders <ArrowRight size={14} />
              </Link>
            </div>
            {orders.length === 0 ? (
              <div className="empty-overview-state">
                No package orders placed yet.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>Package / Items</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order.id}>
                        <td className="font-semibold">
                          {order.clientName || order.email || 'Client'}
                        </td>
                        <td className="text-muted-cell">
                          {order.packageName ||
                            (Array.isArray(order.items) && order.items[0]?.name) ||
                            'Custom Order'}
                        </td>
                        <td className="font-semibold">{formatLkr(order.amount)}</td>
                        <td>
                          <span className={`badge ${getOrderBadgeClass(order.status)}`}>
                            {order.status || 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Projects */}
          <div className="projects-table-card glass-card">
            <div className="card-header-row">
              <h3>Recent Projects</h3>
              <Link to="/dashboard/projects" className="see-all-link">
                View All <ArrowRight size={14} />
              </Link>
            </div>
            {projects.length === 0 ? (
              <div className="empty-overview-state">
                No projects found. Add your first project to showcase it.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Client</th>
                      <th>Service</th>
                      <th>Status</th>
                      <th>Deadline</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.slice(0, 5).map((p) => (
                      <tr key={p.id}>
                        <td className="font-semibold">{p.title || p.name}</td>
                        <td className="text-muted-cell">{p.client}</td>
                        <td>
                          <span className="category-pill">{p.service || p.category}</span>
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
                            {p.status || 'Active'}
                          </span>
                        </td>
                        <td className="text-muted-cell">
                          <div className="deadline-cell">
                            <Clock size={12} />
                            {p.deadline || '—'}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Inquiries & Task Board Snapshot */}
        <div className="overview-right-stack">
          <div className="inquiries-preview-card glass-card">
            <div className="card-header-row">
              <h3>Recent Inquiries</h3>
              <Link to="/dashboard/messages" className="see-all-link">
                Inbox <ArrowRight size={14} />
              </Link>
            </div>
            {inquiries.length === 0 ? (
              <div className="empty-overview-state">
                No client inquiries yet.
              </div>
            ) : (
              <div className="inquiries-list">
                {inquiries.slice(0, 4).map((inq) => (
                  <Link
                    key={inq.id}
                    to="/dashboard/messages"
                    className="inquiry-item inquiry-item-link"
                  >
                    <div className="inquiry-avatar">{getInitials(inq.name)}</div>
                    <div className="inquiry-body">
                      <div className="inquiry-top-line">
                        <span className="inquiry-name">{inq.name || 'Visitor'}</span>
                        {(!inq.status || inq.status === 'New') && (
                          <span className="inquiry-new-dot" title="New inquiry" />
                        )}
                      </div>
                      <div className="inquiry-service">
                        {inq.service || inq.subject || 'General Inquiry'}
                      </div>
                      <div className="inquiry-snippet">{inq.message}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="inquiries-preview-card glass-card">
            <div className="card-header-row">
              <h3>Task Board Snapshot</h3>
              <Link to="/dashboard/tasks" className="see-all-link">
                Open Board <ArrowRight size={14} />
              </Link>
            </div>
            <div className="task-snapshot-grid">
              {taskSummary.map((col) => (
                <div key={col.label} className="task-snapshot-item">
                  <span className="task-snapshot-count">{col.count}</span>
                  <span className="task-snapshot-label">{col.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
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
              type="button"
              onClick={() => {
                const q = 'Suggest 3 creative marketing ideas for our video editing service';
                setAiPrompt(q);
                handleAiAsk(q);
              }}
              className="quick-chip"
            >
              <Sparkles size={12} /> Suggest Creative Ideas
            </button>
            <button
              type="button"
              onClick={() => {
                const q = 'Draft a quick project proposal for web development with timeline';
                setAiPrompt(q);
                handleAiAsk(q);
              }}
              className="quick-chip"
            >
              Draft Proposal
            </button>
            <button
              type="button"
              onClick={() => {
                const q = 'Breakdown daily work schedule and priorities for today';
                setAiPrompt(q);
                handleAiAsk(q);
              }}
              className="quick-chip"
            >
              Schedule Tasks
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
    </div>
  );
}
