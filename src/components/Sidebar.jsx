import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LayoutGrid, Tag, CircleUser, LogOut, Hexagon, ShoppingBag, Clock, MessageSquare, AlertTriangle, QrCode } from 'lucide-react';
import { useUser } from '../context/UserContext';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useUser();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  
  const displayName = user?.nama || user?.name || 'Member PointLab';
  const displayInitial = displayName.charAt(0).toUpperCase();
  const tierName = user?.tier || 'Classmate';

  const handleConfirmLogout = () => {
    logout();
    setShowLogoutConfirm(false);
    window.location.href = '/auth';
  };

  return (
    <>
      <aside className="sidebar qr-floating-parent">
        <div className="sidebar-logo">
          <div style={{ background: 'var(--gradient-primary)', padding: '0.5rem', borderRadius: '12px', display: 'flex', alignItems: 'center' }}>
            <Hexagon color="white" size={24} strokeWidth={1.5} />
          </div>
          <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '1.5rem', letterSpacing: '0.5px' }}>
            Point<span className="text-gradient">Lab</span>
          </span>
        </div>

        <nav className="nav-links">
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <LayoutGrid size={22} strokeWidth={1.5} />
            <span>Beranda</span>
          </NavLink>
          <NavLink to="/promo" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <Tag size={22} strokeWidth={1.5} />
            <span>Promo</span>
          </NavLink>
          {/* QR Floating Button */}
          <div
            onClick={() => setShowQRModal(true)}
            className={`nav-item qr-floating ${location.pathname === '/membership' ? 'active' : ''}`}
            style={{
              flex: 1,
              padding: '0.65rem 0.5rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '20px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            title="Tampilkan QR Member"
          >
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '20px',
              background: '#FF7A03',
              border: '4px solid white',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              boxShadow: '0 4px 12px rgba(255, 122, 3, 0.45)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.08)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <QrCode size={28} color="white" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#1E293B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              QR
            </span>
          </div>
          <NavLink to="/redeem" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <ShoppingBag size={22} strokeWidth={1.5} />
            <span>Redeem</span>
          </NavLink>
          <NavLink to="/membership" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <CircleUser size={22} strokeWidth={1.5} />
            <span>Profile</span>
          </NavLink>
        </nav>

        <div className="user-profile-sm flex-col gap-1">
          <div className="flex-between">
            <div 
              className="flex-center gap-2"
              onClick={() => navigate('/membership')}
              style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = '0.85'}
              onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
              title="Buka Halaman Profile"
            >
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 2px 10px rgba(59, 130, 246, 0.3)' }}>
                <span style={{ fontSize: '1rem', fontWeight: 700 }}>{displayInitial}</span>
              </div>
              <div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'white' }}>{displayName}</div>
                <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 500, letterSpacing: '0.3px' }}>{tierName}</div>
              </div>
            </div>
            <button 
              onClick={() => setShowLogoutConfirm(true)} 
              title="Keluar Akun"
              style={{ background: 'rgba(239, 68, 68, 0.1)', width: '32px', height: '32px', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', border: 'none', color: '#EF4444', cursor: 'pointer', transition: 'all 0.2s' }} 
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'} 
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
            >
              <LogOut size={16} strokeWidth={2} />
            </button>
          </div>
        </div>
      </aside>

      {/* QR Member Modal */}
      {showQRModal && (
        <div
          onClick={() => setShowQRModal(false)}
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.65)', zIndex: 9999,
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            padding: '1.5rem', backdropFilter: 'blur(5px)'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'white', borderRadius: '24px', padding: '2rem',
              width: '100%', maxWidth: '320px', display: 'flex',
              flexDirection: 'column', alignItems: 'center',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)', animation: 'slideFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            <div style={{
              width: '80px', height: '80px', borderRadius: '50%',
              background: '#FEF3C7', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#F59E0B', marginBottom: '1rem'
            }}>
              <QrCode size={40} />
            </div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1E293B', fontSize: '1.25rem', fontWeight: 700, textAlign: 'center' }}>
              QR Member
            </h3>
            <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600, marginBottom: '1rem' }}>
              {user?.rfid_tag_id ? `RFID: ${user.rfid_tag_id}` : (user?.memberCode ? `KODE: ${user.memberCode}` : `ID: ${user?.id || 'MEMBER'}`)}
            </div>
            <div style={{ background: '#F8FAFC', padding: '1.25rem', borderRadius: '16px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <QrCode size={160} color="#1E293B" />
              <span style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#94A3B8', fontFamily: 'monospace', letterSpacing: '1px' }}>
                {user?.rfid_tag_id || user?.memberCode || user?.id || 'POINTLAB-001'}
              </span>
            </div>
            <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.8rem', color: '#64748B', textAlign: 'center', lineHeight: 1.5 }}>
              Tunjukkan kode QR atau tap kartu RFID ini ke kasir WarmingUp untuk mengumpulkan poin dan mendapatkan diskon.
            </p>
            <button
              onClick={() => setShowQRModal(false)}
              style={{ width: '100%', padding: '0.85rem', background: '#1E293B', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer' }}
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div 
          onClick={() => setShowLogoutConfirm(false)}
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(5px)',
            zIndex: 9999,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '1.5rem'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: '24px',
              width: '100%',
              maxWidth: '320px',
              padding: '2rem 1.5rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              animation: 'slideFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            <div style={{
              width: '60px', height: '60px', borderRadius: '50%', background: '#FEF2F2',
              display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#EF4444',
              marginBottom: '1rem'
            }}>
              <AlertTriangle size={30} />
            </div>
            
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1E293B', fontSize: '1.25rem', fontWeight: 700, textAlign: 'center' }}>
              Keluar Akun?
            </h3>
            <p style={{ margin: '0 0 2rem 0', color: '#64748B', fontSize: '0.875rem', textAlign: 'center', lineHeight: 1.5 }}>
              Apakah Anda yakin ingin keluar dari aplikasi PointLab?
            </p>

            <div style={{ display: 'flex', width: '100%', gap: '0.75rem' }}>
              <button 
                onClick={() => setShowLogoutConfirm(false)}
                style={{ 
                  flex: 1, background: '#F1F5F9', color: '#475569', border: 'none', 
                  padding: '0.8rem', borderRadius: '12px', fontWeight: 600, cursor: 'pointer' 
                }}
              >
                Batal
              </button>
              <button 
                onClick={handleConfirmLogout}
                style={{ 
                  flex: 1, background: '#EF4444', color: 'white', border: 'none', 
                  padding: '0.8rem', borderRadius: '12px', fontWeight: 600, cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.25)'
                }}
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
