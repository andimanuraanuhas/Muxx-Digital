import { useState, useEffect } from 'react';
import { 
  Star, CheckCircle2, XCircle, Trash2, ShieldCheck, 
  Clock, AlertCircle, MessageSquarePlus, RefreshCw, Eye
} from 'lucide-react';
import { getAllReviews, toggleReviewApproval, deleteReview } from '../../services/reviewsService';
import { useModal } from '../../context/ModalContext';
import './Dashboard.css';
import './Reviews.css';

export default function ReviewsManagement() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, approved, pending
  const { showConfirm, showToast } = useModal();

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    setLoading(true);
    const data = await getAllReviews();
    setReviews(data);
    setLoading(false);
  };

  const handleToggle = async (rev) => {
    const nextStatus = !rev.approved;
    await toggleReviewApproval(rev.id, rev.approved);
    setReviews(reviews.map(r => r.id === rev.id ? { ...r, approved: nextStatus } : r));
    showToast({
      type: 'success',
      title: nextStatus ? 'Review Approved' : 'Review Hidden',
      message: nextStatus ? `"${rev.name}" review is now live on the website!` : `Review has been hidden from the public site.`
    });
  };

  const handleDelete = (rev) => {
    showConfirm({
      title: 'Delete Review?',
      message: `Are you sure you want to delete the review by "${rev.name}"? This cannot be undone.`,
      confirmText: 'Delete',
      type: 'danger',
      onConfirm: async () => {
        await deleteReview(rev.id);
        setReviews(reviews.filter(r => r.id !== rev.id));
        showToast({
          type: 'success',
          title: 'Review Deleted',
          message: 'The review was successfully removed.'
        });
      }
    });
  };

  const filteredReviews = reviews.filter(r => {
    if (filter === 'approved') return r.approved;
    if (filter === 'pending') return !r.approved;
    return true;
  });

  const pendingCount = reviews.filter(r => !r.approved).length;

  return (
    <div className="dashboard-content">
      {/* Page Header */}
      <div className="dashboard-page-header">
        <div>
          <h1 className="dashboard-page-title">Client Reviews & Testimonials</h1>
          <p className="dashboard-page-subtitle">
            Moderate, approve, and showcase authentic client feedback on your live website.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={fetchReviews}>
          <RefreshCw size={16} /> Refresh Reviews
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="reviews-admin-filters">
        <button
          className={`filter-chip ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Reviews ({reviews.length})
        </button>
        <button
          className={`filter-chip ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          Pending Approval {pendingCount > 0 && <span className="pending-badge">{pendingCount}</span>}
        </button>
        <button
          className={`filter-chip ${filter === 'approved' ? 'active' : ''}`}
          onClick={() => setFilter('approved')}
        >
          Live on Website ({reviews.filter(r => r.approved).length})
        </button>
      </div>

      {/* Reviews List Table / Grid */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading client reviews...</p>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="empty-state glass-card">
          <AlertCircle size={40} className="empty-icon" />
          <h3>No reviews found</h3>
          <p>Clients can submit their reviews directly through the website.</p>
        </div>
      ) : (
        <div className="reviews-admin-grid">
          {filteredReviews.map((rev) => (
            <div key={rev.id} className="admin-review-card glass-card">
              <div className="admin-review-card-header">
                <div className="admin-review-author">
                  <div className="admin-review-avatar">
                    {rev.avatar || rev.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="admin-review-name">{rev.name}</h3>
                    <p className="admin-review-role">{rev.role || 'Client'} • <span className="admin-review-service">{rev.service}</span></p>
                  </div>
                </div>

                <span className={`status-pill ${rev.approved ? 'status-approved' : 'status-pending'}`}>
                  {rev.approved ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                  {rev.approved ? 'Live on Site' : 'Pending Review'}
                </span>
              </div>

              {/* Stars */}
              <div className="admin-review-stars">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={i < rev.rating ? 'star-filled' : 'star-empty'}
                  />
                ))}
                <span className="rating-tag">{rev.rating}.0 / 5.0</span>
              </div>

              {/* Review Text */}
              <p className="admin-review-body">"{rev.review}"</p>

              {/* Actions Footer */}
              <div className="admin-review-actions">
                <button
                  className={`btn-action-approval ${rev.approved ? 'btn-hide' : 'btn-approve'}`}
                  onClick={() => handleToggle(rev)}
                >
                  {rev.approved ? (
                    <>
                      <XCircle size={15} /> Hide from Site
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={15} /> Approve & Publish
                    </>
                  )}
                </button>

                <button
                  className="btn-action-delete"
                  onClick={() => handleDelete(rev)}
                  title="Delete review"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
