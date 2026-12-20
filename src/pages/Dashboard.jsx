import { Trophy, Zap, MessageCircle, ShoppingBag, Coffee, Gamepad2, Ticket, Gift, History, Crown, CheckCircle2, MailWarning, UtensilsCrossed } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { buildReturnUrl } from '../lib/ssoRedirect';
const Dashboard = () => {
  const navigate = useNavigate();
  const { token, user, points, tierInfo, promos, redeemedVouchers, redeemPromo } = useUser();
  const openGamiApp = () => {
    const baseGamiUrl = import.meta.env.VITE_NGOLAB_GAMI_URL || 'http://localhost:3001';
    const targetUrl = token ? buildReturnUrl(baseGamiUrl, token) : baseGamiUrl;
    window.open(targetUrl, '_blank', 'noopener');
  };
  const [activeTab, setActiveTab] = useState('Promo');
  const [activeBanner, setActiveBanner] = useState(0);
  const [selectedVoucher, setSelectedVoucher] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [redeemingId, setRedeemingId] = useState(null);
  const hotPromos = (promos && promos.length > 0) ? promos.slice(0, 3) : [
    { id: 'p1', name: 'Ayam Bakar Madu Spesial', title: 'Ayam Bakar Madu Spesial', coin_cost: 200, badge: 'FAVORIT' },
    { id: 'p2', name: 'Beli Ayam Gratis Es Teh Jumbo', title: 'Beli Ayam Gratis Es Teh Jumbo', coin_cost: 400, badge: 'BEST DEAL' },
    { id: 'p3', name: 'Diskon Rp 10.000 WarmingUp', title: 'Diskon Rp 10.000 WarmingUp', coin_cost: 200, badge: 'HOT PROMO' },
  ];
  const handleRedeemDirect = async (promo) => {
    const cost = promo.coin_cost ?? promo.required_points ?? promo.points ?? 200;
    if (points < cost) {
      alert(`Poin Anda (${points.toLocaleString('id-ID')}) belum mencukupi untuk menukar ${promo.name || promo.title} (${cost.toLocaleString('id-ID')} Poin).`);
      return;
    }
    setRedeemingId(promo.id);
    try {
      await redeemPromo(promo.id);
      setShowToast(true);
    } catch (err) {
      alert(err.message || 'Gagal menukarkan voucher.');
    } finally {
      setRedeemingId(null);
    }
  };
  useEffect(() => {
    if (activeTab !== 'Promo') return;
    const interval = setInterval(() => {
      setActiveBanner(prev => (prev === 0 ? 1 : 0));
    }, 2500); 
    return () => clearInterval(interval);
  }, [activeTab]);
  return (
    <div style={{ background: '#1A1B27', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100dvh', width: '100%' }}>
      <div style={{ padding: '1.5rem 1.5rem 1.5rem 1.5rem', flexShrink: 0 }}>
        {user && !user.email_verified_at && (
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
              border: '1px solid #F59E0B',
              borderRadius: '18px',
              padding: '0.9rem 1.1rem',
              marginBottom: '1rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#92400E', fontSize: '0.8rem', lineHeight: 1.4 }}>
              <MailWarning size={18} style={{ color: '#D97706', flexShrink: 0 }} />
              <span>
                Email belum terverifikasi. Verifikasi sekarang untuk klaim <strong>+100 Welcome Points</strong> & aktifkan fitur tukar poin!
              </span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => navigate('/menu')}
                style={{
                  background: '#FFFFFF',
                  color: '#92400E',
                  border: '1px solid #F59E0B',
                  borderRadius: '10px',
                  padding: '0.45rem 0.75rem',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Lihat Menu
              </button>
              <button
                type="button"
                onClick={() => navigate('/verify-email')}
                style={{
                  background: '#D97706',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '0.45rem 0.85rem',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Verifikasi OTP
              </button>
            </div>
          </div>
        )}
        {/* Tiering Card */}
        <div style={{ 
            background: 'linear-gradient(135deg, #FFFDF0 0%, #FFFFFF 100%)', 
            borderRadius: '24px', 
            padding: '1.5rem', 
            position: 'relative', 
            overflow: 'hidden',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            cursor: 'pointer',
            transition: 'transform 0.2s'
          }}
          onClick={() => navigate('/tier-details')}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.01)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          {/* Bagian Kiri (Teks & Progress Bar) */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#1A1B27', margin: '0 0 0.25rem 0', fontFamily: 'Poppins' }}>
              {user?.nama || user?.name || 'Member PointLab'}
            </h2>
            {user?.nim && (
              <div style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 500, marginBottom: '0.35rem' }}>
                NIM: {user.nim}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748B', fontSize: '0.875rem' }}>
              <div style={{ background: tierInfo.colors.primary, width: '16px', height: '16px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                <span style={{ fontSize: '10px', color: 'white' }}>P</span>
              </div>
              <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{points.toLocaleString('id-ID')} Poin</span>
            </div>
            <div style={{ marginTop: '1.5rem', marginBottom: '0.75rem', fontSize: '0.75rem', color: tierInfo.colors.primary, fontWeight: 500, lineHeight: 1.4, paddingRight: '0.5rem' }}>
              {tierInfo.id === 3 ? 'Selamat! Anda telah mencapai tingkat tertinggi.' : `${(tierInfo.nextPoints - points).toLocaleString('id-ID')} poin lagi menuju tingkat selanjutnya!`}
            </div>
            {/* Progress Bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
              <span style={{ fontSize: '0.7rem', color: tierInfo.colors.textLight, fontWeight: 700, whiteSpace: 'nowrap' }}>{tierInfo.name}</span>
              <div style={{ height: '6px', background: '#E2E8F0', borderRadius: '3px', flex: 1, position: 'relative', minWidth: '40px', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: `${tierInfo.progress}%`, background: `linear-gradient(90deg, ${tierInfo.gradientDashboard[0]} 0%, ${tierInfo.gradientDashboard[1]} 100%)`, borderRadius: '3px' }}></div>
              </div>
              <span style={{ fontSize: '0.7rem', color: tierInfo.id === 3 ? tierInfo.gradientDashboard[1] : '#F59E0B', fontWeight: 700, whiteSpace: 'nowrap' }}>{tierInfo.nextTier}</span>
            </div>
          </div>
          {/* Bagian Kanan (Gambar 3D) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transform: 'translateY(-12px)' }}>
            <div style={{ width: '95px', height: '95px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <img 
                src={tierInfo.card} 
                alt="Tier 1 Badge" 
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  objectFit: 'contain',
                  filter: 'drop-shadow(0px 10px 15px rgba(0,0,0,0.2))'
                }} 
              />
            </div>
          </div>
        </div>
      </div>
      {/* Bottom White Area Wrapper */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        position: 'relative',
        flex: 1
      }}>
        {/* White Area Content */}
        <div style={{ 
          background: 'white', 
          borderRadius: '30px 30px 0 0', 
          paddingTop: '1.5rem', 
          paddingBottom: 'calc(9.5rem + env(safe-area-inset-bottom, 0px))',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          boxShadow: '0 -10px 40px rgba(0,0,0,0.1)'
        }}>
          {/* Tabs */}
        <div style={{ display: 'flex', justifyContent: 'space-around', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.5rem' }}>
          {[
            { id: 'Promo', label: 'Promo & Game' },
            { id: 'Earn', label: 'Dapatkan Poin' },
            { id: 'Use', label: 'Tukar Poin' }
          ].map((tab) => (
            <div 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{ 
                padding: '0.5rem 0.25rem', 
                color: activeTab === tab.id ? '#3B82F6' : '#94A3B8', 
                fontWeight: activeTab === tab.id ? 600 : 500, 
                borderBottom: activeTab === tab.id ? '2px solid #3B82F6' : '2px solid transparent',
                cursor: 'pointer',
                fontSize: '0.85rem',
                textAlign: 'center',
                flex: 1,
                whiteSpace: 'nowrap'
              }}
            >
              {tab.label}
            </div>
          ))}
        </div>
        {/* Tab Content */}
        <div style={{ paddingBottom: '2rem' }}>
          {activeTab === 'Promo' && (
            <div className="tab-content">
              <div style={{ padding: '1.5rem' }}>
                {/* Carousel Container */}
                <div style={{ position: 'relative', width: '100%', overflow: 'hidden', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
                  {/* Sliding Track */}
                  <div style={{ 
                    display: 'flex', 
                    transition: 'transform 0.5s ease-in-out', 
                    transform: `translateX(-${activeBanner * 100}%)` 
                  }}>
                    {/* Banner 1: Main Game */}
                    <div style={{ 
                      minWidth: '100%', 
                      background: 'linear-gradient(135deg, #4F46E5 0%, #9333EA 100%)', 
                      padding: '1.5rem', 
                      color: 'white',
                      position: 'relative',
                      boxSizing: 'border-box',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      overflow: 'hidden'
                    }}>
                      {/* Decorative Elements */}
                      <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '120px', height: '120px', background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
                      <Gamepad2 size={90} style={{ position: 'absolute', right: '-10px', bottom: '-20px', opacity: 0.1, transform: 'rotate(-15deg)' }} />
                      <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ display: 'inline-block', background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(8px)', padding: '0.25rem 0.6rem', borderRadius: '99px', fontSize: '0.65rem', fontWeight: 600, marginBottom: '0.75rem', letterSpacing: '0.5px' }}>
                          🎮 PLAY & EARN
                        </div>
                        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.2 }}>Main Game, <br/>Kumpulkan Koin!</h3>
                        <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.85, marginBottom: '1.5rem', lineHeight: 1.4, maxWidth: '80%' }}>
                          Selesaikan tantangan harian dan tukarkan dengan poin membership.
                        </p>
                      </div>
                      <button 
                        onClick={openGamiApp}
                        style={{ 
                          background: 'linear-gradient(90deg, #FFFFFF 0%, #F8FAFC 100%)', 
                          color: '#6B21A8', 
                          border: 'none', 
                          padding: '0.7rem 1.25rem', 
                          borderRadius: '12px', 
                          fontWeight: 700, 
                          cursor: 'pointer', 
                          fontSize: '0.8rem', 
                          boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
                          width: 'fit-content',
                          position: 'relative',
                          zIndex: 1
                        }}>
                        Main Sekarang
                      </button>
                    </div>
                    {/* Banner 2: Warming Up */}
                    <div style={{ 
                      minWidth: '100%', 
                      background: 'linear-gradient(135deg, #EA580C 0%, #EAB308 100%)', 
                      padding: '1.5rem', 
                      color: 'white',
                      position: 'relative',
                      boxSizing: 'border-box',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      overflow: 'hidden'
                    }}>
                      {/* Decorative Elements */}
                      <div style={{ position: 'absolute', bottom: '-40px', left: '-40px', width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
                      <Coffee size={100} style={{ position: 'absolute', right: '-15px', top: '10px', opacity: 0.15, transform: 'rotate(10deg)' }} />
                      <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ display: 'inline-block', background: 'rgba(255, 255, 255, 0.25)', backdropFilter: 'blur(8px)', padding: '0.25rem 0.6rem', borderRadius: '99px', fontSize: '0.65rem', fontWeight: 600, marginBottom: '0.75rem', letterSpacing: '0.5px' }}>
                          🔥 PROMO TERBATAS
                        </div>
                        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.2 }}>Warming Up <br/>Kantin Pagi!</h3>
                        <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.9, marginBottom: '1.5rem', lineHeight: 1.4, maxWidth: '85%' }}>
                          Kini buka dari pagi! Dapatkan diskon 20% untuk menu sarapan spesial.
                        </p>
                      </div>
                      <button 
                        onClick={() => navigate('/redeem')}
                        style={{ 
                          background: '#1A1B27', 
                          color: 'white', 
                          border: 'none', 
                          padding: '0.7rem 1.25rem', 
                          borderRadius: '12px', 
                          fontWeight: 700, 
                          cursor: 'pointer', 
                          fontSize: '0.8rem', 
                          boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                          width: 'fit-content',
                          position: 'relative',
                          zIndex: 1
                        }}>
                        Klaim Diskon
                      </button>
                    </div>
                  </div>
                  {/* Indicators */}
                  <div style={{ position: 'absolute', bottom: '15px', left: '0', right: '0', display: 'flex', justifyContent: 'center', gap: '8px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: activeBanner === 0 ? 'white' : 'rgba(255,255,255,0.4)', transition: 'background 0.3s' }}></div>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: activeBanner === 1 ? 'white' : 'rgba(255,255,255,0.4)', transition: 'background 0.3s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        {activeTab === 'Earn' && (
          <div className="tab-content" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.5rem', color: '#1E293B' }}>Cara Mendapatkan Poin</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Game Card */}
              <div style={{ background: '#F8FAFC', borderRadius: '16px', padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid #E2E8F0' }}>
                <div style={{ minWidth: '60px', height: '60px', background: '#3B82F6', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white' }}>
                  <Zap size={28} />
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1E293B', marginBottom: '0.25rem' }}>Main Game di Ngolab Gami</h4>
                  <p style={{ fontSize: '0.75rem', color: '#64748B' }}>Dapatkan hingga 500 poin/hari.</p>
                </div>
                <button 
                  onClick={openGamiApp}
                  style={{ background: '#FF7A03', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  Main
                </button>
              </div>
              {/* Survey Card */}
              <div style={{ background: '#F8FAFC', borderRadius: '16px', padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid #E2E8F0' }}>
                <div style={{ minWidth: '60px', height: '60px', background: '#10B981', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white' }}>
                  <MessageCircle size={28} />
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1E293B', marginBottom: '0.25rem' }}>Isi Survey & Feedback</h4>
                  <p style={{ fontSize: '0.75rem', color: '#64748B' }}>Bantu kami berkembang & berikan feedback Anda.</p>
                </div>
                <button 
                  onClick={() => navigate('/feedback')}
                  style={{ background: '#1E293B', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  Mulai
                </button>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'Use' && (
          <div className="tab-content" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.25rem 0', color: '#1E293B' }}>Rekomendasi Tukar Poin</h3>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748B' }}>Tukarkan poin loyalty Anda dengan promo favorit.</p>
              </div>
              <button 
                onClick={() => navigate('/redeem')}
                style={{ background: 'transparent', border: 'none', color: '#FF7A03', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
              >
                Lihat Semua &rarr;
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.25rem' }}>
              {hotPromos.map((item, idx) => {
                const cost = item.coin_cost ?? item.required_points ?? item.points ?? 200;
                const canAfford = points >= cost;
                return (
                  <div key={item.id || idx} style={{ 
                    background: '#F8FAFC', 
                    borderRadius: '16px', 
                    padding: '1rem', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    border: '1px solid #E2E8F0',
                    gap: '0.75rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #FF7A03 0%, #FFA34D 100%)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', flexShrink: 0 }}>
                        <Gift size={24} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
                          <span style={{ fontSize: '0.65rem', background: '#FEF3C7', color: '#B45309', padding: '0.15rem 0.45rem', borderRadius: '6px', fontWeight: 700 }}>
                            {item.badge || 'PROMO'}
                          </span>
                        </div>
                        <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.name || item.title}
                        </h4>
                        <span style={{ fontSize: '0.75rem', color: '#FF7A03', fontWeight: 700 }}>
                          {cost.toLocaleString('id-ID')} Poin
                        </span>
                      </div>
                    </div>
                    <button 
                      disabled={!canAfford || redeemingId === item.id}
                      onClick={() => handleRedeemDirect(item)}
                      style={{ 
                        background: canAfford ? 'linear-gradient(135deg, #FF7A03 0%, #FFA34D 100%)' : '#CBD5E1', 
                        color: 'white', 
                        border: 'none', 
                        padding: '0.5rem 1rem', 
                        borderRadius: '10px', 
                        fontSize: '0.75rem', 
                        fontWeight: 700, 
                        cursor: canAfford ? 'pointer' : 'not-allowed',
                        whiteSpace: 'nowrap',
                        boxShadow: canAfford ? '0 2px 8px rgba(255, 122, 3, 0.3)' : 'none'
                      }}
                    >
                      {redeemingId === item.id ? 'Menukar...' : 'Tukar'}
                    </button>
                  </div>
                );
              })}
            </div>
            <button 
              onClick={() => navigate('/redeem')}
              style={{ 
                width: '100%',
                padding: '0.8rem', 
                background: '#F1F5F9', 
                color: '#475569', 
                border: 'none', 
                borderRadius: '12px', 
                fontWeight: 700, 
                cursor: 'pointer',
                fontSize: '0.85rem',
                textAlign: 'center',
                marginBottom: '0.75rem'
              }}
            >
              Buka Katalog Lengkap Voucher Hadiah &rarr;
            </button>
            <button
              type="button"
              onClick={() => navigate('/menu')}
              style={{
                width: '100%',
                padding: '0.85rem',
                background: 'linear-gradient(135deg, #1A1B27 0%, #334155 100%)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
            >
              <UtensilsCrossed size={16} />
              Lihat Daftar Menu & Produk Outlet &rarr;
            </button>
          </div>
        )}
        </div>
      </div>
      </div>
      {/* Voucher Detail Modal */}
      {selectedVoucher && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1.5rem', backdropFilter: 'blur(4px)' }}>
          <div className="animate-fade-in" style={{ background: 'white', borderRadius: '24px', padding: '2rem', width: '100%', maxWidth: '320px', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <div style={{ 
                width: '80px', height: '80px', borderRadius: '20px', 
                background: `${selectedVoucher.color}15`, color: selectedVoucher.color, 
                display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 700, fontSize: '2rem'
              }}>
                {selectedVoucher.icon}
              </div>
            </div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1E293B', textAlign: 'center', fontSize: '1.25rem', fontWeight: 700 }}>{selectedVoucher.title}</h3>
            <p style={{ margin: '0 0 1.5rem 0', color: '#64748B', textAlign: 'center', fontSize: '0.85rem', lineHeight: 1.5 }}>
              Tukarkan poin Anda untuk mendapatkan voucher {selectedVoucher.type.toLowerCase()} ini. Syarat dan ketentuan berlaku.
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFC', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748B' }}>Harga Poin</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#FF7A03', fontSize: '1rem', fontWeight: 700 }}>
                <div style={{ background: '#FF7A03', width: '16px', height: '16px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <span style={{ fontSize: '9px', color: 'white', fontWeight: 'bold' }}>P</span>
                </div>
                {selectedVoucher.points.toLocaleString('id-ID')}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={() => setSelectedVoucher(null)} style={{ flex: 1, padding: '0.85rem', background: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer' }}>Batal</button>
              <button disabled={selectedVoucher.disabled} onClick={() => { setSelectedVoucher(null); setShowToast(true); setTimeout(() => setShowToast(false), 3000); }} style={{ flex: 1, padding: '0.85rem', background: selectedVoucher.disabled ? '#E2E8F0' : 'linear-gradient(135deg, #FF7A03 0%, #FFA34D 100%)', color: selectedVoucher.disabled ? '#94A3B8' : 'white', border: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '0.95rem', cursor: selectedVoucher.disabled ? 'not-allowed' : 'pointer', boxShadow: selectedVoucher.disabled ? 'none' : '0 4px 10px rgba(255, 122, 3, 0.3)' }}>Tukar</button>
            </div>
          </div>
        </div>
      )}
      {/* Success Modal Notification */}
      {showToast && (
        <div className="animate-fade-in" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1.5rem' }}>
          <div style={{ background: 'white', borderRadius: '28px', padding: '2.5rem 2rem', width: '100%', maxWidth: '320px', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
            {/* Glowing Icon Container */}
            <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
              <div style={{ position: 'absolute', inset: '-10px', background: '#10B981', borderRadius: '50%', filter: 'blur(15px)', opacity: 0.3 }}></div>
              <div style={{ position: 'relative', width: '80px', height: '80px', background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 10px 25px rgba(16, 185, 129, 0.4)' }}>
                <CheckCircle2 size={40} color="white" strokeWidth={2.5} />
              </div>
            </div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1E293B', fontSize: '1.4rem', fontWeight: 800, textAlign: 'center', letterSpacing: '-0.5px' }}>Redeem Berhasil!</h3>
            <p style={{ margin: '0 0 2rem 0', color: '#64748B', fontSize: '0.85rem', textAlign: 'center', lineHeight: 1.5 }}>Voucher Anda telah aktif dan dapat dilihat pada halaman Riwayat.</p>
            <button onClick={() => setShowToast(false)} style={{ width: '100%', padding: '0.9rem', background: '#F8FAFC', border: '1px solid #E2E8F0', color: '#334155', borderRadius: '14px', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.02)' }}>
              Lanjutkan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default Dashboard;
