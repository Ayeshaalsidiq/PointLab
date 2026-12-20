import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Gamepad2,
  Gift,
  MessageSquare,
  ShoppingBag,
  Star,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { api } from '../services/api';

const TYPE_META = {
  purchase: {
    icon: ShoppingBag,
    label: 'Transaksi',
    bg: 'rgba(16, 185, 129, 0.12)',
    fg: '#047857',
  },
  game: {
    icon: Gamepad2,
    label: 'Aktivitas',
    bg: 'rgba(59, 130, 246, 0.12)',
    fg: '#1D4ED8',
  },
  redeem: {
    icon: Zap,
    label: 'Penukaran',
    bg: 'rgba(194, 65, 12, 0.12)',
    fg: '#C2410C',
  },
  bonus: {
    icon: Gift,
    label: 'Bonus',
    bg: 'rgba(245, 158, 11, 0.16)',
    fg: '#B45309',
  },
};

const defaultHistory = [
  {
    id: 'def-1',
    title: 'Pesanan WarmingUp Kantin',
    subtitle: 'Transaksi · 2 item',
    ts: Date.now() - 1000 * 60 * 45,
    type: 'purchase',
    points: 120,
  },
  {
    id: 'def-2',
    title: 'Sesi Belajar & Ngolab Gami',
    subtitle: 'Aktivitas · main game',
    ts: Date.now() - 1000 * 60 * 60 * 3,
    type: 'game',
    points: 50,
  },
  {
    id: 'def-3',
    title: 'Redeem Voucher Diskon 10%',
    subtitle: 'Penukaran · voucher',
    ts: Date.now() - 1000 * 60 * 60 * 24 + 1000 * 60 * 60 * 14,
    type: 'redeem',
    points: -250,
  },
  {
    id: 'def-4',
    title: 'Bonus Pendaftaran Member Baru',
    subtitle: 'Bonus · welcome points',
    ts: Date.now() - 1000 * 60 * 60 * 24 * 7,
    type: 'bonus',
    points: 100,
  },
];

const CURRENT_YEAR = new Date().getFullYear();

const toTimestamp = (value) => {
  if (!value) return null;
  const ms = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isNaN(ms) ? null : ms;
};

const startOfDayMs = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const dayDiff = (ts) =>
  Math.round((startOfDayMs(new Date()) - startOfDayMs(new Date(ts))) / 86400000);

const formatTime = (ts) =>
  new Date(ts).toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit' });

