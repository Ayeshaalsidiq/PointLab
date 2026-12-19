import { useEffect, useState } from 'react';
import { AlertCircle, ChefHat, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

const resolveImageUrl = (url) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return `/${url.replace(/^\/+/, '')}`;
};

const formatRp = (value) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
}).format(Number(value) || 0);

const Menu = () => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await api.getMenus();
        if (cancelled) return;
        setMenus(Array.isArray(data) ? data : (data?.menus || []));
      } catch (err) {
        if (!cancelled) setError(err.message || 'Gagal memuat menu. Silakan coba lagi.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div style={{ background: '#1A1B27', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      {/* Header Area */}
      <div style={{ padding: '2rem 1.5rem 1.5rem 1.5rem', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255, 122, 3, 0.15)', color: '#FF7A03', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ChefHat size={20} />
          </div>
          <h1 style={{ color: '#FFFFFF', fontSize: '1.6rem', fontWeight: 700, margin: 0 }}>
            Menu
          </h1>
        </div>
        <p style={{ color: '#94A3B8', fontSize: '0.85rem', margin: 0, lineHeight: 1.5 }}>
          Temukan dan pilih menu favoritmu di WarmingUp.
        </p>
      </div>

      {/* Main Content Area */}
      <div style={{
        background: '#F8FAFC',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        padding: '1.5rem',
        borderRadius: '30px 30px 0 0',
        boxShadow: '0 -10px 40px rgba(0,0,0,0.1)'
      }}>
        {loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
            {[1, 2, 3, 4].map((item) => (
              <div key={item} style={{ background: '#FFFFFF', borderRadius: '16px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                <div style={{ aspectRatio: '4 / 3', background: '#E2E8F0' }} />
                <div style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ height: '10px', width: '60%', background: '#E2E8F0', borderRadius: '999px' }} />
                  <div style={{ height: '12px', width: '90%', background: '#E2E8F0', borderRadius: '999px' }} />
                  <div style={{ height: '10px', width: '40%', background: '#E2E8F0', borderRadius: '999px' }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '16px', padding: '2rem 1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#FEF2F2', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertCircle size={30} />
            </div>
            <h3 style={{ margin: 0, color: '#1E293B', fontSize: '1rem', fontWeight: 700 }}>Gagal Memuat Menu</h3>
            <p style={{ margin: 0, color: '#64748B', fontSize: '0.8rem', lineHeight: 1.5 }}>{error}</p>
            <button
              type="button"
              onClick={fetchMenus}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#1A1B27', color: 'white', border: 'none', padding: '0.65rem 1.1rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
            >
              <RefreshCw size={16} />
              Coba Lagi
            </button>
          </div>
        )}

        {!loading && !error && menus.length === 0 && (
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '16px', padding: '3rem 1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#FFFBEB', color: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChefHat size={38} />
            </div>
            <h3 style={{ margin: 0, color: '#1E293B', fontSize: '1.1rem', fontWeight: 700 }}>Belum Ada Menu</h3>
            <p style={{ margin: 0, color: '#64748B', fontSize: '0.85rem', lineHeight: 1.5, maxWidth: '320px' }}>
              Menu kantin sedang tidak tersedia. Coba lagi nanti atau lihat promo untuk penawaran menarik.
            </p>
          </div>
        )}

        {!loading && !error && menus.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
            {menus.map((menu) => {
              const outOfStock = menu.in_stock === false || (typeof menu.stock === 'number' && menu.stock <= 0);
              return (
                <div
                  key={menu.id}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
                    opacity: outOfStock ? 0.65 : 1,
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  }}
                >
                  <div style={{ position: 'relative', aspectRatio: '4 / 3', background: '#F1F5F9' }}>
                    {resolveImageUrl(menu.image_url) ? (
                      <img
                        src={resolveImageUrl(menu.image_url)}
                        alt={menu.name || 'Menu'}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8' }}>
                        <ChefHat size={36} />
                      </div>
                    )}
                    {outOfStock && (
                      <span style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', background: 'rgba(15, 23, 42, 0.8)', color: 'white', fontSize: '0.65rem', fontWeight: 700, padding: '0.2rem 0.5rem', borderRadius: '999px' }}>
                        Habis
                      </span>
                    )}
                  </div>
                  <div style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontSize: '0.65rem', color: '#FF7A03', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {menu.category || 'Menu'}
                    </span>
                    <h3 style={{ margin: 0, fontSize: '0.85rem', color: '#1E293B', fontWeight: 700, lineHeight: 1.35 }}>
                      {menu.name || 'Menu'}
                    </h3>
                    <span style={{ fontSize: '0.85rem', color: '#FF7A03', fontWeight: 700 }}>
                      {formatRp(menu.price)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="page-bottom-space" />
      </div>
    </div>
  );
};

export default Menu;