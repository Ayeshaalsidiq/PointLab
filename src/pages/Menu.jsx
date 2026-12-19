import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Coffee,
  Package,
  Search,
  Sparkles,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import api from "../services/api";
import { useUser } from "../context/UserContext";

const formatCurrency = (val) =>
  `Rp ${Number(val || 0).toLocaleString("id-ID")}`;

const Menu = () => {
  const navigate = useNavigate();
  const { user, tierInfo } = useUser();

  const [selectedOutlet, setSelectedOutlet] = useState("all"); // 'all' | 'ngolab' | 'coworking'
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadMenus = async () => {
      setLoading(true);
      setError("");
      try {
        if (selectedOutlet === "all") {
          const [ngolabList, coworkingList] = await Promise.all([
            api.getOutletMenus("ngolab").catch(() => []),
            api.getOutletMenus("coworking").catch(() => []),
          ]);
          if (!active) return;
          const merged = [];
          const seen = new Set();
          const appendItems = (list, outletTag) => {
            for (const item of Array.isArray(list) ? list : []) {
              const outlet = (
                item.outlet ||
                outletTag ||
                "ngolab"
              ).toLowerCase();
              const key = `${outlet}:${item.id}`;
              if (seen.has(key)) continue;
              seen.add(key);
              merged.push({ ...item, outlet });
            }
          };
          appendItems(ngolabList, "ngolab");
          appendItems(coworkingList, "coworking");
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
        setError(err.message || "Gagal memuat daftar menu.");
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
    const unique = new Set(["Semua"]);
    for (const item of menus) {
      if (item.category) unique.add(item.category);
    }
    return Array.from(unique);
  }, [menus]);

  useEffect(() => {
    if (!categories.includes(selectedCategory)) {
      setSelectedCategory("Semua");
    }
  }, [categories, selectedCategory]);

  const filteredMenus = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menus.filter((item) => {
      if (selectedCategory !== "Semua" && item.category !== selectedCategory)
        return false;
      if (!q) return true;
      return (
        String(item.name || "")
          .toLowerCase()
          .includes(q) ||
        String(item.category || "")
          .toLowerCase()
          .includes(q) ||
        String(item.description || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [menus, selectedCategory, searchQuery]);

  const multiplier = Number(tierInfo?.multiplier || 1);
  const isUnverified = Boolean(user && !user.email_verified_at);

  return (
    <div className="menu-page">
      <div className="menu-container">
        {/* Header Card */}
        <section className="menu-hero">
          <div className="menu-hero__top">
            <div className="menu-hero__text">
              <div className="menu-hero__eyebrow">
                <UtensilsCrossed size={14} /> Katalog Menu & Produk Ngolab
              </div>
              <h1 className="menu-hero__title">Menu Tersedia di Outlet</h1>
              <p className="menu-hero__desc">
                Tunjukkan QR Member ke kasir saat memesan di outlet untuk
                mengumpulkan poin otomatis setiap transaksi lunas.
              </p>
            </div>
            <div className="menu-tier-pill">
              <span className="menu-tier-label">Rate Poin Tier Anda</span>
              <span className="menu-tier-value">{multiplier}x / Rp 1.000</span>
            </div>
          </div>
        </section>

        {/* Non-blocking verification reminder */}
        {isUnverified && (
          <div className="menu-notice">
            <div className="menu-notice__text">
              <AlertCircle size={18} className="menu-notice__icon" />
              <span>
                Anda bisa melihat seluruh menu sekarang. Verifikasi email Anda
                untuk klaim <strong>+100 Welcome Points</strong> & aktifkan
                redeem poin!
              </span>
            </div>
            <button
              type="button"
              className="menu-notice__button"
              onClick={() => navigate("/verify-email")}
            >
              Verifikasi Sekarang
            </button>
          </div>
        )}

        {/* Outlet Tabs & Search */}
        <section className="menu-panel">
          <div
            className="menu-scroll-row no-scrollbar"
            aria-label="Filter outlet"
          >
            {[
              { id: "all", label: "Semua", icon: <Store size={14} /> },
              { id: "ngolab", label: "Ngolab", icon: <Package size={14} /> },
              {
                id: "coworking",
                label: "Coworking",
                icon: <Coffee size={14} />,
              },
            ].map((tab) => {
              const active = selectedOutlet === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`menu-chip${active ? " active" : ""}`}
                  onClick={() => setSelectedOutlet(tab.id)}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="menu-search">
            <Search size={16} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari menu, minuman, snack..."
              aria-label="Cari menu"
            />
          </div>

          <div
            className="menu-scroll-row no-scrollbar"
            aria-label="Filter kategori"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  className={`menu-chip menu-chip--category${active ? " active" : ""}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* Menu Grid */}
        {loading ? (
          <div className="menu-state">Memuat katalog menu outlet...</div>
        ) : error ? (
          <div className="menu-error">{error}</div>
        ) : filteredMenus.length === 0 ? (
          <div className="menu-state menu-state--empty">
            <UtensilsCrossed size={32} className="menu-state__icon" />
            <div className="menu-state__title">Menu tidak ditemukan</div>
            <div className="menu-state__text">
              Coba kata kunci atau kategori lain.
            </div>
          </div>
        ) : (
          <div className="menu-grid">
            {filteredMenus.map((item) => {
              const price = Number(item.price || 0);
              const estPoints = Math.max(
                0,
                Math.floor((price / 1000) * multiplier),
              );
              const hasNumericStock = typeof item.stock === "number";
              const isAvailable =
                item.is_available !== false &&
                (!hasNumericStock || Number(item.stock) > 0);
              const imgSrc = item.image || item.image_url;

              return (
                <article
                  key={`${item.outlet || "ngolab"}-${item.id}`}
                  className={`menu-card${isAvailable ? "" : " menu-card--unavailable"}`}
                >
                  <div className="menu-card__media">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={item.name}
                        className="menu-card__img"
                        loading="lazy"
                      />
                    ) : (
                      <div className="menu-card__placeholder">
                        <Coffee size={32} />
                      </div>
                    )}

                    <span
                      className={`menu-badge menu-badge--outlet${
                        item.outlet === "coworking"
                          ? " menu-badge--outlet--coworking"
                          : ""
                      }`}
                    >
                      {item.outlet === "coworking" ? "Coworking" : "Ngolab"}
                    </span>

                    <span
                      className={`menu-badge menu-badge--status${
                        isAvailable ? "" : " menu-badge--status--soldout"
                      }`}
                    >
                      {isAvailable ? "Tersedia" : "Habis"}
                    </span>
                  </div>

                  <div className="menu-card__body">
                    <div>
                      <div className="menu-card__category">
                        {item.category || "Menu"}
                      </div>
                      <h3 className="menu-card__name">{item.name}</h3>
                    </div>

                    <div className="menu-card__footer">
                      <span className="menu-card__price">
                        {formatCurrency(price)}
                      </span>
                      {estPoints > 0 && (
                        <span className="menu-points">
                          <Sparkles size={11} /> +{estPoints} pts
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
      <div className="page-bottom-space" aria-hidden="true" />
    </div>
  );
};

export default Menu;
