import { useEffect, useState, useRef, useCallback } from 'react';
import { X, Save, Camera, Scan, Check, RefreshCw } from 'lucide-react';
import { useZXingScanner } from '../hooks/useZXingScanner';

// ─── Inline camera scanner inside modal using ZXing ──────────────────────────────
function InlineBarcodeScanner({ onDetected, onClose }) {
  const [detected, setDetected] = useState('');
  const lastCodeRef = useRef('');

  const handleBarcodeDetected = useCallback((code) => {
    if (code && code !== lastCodeRef.current && code.length >= 6) {
      lastCodeRef.current = code;
      setDetected(code);
    }
  }, []);

  const { videoRef, error, isScanning } = useZXingScanner(handleBarcodeDetected, !detected);

  const handleRescan = () => {
    setDetected('');
    lastCodeRef.current = '';
  };

  return (
    <div style={{
      background: '#000', borderRadius: '12px', overflow: 'hidden',
      position: 'relative', marginBottom: '12px'
    }}>
      {/* Close button */}
      <button onClick={onClose} style={{
        position: 'absolute', top: '8px', right: '8px', zIndex: 10,
        width: '28px', height: '28px', borderRadius: '50%',
        background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.3)',
        color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <X size={14} />
      </button>

      {/* Starting */}
      {isScanning && !error && !detected && (
        <div style={{
          height: '180px', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.7)'
        }}>
          <Camera size={32} style={{ marginBottom: '8px', opacity: 0.6 }} />
          <p style={{ fontSize: '0.85rem' }}>Đang khởi động camera...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          height: '140px', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '16px', textAlign: 'center'
        }}>
          <p style={{ color: '#ff8a80', fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'pre-line' }}>
            ⚠️ {error}
          </p>
        </div>
      )}

      {/* Video */}
      {!error && (
        <div style={{ position: 'relative' }}>
          <video
            ref={videoRef} autoPlay playsInline muted
            style={{
              width: '100%', maxHeight: '200px', objectFit: 'cover', display: 'block',
              opacity: detected ? 0.4 : 1, transition: 'opacity 0.3s'
            }}
          />


          {/* Scan frame (only when not detected) */}
          {!detected && isScanning && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              pointerEvents: 'none'
            }}>
              <div style={{ position: 'relative', width: '220px', height: '80px' }}>
                {[['top','left'],['top','right'],['bottom','left'],['bottom','right']].map(([v,h]) => (
                  <div key={`${v}${h}`} style={{
                    position: 'absolute', [v]: 0, [h]: 0, width: '18px', height: '18px',
                    borderTop: v==='top' ? '3px solid #ff9800' : 'none',
                    borderBottom: v==='bottom' ? '3px solid #ff9800' : 'none',
                    borderLeft: h==='left' ? '3px solid #ff9800' : 'none',
                    borderRight: h==='right' ? '3px solid #ff9800' : 'none',
                  }} />
                ))}
                {/* Animated scan line */}
                <div style={{
                  position: 'absolute', left: 0, right: 0, height: '2px',
                  background: 'rgba(255,152,0,0.85)',
                  animation: 'scanLine 1.5s ease-in-out infinite'
                }} />
              </div>
              <p style={{
                position: 'absolute', bottom: '8px', left: 0, right: 0,
                textAlign: 'center', color: 'rgba(255,255,255,0.8)',
                fontSize: '0.72rem', fontWeight: 500
              }}>
                Hướng camera vào mã vạch trên bao bì
              </p>
            </div>
          )}

          {/* Detected overlay */}
          {detected && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: '10px'
            }}>
              <div style={{
                width: '52px', height: '52px', borderRadius: '50%',
                background: '#2e7d32', display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Check size={28} color="white" />
              </div>
              <p style={{ color: 'white', fontWeight: 700, fontSize: '0.95rem' }}>
                Đã quét: <span style={{ fontFamily: 'monospace', color: '#ffcc80' }}>{detected}</span>
              </p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => onDetected(detected)} style={{
                  padding: '8px 20px', borderRadius: '20px',
                  background: 'linear-gradient(135deg,#e65100,#ff9800)',
                  color: 'white', fontWeight: 700, fontSize: '0.88rem',
                  border: 'none', cursor: 'pointer'
                }}>
                  ✅ Dùng mã này
                </button>
                <button onClick={handleRescan} style={{
                  padding: '8px 14px', borderRadius: '20px',
                  background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)',
                  color: 'white', fontWeight: 600, fontSize: '0.85rem',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px'
                }}>
                  <RefreshCw size={13} /> Quét lại
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Inject scan animation once
if (!document.getElementById('scan-line-style')) {
  const el = document.createElement('style');
  el.id = 'scan-line-style';
  el.textContent = `@keyframes scanLine { 0%{top:10%} 50%{top:80%} 100%{top:10%} }`;
  document.head.appendChild(el);
}

