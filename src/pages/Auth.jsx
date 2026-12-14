import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  Phone,
  IdCard,
  CheckSquare,
  Square,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import logoNgolab from '../assets/logo-ngolab.png';
import { useUser } from '../context/UserContext';
import { api, getStoredToken } from '../services/api';
import { buildReturnUrl, clearPromptParamFromUrl, isAllowedRedirect, readModeParam, readRedirectParam } from '../lib/ssoRedirect';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(() => readModeParam() !== 'register');
  const [isAnimating, setIsAnimating] = useState(false);
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form States
  const [identifier, setIdentifier] = useState('');
  const [nama, setNama] = useState('');
  const [memberType, setMemberType] = useState('STUDENT'); // 'STUDENT' | 'GENERAL'
  const [nim, setNim] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // OTP Step States for Organic Registration
  const [registerStep, setRegisterStep] = useState('form'); // 'form' | 'otp'
  const [otpCode, setOtpCode] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const navigate = useNavigate();
  const { login, verifyRegisterOtp } = useUser();

  useEffect(() => {
    if (!getStoredToken()) {
      clearPromptParamFromUrl();
    }
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const returnToPartnerApp = (token) => {
    const redirect = readRedirectParam();
    if (redirect && isAllowedRedirect(redirect)) {
      window.location.replace(buildReturnUrl(redirect, token));
      return true;
    }
    return false;
  };

  const toggleAuth = () => {
    setIsAnimating(true);
    setErrorMessage('');
    setInfoMessage('');
    setHasAttemptedSubmit(false);
    setRegisterStep('form');
    setOtpCode('');
    setTimeout(() => {
      setIsLogin(!isLogin);
      setIsAnimating(false);
    }, 300);
  };

  const handleRequestOtp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!nama.trim() || !cleanEmail || !phone.trim() || !password) {
      setErrorMessage('Mohon lengkapi Nama, Email, No. HP, dan Password.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMessage('Format alamat email tidak valid.');
      return;
    }
    if (memberType === 'STUDENT' && !nim.trim()) {
      setErrorMessage('NIM wajib diisi untuk tipe member Mahasiswa.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Konfirmasi password tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setInfoMessage('');
    try {
      const res = await api.requestRegisterOtp({
        nama: nama.trim(),
        nim: nim.trim() || undefined,
        email: cleanEmail,
        phone: phone.trim(),
        memberType,
        password,
      });
      setMaskedEmail(res.maskedEmail || cleanEmail);
      setResendCooldown(Number(res.resendAfterSeconds || 60));
      setRegisterStep('otp');
      setInfoMessage(res.message || `Kode OTP 6-digit telah dikirim ke ${res.maskedEmail || cleanEmail}.`);
    } catch (err) {
      if (err?.data?.retryAfterSeconds) {
        setResendCooldown(Number(err.data.retryAfterSeconds));
      }
      setErrorMessage(err.message || 'Gagal mengirim kode OTP pendaftaran.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    const cleanOtp = otpCode.replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length !== 6) {
      setErrorMessage('Masukkan 6 digit kode OTP yang dikirim ke email Anda.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    clearPromptParamFromUrl();
    try {
      const res = await verifyRegisterOtp({
        email: email.trim().toLowerCase(),
        otp: cleanOtp,
      });
      if (returnToPartnerApp(res && res.token)) return;
      navigate('/dashboard');
    } catch (err) {
      setErrorMessage(err.message || 'Kode OTP tidak valid atau sudah kedaluwarsa.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isSubmitting) return;
    await handleRequestOtp();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    setHasAttemptedSubmit(true);

    if (isLogin) {
      if (!identifier.trim() || !password) {
        setErrorMessage('Mohon isi Email/NIM dan password.');
        return;
      }
      setIsSubmitting(true);
      clearPromptParamFromUrl();
      try {
        const res = await login(identifier.trim(), password);
        if (returnToPartnerApp(res && res.token)) return;
        navigate('/dashboard');
      } catch (err) {
        setErrorMessage(err.message || 'Login gagal. Periksa data kredensial Anda.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (registerStep === 'form') {
      await handleRequestOtp();
    } else {
      await handleVerifyOtp();
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100vw',
      background: '#1A1B27',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '1rem',
      position: 'relative',
      overflowX: 'hidden'
    }}>
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>
      <div className="bg-orb orb-3"></div>

      <div style={{
        background: 'rgba(30, 41, 59, 0.65)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '20px',
        padding: '2.25rem 1.5rem',
        width: '100%',
        maxWidth: '410px',
        zIndex: 1,
        boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isAnimating ? 'scale(0.95) translateY(10px)' : 'scale(1) translateY(0)',
        opacity: isAnimating ? 0 : 1
      }}>
        {/* Header inside Card */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <img src={logoNgolab} alt="Ngolab Logo" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
            <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0, fontFamily: 'Poppins', color: 'white', letterSpacing: '-0.5px' }}>
              Point<span style={{ color: '#FF7A03' }}>Lab</span>
            </h1>
          </div>
          {!isLogin && (
            <span style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              color: '#FF9E40',
              background: 'rgba(255,122,3,0.14)',
              border: '1px solid rgba(255,122,3,0.3)',
              borderRadius: '999px',
              padding: '0.25rem 0.65rem',
            }}>
              {registerStep === 'form' ? 'Langkah 1/2' : 'Langkah 2/2 · OTP'}
            </span>
          )}
        </div>

        {/* Title Text */}
        <div style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ color: 'white', fontSize: '1.35rem', fontWeight: 700, margin: '0 0 0.25rem 0', letterSpacing: '-0.5px' }}>
            {isLogin
              ? <>Welcome to <span style={{ color: '#FF7A03' }}>PointLab</span></>
              : registerStep === 'otp'
                ? <>Verifikasi <span style={{ color: '#FF7A03' }}>Email OTP</span></>
                : <>Buat Akun <span style={{ color: '#FF7A03' }}>PointLab</span></>}
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '0.75rem', margin: 0, lineHeight: 1.5 }}>
            {isLogin
              ? 'Masuk dengan akun PointLab Anda. Terintegrasi penuh dengan Kantin & Ngolab Gami.'
              : registerStep === 'otp'
                ? `Masukkan kode OTP 6 digit yang telah kami kirim ke ${maskedEmail || email}.`
                : 'Daftarkan akun organik terverifikasi email untuk mengumpulkan poin dan bonus member baru.'}
          </p>
          {readRedirectParam() && isAllowedRedirect(readRedirectParam()) && (
            <div style={{
              marginTop: '0.6rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'rgba(255, 122, 3, 0.12)',
              border: '1px solid rgba(255, 122, 3, 0.3)',
              borderRadius: '8px',
              padding: '0.35rem 0.6rem',
              fontSize: '0.72rem',
              color: '#FF9E40',
              fontWeight: 600
            }}>
              <span>Terhubung dengan NGOLAB-GAMI (Akun Membership Terpadu)</span>
            </div>
          )}
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div
            id="auth-form-error"
            role="alert"
            aria-live="assertive"
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '10px',
              padding: '0.75rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#FCA5A5',
              fontSize: '0.8rem',
              lineHeight: 1.4
            }}
          >
            <AlertCircle size={18} color="#EF4444" style={{ flexShrink: 0 }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Info Notification */}
        {infoMessage && (
          <div
            style={{
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '10px',
              padding: '0.75rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#6EE7B7',
              fontSize: '0.8rem',
              lineHeight: 1.4
            }}
          >
            <CheckCircle2 size={18} color="#10B981" style={{ flexShrink: 0 }} />
            <span>{infoMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {!isLogin && registerStep === 'otp' && (
            <>
              <div>
                <label htmlFor="auth-otp" style={{ display: 'block', color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  KODE OTP 6-DIGIT *
                </label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#FF7A03' }}>
                    <ShieldCheck size={17} />
                  </div>
                  <input
                    id="auth-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="______"
                    required
                    style={{
                      width: '100%',
                      padding: '0.85rem 1rem 0.85rem 2.75rem',
                      background: '#0F172A',
                      border: '1px solid rgba(255,122,3,0.4)',
                      borderRadius: '10px',
                      color: 'white',
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      letterSpacing: '0.45rem',
                      fontFamily: 'monospace',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <p style={{ margin: '0.45rem 0 0 0', fontSize: '0.72rem', color: '#94A3B8' }}>
                  Berlaku 10 menit (maksimal 5 kali percobaan). Periksa folder Inbox atau Spam email Anda.
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  onClick={() => { setRegisterStep('form'); setErrorMessage(''); setInfoMessage(''); }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#94A3B8',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    padding: 0,
                  }}
                >
                  <ArrowLeft size={14} /> Ubah Data
                </button>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || isSubmitting}
                  onClick={handleResendOtp}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: resendCooldown > 0 ? '#64748B' : '#FF7A03',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: resendCooldown > 0 || isSubmitting ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: 0,
                  }}
                >
                  <RefreshCw size={13} />
                  {resendCooldown > 0 ? `Kirim Ulang (${resendCooldown}s)` : 'Kirim Ulang OTP'}
                </button>
              </div>
            </>
          )}

          {!isLogin && registerStep === 'form' && (
            <>
              {/* Tipe Member (Mahasiswa / Umum) */}
              <div>
                <span style={{ display: 'block', color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  TIPE MEMBER *
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', background: '#0F172A', padding: '0.25rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {[
                    { value: 'STUDENT', label: 'Mahasiswa' },
                    { value: 'GENERAL', label: 'Umum' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setMemberType(opt.value)}
                      style={{
                        padding: '0.55rem',
                        borderRadius: '8px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        background: memberType === opt.value ? '#FF7A03' : 'transparent',
                        color: memberType === opt.value ? '#FFFFFF' : '#94A3B8',
                        transition: 'all 0.15s',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Nama Lengkap */}
              <div>
                <label htmlFor="auth-nama" style={{ display: 'block', color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  NAMA LENGKAP *
                </label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748B' }}>
                    <User size={16} />
                  </div>
                  <input
                    id="auth-nama"
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Masukkan Nama Lengkap"
                    required
                    aria-invalid={hasAttemptedSubmit && !nama.trim() ? 'true' : undefined}
                    aria-describedby={errorMessage ? 'auth-form-error' : undefined}
                    style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', background: '#0F172A', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', color: 'white', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Email (WAJIB) */}
              <div>
                <label htmlFor="auth-email" style={{ display: 'block', color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  EMAIL AKTIF (WAJIB UNTUK OTP) *
                </label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748B' }}>
                    <Mail size={16} />
                  </div>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    required
                    aria-invalid={hasAttemptedSubmit && !email.trim() ? 'true' : undefined}
                    aria-describedby={errorMessage ? 'auth-form-error' : undefined}
                    style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', background: '#0F172A', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', color: 'white', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* NIM (Wajib untuk Mahasiswa, Opsional untuk Umum) */}
              <div>
                <label htmlFor="auth-nim" style={{ display: 'block', color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  {memberType === 'STUDENT' ? 'NIM / NOMOR INDUK MAHASISWA *' : 'NIM / NO. IDENTITAS (OPSIONAL)'}
                </label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748B' }}>
                    <IdCard size={16} />
                  </div>
                  <input
                    id="auth-nim"
                    type="text"
                    value={nim}
                    onChange={(e) => setNim(e.target.value)}
                    placeholder={memberType === 'STUDENT' ? 'Contoh: 6701234567' : 'Opsional bagi member umum'}
                    required={memberType === 'STUDENT'}
                    aria-invalid={hasAttemptedSubmit && memberType === 'STUDENT' && !nim.trim() ? 'true' : undefined}
                    aria-describedby={errorMessage ? 'auth-form-error' : undefined}
                    style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', background: '#0F172A', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', color: 'white', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* No WhatsApp / Phone */}
              <div>
                <label htmlFor="auth-phone" style={{ display: 'block', color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  NOMOR WHATSAPP / TELEPON *
                </label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748B' }}>
                    <Phone size={16} />
                  </div>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 08123456789"
                    required
                    aria-invalid={hasAttemptedSubmit && !phone.trim() ? 'true' : undefined}
                    aria-describedby={errorMessage ? 'auth-form-error' : undefined}
                    style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', background: '#0F172A', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', color: 'white', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
            </>
          )}

          {/* Email / NIM (Login Mode) */}
          {isLogin && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <label htmlFor="auth-identifier" style={{ color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                  EMAIL / NIM / NOMOR TELEPON *
                </label>
              </div>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#475569' }}>
                  <User size={16} />
                </div>
                <input
                  id="auth-identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Masukkan Email, NIM, atau No HP"
                  required
                  aria-invalid={hasAttemptedSubmit && (!identifier.trim() || Boolean(errorMessage)) ? 'true' : undefined}
                  aria-describedby={errorMessage ? 'auth-form-error' : undefined}
                  style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', background: '#0F172A', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', color: 'white', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          )}

          {/* Password (Login atau Register Step 1) */}
          {(isLogin || registerStep === 'form') && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <label htmlFor="auth-password" style={{ color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                  PASSWORD *
                </label>
                {isLogin && (
                  <Link
                    to="/forgot-password"
                    style={{ color: '#FF7A03', fontSize: '0.72rem', fontWeight: 600, textDecoration: 'none' }}
                  >
                    Lupa Password?
                  </Link>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#475569' }}>
                  <Lock size={16} />
                </div>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  aria-invalid={hasAttemptedSubmit && (!password || (!isLogin && password.length < 6)) ? 'true' : undefined}
                  aria-describedby={errorMessage ? 'auth-form-error' : undefined}
                  style={{ width: '100%', padding: '0.75rem 2.5rem', background: '#0F172A', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', color: 'white', fontSize: '0.85rem', outline: 'none', letterSpacing: showPassword ? 'normal' : '2px', boxSizing: 'border-box' }}
                />
                <div
                  style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#475569', cursor: 'pointer' }}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </div>
              </div>
            </div>
          )}

          {!isLogin && registerStep === 'form' && (
            <div>
              <label htmlFor="auth-confirm-password" style={{ display: 'block', color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                KONFIRMASI PASSWORD *
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#475569' }}>
                  <Lock size={16} />
                </div>
                <input
                  id="auth-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  aria-invalid={hasAttemptedSubmit && password !== confirmPassword ? 'true' : undefined}
                  aria-describedby={errorMessage ? 'auth-form-error' : undefined}
                  style={{ width: '100%', padding: '0.75rem 2.5rem', background: '#0F172A', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', color: 'white', fontSize: '0.85rem', outline: 'none', letterSpacing: showConfirmPassword ? 'normal' : '2px', boxSizing: 'border-box' }}
                />
                <div
                  style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#475569', cursor: 'pointer' }}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </div>
              </div>
            </div>
          )}

          {isLogin && (
            <div
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginTop: '0.15rem' }}
              onClick={() => setKeepLoggedIn(!keepLoggedIn)}
            >
              {keepLoggedIn ? <CheckSquare size={16} color="#10B981" /> : <Square size={16} color="#475569" />}
              <span style={{ color: '#CBD5E1', fontSize: '0.75rem' }}>Ingat Saya</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              background: 'linear-gradient(135deg, #FF7A03 0%, #FFA34D 100%)',
              color: 'white', border: 'none', padding: '0.78rem', borderRadius: '10px',
              fontWeight: 700, fontSize: '0.9rem', cursor: isSubmitting ? 'not-allowed' : 'pointer',
              marginTop: '0.75rem', boxShadow: '0 8px 20px rgba(255, 122, 3, 0.25)',
              transition: 'transform 0.2s, opacity 0.2s', letterSpacing: '0.5px',
              opacity: isSubmitting ? 0.7 : 1
            }}
          >
            {isSubmitting
              ? 'MEMPROSES...'
              : isLogin
                ? 'LOGIN'
                : registerStep === 'form'
                  ? 'KIRIM KODE OTP EMAIL'
                  : 'VERIFIKASI & AKTIFKAN AKUN'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.75rem', color: '#94A3B8' }}>
          {isLogin ? 'Belum punya akun? ' : 'Sudah punya akun? '}
          <span
            onClick={toggleAuth}
            style={{ color: '#FF7A03', fontWeight: 600, cursor: 'pointer', transition: 'color 0.2s' }}
          >
            {isLogin ? 'Daftar di sini' : 'Masuk di sini'}
          </span>
        </div>

        {isLogin && (
          <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
            <span
              onClick={() => navigate('/forgot-password')}
              style={{ color: '#94A3B8', fontWeight: 500, cursor: 'pointer', transition: 'color 0.2s', fontSize: '0.75rem' }}
              onMouseOver={(e) => e.target.style.color = '#FF7A03'}
              onMouseOut={(e) => e.target.style.color = '#94A3B8'}
            >
              Lupa Password?
            </span>
          </div>
        )}
      </div>

      <div style={{ marginTop: '1.5rem', textAlign: 'center', color: '#64748B', fontSize: '0.65rem', zIndex: 1 }}>
        © 2026 PointLab by NgoLab. All Rights Reserved.
      </div>
    </div>
  );
};

export default Auth;
