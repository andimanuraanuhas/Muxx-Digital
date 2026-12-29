import { useState } from 'react';
import { LogOut, Mail, Phone, Save, ShieldCheck, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useModal } from '../../context/ModalContext';
import './Profile.css';

function getNameParts(profile) {
  const parts = (profile?.name || '').trim().split(/\s+/).filter(Boolean);
  return {
    firstName: profile?.firstName || parts.shift() || '',
    lastName: profile?.lastName || parts.join(' '),
  };
}

export default function Profile() {
  const { user, userProfile, updateAdminProfile, logout } = useAuth();
  const { toast } = useModal();
  const navigate = useNavigate();
  const [nameParts] = useState(() => getNameParts(userProfile));
  const [firstName, setFirstName] = useState(nameParts.firstName);
  const [lastName, setLastName] = useState(nameParts.lastName);
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleSave = async (event) => {
    event.preventDefault();
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();

    if (!trimmedFirstName || !trimmedLastName) {
      toast('Enter both your first and last name.', 'error');
      return;
    }
    if (trimmedFirstName.length > 50 || trimmedLastName.length > 50) {
      toast('Names must be 50 characters or fewer.', 'error');
      return;
    }

    setSaving(true);
    const result = await updateAdminProfile({
      firstName: trimmedFirstName,
      lastName: trimmedLastName,
      name: `${trimmedFirstName} ${trimmedLastName}`,
      phone: phone.trim(),
    });
    setSaving(false);

    if (!result.success) {
      toast(`Could not save your profile: ${result.error}`, 'error');
      return;
    }
    toast(
      result.persisted === false
        ? 'Demo profile updated for this session.'
        : 'Profile updated successfully.',
      'success',
    );
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    const result = await logout();
    if (!result.success) {
      setLoggingOut(false);
      toast(`Could not sign out: ${result.error}`, 'error');
      return;
    }
    navigate('/dashboard/login', { replace: true });
  };

  const displayName = userProfile?.name || user?.displayName || 'Admin';

  return (
    <div className="dashboard-content profile-page">
      <header className="dashboard-page-header">
        <div>
          <span className="profile-eyebrow">ACCOUNT SETTINGS</span>
          <h1 className="dashboard-page-title">My profile</h1>
          <p className="dashboard-page-subtitle">Manage the details used in your Muxx workspace.</p>
        </div>
      </header>

      <section className="profile-hero glass-card">
        <div className="profile-avatar">{displayName.charAt(0).toUpperCase()}</div>
        <div className="profile-hero-copy">
          <span className="profile-hero-label">ADMINISTRATOR</span>
          <h2>{displayName}</h2>
          <p>{userProfile?.email || user?.email || 'Admin account'}</p>
        </div>
        <span className="profile-verified"><ShieldCheck size={16} /> Admin access</span>
      </section>

      <section className="profile-card glass-card">
        <div className="profile-section-heading">
          <span className="profile-section-icon"><UserRound size={18} /></span>
          <div>
            <h2>Personal information</h2>
            <p>Update your name and contact number.</p>
          </div>
        </div>

        <form className="profile-form" onSubmit={handleSave}>
          <div className="profile-form-grid">
            <label className="input-group">
              <span className="input-label">First name</span>
              <input
                className="input-field"
                autoComplete="given-name"
                maxLength={50}
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                required
              />
            </label>
            <label className="input-group">
              <span className="input-label">Last name</span>
              <input
                className="input-field"
                autoComplete="family-name"
                maxLength={50}
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                required
              />
            </label>
            <label className="input-group">
              <span className="input-label">Email address</span>
              <span className="profile-readonly-field"><Mail size={16} />{userProfile?.email || user?.email || 'Not available'}</span>
              <span className="profile-field-hint">Email is managed by your sign-in provider.</span>
            </label>
            <label className="input-group">
              <span className="input-label">Phone number</span>
              <span className="profile-input-wrap">
                <Phone size={16} aria-hidden="true" />
                <input
                  type="tel"
                  className="input-field"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+94 77 123 4567"
                />
              </span>
            </label>
          </div>

          <div className="profile-form-actions">
            <span className="profile-save-note">Your changes are saved to your admin account.</span>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>

      <section className="profile-security-card glass-card">
        <div>
          <span className="profile-security-title">Account access</span>
          <p>Sign out of this administrator session on this device.</p>
        </div>
        <button
          type="button"
          className="profile-logout-btn"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          <LogOut size={16} />
          {loggingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </section>
    </div>
  );
}
