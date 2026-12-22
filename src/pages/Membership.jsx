import { Crown, CheckCircle2, ShieldCheck, Settings, LogOut, ChevronRight, Clock, HelpCircle, QrCode, Star, Camera, Lock, Eye, EyeOff, AlertTriangle, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useUser } from '../context/UserContext';
import QRMemberModal from '../components/QRMemberModal';

let bodyScrollLockCount = 0;
let bodyScrollOverflow = '';
let htmlScrollOverflow = '';

function useBodyScrollLock(active) {
  useEffect(() => {
    if (!active) return undefined;

    if (bodyScrollLockCount === 0) {
      bodyScrollOverflow = document.body.style.overflow;
      htmlScrollOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    }
    bodyScrollLockCount += 1;

    return () => {
      bodyScrollLockCount = Math.max(0, bodyScrollLockCount - 1);
      if (bodyScrollLockCount === 0) {
        document.body.style.overflow = bodyScrollOverflow;
        document.documentElement.style.overflow = htmlScrollOverflow;
      }
    };
  }, [active]);
}

function MembershipModal({ open, onClose, labelledBy, zIndex = 1000, maxWidth = 340, children }) {
  useBodyScrollLock(open);

  if (!open) return null;

  return createPortal(
    <div
      className="membership-modal-backdrop"
      style={{ zIndex }}
      onClick={onClose}
    >
      <div
        className="membership-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(event) => event.stopPropagation()}
        style={{ maxWidth }}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}

const Membership = () => {
  const navigate = useNavigate();
  const { user, points, tierInfo, updateProfile, updatePassword, uploadAvatar, logout } = useUser();
  const [showQR, setShowQR] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showBenefitModal, setShowBenefitModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileNim, setProfileNim] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Profil berhasil diperbarui!');
  const [isSaving, setIsSaving] = useState(false);
  const [showPasswordConfirmModal, setShowPasswordConfirmModal] = useState(false);
  // State untuk Edit Password
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useBodyScrollLock(showToast);

  // Sinkronkan state lokal saat modal buka atau user berubah
  useEffect(() => {
    if (user) {
      setProfileName(user.nama || user.name || '');
      setProfilePhone(user.phone || user.telp || '');
      setProfileEmail(user.email || '');
      setProfileNim(user.nim || '');
      setProfileImage(user.avatar_url || null);
    }
  }, [user]);

  const handleImageChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const previewUrl = URL.createObjectURL(file);
      setProfileImage(previewUrl);
      try {
        await uploadAvatar(file);
        setToastMessage('Foto profil berhasil diunggah!');
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      } catch (err) {
        console.error('Gagal mengunggah foto profil:', err);
      }
    }
  };

  const handleSaveProfile = async () => {
    // Validasi Password jika diisi
    if (password.trim() || confirmPassword.trim()) {
      if (password.length < 6) {
        setPasswordError('Password baru minimal 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setPasswordError('Konfirmasi password tidak cocok.');
        return;
      }
      // Tampilkan modal peringatan konfirmasi ganti password
      setShowPasswordConfirmModal(true);
      return;
    }
    // Jika tidak ada perubahan password, langsung simpan
    await executeSaveProfile();
  };

  const executeSaveProfile = async () => {
    setIsSaving(true);
    setShowPasswordConfirmModal(false);
    try {
      // 1. Simpan update profil (nama, phone, email, nim)
      await updateProfile({
        nama: profileName.trim(),
        phone: profilePhone.trim(),
        email: profileEmail.trim(),
        nim: profileNim.trim(),
      });
      // 2. Jika password diisi, update password
      if (password.trim()) {
        await updatePassword(null, password.trim());
      }
      // Reset input password & error
      setPassword('');
      setConfirmPassword('');
      setPasswordError('');
      setShowEditProfileModal(false);
      setToastMessage('Profil & password berhasil disimpan ke server!');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (err) {
      setPasswordError(err.message || 'Gagal menyimpan profil.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseEditProfile = () => {
    setPassword('');
    setConfirmPassword('');
    setPasswordError('');
    setShowEditProfileModal(false);
  };

  const confirmLogout = () => {
    logout();
    setShowLogoutConfirm(false);
    window.location.href = '/auth';
  };

  const displayName = profileName || user?.nama || user?.name || 'Member PointLab';
  const displayPhone = profilePhone || user?.phone || user?.telp || '-';

  return (
    <div className="membership-page">
      {/* Header: latar oranye PointLab dengan lengkungan di bawah */}
      <div className="membership-hero">
        <header className="membership-header">
        <div className="membership-header__identity">
          <div className="membership-avatar">
            {profileImage ? (
              <img src={profileImage} alt="Profile" />
            ) : (
              <span>{displayName.charAt(0)}</span>
            )}
          </div>
          <div className="membership-header__text">
            <h1 className="membership-header__name">{displayName}</h1>
            <p className="membership-header__phone">{displayPhone}</p>
            {user?.nim && <span className="membership-header__nim">NIM: {user.nim}</span>}
          </div>
        </div>
        <div
          className="membership-icon-button"
          role="button"
          tabIndex={0}
          aria-label="Edit profil"
          onClick={() => setShowEditProfileModal(true)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              setShowEditProfileModal(true);
            }
          }}
        >
          <Settings size={20} />
        </div>
      </header>

      {/* Spacer setengah tinggi kartu: batas lengkungan oranye di tengah kartu */}
      <div className="membership-hero__spacer" aria-hidden="true" />
      </div>

      {/* Kartu Keanggotaan: separuh atasnya di atas oranye, separuh bawahnya di atas light */}
      <div className="membership-card-wrap">
        <div
          className="membership-card"
          style={{
            background: `linear-gradient(135deg, ${tierInfo.gradient?.[0] || '#94A3B8'}, ${tierInfo.gradient?.[1] || '#475569'})`,
          }}
        >
          {/* Card Decorations */}
          <div style={{ position: 'absolute', right: '-10%', top: '-20%', opacity: 0.15 }}>
            <Crown size={180} color="white" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
            <div>
              <span style={{ background: 'rgba(15, 23, 42, 0.38)', padding: '0.3rem 0.75rem', borderRadius: '99px', fontSize: '0.7rem', fontWeight: 700, color: 'white', letterSpacing: '1px', textTransform: 'uppercase', boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.25)' }}>
                {tierInfo.name}
              </span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.75rem', color: 'rgba(255,255,255,0.85)', fontWeight: 500, textShadow: '0 1px 2px rgba(15, 23, 42, 0.35)' }}>Total Poin</p>
              <h2 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800, color: 'white', textShadow: '0 1px 3px rgba(15, 23, 42, 0.40)' }}>{points.toLocaleString('id-ID')}</h2>
            </div>
          </div>
          <div style={{ position: 'relative', zIndex: 1, marginTop: '2rem' }}>
            <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', color: 'rgba(255,255,255,0.92)', fontWeight: 500, textShadow: '0 1px 2px rgba(15, 23, 42, 0.35)' }}>
              {tierInfo.id === 3 ? 'Tingkat Keanggotaan Tertinggi!' : `Progress ke ${tierInfo.nextTier}`}
            </p>
            <div style={{ height: '6px', background: 'rgba(255,255,255,0.3)', borderRadius: '99px', overflow: 'hidden' }}>
              <div style={{ width: `${tierInfo.progress}%`, height: '100%', background: 'white', borderRadius: '99px' }}></div>
            </div>
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.7rem', color: 'rgba(255,255,255,0.92)', textShadow: '0 1px 2px rgba(15, 23, 42, 0.35)' }}>
              {tierInfo.id === 3 ? 'Terima kasih telah menjadi pelanggan setia.' : `${(tierInfo.nextPoints - points).toLocaleString('id-ID')} poin lagi menuju tier berikutnya!`}
            </p>
          </div>
        </div>
      </div>

      {/* Konten Akun & Keamanan */}
      <main className="membership-content">
        {/* Quick Actions */}
        <div className="membership-quick">
          <div className="membership-quick__item" onClick={() => setShowQR(true)}>
            <div className="membership-quick__icon" style={{ color: '#3B82F6' }}>
              <QrCode size={26} />
            </div>
            <span className="membership-quick__label">QR &amp; Barcode</span>
          </div>
          <div className="membership-quick__item" onClick={() => navigate('/history')}>
            <div className="membership-quick__icon" style={{ color: '#8B5CF6' }}>
              <Clock size={26} />
            </div>
            <span className="membership-quick__label">Riwayat</span>
          </div>
          <div className="membership-quick__item" onClick={() => setShowBenefitModal(true)}>
            <div className="membership-quick__icon" style={{ color: '#F59E0B' }}>
              <ShieldCheck size={26} />
            </div>
            <span className="membership-quick__label">Member Benefit</span>
          </div>
        </div>

        {/* Settings Menu List */}
        <div>
          <h3 className="membership-section-title">Akun &amp; Keamanan</h3>
          <div className="membership-settings">
            {[
              { icon: <Settings size={20} />, label: 'Pengaturan Profil', color: '#3B82F6' },
              { icon: <HelpCircle size={20} />, label: 'Pusat Bantuan', color: '#10B981' },
              { icon: <MessageSquare size={20} />, label: 'Feedback', color: '#8B5CF6' },
              { icon: <LogOut size={20} />, label: 'Keluar Akun', color: '#EF4444' },
            ].map((item, index) => (
              <div
                key={index}
                className="membership-row"
                onClick={() => {
                  if (item.label === 'Keluar Akun') {
                    setShowLogoutConfirm(true);
                  } else if (item.label === 'Pengaturan Profil') {
                    setShowEditProfileModal(true);
                  } else if (item.label === 'Pusat Bantuan') {
                    setShowHelpModal(true);
                  } else if (item.label === 'Feedback') {
                    navigate('/feedback');
                  }
                }}
              >
                <div
                  className="membership-row__icon"
                  style={{
                    background: `${item.color}15`,
                    color: item.color,
                  }}
                >
                  {item.icon}
                </div>
                <span
                  className="membership-row__label"
                  style={{ color: item.color === '#EF4444' ? '#EF4444' : '#1E293B' }}
                >
                  {item.label}
                </span>
                <ChevronRight className="membership-row__chevron" size={18} />
              </div>
            ))}
          </div>
        </div>
      </main>

      <QRMemberModal open={showQR} onClose={() => setShowQR(false)} />

      <MembershipModal
        open={showEditProfileModal}
        onClose={handleCloseEditProfile}
        labelledBy="membership-edit-title"
        zIndex={1000}
        maxWidth={340}
      >
        <h3 id="membership-edit-title" style={{ margin: '0 0 1.25rem 0', color: '#1E293B', textAlign: 'center', fontSize: '1.25rem', fontWeight: 700 }}>
          Edit Profil
        </h3>

        {/* Edit Profile Picture */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ position: 'relative', width: '76px', height: '76px', marginBottom: '0.5rem' }}>
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '1.85rem', fontWeight: 700, boxShadow: '0 8px 20px rgba(59, 130, 246, 0.3)', overflow: 'hidden' }}>
              {profileImage ? (
                <img src={profileImage} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                displayName.charAt(0)
              )}
            </div>
            <label htmlFor="profile-upload" style={{ position: 'absolute', bottom: '-2px', right: '-2px', background: 'white', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 4px 10px rgba(0,0,0,0.15)', cursor: 'pointer', border: '3px solid white', color: '#3B82F6', transition: 'transform 0.2s' }} onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'} onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}>
              <Camera size={15} strokeWidth={2.5} />
            </label>
            <input id="profile-upload" type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Ubah Foto Profil</span>
        </div>

        {/* Nama Lengkap */}
        <div style={{ marginBottom: '1rem', minWidth: 0 }}>
          <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>Nama Lengkap</label>
          <input
            type="text"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            style={{ width: '100%', maxWidth: '100%', minWidth: 0, padding: '0.75rem 0.85rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', boxSizing: 'border-box', fontSize: '0.9rem', color: '#1E293B' }}
          />
        </div>

        {/* Email */}
        <div style={{ marginBottom: '1rem', minWidth: 0 }}>
          <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>Email</label>
          <input
            type="email"
            value={profileEmail}
            onChange={(e) => setProfileEmail(e.target.value)}
            style={{ width: '100%', maxWidth: '100%', minWidth: 0, padding: '0.75rem 0.85rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', boxSizing: 'border-box', fontSize: '0.9rem', color: '#1E293B' }}
          />
        </div>

        {/* NIM */}
        <div style={{ marginBottom: '1rem', minWidth: 0 }}>
          <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>NIM / NIP / No. Identitas</label>
          <input
            type="text"
            value={profileNim}
            onChange={(e) => setProfileNim(e.target.value)}
            style={{ width: '100%', maxWidth: '100%', minWidth: 0, padding: '0.75rem 0.85rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', boxSizing: 'border-box', fontSize: '0.9rem', color: '#1E293B' }}
          />
        </div>

        {/* Nomor Telepon */}
        <div style={{ marginBottom: '1.25rem', minWidth: 0 }}>
          <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>Nomor Telepon</label>
          <input
            type="tel"
            value={profilePhone}
            onChange={(e) => setProfilePhone(e.target.value)}
            style={{ width: '100%', maxWidth: '100%', minWidth: 0, padding: '0.75rem 0.85rem', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', boxSizing: 'border-box', fontSize: '0.9rem', color: '#1E293B' }}
          />
        </div>

        {/* Kolom Edit Password */}
        <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '1rem', marginBottom: '1.5rem' }}>
          {password.trim() && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', padding: '0.75rem', background: '#FEF3C7', borderRadius: '12px', border: '1px solid #FDE68A' }}>
              <AlertTriangle size={18} color="#F59E0B" />
              <span style={{ fontSize: '0.8rem', color: '#92400E', fontWeight: 600 }}>Peringatan: Anda akan mengganti password akun PointLab.</span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.25rem' }}>
            <Lock size={15} color="#3B82F6" />
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B' }}>Ganti Password</span>
          </div>
          <p style={{ margin: '0 0 0.85rem 0', fontSize: '0.72rem', color: '#94A3B8', lineHeight: 1.4 }}>
            Kosongkan jika tidak ingin mengubah password akun Anda.
          </p>

          {/* Password Baru */}
          <div style={{ marginBottom: '0.75rem', minWidth: 0 }}>
            <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.78rem', color: '#64748B', fontWeight: 500 }}>Password Baru</label>
            <div style={{ position: 'relative', minWidth: 0 }}>
              <input
                type={showNewPassword ? 'text' : 'password'}
                placeholder="Masukkan password baru"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }}
                style={{ width: '100%', maxWidth: '100%', minWidth: 0, padding: '0.75rem 2.4rem 0.75rem 0.85rem', borderRadius: '12px', border: passwordError ? '1px solid #EF4444' : '1px solid #E2E8F0', outline: 'none', boxSizing: 'border-box', fontSize: '0.88rem', color: '#1E293B' }}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }}
              >
                {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Konfirmasi Password Baru */}
          <div style={{ marginBottom: '0.25rem', minWidth: 0 }}>
            <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.78rem', color: '#64748B', fontWeight: 500 }}>Konfirmasi Password Baru</label>
            <div style={{ position: 'relative', minWidth: 0 }}>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Ulangi password baru"
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setPasswordError(''); }}
                style={{ width: '100%', maxWidth: '100%', minWidth: 0, padding: '0.75rem 2.4rem 0.75rem 0.85rem', borderRadius: '12px', border: passwordError ? '1px solid #EF4444' : '1px solid #E2E8F0', outline: 'none', boxSizing: 'border-box', fontSize: '0.88rem', color: '#1E293B' }}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {passwordError && (
            <p style={{ margin: '0.4rem 0 0 0', color: '#EF4444', fontSize: '0.75rem', fontWeight: 600 }}>
              {passwordError}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleCloseEditProfile}
            style={{ flex: '1 1 120px', padding: '0.8rem', background: '#F1F5F9', color: '#64748B', border: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveProfile}
            style={{ flex: '1 1 120px', padding: '0.8rem', background: '#3B82F6', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '0.9rem', cursor: isSaving ? 'not-allowed' : 'pointer', boxShadow: '0 4px 10px rgba(59, 130, 246, 0.3)', opacity: isSaving ? 0.7 : 1 }}
          >
            {isSaving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </MembershipModal>

      <MembershipModal
        open={showBenefitModal}
        onClose={() => setShowBenefitModal(false)}
        labelledBy="membership-benefit-title"
        zIndex={1000}
        maxWidth={320}
      >
        <h3 id="membership-benefit-title" style={{ margin: '0 0 1.5rem 0', color: '#1E293B', textAlign: 'center', fontSize: '1.25rem', fontWeight: 700 }}>Member Benefit</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', background: `linear-gradient(135deg, ${tierInfo.colors.secondary} 0%, ${tierInfo.colors.secondaryGrad} 100%)`, padding: '1rem', borderRadius: '16px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: tierInfo.colors.primary, color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: `0 4px 10px ${tierInfo.colors.primary}40` }}><Star size={28} /></div>
          <div>
            <h4 style={{ margin: '0 0 0.25rem 0', color: tierInfo.colors.text, fontSize: '1.1rem', fontWeight: 800 }}>{tierInfo.name}</h4>
            <p style={{ margin: 0, fontSize: '0.8rem', color: tierInfo.colors.textLight, fontWeight: 600 }}>{tierInfo.id === 3 ? 'Tier Tertinggi' : 'Tier Anda Saat Ini'}</p>
          </div>
        </div>
        <h5 style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', color: '#1E293B', fontWeight: 700 }}>{tierInfo.id === 3 ? 'Member Benefit Eksklusif Tier Ini:' : 'Member Benefit Tier Ini:'}</h5>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.75rem' }}>
          {tierInfo.benefits.map((benefit, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <div style={{ color: tierInfo.colors.primary, marginTop: '2px' }}><Star size={16} /></div>
              <span style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.4 }}>{benefit}</span>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setShowBenefitModal(false)} style={{ width: '100%', padding: '0.85rem', background: '#1E293B', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer' }}>Tutup</button>
      </MembershipModal>

      <MembershipModal
        open={showHelpModal}
        onClose={() => setShowHelpModal(false)}
        labelledBy="membership-help-title"
        zIndex={1000}
        maxWidth={320}
      >
        <h3 id="membership-help-title" style={{ margin: '0 0 0.5rem 0', color: '#1E293B', textAlign: 'center', fontSize: '1.25rem', fontWeight: 700 }}>Pusat Bantuan</h3>
        <p style={{ margin: '0 0 1.5rem 0', color: '#64748B', textAlign: 'center', fontSize: '0.85rem', lineHeight: 1.5 }}>Butuh bantuan terkait poin, reward, pesanan kantin, atau akun?</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {/* WhatsApp Contact */}
          <a href="https://wa.me/6281374881250" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: '#F0FDF4', padding: '1rem', borderRadius: '16px', border: '1px solid #DCFCE7' }}>
              <div style={{ background: '#22C55E', color: 'white', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.586 1.861.882 2.791.883h.004c3.179 0 5.767-2.587 5.768-5.766.002-3.181-2.584-5.769-5.772-5.769zm9.969 5.768c0 5.485-4.463 9.949-9.962 9.951-1.748 0-3.415-.457-4.887-1.282l-5.651 1.481 1.51-5.508c-.908-1.523-1.408-3.285-1.409-5.142.001-5.486 4.464-9.95 9.965-9.95 5.501 0 9.965 4.464 9.965 9.95z" />
                </svg>
              </div>
              <div>
                <h4 style={{ margin: '0 0 0.25rem 0', color: '#166534', fontSize: '0.9rem', fontWeight: 700 }}>WhatsApp Admin</h4>
                <p style={{ margin: 0, color: '#15803D', fontSize: '0.75rem', fontWeight: 600 }}>+62 813-7488-1250</p>
              </div>
            </div>
          </a>
          {/* Instagram Contact */}
          <a href="https://instagram.com/ngolabcafe" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: '#FFF1F2', padding: '1rem', borderRadius: '16px', border: '1px solid #FFE4E6' }}>
              <div style={{ background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', color: 'white', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </div>
              <div>
                <h4 style={{ margin: '0 0 0.25rem 0', color: '#BE123C', fontSize: '0.9rem', fontWeight: 700 }}>Instagram</h4>
                <p style={{ margin: 0, color: '#E11D48', fontSize: '0.75rem', fontWeight: 600 }}>@ngolabcafe</p>
              </div>
            </div>
          </a>
        </div>
        <button type="button" onClick={() => setShowHelpModal(false)} style={{ width: '100%', padding: '0.85rem', background: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer' }}>Kembali</button>
      </MembershipModal>

      <MembershipModal
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        labelledBy="membership-logout-title"
        zIndex={1000}
        maxWidth={320}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#FEF2F2', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#EF4444', marginBottom: '1rem' }}>
            <AlertTriangle size={30} />
          </div>
          <h3 id="membership-logout-title" style={{ margin: '0 0 0.5rem 0', color: '#1E293B', fontSize: '1.25rem', fontWeight: 700, textAlign: 'center' }}>
            Keluar Akun?
          </h3>
          <p style={{ margin: '0 0 2rem 0', color: '#64748B', fontSize: '0.875rem', textAlign: 'center', lineHeight: 1.5 }}>
            Apakah Anda yakin ingin keluar dari aplikasi PointLab?
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', width: '100%' }}>
            <button
              type="button"
              onClick={() => setShowLogoutConfirm(false)}
              style={{ flex: 1, background: '#F1F5F9', color: '#475569', border: 'none', padding: '0.8rem', borderRadius: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={confirmLogout}
              style={{ flex: 1, background: '#EF4444', color: 'white', border: 'none', padding: '0.8rem', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.25)' }}
            >
              Ya, Keluar
            </button>
          </div>
        </div>
      </MembershipModal>

      <MembershipModal
        open={showPasswordConfirmModal}
        onClose={() => setShowPasswordConfirmModal(false)}
        labelledBy="membership-password-title"
        zIndex={1002}
        maxWidth={340}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#FEF3C7', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#F59E0B', marginBottom: '1rem' }}>
            <AlertTriangle size={28} />
          </div>
          <h3 id="membership-password-title" style={{ margin: '0 0 0.5rem 0', color: '#1E293B', fontSize: '1.2rem', fontWeight: 700 }}>Konfirmasi Ganti Password</h3>
          <p style={{ margin: '0 0 1.5rem 0', color: '#64748B', fontSize: '0.85rem', lineHeight: 1.5 }}>
            Anda akan memperbarui kata sandi akun Anda. Setelah disimpan, Anda harus menggunakan kata sandi baru saat login kembali. Lanjutkan?
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', width: '100%' }}>
            <button
              type="button"
              onClick={() => setShowPasswordConfirmModal(false)}
              style={{ flex: 1, padding: '0.8rem', background: '#F1F5F9', color: '#64748B', border: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={executeSaveProfile}
              style={{ flex: 1, padding: '0.8rem', background: '#3B82F6', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '0.9rem', cursor: isSaving ? 'not-allowed' : 'pointer', boxShadow: '0 4px 10px rgba(59, 130, 246, 0.3)' }}
            >
              {isSaving ? 'Menyimpan...' : 'Ya, Simpan'}
            </button>
          </div>
        </div>
      </MembershipModal>

      {showToast &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 100000,
              background: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
            }}
            onClick={() => setShowToast(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="membership-toast-title"
              onClick={(event) => event.stopPropagation()}
              style={{
                background: '#FFFFFF',
                borderRadius: '28px',
                padding: '2rem 1.5rem',
                paddingBottom: 'calc(20px + env(safe-area-inset-bottom, 0px))',
                width: '100%',
                maxWidth: '320px',
                maxHeight: 'calc(100dvh - 32px)',
                overflowY: 'auto',
                WebkitOverflowScrolling: 'touch',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
              }}
            >
              <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
                <div style={{ position: 'absolute', inset: '-10px', background: '#10B981', borderRadius: '50%', filter: 'blur(15px)', opacity: 0.3 }}></div>
                <div style={{ position: 'relative', width: '80px', height: '80px', background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 10px 25px rgba(16, 185, 129, 0.4)' }}>
                  <CheckCircle2 size={40} color="white" strokeWidth={2.5} />
                </div>
              </div>
              <h3 id="membership-toast-title" style={{ margin: '0 0 0.5rem 0', color: '#1E293B', fontSize: '1.4rem', fontWeight: 800, textAlign: 'center', letterSpacing: '-0.5px' }}>Berhasil!</h3>
              <p style={{ margin: '0 0 2rem 0', color: '#64748B', fontSize: '0.85rem', textAlign: 'center', lineHeight: 1.5 }}>{toastMessage}</p>
              <button type="button" onClick={() => setShowToast(false)} style={{ width: '100%', padding: '0.9rem', background: '#F8FAFC', border: '1px solid #E2E8F0', color: '#334155', borderRadius: '14px', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.02)' }}>
                Tutup
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default Membership;