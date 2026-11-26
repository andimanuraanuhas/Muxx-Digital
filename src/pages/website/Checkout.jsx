import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShoppingBag, ArrowLeft, ArrowRight,
  Building2, ShieldCheck, Upload, CheckCircle2, Phone, X, AlertCircle
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useModal } from '../../context/ModalContext';
import { submitPackageOrder, BANK_DETAILS } from '../../services/packagesService';
import { uploadSlipToGoogleDrive } from '../../services/googleDriveService';
import { uploadOrderSlip } from '../../services/orderSlipsService';
import './Checkout.css';

export default function Checkout() {
  const {
    items,
    clearOrderRequest,
    totalAmount,
  } = useCart();

  const { toast } = useModal();
  const { user, userProfile, isAuthenticated } = useAuth();

  const [submitting, setSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [slipPreview, setSlipPreview] = useState(null);
  const [slipFile, setSlipFile] = useState(null);

  const [formData, setFormData] = useState({
    clientName: '',
    phone: '',
    email: '',
    notes: '',
    subjectOrClass: ''
  });
  const advanceAmount = Math.ceil(totalAmount / 2);
  const balanceAmount = totalAmount - advanceAmount;
  const selectedService = items[0] || null;
  const supportPhone = BANK_DETAILS.contactPhone.replace(/\D/g, '').replace(/^0/, '94');
  const discussionLink = `https://wa.me/${supportPhone}?text=${encodeURIComponent(
    `Hi Muxx Digital, I would like to discuss ${selectedService?.name || 'a service'} before placing an order.`,
  )}`;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast('File too large. Please select an image under 5MB.', 'error');
        return;
      }
      setSlipFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSlipPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    const clientName = formData.clientName.trim() || userProfile?.name || user?.displayName || '';
    const phone = formData.phone.trim() || userProfile?.phone || '';
    if (!selectedService) {
      toast('Choose a service before submitting an order request.', 'error');
      return;
    }
    if (!clientName || !phone) {
      toast('Please enter your name and WhatsApp number', 'error');
      return;
    }
    if (!slipPreview || !slipFile) {
      toast('Please attach your bank deposit or transfer slip image', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const slipUrl = await uploadOrderSlip(slipFile, user.uid);
      const orderPayload = {
        clientName,
        phone,
        email: formData.email || user?.email || '',
        subjectOrClass: formData.subjectOrClass || '',
        notes: formData.notes || '',
        paymentMethod: 'bank_transfer',
        items: [{
          id: selectedService.id,
          name: selectedService.name,
          category: selectedService.category,
          price: selectedService.price,
          quantity: 1,
          period: selectedService.period || null,
          total: selectedService.price,
        }],
        amount: totalAmount,
        advanceAmount,
        balanceAmount,
        currency: 'LKR',
        slipUrl,
        packageName: selectedService.name,
        planId: selectedService.planId || 'CUSTOM SERVICE',
      };

      // 1. Submit to Supabase and the local cache
      await submitPackageOrder(orderPayload);

      // 2. Auto-forward Slip directly to Google Drive folder
      await uploadSlipToGoogleDrive({
        ...orderPayload,
        amount: advanceAmount,
        paymentStage: '50% advance',
        slipUrl: slipPreview,
      });

      clearOrderRequest();
      setIsSuccess(true);
      toast('Order submitted successfully! Verification in progress.', 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      toast('Order submission failed: ' + err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="checkout-page">
        <div className="container checkout-container">
          <motion.div
            className="checkout-success-card glass-card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="success-icon-wrap">
              <CheckCircle2 size={68} color="#10b981" />
            </div>
            <h1 className="success-title">Request Submitted Successfully!</h1>
            <p className="success-subtitle">
              Thank you <strong>{formData.clientName || userProfile?.name || user?.displayName}</strong>! We received your request and 50% advance receipt.
            </p>

            <div className="success-details-box">
              <div className="success-info-row">
                <span>Advance payment submitted:</span>
                <strong>LKR {advanceAmount.toLocaleString()}</strong>
              </div>
              <div className="success-info-row">
                <span>WhatsApp Notification:</span>
                <strong>{formData.phone.trim() || userProfile?.phone}</strong>
              </div>
              <div className="success-info-row">
                <span>Verification Status:</span>
                <span className="status-badge-pending">Pending Slip Verification</span>
              </div>
            </div>

            <div className="success-guide-box">
              <p>
                Our team at <strong>Muxx Digital</strong> will verify your 50% advance and message you on WhatsApp at <strong>{formData.phone.trim() || userProfile?.phone}</strong>. You can review a watermarked preview before paying the remaining balance.
              </p>
            </div>

            <div className="success-actions">
              <Link to="/client-dashboard" className="btn btn-primary btn-lg">
                <span>Track your request</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/" className="btn btn-secondary btn-lg">
                Return to Home
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      {/* Background Orbs */}
      <div className="checkout-bg">
        <div className="glow-orb glow-orb-purple" style={{ width: 500, height: 500, top: -100, right: '10%', opacity: 0.2 }}></div>
        <div className="glow-orb glow-orb-cyan" style={{ width: 400, height: 400, bottom: -50, left: '5%', opacity: 0.15 }}></div>
      </div>

      <div className="container checkout-container">
        {/* Header Breadcrumb */}
        <div className="checkout-top-nav">
          <Link to="/pricing" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Pricing & Packages</span>
          </Link>
          <div className="checkout-badge-secure">
            <ShieldCheck size={16} color="#10b981" />
            <span>Secure Request & Payment Verification</span>
          </div>
        </div>

        <div className="checkout-page-title-wrap">
          <h1 className="checkout-main-title">
            Send a <span className="highlight">Service Request</span>
          </h1>
          <p className="checkout-subtitle">
            Review your selected service, add your project details, and submit the 50% advance. You can also talk with us first.
          </p>
          <a className="checkout-discuss-link" href={discussionLink} target="_blank" rel="noreferrer">
            <Phone size={16} /> Discuss this project on WhatsApp before paying
          </a>
        </div>

        {!selectedService ? (
          <div className="checkout-empty-card glass-card">
            <div className="empty-request-icon">
              <ShoppingBag size={52} />
            </div>
            <h2>Choose a service to get started</h2>
            <p>Select one service or package to send a request. You can place separate requests for other services later.</p>
            <Link to="/pricing" className="btn btn-primary btn-lg">
              <span>View Packages & Pricing</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : !isAuthenticated ? (
          <div className="checkout-empty-card checkout-account-card glass-card">
            <div className="empty-request-icon">
              <ShieldCheck size={48} />
            </div>
            <h2>Sign in to send your request</h2>
            <p>Create a free account or sign in. The service you selected will be ready when you return.</p>
            <Link to="/account?mode=register&next=%2Fcheckout" className="btn btn-primary btn-lg">
              <span>Sign In / Create Account</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="checkout-layout-grid">
            {/* LEFT COLUMN: Payment Method & Details Form */}
            <div className="checkout-left-col">
              {/* 1. Payment Method Selection */}
              <div className="checkout-section-card glass-card">
                <div className="section-card-header">
                  <div className="step-number">1</div>
                  <div>
                    <h3>Pay the 50% advance</h3>
                    <p>Bank transfer receipts are verified by an admin at each payment stage.</p>
                  </div>
                </div>

                <div className="checkout-payment-methods-grid">
                  <div className="co-pm-card selected">
                    <div className="co-pm-top">
                      <div className="co-pm-icon bank-active">
                        <Building2 size={20} />
                      </div>
                      <span className="co-status-pill active-pill">Active & Available</span>
                    </div>
                    <h4>Bank Transfer / Direct Deposit</h4>
                    <p>Transfer the initial half now. The remaining balance is due after you approve the watermarked preview.</p>
                  </div>
                </div>

                {/* Bank Account Details Banner */}
                <div className="co-bank-details-panel">
                    <div className="co-bank-panel-header">
                      <Building2 size={18} color="var(--accent-cyan)" />
                      <span>Commercial Bank Official Transfer Account</span>
                    </div>
                    <div className="co-bank-grid">
                      <div className="co-bank-field">
                        <label>Bank Name</label>
                        <strong>{BANK_DETAILS.bankName}</strong>
                      </div>
                      <div className="co-bank-field">
                        <label>Account Name</label>
                        <strong>{BANK_DETAILS.accountName}</strong>
                      </div>
                      <div className="co-bank-field">
                        <label>Account Number</label>
                        <strong className="acc-highlight">{BANK_DETAILS.accountNumber}</strong>
                      </div>
                      <div className="co-bank-field">
                        <label>Branch</label>
                        <strong>{BANK_DETAILS.branch}</strong>
                      </div>
                    </div>
                    <div className="co-bank-amount-row">
                      <span>Advance due now (50%):</span>
                      <strong className="amount-highlight">LKR {advanceAmount.toLocaleString()}</strong>
                    </div>
                </div>
              </div>

              {/* 2. Client & Contact Details */}
              <div className="checkout-section-card glass-card">
                <div className="section-card-header">
                  <div className="step-number">2</div>
                  <div>
                    <h3>Your Contact Information</h3>
                    <p>Where we will deliver designs & send project updates</p>
                  </div>
                </div>

                <div className="checkout-form-grid">
                  <div className="input-group">
                    <label className="input-label">Your Name / Teacher Name *</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="e.g. Ruwan Jayasinghe"
                      value={formData.clientName || userProfile?.name || user?.displayName || ''}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">WhatsApp Contact Number *</label>
                    <input
                      type="tel"
                      className="input-field"
                      placeholder="e.g. 077 123 4567"
                      value={formData.phone || userProfile?.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Email Address (Optional)</label>
                    <input
                      type="email"
                      className="input-field"
                      placeholder="e.g. info@domain.com"
                      value={formData.email || user?.email || ''}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Subject / Institute / Brand Name (Optional)</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="e.g. Combined Maths 2026 / Apex Academy"
                      value={formData.subjectOrClass}
                      onChange={(e) => setFormData({ ...formData, subjectOrClass: e.target.value })}
                    />
                  </div>
                </div>

                <div className="input-group" style={{ marginTop: '1rem' }}>
                  <label className="input-label">Project Instructions & Brief (Optional)</label>
                  <textarea
                    className="input-field"
                    rows="3"
                    placeholder="Provide any specific design details, dates, or color preferences..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>
              </div>

              {/* 3. Slip Upload */}
              <div className="checkout-section-card glass-card">
                <div className="section-card-header">
                  <div className="step-number">3</div>
                  <div>
                    <h3>Upload Bank Deposit Slip / Receipt *</h3>
                    <p>Attach online banking screenshot or slip photo</p>
                  </div>
                </div>

                <div className="co-slip-uploader">
                  {slipPreview ? (
                    <div className="co-slip-preview-container">
                      <img src={slipPreview} alt="Deposit Slip" className="co-slip-img" />
                      <div className="co-slip-preview-overlay">
                        <div className="co-slip-success-tag">
                          <CheckCircle2 size={16} /> Receipt Attached
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setSlipPreview(null);
                            setSlipFile(null);
                          }}
                        >
                          <X size={15} /> Change Slip File
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="co-slip-dropzone">
                      <div className="dropzone-icon">
                        <Upload size={30} />
                      </div>
                      <span className="dropzone-title">Click to Browse & Upload Bank Slip</span>
                      <p className="dropzone-desc">JPG or PNG image (Maximum size 5MB)</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Order Summary & Place Order */}
            <div className="checkout-right-col">
              <div className="checkout-summary-card glass-card">
                <div className="summary-header">
                  <div className="summary-title-wrap">
                    <ShoppingBag size={18} color="var(--accent-purple)" />
                    <h3>Order Summary</h3>
                  </div>
                  <span className="summary-item-badge">One selected service</span>
                </div>

                {/* Items List */}
                <div className="summary-items-list">
                  {items.map((item) => (
                    <div key={item.id} className="summary-item-row">
                      <div className="summary-item-info">
                        <span className="summary-item-cat">{item.category}</span>
                        <h4 className="summary-item-name">{item.name}</h4>
                        {item.period && (
                          <span className="summary-item-sub">{item.period}</span>
                        )}
                        {item.deliveryTime && (
                          <span className="summary-item-del">{item.deliveryTime}</span>
                        )}
                        <span className="summary-item-unit">
                          {item.currency} {Number(item.price).toLocaleString()} each
                        </span>
                      </div>

                      <div className="summary-item-controls">
                        <span className="summary-item-total">
                          {item.currency} {Number(item.price).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="summary-divider"></div>

                {/* Price Breakdown */}
                <div className="summary-breakdown">
                  <div className="breakdown-row">
                    <span>Order total:</span>
                    <strong>LKR {totalAmount.toLocaleString()}</strong>
                  </div>
                  <div className="breakdown-row">
                    <span>Advance due now (50%):</span>
                    <strong>LKR {advanceAmount.toLocaleString()}</strong>
                  </div>
                  <div className="breakdown-row total-row">
                    <span>Balance after preview approval:</span>
                    <strong className="final-total">LKR {balanceAmount.toLocaleString()}</strong>
                  </div>
                </div>

                {/* Submit Order Button */}
                <div className="summary-action-box">
                  <button
                    type="submit"
                    className="btn btn-primary btn-block btn-lg checkout-submit-btn"
                    disabled={submitting || !slipPreview}
                  >
                    {submitting ? (
                      'Submitting Order...'
                    ) : (
                      <>
                        <span>Send Request & Pay 50% Advance</span>
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>

                  {!slipPreview && (
                    <p className="summary-slip-warning">
                      <AlertCircle size={13} /> Please attach your bank transfer slip to enable order submission
                    </p>
                  )}
                </div>

                {/* Assurance points */}
                <div className="summary-assurances">
                  <div className="assurance-item">
                    <ShieldCheck size={15} color="#10b981" />
                    <span>Verified Payment Verification by Muxx Admin</span>
                  </div>
                  <div className="assurance-item">
                    <Phone size={15} color="var(--accent-cyan)" />
                    <span>WhatsApp Follow-up within 1-2 hours</span>
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
