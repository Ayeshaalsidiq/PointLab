import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Gift,
  KeyRound,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import { useUser } from '../context/UserContext';

const VerifyEmail = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { token, user, refreshProfile, refreshCoinData } = useUser();

  const [email, setEmail] = useState(() => searchParams.get('email') || user?.email || '');
  const [otp, setOtp] = useState(() => (searchParams.get('code') || searchParams.get('otp') || '').trim());
  const [changePassword, setChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [verifiedResult, setVerifiedResult] = useState(null);

  useEffect(() => {
    const paramEmail = searchParams.get('email');
    if (paramEmail && !email) {
      setEmail(paramEmail);
    } else if (user?.email && !email) {
      setEmail(user.email);
    }
    const paramCode = searchParams.get('code') || searchParams.get('otp');
    if (paramCode && !otp) {
      setOtp(paramCode.trim());
    }
  }, [searchParams, user?.email, email, otp]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const handleResendOtp = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Masukkan alamat email terlebih dahulu.');
      return;
    }
    setResending(true);
    setError('');
    setInfoMessage('');
    try {
      const res = await api.requestVerifyEmailOtp(cleanEmail);
      setInfoMessage(res.message || `Kode OTP baru telah dikirim ke ${cleanEmail}.`);
      setCooldown(60);
    } catch (err) {
      setError(err.message || 'Gagal mengirim ulang kode OTP.');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const cleanEmail = email.trim();
    const cleanOtp = otp.trim();
    if (!cleanEmail) {
      setError('Alamat email wajib diisi.');
      return;
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Kode OTP harus berupa 6 digit angka.');
      return;
    }
    if (changePassword) {
      if (newPassword.length < 6) {
        setError('Password baru minimal 6 karakter.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('Konfirmasi password baru tidak cocok.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = await api.confirmVerifyEmailOtp({
        email: cleanEmail,
        otp: cleanOtp,
        newPassword: changePassword ? newPassword : undefined,
      });

      if (token) {
        await Promise.allSettled([refreshProfile?.(), refreshCoinData?.()]);
      }

      setVerifiedResult({
        message: payload.message || 'Email berhasil diverifikasi!',
        welcomePointsAwarded: Number(payload.welcomePointsAwarded || 0),
        currentPoints: typeof payload.currentPoints === 'number' ? payload.currentPoints : null,
        passwordUpdated: Boolean(payload.passwordUpdated),
      });
    } catch (err) {
      setError(err.message || 'Verifikasi gagal. Periksa kembali kode OTP Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #0F172A 0%, #1E293B 55%, #312E81 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          background: '#FFFFFF',
          borderRadius: '28px',
          padding: '2rem',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
        }}
      >
        <button
          type="button"
          onClick={() => navigate(token ? '/dashboard' : '/auth')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: '#F1F5F9',
            color: '#475569',
            border: 'none',
            borderRadius: '10px',
            padding: '0.45rem 0.85rem',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
            marginBottom: '1.25rem',
          }}
        >
          <ArrowLeft size={15} />
          {token ? 'Kembali ke Beranda' : 'Halaman Login'}
        </button>

        {verifiedResult ? (
          <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
            <div
              style={{
                width: '76px',
                height: '76px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem auto',
                boxShadow: '0 12px 24px rgba(16, 185, 129, 0.35)',
              }}
            >
              <CheckCircle2 size={38} />
            </div>

            <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '1.5rem', fontWeight: 800, color: '#0F172A' }}>
              Akun Terverifikasi!
            </h1>
            <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.88rem', color: '#475569', lineHeight: 1.5 }}>
              {verifiedResult.message}
            </p>

            {verifiedResult.welcomePointsAwarded > 0 && (
              <div
                style={{
                  background: 'linear-gradient(135deg, #FFF7ED 0%, #FEF3C7 100%)',
                  border: '1.5px solid #FDBA74',
                  borderRadius: '18px',
                  padding: '1rem',
                  marginBottom: '1rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', color: '#C2410C', fontWeight: 800, fontSize: '0.95rem' }}>
                  <Gift size={18} /> +{verifiedResult.welcomePointsAwarded} Welcome Points Diterima!
                </div>
                {verifiedResult.currentPoints !== null && (
                  <div style={{ fontSize: '0.8rem', color: '#9A3412', marginTop: '0.25rem' }}>
                    Total Poin Anda sekarang: <strong>{verifiedResult.currentPoints.toLocaleString('id-ID')} Poin</strong>
                  </div>
                )}
              </div>
            )}

            {verifiedResult.passwordUpdated && (
              <div
                style={{
                  background: '#EFF6FF',
                  border: '1px solid #BFDBFE',
                  borderRadius: '12px',
                  padding: '0.7rem 0.9rem',
                  fontSize: '0.8rem',
                  color: '#1D4ED8',
                  marginBottom: '1.25rem',
                  fontWeight: 600,
                }}
              >
                Password baru Anda berhasil disimpan.
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={() => navigate(token ? '/dashboard' : '/auth')}
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  borderRadius: '14px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #FF7A03 0%, #EA580C 100%)',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                }}
              >
                {token ? 'Masuk ke Beranda PointLab' : 'Login ke PointLab'}
              </button>
              {token && (
                <button
                  type="button"
                  onClick={() => navigate('/menu')}
                  style={{
                    width: '100%',
                    padding: '0.85rem',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    background: '#F8FAFC',
                    color: '#334155',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                  }}
                >
                  Lihat Daftar Menu & Produk
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #FF7A03 0%, #F59E0B 100%)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <MailCheck size={24} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#0F172A' }}>
                  Verifikasi Email & Klaim +100 Poin
                </h1>
                <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                  Masukkan 6 digit kode OTP dari email untuk mengaktifkan redeem & klaim bonus member.
                </p>
              </div>
            </div>

            {user?.email_verified_at && (
              <div
                style={{
                  background: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  borderRadius: '14px',
                  padding: '0.8rem 1rem',
                  fontSize: '0.8rem',
                  color: '#065F46',
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <ShieldCheck size={17} />
                <span>Email akun Anda ({user.email}) sudah berstatus terverifikasi.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.4rem' }}>
                  Alamat Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  style={{
                    width: '100%',
                    padding: '0.8rem 0.95rem',
                    borderRadius: '12px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.9rem',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                    Kode OTP (6 Digit)
                  </label>
                  <button
                    type="button"
                    disabled={resending || cooldown > 0}
                    onClick={handleResendOtp}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: cooldown > 0 ? '#94A3B8' : '#EA580C',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: cooldown > 0 ? 'not-allowed' : 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: 0,
                    }}
                  >
                    <RefreshCw size={12} />
                    {resending ? 'Mengirim...' : cooldown > 0 ? `Kirim Ulang (${cooldown}d)` : 'Kirim / Kirim Ulang OTP'}
                  </button>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  style={{
                    width: '100%',
                    padding: '0.85rem 0.95rem',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '1.35rem',
                    fontWeight: 800,
                    letterSpacing: '0.45rem',
                    textAlign: 'center',
                    boxSizing: 'border-box',
                    outline: 'none',
                    color: '#0F172A',
                  }}
                />
              </div>

              <div
                style={{
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '14px',
                  padding: '0.85rem 1rem',
                }}
              >
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#1E293B',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={changePassword}
                    onChange={(e) => setChangePassword(e.target.checked)}
                  />
                  <KeyRound size={15} color="#FF7A03" />
                  Sekaligus ganti password sementara dengan password baru
                </label>

                {changePassword && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.85rem' }}>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Password baru (min. 6 karakter)"
                        style={{
                          width: '100%',
                          padding: '0.75rem 2.5rem 0.75rem 0.85rem',
                          borderRadius: '10px',
                          border: '1px solid #CBD5E1',
                          fontSize: '0.85rem',
                          boxSizing: 'border-box',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        style={{
                          position: 'absolute',
                          right: '0.65rem',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'transparent',
                          border: 'none',
                          color: '#64748B',
                          cursor: 'pointer',
                        }}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi password baru"
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.85rem',
                        borderRadius: '10px',
                        border: '1px solid #CBD5E1',
                        fontSize: '0.85rem',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                )}
              </div>

              {error && (
                <div
                  style={{
                    background: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#B91C1C',
                    borderRadius: '12px',
                    padding: '0.75rem 0.9rem',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                  }}
                >
                  {error}
                </div>
              )}

              {infoMessage && (
                <div
                  style={{
                    background: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    color: '#065F46',
                    borderRadius: '12px',
                    padding: '0.75rem 0.9rem',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                  }}
                >
                  {infoMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: '100%',
                  padding: '0.95rem',
                  borderRadius: '14px',
                  border: 'none',
                  background: submitting
                    ? '#CBD5E1'
                    : 'linear-gradient(135deg, #FF7A03 0%, #EA580C 100%)',
                  color: '#FFFFFF',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  boxShadow: submitting ? 'none' : '0 8px 20px rgba(234, 88, 12, 0.3)',
                }}
              >
                <Sparkles size={17} />
                {submitting ? 'Memverifikasi...' : 'Verifikasi & Klaim +100 Poin'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