// ─── ProductModal ─────────────────────────────────────────────────────────────
export default function ProductModal(props) {
  const { editingProduct, formData, onChange, onSave, onClose } = props;
  const [showScanner, setShowScanner] = useState(props.autoScan || false);
  const [barcodeFlash, setBarcodeFlash] = useState(false);

  useEffect(() => {
    if (props.autoScan) setShowScanner(true);
  }, [props.autoScan]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const isEditing = !!editingProduct;

  const handleBarcodeDetected = useCallback((code) => {
    onChange({ ...formData, barcode: code });
    setShowScanner(false);
    setBarcodeFlash(true);
    setTimeout(() => setBarcodeFlash(false), 1200);
  }, [formData, onChange]);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '480px' }}>
        {/* Header */}
        <div className="modal-header">
          <h2>{isEditing ? '✏️ Chỉnh Sửa Sản Phẩm' : '➕ Thêm Sản Phẩm Mới'}</h2>
          <button className="modal-close" onClick={onClose} id="modal-close-btn">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">

          {/* ── Scan camera section (collapsible) ── */}
          {showScanner && (
            <div>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginBottom: '8px'
              }}>
                <p style={{
                  fontWeight: 700, fontSize: '0.85rem', color: '#2e7d32',
                  display: 'flex', alignItems: 'center', gap: '6px'
                }}>
                  <Scan size={15} /> Quét mã để điền tự động
                </p>
              </div>
              <InlineBarcodeScanner
                onDetected={handleBarcodeDetected}
                onClose={() => setShowScanner(false)}
              />
            </div>
          )}

          {/* Tên */}
          <div>
            <label style={labelStyle}>
              Tên sản phẩm <span style={{ color: '#c62828' }}>*</span>
            </label>
            <input
              className="input"
              placeholder="VD: Gạo Jasmine 5kg"
              value={formData.name}
              onChange={e => onChange({ ...formData, name: e.target.value })}
              id="modal-input-name"
              autoFocus={!isEditing && !showScanner}
            />
          </div>

          {/* Danh mục */}
          <div>
            <label style={labelStyle}>
              Danh mục <span style={{ color: '#c62828' }}>*</span>
            </label>
            <input
              className="input"
              placeholder="VD: Lương thực, Gia vị, Đồ uống..."
              value={formData.category}
              onChange={e => onChange({ ...formData, category: e.target.value })}
              id="modal-input-category"
            />
          </div>

          {/* Giá + Số lượng */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>
                Giá bán (đ) <span style={{ color: '#c62828' }}>*</span>
              </label>
              <input
                className="input"
                type="number"
                placeholder="VD: 85000"
                value={formData.price}
                onChange={e => onChange({ ...formData, price: e.target.value })}
                id="modal-input-price"
                min={0}
              />
            </div>
            <div>
              <label style={labelStyle}>
                Số lượng <span style={{ color: '#c62828' }}>*</span>
              </label>
              <input
                className="input"
                type="number"
                placeholder="VD: 50"
                value={formData.quantity}
                onChange={e => onChange({ ...formData, quantity: e.target.value })}
                id="modal-input-quantity"
                min={0}
              />
            </div>
          </div>

          {/* Barcode + scan button */}
          <div>
            <label style={labelStyle}>
              Mã Barcode <span style={{ color: '#c62828' }}>*</span>
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                className="input"
                placeholder="VD: 8934844300001"
                value={formData.barcode}
                onChange={e => onChange({ ...formData, barcode: e.target.value })}
                id="modal-input-barcode"
                style={{
                  flex: 1,
                  fontFamily: "'Courier New', monospace",
                  fontWeight: formData.barcode ? 700 : 400,
                  fontSize: formData.barcode ? '1.05rem' : '0.95rem',
                  background: barcodeFlash ? '#e8f5e9' : 'white',
                  borderColor: barcodeFlash ? '#66bb6a' : undefined,
                  transition: 'background 0.4s, border-color 0.4s'
                }}
              />
              <button
                type="button"
                onClick={() => setShowScanner(v => !v)}
                id="modal-scan-barcode-btn"
                title="Quét mã barcode bằng camera"
                style={{
                  padding: '0 14px',
                  borderRadius: '10px',
                  border: `2px solid ${showScanner ? '#2e7d32' : '#ffcc80'}`,
                  background: showScanner
                    ? 'linear-gradient(135deg,#2e7d32,#388e3c)'
                    : 'linear-gradient(135deg,#fff3e0,#ffe0b2)',
                  color: showScanner ? 'white' : '#e65100',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '6px',
                  fontWeight: 700, fontSize: '0.82rem',
                  transition: 'all 0.2s', whiteSpace: 'nowrap', flexShrink: 0
                }}
              >
                {showScanner ? <X size={15} /> : <Camera size={15} />}
                {showScanner ? 'Đóng' : 'Quét'}
              </button>
            </div>

            {barcodeFlash && (
              <p style={{
                fontSize: '0.78rem', color: '#2e7d32', fontWeight: 600,
                marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px'
              }}>
                <Check size={13} /> Đã điền mã barcode từ camera!
              </p>
            )}
            {!barcodeFlash && (
              <p style={{ fontSize: '0.75rem', color: '#9e9e9e', marginTop: '4px' }}>
                Nhập tay hoặc nhấn <strong>Quét</strong> để dùng camera điền tự động
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose} id="modal-cancel-btn">
            Hủy
          </button>
          <button className="btn btn-primary" onClick={onSave} id="modal-save-btn">
            <Save size={18} />
            {isEditing ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
          </button>
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: 600,
  color: '#616161',
  marginBottom: '6px',
  textTransform: 'uppercase',
  letterSpacing: '0.3px'
};
