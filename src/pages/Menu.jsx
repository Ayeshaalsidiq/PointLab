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
  X,
} from 'lucide-react';
import api from '../services/api';
import { useUser } from '../context/UserContext';

const formatCurrency = (val) => `Rp ${Number(val || 0).toLocaleString('id-ID')}`;

const MenuImage = ({ src, alt, category }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="catalog-card__fallback"
        role="img"
        aria-label={`Ilustrasi ${category || 'menu'} ${alt}`}
      >
        <Coffee size={30} strokeWidth={1.6} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="catalog-card__img"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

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
            })),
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

  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : 'Semua';

  const filteredMenus = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menus.filter((item) => {
      if (activeCategory !== 'Semua' && item.category !== activeCategory)
        return false;
      if (!q) return true;
      return (
        String(item.name || '')
          .toLowerCase()
          .includes(q) ||
        String(item.category || '')
          .toLowerCase()
          .includes(q) ||
        String(item.description || '')
          .toLowerCase()
          .includes(q)
      );
    });
  }, [menus, activeCategory, searchQuery]);

  const multiplier = Number(tierInfo?.multiplier || 1);
  const isUnverified = Boolean(user && !user.email_verified_at);
  const outletLabel =
    selectedOutlet === 'all'
      ? 'Semua outlet'
      : selectedOutlet === 'ngolab'
        ? 'Ngolab'
        : 'Coworking';

  const resetFilters = () => {
    setSelectedCategory('Semua');
    setSearchQuery('');
  };

  return (
    <div className="catalog-page">
      <div className="catalog-inner">
        <header className="catalog-header">
          <div className="catalog-header__text">
            <p className="catalog-eyebrow">Katalog F&amp;B · Ngolab &amp; Coworking</p>
            <h1 className="catalog-title">Menu Outlet</h1>
            <p className="catalog-sub">
              Pilih outlet, lalu temukan menu favorit. Poin ditambahkan otomatis
              saat transaksi lunas.
            </p>
          </div>
          <div className="catalog-tier">
            <span className="catalog-tier__label">Rate Poin Tier</span>
            <span className="catalog-tier__value">
              {multiplier}x / Rp 1.000
            </span>
          </div>
        </header>

        {isUnverified && (
          <div className="catalog-notice">
            <AlertCircle size={18} aria-hidden="true" />
            <span>
              Anda bisa melihat seluruh menu sekarang. Verifikasi email untuk
              klaim <strong>+100 Welcome Points</strong> &amp; aktivasi redeem poin.
            </span>
            <button
              type="button"
              className="catalog-notice__btn"
              onClick={() => navigate('/verify-email')}
            >
              Verifikasi
            </button>
          </div>
        )}

        <div className="catalog-toolbar">
          <div className="catalog-row" role="group" aria-label="Filter outlet">
            {[
              { id: 'all', label: 'Semua', icon: <Store size={14} strokeWidth={2} /> },
              { id: 'ngolab', label: 'Ngolab', icon: <Package size={14} strokeWidth={2} /> },
              {
                id: 'coworking',
                label: 'Coworking',
                icon: <Coffee size={14} strokeWidth={2} />,
              },
            ].map((tab) => {
              const active = selectedOutlet === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className="catalog-chip"
                  aria-pressed={active}
                  onClick={() => setSelectedOutlet(tab.id)}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="catalog-search">
            <Search size={16} strokeWidth={2} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari menu, minuman, snack..."
              aria-label="Cari menu"
            />
            {searchQuery && (
              <button
                type="button"
                className="catalog-search__clear"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
              >
                <X size={14} strokeWidth={2.2} />
              </button>
            )}
          </div>

          <div className="catalog-row" role="group" aria-label="Filter kategori">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  className="catalog-chip catalog-chip--category"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="catalog-meta">
          <span>
            <strong>{filteredMenus.length}</strong> menu
          </span>
          <span>{outletLabel}</span>
        </div>

        {loading ? (
          <div className="catalog-skeleton" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div className="catalog-skeleton__card" key={i}>
                <div className="catalog-skeleton__media" />
                <div className="catalog-skeleton__body">
                  <div className="catalog-skeleton__line" style={{ width: '40%' }} />
                  <div className="catalog-skeleton__line" />
                  <div className="catalog-skeleton__line catalog-skeleton__line--short" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="catalog-error">{error}</div>
        ) : filteredMenus.length === 0 ? (
          <div className="catalog-state">
            <UtensilsCrossed size={32} strokeWidth={1.5} />
            <span className="catalog-state__title">Menu tidak ditemukan</span>
            <span>Coba kata kunci atau kategori lain.</span>
            <button
              type="button"
              className="catalog-chip"
              onClick={resetFilters}
            >
              Reset filter
            </button>
          </div>
        ) : (
          <div className="catalog-grid">
            {filteredMenus.map((item) => {
              const price = Number(item.price || 0);
              const estPoints = Math.max(
                0,
                Math.floor((price / 1000) * multiplier),
              );
              const hasNumericStock = typeof item.stock === 'number';
              const isAvailable =
                item.is_available !== false &&
                (!hasNumericStock || Number(item.stock) > 0);
              const imgSrc = item.image || item.image_url;
              const outlet =
                item.outlet === 'coworking' ? 'Coworking' : 'Ngolab';

              return (
                <article
                  key={`${item.outlet || 'ngolab'}-${item.id}`}
                  className={`catalog-card${isAvailable ? '' : ' catalog-card--unavailable'}`}
                >
                  <div className="catalog-card__media">
                    <MenuImage
                      src={imgSrc}
                      alt={item.name}
                      category={item.category}
                    />
                    <div className="catalog-card__badges">
                      <span className="catalog-badge">{outlet}</span>
                      <span
                        className={`catalog-badge ${
                          isAvailable
                            ? 'catalog-badge--available'
                            : 'catalog-badge--soldout'
                        }`}
                      >
                        {isAvailable ? 'Tersedia' : 'Habis'}
                      </span>
                    </div>
                  </div>

                  <div className="catalog-card__body">
                    <span className="catalog-card__category">
                      {item.category || 'Menu'}
                    </span>
                    <h3 className="catalog-card__name">{item.name}</h3>
                    <div className="catalog-card__footer">
                      <span className="catalog-card__price">
                        {formatCurrency(price)}
                      </span>
                      {estPoints > 0 && (
                        <span className="catalog-points">
                          <Sparkles size={11} strokeWidth={2} />
                          +{estPoints} pts
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu;