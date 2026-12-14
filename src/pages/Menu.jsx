import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Coffee,
  Package,
  Search,
  Sparkles,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import api from '../services/api';
import { useUser } from '../context/UserContext';

const formatCurrency = (val) => `Rp ${Number(val || 0).toLocaleString('id-ID')}`;

const Menu = () => {
  const navigate = useNavigate();
  const { user, tierInfo } = useUser();

  const [selectedOutlet, setSelectedOutlet] = useState('all'); // 'all' | 'ngolab' | 'coworking'
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadMenus = async () => {
      setLoading(true);
      setError('');
      try {
        if (selectedOutlet === 'all') {
          const [ngolabList, coworkingList] = await Promise.all([
            api.getOutletMenus('ngolab').catch(() => []),
            api.getOutletMenus('coworking').catch(() => []),
          ]);
          if (!active) return;
          const merged = [];
          const seen = new Set();
          const appendItems = (list, outletTag) => {
            for (const item of Array.isArray(list) ? list : []) {
              const outlet = (item.outlet || outletTag || 'ngolab').toLowerCase();
              const key = `${outlet}:${item.id}`;
              if (seen.has(key)) continue;
              seen.add(key);
              merged.push({ ...item, outlet });
            }
          };
          appendItems(ngolabList, 'ngolab');
          appendItems(coworkingList, 'coworking');
          setMenus(merged);
        } else {
          const list = await api.getOutletMenus(selectedOutlet);
          if (!active) return;
          setMenus(
            (Array.isArray(list) ? list : []).map((item) => ({
              ...item,
              outlet: (item.outlet || selectedOutlet).toLowerCase(),
            }))
          );
        }
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Gagal memuat daftar menu.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadMenus();
    return () => {
      active = false;
    };
  }, [selectedOutlet]);

  const categories = useMemo(() => {
    const unique = new Set(['Semua']);
    for (const item of menus) {
      if (item.category) unique.add(item.category);
    }
    return Array.from(unique);
  }, [menus]);

  useEffect(() => {
    if (!categories.includes(selectedCategory)) {
      setSelectedCategory('Semua');
    }
  }, [categories, selectedCategory]);

  const filteredMenus = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menus.filter((item) => {
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        String(item.name || '').toLowerCase().includes(q) ||
        String(item.category || '').toLowerCase().includes(q) ||
        String(item.description || '').toLowerCase().includes(q)
      );
    });
  }, [menus, selectedCategory, searchQuery]);

  const multiplier = Number(tierInfo?.multiplier || 1);
  const isUnverified = Boolean(user && !user.email_verified_at);

  return (
    <div style={{ background: '#F8FAFC', flex: 1, minHeight: '100vh', width: '100%', paddingBottom: '5rem' }}>
      <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '1.5rem' }}>
        {/* Header Card */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1A1B27 0%, #2D3348 100%)',
            borderRadius: '24px',
            padding: '1.5rem',
            color: '#FFFFFF',
            marginBottom: '1.25rem',
            boxShadow: '0 14px 30px rgba(15, 23, 42, 0.16)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', fontWeight: 700, color: '#FDBA74', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.35rem' }}>
                <UtensilsCrossed size={14} /> Katalog Menu & Produk Ngolab
              </div>
              <h1 style={{ margin: 0, fontSize: '1.55rem', fontWeight: 800 }}>
                Menu Tersedia di Outlet
              </h1>
              <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.84rem', color: '#CBD5E1', lineHeight: 1.45 }}>
                Tunjukkan QR Member ke kasir saat memesan di outlet untuk mengumpulkan poin otomatis setiap transaksi lunas.
              </p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '14px', padding: '0.75rem 1rem', fontSize: '0.78rem' }}>
              <div style={{ color: '#94A3B8' }}>Rate Poin Tier Anda</div>
              <div style={{ fontWeight: 800, color: '#FDBA74', fontSize: '0.95rem', marginTop: '0.15rem' }}>
                {multiplier}x / Rp 1.000
              </div>
            </div>
          </div>
        </div>

        {/* Non-blocking verification reminder */}
        {isUnverified && (
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
              border: '1px solid #FCD34D',
              borderRadius: '18px',
              padding: '0.95rem 1.15rem',
              marginBottom: '1.25rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#92400E', fontSize: '0.83rem', lineHeight: 1.4 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, color: '#D97706' }} />
              <span>
                Anda bisa melihat seluruh menu sekarang. Verifikasi email Anda untuk klaim <strong>+100 Welcome Points</strong> & aktifkan redeem poin!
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
                padding: '0.5rem 0.9rem',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Verifikasi Sekarang
            </button>
          </div>
        )}

        {/* Outlet Tabs & Search */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid #E2E8F0',
            padding: '1rem',
            marginBottom: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: 'Semua Outlet', icon: <Store size={14} /> },
                { id: 'ngolab', label: 'Ngolab GeastEats', icon: <Package size={14} /> },
                { id: 'coworking', label: 'Coworking Space', icon: <Coffee size={14} /> },
              ].map((tab) => {
                const active = selectedOutlet === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedOutlet(tab.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.55rem 0.95rem',
                      borderRadius: '12px',
                      border: active ? '1px solid #FF7A03' : '1px solid #E2E8F0',
                      background: active ? '#FFF7ED' : '#F8FAFC',
                      color: active ? '#EA580C' : '#475569',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '0.55rem 0.85rem',
                flex: '1 1 220px',
                maxWidth: '340px',
              }}
            >
              <Search size={16} color="#64748B" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari menu, minuman, snack..."
                style={{
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  width: '100%',
                  fontSize: '0.85rem',
                  color: '#0F172A',
                }}
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: '0.45rem', overflowX: 'auto', paddingBottom: '0.2rem' }}>
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: '0.4rem 0.85rem',
                    borderRadius: '999px',
                    border: active ? 'none' : '1px solid #E2E8F0',
                    background: active ? '#1A1B27' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#64748B',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Menu Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748B', fontSize: '0.9rem' }}>
            Memuat katalog menu outlet...
          </div>
        ) : error ? (
          <div
            style={{
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: '16px',
              padding: '1.25rem',
              color: '#B91C1C',
              fontSize: '0.88rem',
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        ) : filteredMenus.length === 0 ? (
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '20px',
              padding: '3rem 1rem',
              textAlign: 'center',
              color: '#64748B',
            }}
          >
            <UtensilsCrossed size={32} style={{ opacity: 0.35, marginBottom: '0.6rem' }} />
            <div style={{ fontWeight: 700, color: '#334155' }}>Menu tidak ditemukan</div>
            <div style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
              Coba kata kunci atau kategori lain.
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(225px, 1fr))',
              gap: '1rem',
            }}
          >
            {filteredMenus.map((item) => {
              const price = Number(item.price || 0);
              const estPoints = Math.max(0, Math.floor((price / 1000) * multiplier));
              const hasNumericStock = typeof item.stock === 'number';
              const isAvailable =
                item.is_available !== false && (!hasNumericStock || Number(item.stock) > 0);
              const imgSrc = item.image || item.image_url;

              return (
                <div
                  key={`${item.outlet || 'ngolab'}-${item.id}`}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    border: '1px solid #E2E8F0',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    opacity: isAvailable ? 1 : 0.65,
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)',
                  }}
                >
                  <div style={{ position: 'relative', height: '140px', background: '#F1F5F9', overflow: 'hidden' }}>
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={item.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        loading="lazy"
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8' }}>
                        <Coffee size={32} />
                      </div>
                    )}

                    <span
                      style={{
                        position: 'absolute',
                        top: '0.6rem',
                        left: '0.6rem',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '999px',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        background: item.outlet === 'coworking' ? 'rgba(79, 70, 229, 0.9)' : 'rgba(15, 23, 42, 0.8)',
                        color: '#FFFFFF',
                      }}
                    >
                      {item.outlet === 'coworking' ? 'Coworking' : 'Ngolab'}
                    </span>

                    <span
                      style={{
                        position: 'absolute',
                        top: '0.6rem',
                        right: '0.6rem',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '999px',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        background: isAvailable ? 'rgba(16, 185, 129, 0.92)' : 'rgba(239, 68, 68, 0.92)',
                        color: '#FFFFFF',
                      }}
                    >
                      {isAvailable ? 'Tersedia' : 'Habis'}
                    </span>
                  </div>

                  <div style={{ padding: '0.9rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div>
                      <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {item.category || 'Menu'}
                      </div>
                      <h3 style={{ margin: '0.2rem 0 0 0', fontSize: '0.95rem', fontWeight: 700, color: '#0F172A', lineHeight: 1.3 }}>
                        {item.name}
                      </h3>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.45rem', borderTop: '1px solid #F1F5F9' }}>
                      <span style={{ fontWeight: 800, color: '#0F172A', fontSize: '0.95rem' }}>
                        {formatCurrency(price)}
                      </span>
                      {estPoints > 0 && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            background: '#FFF7ED',
                            color: '#EA580C',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '8px',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                          }}
                        >
                          <Sparkles size={11} /> +{estPoints} pts
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu;