const formatDayLabel = (ts) => {
  const diff = dayDiff(ts);
  if (diff === 0) return 'Hari ini';
  if (diff === 1) return 'Kemarin';
  return new Date(ts).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const buildHistory = ({ coinHistory = [], myOrders = [] } = {}) => {
  const items = [];

  if (Array.isArray(coinHistory)) {
    coinHistory.forEach((item, idx) => {
      const raw = Number(item.amount ?? item.points ?? 0);
      const typeCode = String(item.type || item.source || '').toUpperCase();
      const isDeduction =
        raw < 0 || typeCode === 'REDEEM' || typeCode === 'EXPENSE';
      const amount = Math.abs(raw);

      let type = 'bonus';
      if (isDeduction) type = 'redeem';
      else if (
        typeCode === 'GAME' ||
        item.reference_type === 'GAME_PLAY' ||
        item.source === 'GAME'
      )
        type = 'game';
      else if (
        typeCode === 'ORDER' ||
        item.reference_type === 'ORDER' ||
        item.source === 'ORDER'
      )
        type = 'purchase';

      items.push({
        id: `coin-${item.id ?? idx}`,
        title:
          item.description ||
          item.title ||
          (isDeduction ? 'Penukaran reward' : 'Perolehan poin'),
        ts: toTimestamp(item.created_at),
        type,
        points: isDeduction ? -amount : amount,
        category: 'poin',
      });
    });
  }

  if (Array.isArray(myOrders)) {
    myOrders.forEach((ord, idx) => {
      const total = Number(ord.total_amount || 0);
      const earned = Math.floor(total / 1000);
      const itemCount = Array.isArray(ord.items) ? ord.items.length : 0;
      items.push({
        id: `order-${ord.id ?? idx}`,
        title: `Pesanan #${ord.order_number ?? ord.id}`,
        subtitle:
          `Transaksi · ${ord.status ? `Status ${ord.status}` : 'Status Selesai'}` +
          (itemCount ? ` · ${itemCount} item` : ''),
        ts: toTimestamp(ord.created_at),
        type: 'purchase',
        points: earned,
        category: 'transaksi',
        orderId: ord.id,
        menuItems: ord.items || [],
      });
    });
  }

  return items.length > 0 ? items : defaultHistory;
};

const History = () => {
  const navigate = useNavigate();
  const { points, coinHistory, myOrders, tierInfo } = useUser();
  const [activeTab, setActiveTab] = useState('all');
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const sortedHistory = useMemo(
    () =>
      buildHistory({ coinHistory, myOrders }).sort(
        (a, b) => (b.ts ?? 0) - (a.ts ?? 0),
      ),
    [coinHistory, myOrders],
  );

  const filteredHistory = useMemo(() => {
    if (activeTab === 'poin')
      return sortedHistory.filter((item) => item.category === 'poin');
    if (activeTab === 'transaksi')
      return sortedHistory.filter((item) => item.category === 'transaksi');
    return sortedHistory;
  }, [sortedHistory, activeTab]);

  const groupedHistory = useMemo(() => {
    const groups = new Map();
    for (const item of filteredHistory) {
      const key = item.ts ? String(startOfDayMs(new Date(item.ts))) : 'unknown';
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          label: item.ts ? formatDayLabel(item.ts) : 'Tanpa tanggal',
          items: [],
        });
      }
      groups.get(key).items.push(item);
    }
    return Array.from(groups.values());
  }, [filteredHistory]);

  const handleReviewSubmit = async () => {
    if (!reviewModal || !reviewText.trim() || submitting) return;
    setSubmitting(true);
    try {
      await api.submitReview({
        orderId: reviewModal.orderId || null,
        menuItemId: reviewModal.menuItems?.[0]?.id || null,
        rating: reviewRating,
        reviewText: reviewText.trim(),
      });
      setReviewModal(null);
      setReviewText('');
      setReviewRating(0);
    } catch (err) {
      console.error('Gagal mengirim review:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const tabs = [
    { id: 'all', label: 'Semua' },
    { id: 'poin', label: 'Poin' },
    { id: 'transaksi', label: 'Transaksi' },
  ];

  const tierName = tierInfo?.name || 'Classmate';
  const nextPoints = Number(tierInfo?.nextPoints) || 0;
  const nextTier = tierInfo?.nextTier || '';
  const remaining = nextPoints - (Number(points) || 0);

  const progress = Math.min(
    100,
    Math.max(0, Number(tierInfo?.progress) || 0),
  );

  return (
    <div className="history-page">
      <header className="history-topbar">
        <button
          type="button"
          className="history-topbar__back"
          onClick={() => navigate(-1)}
          aria-label="Kembali"
        >
          <ArrowLeft size={20} strokeWidth={1.8} />
        </button>
        <h1 className="history-topbar__title">Riwayat</h1>
        <span className="history-topbar__spacer" />
        <span className="history-topbar__meta">
          {CURRENT_YEAR}
        </span>
      </header>

      <div className="history-body">
        <section className="history-summary">
          <div className="history-summary__top">
            <p className="history-summary__label">Total Poin Aktif</p>
            <span className="history-summary__tier">{tierName}</span>
          </div>
          <div className="history-summary__amount-row">
            <h2 className="history-summary__amount">
              {(Number(points) || 0).toLocaleString('id-ID')}
            </h2>
            <span className="history-summary__unit">poin</span>
          </div>
          {nextTier ? (
            <div className="history-summary__progress">
              <div className="history-summary__track">
                <span
                  className="history-summary__fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="history-summary__hint">
                <strong>
                  {remaining.toLocaleString('id-ID')} poin
                </strong>{' '}
                lagi menuju {nextTier}
              </p>
            </div>
          ) : (
            <p className="history-summary__hint">
              Anda sudah berada di tier tertinggi
            </p>
          )}
        </section>

        <div className="history-toolbar">
          <div
            className="history-segmented"
            role="tablist"
            aria-label="Filter riwayat"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`history-tab-${tab.id}`}
                aria-selected={activeTab === tab.id}
                aria-controls="history-panel"
                tabIndex={activeTab === tab.id ? 0 : -1}
                className="history-segmented__btn"
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="history-count" aria-live="polite">
            {filteredHistory.length} item
          </span>
        </div>

        <div id="history-panel" role="tabpanel" aria-labelledby={`history-tab-${activeTab}`}>
          {groupedHistory.length === 0 ? (
            <div className="history-empty">
              <div className="history-empty__icon">
                <Gift size={24} strokeWidth={1.6} />
              </div>
              <p className="history-empty__title">
                {activeTab === 'transaksi'
                  ? 'Belum ada transaksi'
                  : activeTab === 'poin'
                    ? 'Belum ada pergerakan poin'
                    : 'Belum ada aktivitas'}
              </p>
              <p className="history-empty__text">
                {activeTab === 'transaksi'
                  ? 'Pesanan Anda akan muncul di sini setelah selesai.'
                  : activeTab === 'poin'
                    ? 'Poin dari transaksi atau aktivitas akan tercatat otomatis.'
                    : 'Riwayat poin dan transaksi Anda akan tampil di sini.'}
              </p>
            </div>
          ) : (
            groupedHistory.map((group) => (
              <section className="history-group" key={group.key}>
                <div className="history-group__head">
                  <span className="history-group__label">{group.label}</span>
                  <span className="history-group__count">
                    {group.items.length} item
                  </span>
                </div>
                <ul className="history-list">
                  {group.items.map((item) => {
                    const meta = TYPE_META[item.type] || TYPE_META.bonus;
                    const Icon = meta.icon;
                    const pointsValue = Number(item.points) || 0;
                    const pointsClass =
                      pointsValue > 0
                        ? 'history-item__points--in'
                        : pointsValue < 0
                          ? 'history-item__points--out'
                          : 'history-item__points--zero';
                    const pointsLabel =
                      pointsValue > 0
                        ? `+${pointsValue}`
                        : pointsValue < 0
                          ? `${pointsValue}`
                          : '0';

                    return (
                      <li className="history-item" key={item.id}>
                        <span
                          className="history-item__icon"
                          style={{ background: meta.bg, color: meta.fg }}
                        >
                          <Icon size={18} strokeWidth={1.8} />
                        </span>
                        <span className="history-item__body">
                          <span className="history-item__title">{item.title}</span>
                          <span className="history-item__meta">
                            {item.ts
                              ? `${formatTime(item.ts)} · ${meta.label}`
                              : meta.label}
                          </span>
                        </span>
                        <span className="history-item__side">
                          <span className={`history-item__points ${pointsClass}`}>
                            {pointsLabel}
                          </span>
                          {item.category === 'transaksi' && item.orderId && (
                            <button
                              type="button"
                              className="history-review"
                              onClick={() => setReviewModal(item)}
                              aria-label="Beri ulasan untuk pesanan ini"
                              title="Beri ulasan"
                            >
                              <MessageSquare size={15} strokeWidth={1.8} />
                            </button>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
        </div>

        <p className="history-note">
          Poin ditambahkan setelah transaksi lunas dan terverifikasi kasir.
          Penukaran poin akan langsung mengurangi saldo aktif.
        </p>
      </div>

      {reviewModal &&
        createPortal(
          <div
            className="history-modal__backdrop"
            onClick={() => setReviewModal(null)}
          >
            <div
            className="history-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="review-modal-title" className="history-modal__title">
              Beri Ulasan
            </h2>
            <p className="history-modal__subtitle">{reviewModal.title}</p>

            <div className="history-stars" role="radiogroup" aria-label="Nilai ulasan">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={reviewRating === star}
                  aria-label={`${star} bintang`}
                  className="history-star"
                  onClick={() => setReviewRating(star)}
                >
                  <Star
                    size={26}
                    strokeWidth={1.6}
                    color={star <= reviewRating ? '#F59E0B' : '#CBD5E1'}
                    fill={star <= reviewRating ? '#F59E0B' : 'none'}
                  />
                </button>
              ))}
            </div>

            <textarea
              className="history-textarea"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Tulis ulasan Anda tentang menu ini..."
              rows={3}
              aria-label="Isi ulasan"
            />

            <div className="history-modal__actions">
              <button
                type="button"
                className="history-modal__btn history-modal__btn--ghost"
                onClick={() => setReviewModal(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className="history-modal__btn history-modal__btn--primary"
                onClick={handleReviewSubmit}
                disabled={!reviewText.trim() || submitting}
              >
                {submitting ? 'Mengirim...' : 'Kirim'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default History;