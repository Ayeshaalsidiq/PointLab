import { useState, useMemo } from 'react';
import { Gift, Ticket, Zap, CheckCircle2, ChevronRight, TicketPercent, AlertCircle, Tag, QrCode } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useNavigate, useSearchParams } from 'react-router-dom';

const defaultVouchers = [
  { id: 'promo-1', title: 'Ayam Bakar Madu Spesial WarmingUp', points: 200, type: 'Makanan', jenis: 'Free Produk', color: '#F59E0B' },
  { id: 'promo-2', title: 'Beli Ayam Bakar Gratis Es Teh Jumbo', points: 400, type: 'Minuman', jenis: 'Combo Hemat', color: '#10B981' },
  { id: 'promo-3', title: 'Cashback 20 Poin Nasi Goreng Gila', points: 150, type: 'Cashback', jenis: 'Cashback Koin', color: '#3B82F6' },
  { id: 'promo-4', title: 'Diskon Rp 10.000 Menu All Item', points: 200, type: 'Voucher', jenis: 'Potongan Harga', color: '#8B5CF6' },
  { id: 'promo-5', title: 'Gratis 1 Jam Sewa Ruang Belajar Coworking', points: 350, type: 'Fasilitas', jenis: 'Free Akses', color: '#EC4899' },
];

