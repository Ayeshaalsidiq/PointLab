import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import JsBarcode from 'jsbarcode';
import { X, QrCode, Barcode } from 'lucide-react';
import { useUser } from '../context/UserContext';

/**
 * Modal tunggal "QR & Barcode Member".
 *
 * Satu komponen untuk semua pintu masuk (Bottom Navigation mobile, Sidebar desktop,
 * header, dan halaman Profile). Menampilkan QR Code asli (bukan ikon) dan
 * bisa beralih ke barcode 1D (Code128) untuk mesin pembaca kasir.
 */
const QRMemberModal = ({ open, onClose }) => {
  const { user } = useUser();
  const [tab, setTab] = useState('qr');
  const [prevOpen, setPrevOpen] = useState(open);
  const barcodeRef = useRef(null);
  const closeButtonRef = useRef(null);

  // Reset ke tab QR setiap kali modal dibuka (menyesuaikan state saat render,
  // bukan di efek, agar tidak menyebabkan render tambahan).
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setTab('qr');
  }

  // Payload identitas member: RFID → kode member → ID.
  const memberValue =
    user?.rfid_tag_id ||
    user?.memberCode ||
    user?.memberId ||
    user?.id ||
    '';

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  // Render barcode (Code128) saat tab barcode aktif dan nilai siap.
  useEffect(() => {
    if (!open || tab !== 'barcode') return;
    const svg = barcodeRef.current;
    if (!svg) return;

    const options = {
      width: 2,
      height: 90,
      displayValue: true,
      fontSize: 14,
      margin: 8,
      background: '#ffffff',
      lineColor: '#1E293B',
    };

    try {
      svg.innerHTML = '';
      JsBarcode(svg, memberValue, { ...options, format: 'CODE128' });
    } catch {
      // Fallback untuk karakter yang tidak didukung Code128.
      try {
        const fallback = memberValue.toUpperCase().replace(/[^A-Z0-9 $%*+\-./:]/g, '');
        svg.innerHTML = '';
        JsBarcode(svg, fallback, { ...options, format: 'CODE39' });
      } catch (fallbackError) {
        console.warn('Gagal membuat barcode:', fallbackError);
        svg.textContent = memberValue;
      }
    }
  }, [open, tab, memberValue]);

  if (!open) return null;

  return createPortal(
    <div
      className="qr-modal-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="qr-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="qr-modal-header">
          <div>
            <h2 id="qr-modal-title" className="qr-modal-title">QR &amp; Barcode Member</h2>
            <p className="qr-modal-subtitle">Kode anggota untuk kasir WarmingUp</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="qr-modal-close"
            onClick={onClose}
            aria-label="Tutup modal QR member"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="qr-tabs" role="tablist" aria-label="Pilihan tipe kode">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'qr'}
            className={`qr-tab${tab === 'qr' ? ' active' : ''}`}
            onClick={() => setTab('qr')}
          >
            <QrCode size={16} strokeWidth={2.2} />
            QR Code
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'barcode'}
            className={`qr-tab${tab === 'barcode' ? ' active' : ''}`}
            onClick={() => setTab('barcode')}
          >
            <Barcode size={16} strokeWidth={2.2} />
            Barcode
          </button>
        </div>

        <div className="qr-panel" role="tabpanel" aria-label={tab === 'qr' ? 'QR Code' : 'Barcode'}>
          {tab === 'qr' ? (
            <>
              <div className="qr-code-box">
                <QRCodeSVG
                  value={memberValue || 'MEMBER-POINTLAB'}
                  size={220}
                  level="M"
                  includeMargin
                  bgColor="#ffffff"
                  fgColor="#1E293B"
                />
              </div>
              <p className="qr-value" title={memberValue}>
                {memberValue || 'MEMBER-POINTLAB'}
              </p>
              <p className="qr-hint">
                Tunjukkan kode QR ini ke kasir atau scan dengan kamera untuk mengumpulkan poin.
              </p>
            </>
          ) : (
            <>
              <div className="qr-barcode-box">
                <svg ref={barcodeRef} className="qr-barcode" role="img" aria-label="Barcode member" />
              </div>
              <p className="qr-value" title={memberValue}>
                {memberValue || 'MEMBER-POINTLAB'}
              </p>
              <p className="qr-hint">
                Barcode 1D ini terbaca oleh mesin pembaca kasir sebagai identitas member.
              </p>
            </>
          )}
        </div>

        <div className="qr-footer">
          <button type="button" className="qr-btn-primary" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default QRMemberModal;