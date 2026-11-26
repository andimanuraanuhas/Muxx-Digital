import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Package, Plus, Trash2, Edit3, X,
  FileText, Globe, Phone, DollarSign, MessageCircle
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import { useAuth } from '../../context/AuthContext';
import {
  getAllPackages,
  createPackage,
  updatePackage,
  deletePackage,
  getAllIndividualServices,
  createIndividualService,
  updateIndividualService,
  deleteIndividualService,
  getAllPackageOrders,
  subscribeToAllPackageOrders,
  updateOrderStatus,
  DEFAULT_PACKAGES,
  DEFAULT_INDIVIDUAL_SERVICES,
} from '../../services/packagesService';
import {
  releaseOrderOriginalWithOverride,
  reviewOrderPayment,
  saveOrderDeliverables,
  updateOrderRevisionStatus,
} from '../../services/orderWorkflowService';
import './Packages.css';

export default function AdminPackages({ defaultTab = 'packages' }) {
  const { confirm, toast } = useModal();
  const { user, userProfile } = useAuth();
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(requestedTab || defaultTab); // 'packages' | 'services' | 'orders'
  const [orderFilter, setOrderFilter] = useState('all'); // 'all' | 'pending' | 'revisions' | 'completed'
  const [packages, setPackages] = useState([]);
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [_loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [deliverableFiles, setDeliverableFiles] = useState({});
  const [busyOrderId, setBusyOrderId] = useState('');

  const [editingPkgId, setEditingPkgId] = useState(null);
  const [editingSrvId, setEditingSrvId] = useState(null);

  // New/Edit package form
  const [newPkg, setNewPkg] = useState({
    planId: 'PACKAGE 04',
    name: '',
    category: 'Teacher Plans',
    badge: '',
    price: 9000,
    currency: 'LKR',
    period: 'Monthly Subscription',
    colorTheme: 'purple',
    highlight: false,
    active: true,
    featurePostCount: '10 Posts',
    featureTuteCount: '3 Covers',
    featureExtra: 'Fast Delivery'
  });

  // New/Edit individual service form
  const [newSrv, setNewSrv] = useState({
    name: '',
    category: 'Graphic Design',
    price: 2500,
    currency: 'LKR',
    deliveryTime: '24-48 Hours',
    description: '',
    popular: false,
    active: true
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [pkgData, srvData, orderData] = await Promise.all([
        getAllPackages(),
        getAllIndividualServices(),
        getAllPackageOrders()
      ]);
      setPackages(pkgData || DEFAULT_PACKAGES);
      setServices(srvData || DEFAULT_INDIVIDUAL_SERVICES);
      setOrders(orderData || []);
    } catch (e) {
      console.warn('Error loading admin packages & services:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setActiveTab(requestedTab || defaultTab);
  }, [requestedTab, defaultTab]);

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToAllPackageOrders(
      (liveOrders) => setOrders(liveOrders),
      (err) => console.warn('Realtime orders subscription warning:', err),
    );
    return () => unsubscribe?.();
  }, []);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'pending') {
      return orders.filter(
        (o) =>
          o.advancePaymentStatus === 'Pending Verification'
          || o.balancePaymentStatus === 'Pending Verification'
          || o.status === 'Pending Verification',
      );
    }
    if (orderFilter === 'revisions') {
      return orders.filter((o) => o.revisionStatus === 'Requested' || o.revisionStatus === 'In Progress');
    }
    if (orderFilter === 'completed') {
      return orders.filter((o) => o.status === 'Completed' || o.releaseOverride);
    }
    return orders;
  }, [orders, orderFilter]);

  const openCreatePackageModal = () => {
    setEditingPkgId(null);
    setNewPkg({
      planId: 'PACKAGE ' + String(packages.length + 1).padStart(2, '0'),
      name: '',
      category: 'Teacher Plans',
      badge: '',
      price: 9000,
      currency: 'LKR',
      period: 'Monthly Subscription',
      colorTheme: 'purple',
      highlight: false,
      active: true,
      featurePostCount: '10 Posts',
      featureTuteCount: '3 Covers',
      featureExtra: 'Fast Delivery'
    });
    setIsModalOpen(true);
  };

  const openEditPackageModal = (pkg) => {
    setEditingPkgId(pkg.id);
    const postFeat = pkg.features?.find(f => f.label.toLowerCase().includes('post'))?.value || '';
    const tuteFeat = pkg.features?.find(f => f.label.toLowerCase().includes('tute') || f.label.toLowerCase().includes('cover'))?.value || '';
    const extraFeat = pkg.features?.find(f => !f.label.toLowerCase().includes('post') && !f.label.toLowerCase().includes('tute') && !f.label.toLowerCase().includes('cover'))?.value || '';

    setNewPkg({
      planId: pkg.planId || '',
      name: pkg.name || '',
      category: pkg.category || 'Teacher Plans',
      badge: pkg.badge || '',
      price: pkg.price || 0,
      currency: pkg.currency || 'LKR',
      period: pkg.period || 'Monthly Subscription',
      colorTheme: pkg.colorTheme || 'purple',
      highlight: pkg.highlight || false,
      active: pkg.active !== false,
      featurePostCount: postFeat || '6 Posts',
      featureTuteCount: tuteFeat || '2 Covers',
      featureExtra: extraFeat || ''
    });
    setIsModalOpen(true);
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    if (!newPkg.name.trim()) return;

    try {
      const features = [
        { label: 'Post Designs', value: newPkg.featurePostCount || '6 Posts' },
        { label: 'Tute Cover Pages', value: newPkg.featureTuteCount || '2 Covers' }
      ];
      if (newPkg.featureExtra) {
        features.push({ label: 'Special Features', value: newPkg.featureExtra });
      }

      const pkgData = {
        planId: newPkg.planId,
        name: newPkg.name,
        category: newPkg.category.trim() || 'Teacher Plans',
        badge: newPkg.badge,
        price: Number(newPkg.price) || 0,
        currency: newPkg.currency,
        period: newPkg.period,
        colorTheme: newPkg.colorTheme,
        highlight: newPkg.highlight,
        active: newPkg.active,
        features
      };

      if (editingPkgId) {
        await updatePackage(editingPkgId, pkgData);
        setPackages(prev => prev.map(p => p.id === editingPkgId ? { ...p, ...pkgData } : p));
        toast('Package updated successfully!', 'success');
      } else {
        const created = await createPackage(pkgData);
        setPackages(prev => [created, ...prev]);
        toast('New package plan published to website!', 'success');
      }

      setIsModalOpen(false);
      setEditingPkgId(null);
    } catch (err) {
      toast('Failed to save package: ' + err.message, 'error');
    }
  };

  const handleToggleActive = async (id, currentActive) => {
    const nextState = !currentActive;
    setPackages(prev => prev.map(p => p.id === id ? { ...p, active: nextState } : p));
    await updatePackage(id, { active: nextState });
    toast(
      nextState ? 'Package is now visible on website!' : 'Package hidden from website.',
      nextState ? 'success' : 'info'
    );
  };

  const handleDeletePackage = async (id, name) => {
    const ok = await confirm({
      title: 'Delete Package?',
      message: `Delete "${name}" from website pricing? Clients will no longer see this package.`,
      confirmText: 'Delete Plan',
      cancelText: 'Keep',
      variant: 'danger'
    });

    if (ok) {
      setPackages(prev => prev.filter(p => p.id !== id));
      await deletePackage(id);
      toast('Package plan deleted successfully', 'success');
    }
  };

  const openCreateServiceModal = () => {
    setEditingSrvId(null);
    setNewSrv({
      name: '',
      category: 'Graphic Design',
      price: 2500,
      currency: 'LKR',
      deliveryTime: '24-48 Hours',
      description: '',
      popular: false,
      active: true
    });
    setIsServiceModalOpen(true);
  };

  const openEditServiceModal = (srv) => {
    setEditingSrvId(srv.id);
    setNewSrv({
      name: srv.name || '',
      category: srv.category || 'Graphic Design',
      price: srv.price || 0,
      currency: srv.currency || 'LKR',
      deliveryTime: srv.deliveryTime || '24-48 Hours',
      description: srv.description || '',
      popular: srv.popular || false,
      active: srv.active !== false
    });
    setIsServiceModalOpen(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!newSrv.name.trim()) return;

    try {
      const srvData = {
        name: newSrv.name,
        category: newSrv.category.trim() || 'Graphic Design',
        price: Number(newSrv.price) || 0,
        currency: newSrv.currency,
        deliveryTime: newSrv.deliveryTime,
        description: newSrv.description,
        popular: newSrv.popular,
        active: newSrv.active
      };

      if (editingSrvId) {
        await updateIndividualService(editingSrvId, srvData);
        setServices(prev => prev.map(s => s.id === editingSrvId ? { ...s, ...srvData } : s));
        toast('Service rate updated successfully!', 'success');
      } else {
        const created = await createIndividualService(srvData);
        setServices(prev => [created, ...prev]);
        toast('New individual service price added!', 'success');
      }

      setIsServiceModalOpen(false);
      setEditingSrvId(null);
    } catch (err) {
      toast('Failed to save service: ' + err.message, 'error');
    }
  };

  const handleToggleServiceActive = async (id, currentActive) => {
    const nextState = !currentActive;
    setServices(prev => prev.map(s => s.id === id ? { ...s, active: nextState } : s));
    await updateIndividualService(id, { active: nextState });
    toast(
      nextState ? 'Service is now visible on pricing page!' : 'Service hidden from pricing page.',
      nextState ? 'success' : 'info'
    );
  };

  const handleDeleteService = async (id, name) => {
    const ok = await confirm({
      title: 'Delete Service Price?',
      message: `Delete "${name}" from individual pricing rates?`,
      confirmText: 'Delete Service',
      cancelText: 'Keep',
      variant: 'danger'
    });

    if (ok) {
      setServices(prev => prev.filter(s => s.id !== id));
      await deleteIndividualService(id);
      toast('Service price item deleted', 'success');
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    await updateOrderStatus(orderId, newStatus);
    toast(`Order status marked as ${newStatus}`, 'success');
  };

  const handleDeliverableFileChange = (orderId, field, file) => {
    setDeliverableFiles((current) => ({
      ...current,
      [orderId]: { ...current[orderId], [field]: file },
    }));
  };

  const handleUploadDeliverables = async (order) => {
    const files = deliverableFiles[order.id];
    if (!files?.preview || !files?.original) {
      toast('Choose both a preview image and the original design file.', 'error');
      return;
    }

    try {
      setBusyOrderId(order.id);
      await saveOrderDeliverables(order.id, files.preview, files.original);
      setDeliverableFiles((current) => ({ ...current, [order.id]: {} }));
      await loadData();
      toast('Watermarked preview and protected original uploaded.', 'success');
    } catch (error) {
      toast(`Could not upload the design files: ${error.message}`, 'error');
    } finally {
      setBusyOrderId('');
    }
  };

  const handleReviewPayment = async (orderId, stage, decision) => {
    try {
      setBusyOrderId(orderId);
      await reviewOrderPayment(orderId, stage, decision);
      await loadData();
      toast(`${stage === 'advance' ? 'Advance' : 'Balance'} payment ${decision.toLowerCase()}.`, 'success');
    } catch (error) {
      toast(`Could not update payment status: ${error.message}`, 'error');
    } finally {
      setBusyOrderId('');
    }
  };

  const handleRevisionStatus = async (orderId, revisionStatus) => {
    try {
      setBusyOrderId(orderId);
      await updateOrderRevisionStatus(orderId, revisionStatus);
      await loadData();
      toast(`Revision marked ${revisionStatus.toLowerCase()}.`, 'success');
    } catch (error) {
      toast(`Could not update revision status: ${error.message}`, 'error');
    } finally {
      setBusyOrderId('');
    }
  };

  const handleReleaseOverride = async (order) => {
    const reason = window.prompt('Enter the reason for releasing the original before full payment:');
    if (reason === null) return;

    try {
      setBusyOrderId(order.id);
      await releaseOrderOriginalWithOverride(order.id, reason, {
        uid: user?.uid,
        name: userProfile?.name || user?.displayName,
        email: user?.email,
      });
      await loadData();
      toast('Original released. The override reason was recorded.', 'success');
    } catch (error) {
      toast(`Could not release the original: ${error.message}`, 'error');
    } finally {
      setBusyOrderId('');
    }
  };

  return (
    <div className="admin-packages-page">
      {/* Header */}
      <div className="packages-page-header">
        <div>
          <h1 className="packages-title">Packages &amp; Individual Services</h1>
          <p className="packages-subtitle">
            Create or edit packages in any section, manage individual services (Logo, Flyers, etc.) and check client order receipts.
          </p>
        </div>

        <div className="header-right-actions">
          {/* Tab Selector */}
          <div className="packages-tab-pills">
            <button
              type="button"
              className={`tab-pill-btn ${activeTab === 'packages' ? 'active' : ''}`}
              onClick={() => setActiveTab('packages')}
            >
              <Package size={15} />
              <span>Packages ({packages.length})</span>
            </button>
            <button
              type="button"
              className={`tab-pill-btn ${activeTab === 'services' ? 'active' : ''}`}
              onClick={() => setActiveTab('services')}
            >
              <DollarSign size={15} />
              <span>Individual Rates ({services.length})</span>
            </button>
            <button
              type="button"
              className={`tab-pill-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <FileText size={15} />
              <span>Orders ({orders.length})</span>
            </button>
          </div>

          {activeTab === 'packages' && (
            <button
              className="btn btn-primary btn-sm"
              onClick={openCreatePackageModal}
              id="add-package-btn"
            >
              <Plus size={16} />
              <span>Add Package</span>
            </button>
          )}

          {activeTab === 'services' && (
            <button
              className="btn btn-primary btn-sm"
              onClick={openCreateServiceModal}
              id="add-service-btn"
            >
              <Plus size={16} />
              <span>Add Individual Service</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: Packages List */}
      {activeTab === 'packages' && (
        <div className="admin-packages-grid">
          {packages.map((pkg) => (
            <div key={pkg.id} className={`admin-pkg-card glass-card theme-${pkg.colorTheme || 'purple'}`}>
              <div className="pkg-card-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="pkg-plan-badge">{pkg.planId}</span>
                  <span className="pkg-cat-tag">{pkg.category || 'Teacher Plans'}</span>
                </div>
                <div className="pkg-actions-wrap">
                  <button
                    type="button"
                    className="pkg-edit-btn"
                    onClick={() => openEditPackageModal(pkg)}
                    title="Edit package"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    className={`pkg-live-toggle ${pkg.active !== false ? 'live' : 'hidden'}`}
                    onClick={() => handleToggleActive(pkg.id, pkg.active !== false)}
                    title={pkg.active !== false ? 'Click to hide from website' : 'Click to show on website'}
                  >
                    <Globe size={13} />
                    <span>{pkg.active !== false ? 'Live' : 'Hidden'}</span>
                  </button>
                  <button
                    type="button"
                    className="pkg-delete-btn"
                    onClick={() => handleDeletePackage(pkg.id, pkg.name)}
                    title="Delete package"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <h3 className="pkg-card-title">{pkg.name}</h3>
              <div className="pkg-card-price">
                <span className="currency">{pkg.currency || 'LKR'}</span>
                <span className="amount">{Number(pkg.price).toLocaleString()}</span>
                <span className="period">/ {pkg.period || 'Month'}</span>
              </div>

              <div className="pkg-card-features">
                {pkg.features && pkg.features.map((f, i) => (
                  <div key={i} className="pkg-f-row">
                    <span className="f-name">{f.label}:</span>
                    <strong className="f-val">{f.value}</strong>
                  </div>
                ))}
              </div>

              {pkg.highlight && (
                <div className="pkg-popular-tag">
                  ★ Highlighted as Most Popular
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: Individual Services Rates */}
      {activeTab === 'services' && (
        <div className="admin-packages-grid">
          {services.map((srv) => (
            <div key={srv.id} className="admin-pkg-card glass-card">
              <div className="pkg-card-top">
                <span className="pkg-plan-badge">{srv.category}</span>
                <div className="pkg-actions-wrap">
                  <button
                    type="button"
                    className="pkg-edit-btn"
                    onClick={() => openEditServiceModal(srv)}
                    title="Edit service rate"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    className={`pkg-live-toggle ${srv.active !== false ? 'live' : 'hidden'}`}
                    onClick={() => handleToggleServiceActive(srv.id, srv.active !== false)}
                  >
                    <Globe size={13} />
                    <span>{srv.active !== false ? 'Live' : 'Hidden'}</span>
                  </button>
                  <button
                    type="button"
                    className="pkg-delete-btn"
                    onClick={() => handleDeleteService(srv.id, srv.name)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <h3 className="pkg-card-title">{srv.name}</h3>
              <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '0.35rem 0 0.85rem', lineHeight: '1.4' }}>
                {srv.description || 'Individual on-demand service.'}
              </p>

              <div className="pkg-card-price">
                <span className="currency">{srv.currency || 'LKR'}</span>
                <span className="amount">{Number(srv.price).toLocaleString()}</span>
                <span className="period">/ unit</span>
              </div>

              <div className="pkg-card-features" style={{ marginTop: '0.85rem' }}>
                <div className="pkg-f-row">
                  <span className="f-name">Delivery Speed:</span>
                  <strong className="f-val">{srv.deliveryTime || '24-48 Hours'}</strong>
                </div>
              </div>

              {srv.popular && (
                <div className="pkg-popular-tag" style={{ color: '#fbbf24' }}>
                  ★ Marked as Popular
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Client Subscription Orders & Slips */}
      {activeTab === 'orders' && (
        <div className="admin-orders-table-wrap glass-card">
          <div className="orders-filter-bar">
            <button
              type="button"
              className={`orders-filter-pill ${orderFilter === 'all' ? 'active' : ''}`}
              onClick={() => setOrderFilter('all')}
            >
              All Orders ({orders.length})
            </button>
            <button
              type="button"
              className={`orders-filter-pill ${orderFilter === 'pending' ? 'active' : ''}`}
              onClick={() => setOrderFilter('pending')}
            >
              Needs Verification (
              {orders.filter(
                (o) =>
                  o.advancePaymentStatus === 'Pending Verification'
                  || o.balancePaymentStatus === 'Pending Verification'
                  || o.status === 'Pending Verification',
              ).length}
              )
            </button>
            <button
              type="button"
              className={`orders-filter-pill ${orderFilter === 'revisions' ? 'active' : ''}`}
              onClick={() => setOrderFilter('revisions')}
            >
              Revisions ({orders.filter((o) => o.revisionStatus === 'Requested' || o.revisionStatus === 'In Progress').length})
            </button>
            <button
              type="button"
              className={`orders-filter-pill ${orderFilter === 'completed' ? 'active' : ''}`}
              onClick={() => setOrderFilter('completed')}
            >
              Completed ({orders.filter((o) => o.status === 'Completed' || o.releaseOverride).length})
            </button>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="empty-orders-prompt">
              <Package size={44} color="#64748b" />
              <h3>{orders.length === 0 ? 'No Subscription Orders Yet' : 'No Orders in This Filter'}</h3>
              <p>
                {orders.length === 0
                  ? 'When clients choose a package or service on the website and attach their bank slip, their orders will appear here for verification.'
                  : 'Try switching to All Orders to see every order.'}
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Client / Service</th>
                    <th>Payments</th>
                    <th>Design & Revision</th>
                    <th>Release</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="date-cell">
                        {order.submittedAt ? new Date(order.submittedAt).toLocaleDateString() : 'Recent'}
                      </td>
                      <td>
                        <div className="client-info-cell">
                          <strong>{order.clientName}</strong>
                          <span className="phone-sub"><Phone size={11} /> {order.phone}</span>
                          {order.subjectOrClass && <span className="class-sub">{order.subjectOrClass}</span>}
                          <span className="plan-pill">{order.planId}</span>
                          <span className="plan-title">{order.packageName}</span>
                          <strong className="amount-cell">{order.currency || 'LKR'} {Number(order.amount || 0).toLocaleString()}</strong>
                          {order.userId && (
                            <Link
                              to={`/dashboard/client-chats?clientId=${order.userId}`}
                              className="order-chat-link"
                            >
                              <MessageCircle size={12} /> Message Client
                            </Link>
                          )}
                        </div>
                      </td>
                      <td>
                        {order.advancePaymentStatus ? (
                          <div className="order-workflow-cell">
                            <strong>Advance: {order.currency || 'LKR'} {Number(order.advanceAmount || 0).toLocaleString()}</strong>
                            <span>{order.advancePaymentStatus}</span>
                            {order.advanceSlipUrl && (
                              <button type="button" className="view-slip-btn" onClick={() => setSelectedSlip(order.advanceSlipUrl)}>
                                <FileText size={14} /><span>View advance slip</span>
                              </button>
                            )}
                            {order.advancePaymentStatus === 'Pending Verification' && (
                              <div className="order-workflow-actions">
                                <button type="button" disabled={busyOrderId === order.id} onClick={() => handleReviewPayment(order.id, 'advance', 'Verified')}>Verify advance</button>
                                <button type="button" disabled={busyOrderId === order.id} onClick={() => handleReviewPayment(order.id, 'advance', 'Rejected')}>Reject</button>
                              </div>
                            )}
                            <strong>Balance: {order.currency || 'LKR'} {Number(order.balanceAmount || 0).toLocaleString()}</strong>
                            <span>{order.balancePaymentStatus}</span>
                            {order.balanceSlipUrl && (
                              <button type="button" className="view-slip-btn" onClick={() => setSelectedSlip(order.balanceSlipUrl)}>
                                <FileText size={14} /><span>View balance slip</span>
                              </button>
                            )}
                            {order.balancePaymentStatus === 'Pending Verification' && (
                              <div className="order-workflow-actions">
                                <button type="button" disabled={busyOrderId === order.id} onClick={() => handleReviewPayment(order.id, 'balance', 'Verified')}>Verify balance</button>
                                <button type="button" disabled={busyOrderId === order.id} onClick={() => handleReviewPayment(order.id, 'balance', 'Rejected')}>Reject</button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="order-workflow-cell">
                            {order.slipUrl && (
                              <button type="button" className="view-slip-btn" onClick={() => setSelectedSlip(order.slipUrl)}>
                                <FileText size={14} /><span>View slip</span>
                              </button>
                            )}
                            <span>{order.status || 'Pending Verification'}</span>
                            <select
                              value={order.status || 'Pending Verification'}
                              onChange={(event) => handleUpdateOrderStatus(order.id, event.target.value)}
                              className="order-status-select"
                            >
                              <option value="Pending Verification">Pending</option>
                              <option value="Verified">Verified &amp; Active</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </div>
                        )}
                      </td>
                      <td>
                        {order.advancePaymentStatus ? (
                          <div className="order-workflow-cell">
                            <span>{order.previewPath ? 'Watermarked preview uploaded' : 'No preview yet'}</span>
                            {order.advancePaymentStatus === 'Verified' && order.balancePaymentStatus !== 'Verified' && (
                              <details className="order-deliverable-upload">
                                <summary>Upload / replace design</summary>
                                <label>
                                  Watermarked preview source (PNG/JPG)
                                  <input
                                    type="file"
                                    accept="image/png,image/jpeg"
                                    onChange={(event) => handleDeliverableFileChange(order.id, 'preview', event.target.files?.[0] || null)}
                                  />
                                </label>
                                <label>
                                  Original design (PNG/JPG/PDF)
                                  <input
                                    type="file"
                                    accept="image/png,image/jpeg,application/pdf"
                                    onChange={(event) => handleDeliverableFileChange(order.id, 'original', event.target.files?.[0] || null)}
                                  />
                                </label>
                                <button
                                  type="button"
                                  disabled={busyOrderId === order.id}
                                  onClick={() => handleUploadDeliverables(order)}
                                >
                                  {busyOrderId === order.id ? 'Uploading...' : 'Save deliverables'}
                                </button>
                              </details>
                            )}
                            {order.revisionRequest && (
                              <div className="order-revision-request">
                                <strong>Client revision request</strong>
                                <p>{order.revisionRequest}</p>
                              </div>
                            )}
                            {order.revisionStatus && order.revisionStatus !== 'None' && (
                              <label className="order-revision-status">
                                Revision status
                                <select
                                  value={order.revisionStatus}
                                  disabled={busyOrderId === order.id}
                                  onChange={(event) => handleRevisionStatus(order.id, event.target.value)}
                                >
                                  <option value="Requested">Requested</option>
                                  <option value="In Progress">In progress</option>
                                  <option value="Completed">Completed</option>
                                </select>
                              </label>
                            )}
                          </div>
                        ) : (
                          <span className="no-slip-text">Legacy order</span>
                        )}
                      </td>
                      <td>
                        {order.advancePaymentStatus && (
                          <div className="order-workflow-cell">
                            <span className={`order-status-pill status-${order.status === 'Completed' || order.releaseOverride ? 'verified' : 'pending'}`}>
                              {order.status}
                            </span>
                            {order.originalPath && order.balancePaymentStatus !== 'Verified' && !order.releaseOverride && (
                              <button
                                type="button"
                                disabled={busyOrderId === order.id}
                                onClick={() => handleReleaseOverride(order)}
                              >
                                Release early (admin)
                              </button>
                            )}
                            {order.releaseOverride && <span>Early release approved</span>}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Slip Full View Modal */}
      {selectedSlip && (
        <div className="modal-backdrop" onClick={() => setSelectedSlip(null)}>
          <div className="modal-content glass-card slip-viewer-modal animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Bank Deposit Slip Receipt</h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedSlip(null)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="slip-full-display">
              <img src={selectedSlip} alt="Deposit Slip" className="slip-image-full" />
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Package Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card animate-scale-in" style={{ maxWidth: '560px' }}>
            <div className="modal-header">
              <h2>{editingPkgId ? 'Edit Package Plan' : 'Add New Package Plan'}</h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => { setIsModalOpen(false); setEditingPkgId(null); }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="modal-form">
              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Plan ID / Code *</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. PACKAGE 04"
                    value={newPkg.planId}
                    onChange={(e) => setNewPkg({ ...newPkg, planId: e.target.value })}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Package Name *</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. Ultimate Teacher Plan"
                    value={newPkg.name}
                    onChange={(e) => setNewPkg({ ...newPkg, name: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Package Section / Category */}
              <div className="input-group">
                <label className="input-label">
                  Section / Category (Create New Section or Choose Existing) *
                </label>
                <input
                  type="text"
                  list="pkg-category-suggestions"
                  className="input-field"
                  placeholder="e.g. Teacher Plans, Videography Packages, Business Bundles..."
                  value={newPkg.category}
                  onChange={(e) => setNewPkg({ ...newPkg, category: e.target.value })}
                  required
                />
                <datalist id="pkg-category-suggestions">
                  <option value="Teacher Plans" />
                  <option value="Videography Packages" />
                  <option value="Business & Corporate Bundles" />
                  <option value="Social Media Starter Packs" />
                </datalist>
                <span style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                  💡 Packages sharing the same Section / Category appear grouped together on the website.
                </span>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Monthly Price (LKR) *</label>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="12000"
                    value={newPkg.price}
                    onChange={(e) => setNewPkg({ ...newPkg, price: e.target.value })}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Color Theme</label>
                  <select
                    className="input-field"
                    value={newPkg.colorTheme}
                    onChange={(e) => setNewPkg({ ...newPkg, colorTheme: e.target.value })}
                  >
                    <option value="purple">Purple (Muxx Accent)</option>
                    <option value="blue">Blue (Electric)</option>
                    <option value="red">Red (Vibrant)</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Post Designs Count</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. 10 Posts"
                    value={newPkg.featurePostCount}
                    onChange={(e) => setNewPkg({ ...newPkg, featurePostCount: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Tute Covers Count</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. 4 Covers"
                    value={newPkg.featureTuteCount}
                    onChange={(e) => setNewPkg({ ...newPkg, featureTuteCount: e.target.value })}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Bonus Features / Highlights</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Priority Support + Story Resizes"
                  value={newPkg.featureExtra}
                  onChange={(e) => setNewPkg({ ...newPkg, featureExtra: e.target.value })}
                />
              </div>

              <div className="input-group checkbox-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  id="highlight-checkbox"
                  checked={newPkg.highlight}
                  onChange={(e) => setNewPkg({ ...newPkg, highlight: e.target.checked })}
                />
                <label htmlFor="highlight-checkbox" style={{ fontSize: '13px', color: '#f1f5f9', cursor: 'pointer' }}>
                  Mark as "Most Popular" highlighted card
                </label>
              </div>

              <div className="modal-actions" style={{ marginTop: '1.25rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => { setIsModalOpen(false); setEditingPkgId(null); }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingPkgId ? 'Save Package Changes' : 'Publish Package to Website'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Individual Service Modal */}
      {isServiceModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card animate-scale-in" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h2>{editingSrvId ? 'Edit Service Rate' : 'Add Individual Service Rate'}</h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => { setIsServiceModalOpen(false); setEditingSrvId(null); }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="modal-form">
              <div className="input-group">
                <label className="input-label">Service Item Name *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Logo Design / Single Flyer / Tute Cover"
                  value={newSrv.name}
                  onChange={(e) => setNewSrv({ ...newSrv, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Category / Service Type *</label>
                  <input
                    type="text"
                    list="srv-category-suggestions"
                    className="input-field"
                    placeholder="e.g. Branding, Graphic Design..."
                    value={newSrv.category}
                    onChange={(e) => setNewSrv({ ...newSrv, category: e.target.value })}
                    required
                  />
                  <datalist id="srv-category-suggestions">
                    <option value="Video" />
                    <option value="Flyers" />
                    <option value="Logo & Branding" />
                    <option value="Digital" />
                    <option value="Branding" />
                    <option value="Graphic Design" />
                    <option value="Web Development" />
                    <option value="UI/UX Design" />
                    <option value="Digital Marketing" />
                  </datalist>
                </div>
                <div className="input-group">
                  <label className="input-label">Unit Price (LKR) *</label>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="2500"
                    value={newSrv.price}
                    onChange={(e) => setNewSrv({ ...newSrv, price: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Delivery Turnaround</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. 24 Hours or 2-3 Days"
                  value={newSrv.deliveryTime}
                  onChange={(e) => setNewSrv({ ...newSrv, deliveryTime: e.target.value })}
                />
              </div>

              <div className="input-group">
                <label className="input-label">Short Description</label>
                <textarea
                  className="input-field"
                  rows={2}
                  placeholder="Describe what is included in this service rate (e.g. Vector files, 3 revisions, dark/light variations)..."
                  value={newSrv.description}
                  onChange={(e) => setNewSrv({ ...newSrv, description: e.target.value })}
                />
              </div>

              <div className="input-group checkbox-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  id="popular-srv-checkbox"
                  checked={newSrv.popular}
                  onChange={(e) => setNewSrv({ ...newSrv, popular: e.target.checked })}
                />
                <label htmlFor="popular-srv-checkbox" style={{ fontSize: '13px', color: '#f1f5f9', cursor: 'pointer' }}>
                  Mark as Popular / Recommended
                </label>
              </div>

              <div className="modal-actions" style={{ marginTop: '1.25rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => { setIsServiceModalOpen(false); setEditingSrvId(null); }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingSrvId ? 'Save Changes' : 'Save Service Rate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
