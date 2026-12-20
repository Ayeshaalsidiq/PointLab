import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { UserProvider, useUser } from './context/UserContext';
import { getStoredToken } from './services/api';
import { buildReturnUrl, clearPromptParamFromUrl, isAllowedRedirect, readPromptParam, readRedirectParam } from './lib/ssoRedirect';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Redeem from './pages/Redeem';
import Menu from './pages/Menu';
import PromoDetail from './pages/PromoDetail';
import Membership from './pages/Membership';
import Auth from './pages/Auth';
import TierDetails from './pages/TierDetails';
import History from './pages/History';
import AIChat from './pages/AIChat';
import ChatBubble from './components/ChatBubble';
import ForgotPassword from './pages/ForgotPassword';
import Feedback from './pages/Feedback';
import VerifyEmail from './pages/VerifyEmail';

/**
 * Route Guard untuk halaman terproteksi.
 * Jika pengguna belum login (tidak memiliki token), otomatis diarahkan ke /auth.
 */
const ProtectedRoute = ({ children }) => {
  const { token } = useUser();
  const storedToken = getStoredToken();
  const location = useLocation();

  if (!token && !storedToken) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  return children;
};

/**
 * Sudah login di PointLab tapi datang lewat tautan redirect-auth dari aplikasi
 * mitra: langsung kembalikan token ke aplikasi asal, tidak ke /dashboard.
 */
const SsoReturn = ({ token }) => {
  const redirect = readRedirectParam();
  useEffect(() => {
    if (redirect && isAllowedRedirect(redirect)) {
      window.location.replace(buildReturnUrl(redirect, token));
    }
  }, [redirect, token]);
  return null;
};

/**
 * Aplikasi mitra meminta kredensial eksplisit (`prompt=login`): buang sesi
 * PointLab yang tersimpan SETELAH mount (useEffect, bukan saat render — setState
 * saat render komponen lain memicu warning React) lalu tampilkan form Auth.
 */
const PromptLogin = ({ children }) => {
  const { logout } = useUser();
  const handledRef = useRef(false);
  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;
    clearPromptParamFromUrl();
    logout();
  }, [logout]);
  return <>{children}</>;
};

/**
 * Route Guard untuk halaman Auth (Login / Register).
 * Jika pengguna sudah login, diarahkan langsung ke /dashboard — kecuali datang
 * dari alur redirect-auth, maka token dikembalikan ke aplikasi asal, atau
 * (dengan prompt=login) form kredensial dipaksa tampil.
 */
const PublicOnlyRoute = ({ children }) => {
  const { token } = useUser();
  const storedToken = getStoredToken();

  if (token || storedToken) {
    // Aplikasi mitra meminta form login eksplisit (tombol Login ditekan):
    // buang sesi PointLab yang tersimpan supaya kredensial dimasukkan ulang.
    if (readPromptParam()) {
      return <PromptLogin>{children}</PromptLogin>;
    }
    const redirect = readRedirectParam();
    const activeToken = token || storedToken;
    if (redirect && isAllowedRedirect(redirect)) {
      return <SsoReturn token={activeToken} />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AppContent = () => {
  const location = useLocation();
  const { token } = useUser();
  const isAuthenticated = Boolean(token || getStoredToken());
  const isAuthPage = location.pathname === '/auth';
  const isForgotPasswordPage = location.pathname === '/forgot-password';
  const isFullScreenPage = ['/tier-details', '/history', '/chat', '/ai', '/feedback'].includes(location.pathname) || location.pathname.startsWith('/promo/');
  const isNoGlobalHeaderPage = ['/redeem', '/menu', '/profile', '/membership', '/verify-email', '/tier-details', '/history', '/chat', '/ai', '/feedback'].includes(location.pathname) || location.pathname.startsWith('/promo/');
  const isVerifyEmailPage = location.pathname === '/verify-email';

  if (isAuthPage || isForgotPasswordPage || isVerifyEmailPage) {
    return (
      <Routes location={location}>
        <Route path="/auth" element={
          <PublicOnlyRoute>
            <Auth />
          </PublicOnlyRoute>
        } />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
      </Routes>
    );
  }

  // Jika mencoba menembus dashboard atau rute member lewat URL tanpa login, lempar langsung ke /auth
  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  return (
    <div className="app-container">
      {!isFullScreenPage && <Sidebar />}
      <div className="main-content" style={isFullScreenPage ? { marginLeft: 0, paddingBottom: 0 } : {}}>
        <div className="content-wrapper" style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>
          {!isNoGlobalHeaderPage && <Header />}
          <div key={location.pathname} className={`animate-fade-in${['/chat', '/ai'].includes(location.pathname) ? ' no-page-enter' : ''}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, width: '100%' }}>
            <Routes location={location}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/menu" element={<ProtectedRoute><Menu /></ProtectedRoute>} />

              <Route path="/redeem" element={<ProtectedRoute><Redeem /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Membership /></ProtectedRoute>} />
              <Route path="/membership" element={<Navigate to="/profile" replace />} />
              <Route path="/promo" element={<Navigate to="/redeem?tab=voucher" replace />} />
              <Route path="/promo/:id" element={<ProtectedRoute><PromoDetail /></ProtectedRoute>} />
              <Route path="/tier-details" element={<ProtectedRoute><TierDetails /></ProtectedRoute>} />
              <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
              <Route path="/chat" element={<ProtectedRoute><AIChat /></ProtectedRoute>} />
              <Route path="/ai" element={<ProtectedRoute><AIChat /></ProtectedRoute>} />
              <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </div>
      </div>
      {['/dashboard', '/redeem', '/menu', '/profile'].includes(location.pathname) && <ChatBubble />}
    </div>
  );
};

function App() {
  return (
    <Router>
      <UserProvider>
        <AppContent />
      </UserProvider>
    </Router>
  );
}

export default App;
