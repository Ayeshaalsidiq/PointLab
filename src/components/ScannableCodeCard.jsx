import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import JsBarcode from 'jsbarcode';
import { QrCode, Barcode } from 'lucide-react';

const ScannableCodeCard = ({ value, defaultMode = 'qr' }) => {
  const [mode, setMode] = useState(defaultMode);
  const barcodeRef = useRef(null);
  const safeValue = String(value || '').trim() || 'POINTLAB-001';

  useEffect(() => {
    if (mode !== 'barcode' || !barcodeRef.current) return;
    try {
      JsBarcode(barcodeRef.current, safeValue, {
        format: 'CODE128',
        lineColor: '#000000',
        background: '#FFFFFF',
        width: 1.8,
        height: 64,
        displayValue: true,
        fontSize: 13,
        fontOptions: 'bold',
        margin: 4,
      });
    } catch (err) {
      console.warn('Gagal merender barcode CODE128:', err);
    }
  }, [mode, safeValue]);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
      {/* Toggle QR Code | Barcode */}
      <div
        role="tablist"
        aria-label="Pilih format kode"
        style={{
          display: 'inline-flex',
          background: '#E2E8F0',
          padding: '4px',
          borderRadius: '12px',
          gap: '4px',
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'qr'}
          onClick={() => setMode('qr')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            padding: '0.45rem 0.85rem',
            borderRadius: '9px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '0.75rem',
            fontWeight: 700,
            background: mode === 'qr' ? '#FFFFFF' : 'transparent',
            color: mode === 'qr' ? '#0F172A' : '#475569',
            boxShadow: mode === 'qr' ? '0 1px 3px rgba(0,0,0,0.12)' : 'none',
            transition: 'all 0.15s',
          }}
        >
          <QrCode size={14} />
          QR Code
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'barcode'}
          onClick={() => setMode('barcode')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            padding: '0.45rem 0.85rem',
            borderRadius: '9px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '0.75rem',
            fontWeight: 700,
            background: mode === 'barcode' ? '#FFFFFF' : 'transparent',
            color: mode === 'barcode' ? '#0F172A' : '#475569',
            boxShadow: mode === 'barcode' ? '0 1px 3px rgba(0,0,0,0.12)' : 'none',
            transition: 'all 0.15s',
          }}
        >
          <Barcode size={14} />
          Barcode
        </button>
      </div>

      {/* Area Scannable Putih Pekat (#FFFFFF) + Quiet Zone minimal 16px */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          padding: '16px',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '212px',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {mode === 'qr' ? (
          <>
            <QRCodeSVG
              value={safeValue}
              size={180}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#000000"
              includeMargin={false}
            />
            <span
              style={{
                marginTop: '0.75rem',
                fontSize: '0.8rem',
                fontWeight: 700,
                color: '#0F172A',
                fontFamily: 'monospace',
                letterSpacing: '1px',
              }}
            >
              {safeValue}
            </span>
          </>
        ) : (
          <div style={{ width: '100%', display: 'flex', justifyContent: 'center', overflowX: 'auto' }}>
            <svg ref={barcodeRef} style={{ maxWidth: '100%', height: 'auto' }} aria-label={`Barcode ${safeValue}`} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ScannableCodeCard;