const Redeem = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [promoCode, setPromoCode] = useState('');
  const [selectedVoucher, setSelectedVoucher] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Voucher Anda telah aktif dan dapat dilihat pada tab Voucher Saya.');
  const [claimError, setClaimError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const { user, points, promos, redeemedVouchers, redeemPromo, claimCode } = useUser();
  const isUnverified = Boolean(user && !user.email_verified_at);

  // Tab dibaca dari query string agar /promo dan tautan luar bisa membuka tab Voucher Saya langsung.
  const activeTab = searchParams.get('tab') === 'voucher' ? 'voucher' : 'redeem';

  const changeTab = (nextTab) => {
    const params = new URLSearchParams(searchParams);
    if (nextTab === 'voucher') {
      params.set('tab', 'voucher');
    } else {
      params.delete('tab');
    }
    setSearchParams(params, { replace: false });
  };

  // Gabungkan promo dari backend dan fallback jika kosong
  const availableVouchers = useMemo(() => {
    if (promos && promos.length > 0) {
      return promos.map((p, idx) => ({
        id: p.id || p.promo_id || idx + 1,
        title: p.title || p.name || p.nama || `Promo Diskon ${p.discount_percent || 10}%`,
        points: p.coin_cost ?? p.pointsRequired ?? p.required_points ?? p.points ?? 200,
        type: p.category || p.type || 'Kantin',
        jenis: p.jenis || (p.discount_percent ? `Diskon ${p.discount_percent}%` : 'Potongan Harga'),
        color: ['#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'][idx % 5],
      }));
    }
    return defaultVouchers;
  }, [promos]);

  const handleRedeem = async () => {
    if (!selectedVoucher) return;

    if (isUnverified) {
      alert('Verifikasi email Anda terlebih dahulu melalui OTP untuk mengaktifkan penukaran poin & klaim +100 Welcome Points.');
      navigate('/verify-email');
      return;
    }

    if (points < selectedVoucher.points) {
      alert('Poin Anda tidak mencukupi untuk menukarkan voucher ini.');
      return;
    }

    setIsProcessing(true);
    try {
      await redeemPromo(selectedVoucher.id);
      setSelectedVoucher(null);
      setToastMessage('Redeem Berhasil! Voucher Anda telah aktif dan dapat dilihat pada tab Voucher Saya.');
      setShowToast(true);
    } catch (err) {
      alert(err.message || 'Gagal menukarkan voucher. Silakan coba lagi.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClaimCode = async () => {
    if (!promoCode.trim()) return;

    setIsProcessing(true);
    setClaimError('');
    try {
      await claimCode(promoCode.trim().toUpperCase());
      setPromoCode('');
      setToastMessage('Selamat! Kode promo berhasil diklaim dan masuk ke tab Voucher Saya.');
      setShowToast(true);
    } catch (err) {
      setClaimError(err.message || 'Kode promo tidak valid atau sudah kadaluarsa.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getVoucherIcon = (type, color) => {
    if (type?.toLowerCase().includes('cashback')) return <Zap size={24} color={color} />;
    if (type?.toLowerCase().includes('edukasi')) return <Ticket size={24} color={color} />;
    if (type?.toLowerCase().includes('fasilitas')) return <CheckCircle2 size={24} color={color} />;
    return <Gift size={24} color={color} />;
  };

  const openVoucher = (voucher) => setSelectedVoucher(voucher);

  return (
    <div style={{ background: '#FFFFFF', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100dvh', width: '100%' }}>

      {/* Header Area */}
      <div style={{ padding: '1.5rem 1.5rem 1rem 1.5rem', flexShrink: 0 }}>
        <h1 style={{ color: '#1E293B', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 1.25rem 0' }}>
          Tukar Poin & Promo
        </h1>

        {isUnverified && (
          <div
            style={{
              background: '#FFFBEB',
              border: '1px solid #F59E0B',
              borderRadius: '16px',
              padding: '0.9rem 1rem',
              marginBottom: '1rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#92400E', fontSize: '0.8rem', lineHeight: 1.4 }}>
              <AlertCircle size={18} style={{ color: '#D97706', flexShrink: 0 }} />
              <span>
                Email belum terverifikasi. Verifikasi OTP dulu untuk mengaktifkan tukar poin & bonus <strong>+100 poin</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/verify-email')}
              style={{
                background: '#D97706',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                padding: '0.45rem 0.85rem',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Verifikasi Sekarang
            </button>
          </div>
        )}
        {/* Points Summary Card */}
        <div style={{
          background: 'linear-gradient(135deg, #1A1B27 0%, #333A4A 100%)',
          borderRadius: '20px',
          padding: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
        }}>
          <div>
            <p style={{ color: '#94A3B8', fontSize: '0.85rem', margin: '0 0 0.25rem 0' }}>Total Poin Anda</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ background: '#FF7A03', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: 'white', fontWeight: 'bold' }}>P</span>
              </div>
              <span style={{ color: 'white', fontSize: '1.5rem', fontWeight: 700 }}>{points.toLocaleString('id-ID')}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/history')}
            style={{
              background: 'linear-gradient(135deg, #FF7A03 0%, #FFA34D 100%)',
              color: 'white', border: 'none', padding: '0.6rem 1.2rem',
              borderRadius: '99px', fontSize: '0.85rem', fontWeight: 600,
              boxShadow: '0 4px 12px rgba(255, 122, 3, 0.3)', cursor: 'pointer'
            }}
          >
            Riwayat
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div style={{ padding: '0 1.5rem 1.5rem 1.5rem', flexShrink: 0 }}>
        <div className="redeem-tabs" role="tablist" aria-label="Pilihan Redeem">
          <span
            className="redeem-tab-indicator"
            style={{ transform: activeTab === 'voucher' ? 'translateX(100%)' : 'translateX(0)' }}
            aria-hidden="true"
          />
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'redeem'}
            className={`redeem-tab${activeTab === 'redeem' ? ' active' : ''}`}
            onClick={() => changeTab('redeem')}
          >
            Tukar Poin
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'voucher'}
            className={`redeem-tab${activeTab === 'voucher' ? ' active' : ''}`}
            onClick={() => changeTab('voucher')}
          >
            Voucher Saya
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'redeem' ? (
          <div key="redeem" className="tab-content" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>

            {/* Input Promo Code */}
            <section style={{ padding: '0 1.5rem 1.5rem 1.5rem', borderBottom: '1px solid #F1F5F9' }}>
              <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', color: '#1E293B', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TicketPercent size={20} color="#3B82F6" />
                Punya Kode Promo?
              </h3>
              <div className="promo-code-row" style={{ display: 'flex', gap: '0.75rem' }}>
                              <div
                                className="promo-code-field"
                                style={{
                                  minWidth: 0,
                                  background: '#F8FAFC',
                                  borderRadius: '12px',
                                  border: '1px solid #E2E8F0',
                                  display: 'flex',
                                  alignItems: 'center',
                                  padding: '0 1rem'
                                }}
                              >
                                <input
                                  type="text"
                                  placeholder="Masukkan kode promo"
                                  value={promoCode}
                                  onChange={(e) => { setPromoCode(e.target.value.toUpperCase()); setClaimError(''); }}
                                  aria-label="Kode promo"
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    outline: 'none',
                                    width: '100%',
                                    minWidth: 0,
                                    fontSize: '1rem',
                                    fontWeight: 500,
                                    letterSpacing: promoCode ? '1px' : 'normal',
                                    color: '#1E293B',
                                    padding: '0.85rem 0'
                                  }}
                                />
                              </div>
                <button
                  type="button"
                  onClick={handleClaimCode}
                  disabled={isProcessing || !promoCode.trim()}
                  style={{
                    background: '#1A1B27',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '0 1.25rem',
                    minHeight: '48px',
                    fontWeight: 600,
                    cursor: isProcessing ? 'not-allowed' : 'pointer',
                    fontSize: '0.85rem',
                    opacity: (isProcessing || !promoCode.trim()) ? 0.6 : 1
                  }}
                >
                  {isProcessing ? '...' : 'Tukar'}
                </button>
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#64748B' }}>
                Contoh: NGOLAB2026
              </p>

              {claimError && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#EF4444', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                  <AlertCircle size={14} />
                  <span>{claimError}</span>
                </div>
              )}
            </section>

            {/* Vouchers List */}
            <section style={{ padding: '1.5rem 1.5rem 0 1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1E293B', fontWeight: 700 }}>Pilihan Penukaran</h3>
                <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 600 }}>{availableVouchers.length} opsi</span>
              </div>
              <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.8rem', color: '#64748B', lineHeight: 1.5 }}>
                Voucher yang dapat ditukarkan dengan poin Anda.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {availableVouchers.map((voucher) => (
                  <div
                    key={voucher.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openVoucher(voucher)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openVoucher(voucher);
                      }
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '1rem',
                      background: '#FFFFFF',
                      border: '1px solid #F1F5F9',
                      borderRadius: '16px',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 22px rgba(0,0,0,0.06)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.03)';
                    }}
                  >
                    {/* Icon */}
                    <div style={{
                      minWidth: '50px',
                      height: '50px',
                      background: `${voucher.color}15`,
                      borderRadius: '12px',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center'
                    }}>
                      {getVoucherIcon(voucher.type, voucher.color)}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.7rem', color: '#94A3B8', fontWeight: 600, marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {voucher.type}
                      </div>
                      <h4 style={{ margin: '0 0 0.3rem 0', fontSize: '0.9rem', color: '#1E293B', fontWeight: 700 }}>
                        {voucher.title}
                      </h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#FF7A03', fontSize: '0.85rem', fontWeight: 700 }}>
                        <div style={{ background: '#FF7A03', width: '14px', height: '14px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                          <span style={{ fontSize: '8px', color: 'white', fontWeight: 'bold' }}>P</span>
                        </div>
                        {voucher.points.toLocaleString('id-ID')} Poin
                      </div>
                    </div>

                    {/* Action */}
                    <div style={{ color: '#94A3B8', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <ChevronRight size={20} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div key="voucher" className="tab-content" style={{ flex: 1, padding: '1.5rem 1.5rem 0 1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1E293B', fontWeight: 700 }}>Voucher Saya</h3>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                  {redeemedVouchers.length} voucher telah ditukarkan
                </p>
              </div>
            </div>

            {redeemedVouchers.length === 0 ? (
              <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '16px', padding: '2.5rem 1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#EFF6FF', color: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Tag size={38} />
                </div>
                <h3 style={{ margin: 0, color: '#1E293B', fontSize: '1.1rem', fontWeight: 700 }}>Belum Ada Promo</h3>
                <p style={{ margin: 0, color: '#64748B', fontSize: '0.85rem', lineHeight: 1.5, maxWidth: '300px' }}>
                  Anda belum memiliki voucher. Tukarkan poin pertama Anda untuk mulai memilih promo.
                </p>
                <button
                  type="button"
                  onClick={() => changeTab('redeem')}
                  style={{
                    marginTop: '0.5rem',
                    background: '#FFF1E6',
                    color: '#C2410C',
                    border: '1px solid #FFD9B3',
                    padding: '0.7rem 1.2rem',
                    borderRadius: '999px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Lihat Pilihan Penukaran
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {redeemedVouchers.map((voucher, idx) => {
                  const voucherId = voucher.redeemId || voucher.code || voucher.id;
                  return (
                    <div
                      key={voucherId || idx}
                      role="button"
                      tabIndex={voucherId ? 0 : -1}
                      onClick={() => voucherId && navigate(`/promo/${voucherId}`)}
                      onKeyDown={(e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && voucherId) {
                          e.preventDefault();
                          navigate(`/promo/${voucherId}`);
                        }
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        padding: '1rem',
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '16px',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
                        cursor: voucherId ? 'pointer' : 'default'
                      }}
                    >
                      <div style={{
                        minWidth: '50px',
                        height: '50px',
                        background: `${voucher.color || '#3B82F6'}15`,
                        color: voucher.color || '#3B82F6',
                        borderRadius: '12px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}>
                        <Tag size={24} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.7rem', color: '#94A3B8', fontWeight: 600, marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          {voucher.jenis || 'Promo'}
                        </div>
                        <h4 style={{ margin: '0 0 0.3rem 0', fontSize: '0.9rem', color: '#1E293B', fontWeight: 700 }}>
                          {voucher.title}
                        </h4>
                        <div style={{ display: 'inline-block', background: '#F1F5F9', padding: '0.2rem 0.5rem', borderRadius: '6px', color: '#475569', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '1px' }}>
                          Lihat Detail
                        </div>
                      </div>
                      <div style={{ color: '#94A3B8', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#F8FAFC', width: '36px', height: '36px', borderRadius: '10px' }}>
                        <QrCode size={20} color="#3B82F6" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="page-bottom-space" aria-hidden="true" />
      </div>

      {/* Voucher Detail Modal */}
      {selectedVoucher && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1.5rem', backdropFilter: 'blur(4px)' }}>
          <div className="animate-fade-in" style={{ background: 'white', borderRadius: '24px', padding: '2rem', width: '100%', maxWidth: '320px', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '20px',
                background: `${selectedVoucher.color}15`,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                {getVoucherIcon(selectedVoucher.type, selectedVoucher.color)}
              </div>
            </div>

            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1E293B', textAlign: 'center', fontSize: '1.25rem', fontWeight: 700 }}>{selectedVoucher.title}</h3>
            <p style={{ margin: '0 0 1.5rem 0', color: '#64748B', textAlign: 'center', fontSize: '0.85rem', lineHeight: 1.5 }}>
              Tukarkan {selectedVoucher.points.toLocaleString('id-ID')} poin Anda untuk mendapatkan reward {selectedVoucher.type.toLowerCase()} ini di WarmingUp.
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
              <button type="button" onClick={() => setSelectedVoucher(null)} style={{ flex: 1, padding: '0.85rem', background: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer' }}>Batal</button>
              <button type="button" disabled={isProcessing} onClick={handleRedeem} style={{ flex: 1, padding: '0.85rem', background: 'linear-gradient(135deg, #FF7A03 0%, #FFA34D 100%)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 600, fontSize: '0.95rem', cursor: isProcessing ? 'not-allowed' : 'pointer', boxShadow: '0 4px 10px rgba(255, 122, 3, 0.3)', opacity: isProcessing ? 0.7 : 1 }}>
                {isProcessing ? 'Menukar...' : 'Tukar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal Notification */}
      {showToast && (
        <div className="animate-fade-in" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1.5rem' }}>
          <div style={{ background: 'white', borderRadius: '28px', padding: '2.5rem 2rem', width: '100%', maxWidth: '320px', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>

            {/* Glowing Icon Container */}
            <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
              <div style={{ position: 'absolute', inset: '-10px', background: '#10B981', borderRadius: '50%', filter: 'blur(15px)', opacity: 0.3 }}></div>
              <div style={{ position: 'relative', width: '80px', height: '80px', background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 10px 25px rgba(16, 185, 129, 0.4)' }}>
                <CheckCircle2 size={40} color="white" strokeWidth={2.5} />
              </div>
            </div>

            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1E293B', fontSize: '1.4rem', fontWeight: 800, textAlign: 'center', letterSpacing: '-0.5px' }}>Berhasil!</h3>
            <p style={{ margin: '0 0 2rem 0', color: '#64748B', fontSize: '0.85rem', textAlign: 'center', lineHeight: 1.5 }}>{toastMessage}</p>

            <button type="button" onClick={() => setShowToast(false)} style={{ width: '100%', padding: '0.9rem', background: '#F8FAFC', border: '1px solid #E2E8F0', color: '#334155', borderRadius: '14px', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.02)' }}>
              Lanjutkan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Redeem;