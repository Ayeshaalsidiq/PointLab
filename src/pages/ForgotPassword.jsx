import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  ArrowLeft,
  Send,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Eye,
  EyeOff,
  RefreshCw,
} from 'lucide-react';
import logoNgolab from '../assets/logo-ngolab.png';
import { api } from '../services/api';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState('request'); // 'request' | 'verify' | 'done'
  const [identifier, setIdentifier] = useState('');
  const [targetEmail, setTargetEmail] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!identifier.trim()) {
      setErrorMessage('Mohon masukkan Email, NIM, atau No. HP Anda.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.forgotPassword(identifier.trim());
      setTargetEmail(res.email || identifier.trim());
      setMaskedEmail(res.maskedEmail || res.email || identifier.trim());
      setResendCooldown(Number(res.resendAfterSeconds || 60));
      setStep('verify');
      setSuccessMessage(res.message || 'Kode OTP reset password telah dikirim ke email Anda.');
    } catch (err) {
      if (err?.data?.retryAfterSeconds) {
        setResendCooldown(Number(err.data.retryAfterSeconds));
      }
      setErrorMessage(err.message || 'Gagal mengirim OTP. Pastikan akun memiliki email terdaftar.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const cleanOtp = otp.replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length !== 6) {
      setErrorMessage('Masukkan kode OTP 6 digit dari email Anda.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMessage('Password baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Konfirmasi password tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.resetPasswordWithOtp({
        email: targetEmail || undefined,
        identifier: identifier.trim(),
        otp: cleanOtp,
        newPassword,
      });
      setStep('done');
      setSuccessMessage(res.message || 'Password berhasil direset! Silakan login dengan password baru Anda.');
    } catch (err) {
      setErrorMessage(err.message || 'Gagal mereset password. Periksa kode OTP Anda.');
    } finally {
      setIsSubmitting(false);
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
      overflow: 'hidden'
    }}>
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>
      <div className="bg-orb orb-3"></div>

      <div style={{
        background: 'rgba(30, 41, 59, 0.65)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '20px',
        padding: '2.5rem 1.5rem',
        width: '100%',
        maxWidth: '400px',
        zIndex: 1,
        boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <img src={logoNgolab} alt="Ngolab Logo" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0, fontFamily: 'Poppins', color: 'white', letterSpacing: '-0.5px' }}>
            Point<span style={{ color: '#FF7A03' }}>Lab</span>
          </h1>
        </div>

        <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
          <h2 style={{ color: 'white', fontSize: '1.4rem', fontWeight: 700, margin: '0 0 0.5rem 0', letterSpacing: '-0.5px' }}>
            {step === 'done'
              ? <>Password <span style={{ color: '#10B981' }}>Diperbarui</span></>
              : <>Lupa Password? <span style={{ color: '#FF7A03' }}>Reset OTP</span></>}
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '0.8rem', margin: 0, lineHeight: 1.5 }}>
            {step === 'request'
              ? 'Masukkan Email, NIM, atau No. HP akun Anda. Kami akan mengirimkan kode OTP 6 digit ke email terdaftar.'
              : step === 'verify'
                ? `Masukkan kode OTP 6 digit yang dikirim ke ${maskedEmail} dan buat password baru.`
                : 'Kata sandi akun PointLab Anda telah berhasil diatur ulang.'}
          </p>
        </div>

        {errorMessage && (
          <div style={{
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
          }}>
            <AlertCircle size={18} color="#EF4444" style={{ flexShrink: 0 }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.15)',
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
          }}>
            <CheckCircle2 size={18} color="#10B981" style={{ flexShrink: 0 }} />
            <span>{successMessage}</span>
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequestOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                EMAIL / NIM / NO. HP
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748B' }}>
                  <Mail size={16} />
                </div>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => { setIdentifier(e.target.value); setErrorMessage(''); }}
                  placeholder="Masukkan Email, NIM, atau No. HP"
                  required
                  style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', background: '#0F172A', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', color: 'white', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                background: 'linear-gradient(135deg, #FF7A03 0%, #FFA34D 100%)',
                color: 'white', border: 'none', padding: '0.75rem', borderRadius: '10px',
                fontWeight: 700, fontSize: '0.9rem', cursor: isSubmitting ? 'not-allowed' : 'pointer',
                marginTop: '0.5rem', boxShadow: '0 8px 20px rgba(255, 122, 3, 0.25)',
                opacity: isSubmitting ? 0.7 : 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
              }}
            >
              <Send size={16} />
              {isSubmitting ? 'MENGIRIM OTP...' : 'KIRIM KODE OTP RESET'}
            </button>
          </form>
        )}

        {step === 'verify' && (
          <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div>
              <label style={{ display: 'block', color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                KODE OTP 6-DIGIT
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#FF7A03' }}>
                  <ShieldCheck size={16} />
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setErrorMessage(''); }}
                  placeholder="______"
                  required
                  style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', background: '#0F172A', border: '1px solid rgba(255,122,3,0.4)', borderRadius: '10px', color: 'white', fontSize: '1.15rem', fontWeight: 700, letterSpacing: '0.4rem', fontFamily: 'monospace', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                PASSWORD BARU
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748B' }}>
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => { setNewPassword(e.target.value); setErrorMessage(''); }}
                  placeholder="Minimal 6 karakter"
                  required
                  style={{ width: '100%', padding: '0.75rem 2.5rem', background: '#0F172A', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', color: 'white', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                />
                <div
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748B', cursor: 'pointer' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </div>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', color: '#94A3B8', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                KONFIRMASI PASSWORD BARU
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748B' }}>
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setErrorMessage(''); }}
                  placeholder="Ulangi password baru"
                  required
                  style={{ width: '100%', padding: '0.75rem 2.5rem', background: '#0F172A', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', color: 'white', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => { setStep('request'); setOtp(''); setErrorMessage(''); setSuccessMessage(''); }}
                style={{ background: 'none', border: 'none', color: '#94A3B8', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', padding: 0 }}
              >
                Ganti Email/NIM
              </button>
              <button
                type="button"
                disabled={resendCooldown > 0 || isSubmitting}
                onClick={() => handleRequestOtp()}
                style={{
                  background: 'none', border: 'none',
                  color: resendCooldown > 0 ? '#64748B' : '#FF7A03',
                  fontSize: '0.75rem', fontWeight: 700,
                  cursor: resendCooldown > 0 || isSubmitting ? 'not-allowed' : 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: 0,
                }}
              >
                <RefreshCw size={13} />
                {resendCooldown > 0 ? `Kirim Ulang (${resendCooldown}s)` : 'Kirim Ulang OTP'}
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                background: 'linear-gradient(135deg, #FF7A03 0%, #FFA34D 100%)',
                color: 'white', border: 'none', padding: '0.75rem', borderRadius: '10px',
                fontWeight: 700, fontSize: '0.9rem', cursor: isSubmitting ? 'not-allowed' : 'pointer',
                marginTop: '0.4rem', boxShadow: '0 8px 20px rgba(255, 122, 3, 0.25)',
                opacity: isSubmitting ? 0.7 : 1,
              }}
            >
              {isSubmitting ? 'MEMPROSES...' : 'SIMPAN PASSWORD BARU'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <button
            type="button"
            onClick={() => navigate('/auth')}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #FF7A03 0%, #FFA34D 100%)',
              color: 'white', border: 'none', padding: '0.8rem', borderRadius: '10px',
              fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
            }}
          >
            MASUK KE POINTLAB
          </button>
        )}

        <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <span
            onClick={() => navigate('/auth')}
            style={{ color: '#FF7A03', fontWeight: 600, cursor: 'pointer', transition: 'color 0.2s', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <ArrowLeft size={16} />
            Kembali ke Login
          </span>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
