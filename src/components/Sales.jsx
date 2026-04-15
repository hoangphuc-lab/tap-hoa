import { useState, useRef, useEffect, useCallback } from 'react';
import { ShoppingCart, Search, Trash2, CreditCard, Package, Scan, Camera, X, Plus, Check, Edit3 } from 'lucide-react';
import { useZXingScanner } from '../hooks/useZXingScanner';

// ─────────────────────────────────────────────
// Legacy barcode scanner hook (camera loop) - Kept for reference
// ─────────────────────────────────────────────
function useBarcodeCamera(onDetected, active) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const [error, setError] = useState('');

  const stop = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!active) { stop(); return; }
    let cancelled = false;

    const startCamera = async () => {
      try {
        // Try to find the best back camera
        let videoConstraints = {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        };

        // Enumerate devices for better camera selection
        if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(d => d.kind === 'videoinput');
            const backCamera = videoDevices.find(d =>
              d.label.toLowerCase().includes('back') ||
              d.label.toLowerCase().includes('rear') ||
              d.label.toLowerCase().includes('environment')
            );
            if (backCamera) {
              videoConstraints = {
                deviceId: { exact: backCamera.deviceId },
                width: { ideal: 1280 },
                height: { ideal: 720 }
              };
            }
          } catch {
            console.log('Could not enumerate devices, using default');
          }
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false
        });

        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            if (!cancelled) {
              videoRef.current.play().then(() => startLoop()).catch(() => startLoop());
            }
          };
        }
      } catch (err) {
        console.error('Camera error:', err);
        if (!cancelled) {
          let msg = 'Không thể truy cập camera.';
          if (err.name === 'NotAllowedError') msg = 'Quyền bị từ chối. Hãy bật lại trong cài đặt trình duyệt!';
          else if (err.name === 'SecurityError') msg = 'Lỗi bảo mật (HTTPS). Hãy thử Cách 1 đã hướng dẫn!';
          else if (err.name === 'NotFoundError') msg = 'Không tìm thấy camera.';
          else if (err.name === 'NotReadableError') msg = 'Camera đang được sử dụng bởi ứng dụng khác.';
          else if (err.name === 'OverconstrainedError') {
            // Try with simpler constraints
            try {
              const simpleStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
              if (cancelled) { simpleStream.getTracks().forEach(t => t.stop()); return; }
              streamRef.current = simpleStream;
              if (videoRef.current) {
                videoRef.current.srcObject = simpleStream;
                videoRef.current.onloadedmetadata = () => { if (!cancelled) startLoop(); };
              }
              return;
            } catch {
              msg = 'Không thể truy cập camera với bất kỳ cấu hình nào.';
            }
          }
          setError(msg);
        }
      }
    };

    const startLoop = () => {
      const loop = () => {
        if (cancelled || !videoRef.current || !canvasRef.current) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          const ctx = canvas.getContext('2d');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const result = detectBarcode(imageData);
          if (result) onDetected(result);
        }
        timerRef.current = setTimeout(loop, 400);
      };
      loop();
    };

    startCamera();
    return () => { cancelled = true; stop(); };
  }, [active, stop, onDetected]);

  return { videoRef, canvasRef, error };
}

function detectBarcode(imageData) {
  const { data, width, height } = imageData;
  const gray = new Uint8Array(data.length / 4);

  // Convert to grayscale with better contrast
  for (let i = 0, j = 0; i < data.length; i += 4, j++) {
    gray[j] = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
  }

  // Try multiple scan lines at different heights
  const scanLines = [0.25, 0.35, 0.45, 0.5, 0.55, 0.65, 0.75];

  for (const ratio of scanLines) {
    const y = Math.floor(height * ratio);
    if (y >= height) continue;

    // Adaptive threshold based on local contrast
    let minVal = 255, maxVal = 0;
    for (let x = 0; x < width; x++) {
      const val = gray[y * width + x];
      minVal = Math.min(minVal, val);
      maxVal = Math.max(maxVal, val);
    }
    const threshold = (minVal + maxVal) / 2;

    // Skip low contrast lines
    if (maxVal - minVal < 30) continue;

    let transitions = 0, last = 0, barcode = '';
    const minBarWidth = Math.max(2, Math.floor(width / 400));
    let lastTransitionX = 0;

    for (let x = 0; x < width; x++) {
      const val = gray[y * width + x] > threshold ? 1 : 0;
      if (val !== last) {
        if (x - lastTransitionX >= minBarWidth) {
          transitions++;
          barcode += val;
          lastTransitionX = x;
        }
        last = val;
      }
    }

    // EAN-13 has 95 modules
    if (transitions >= 30 && transitions <= 100) {
      const cleanBarcode = barcode.replace(/\D/g, '').substring(0, 13);
      if (cleanBarcode.length >= 8) {
        return cleanBarcode;
      }
    }
  }
  return null;
}

// ─────────────────────────────────────────────
// ScanBar — dải quét nằm trên cùng trang Bán Hàng
// ─────────────────────────────────────────────
function ScanBar({ products, onAddToCart }) {
  const [mode, setMode] = useState('closed');   // 'closed' | 'manual' | 'camera'
  const [inputVal, setInputVal] = useState('');
  const [found, setFound] = useState(null);      // product found
  const [notFound, setNotFound] = useState(false);
  const [customPrice, setCustomPrice] = useState('');
  const [customQty, setCustomQty] = useState('1');
  const [flash, setFlash] = useState(false);
  const inputRef = useRef(null);
  const lastDetected = useRef('');

  const cameraActive = mode === 'camera';

  // Define selectProduct first
  const selectProduct = useCallback((product) => {
    setFound(product);
    setCustomPrice(String(product.price));
    setCustomQty('1');
    setNotFound(false);
    setFlash(true);
    setTimeout(() => setFlash(false), 600);
  }, []);

  // Camera scan callback (debounced) - defined after selectProduct
  const handleCameraDetect = useCallback((code) => {
    if (code === lastDetected.current) return;
    lastDetected.current = code;
    const product = products.find(p =>
      p.barcode === code ||
      p.barcode.includes(code) ||
      code.includes(p.barcode)
    );
    if (product) {
      selectProduct(product);
      // reset debounce after 3s
      setTimeout(() => { lastDetected.current = ''; }, 3000);
    }
  }, [products, selectProduct]);

  // Use ZXing scanner instead of legacy useBarcodeCamera
  const { videoRef, error: cameraError, isScanning } = useZXingScanner(handleCameraDetect, cameraActive);

  const handleManualSearch = () => {
    const q = inputVal.trim().toLowerCase();
    if (!q) return;
    const product = products.find(p =>
      p.barcode === inputVal.trim() ||
      p.barcode.includes(inputVal.trim()) ||
      p.name.toLowerCase().includes(q)
    );
    if (product) {
      selectProduct(product);
      setInputVal('');
    } else {
      setNotFound(true);
      setFound(null);
      setTimeout(() => setNotFound(false), 2000);
    }
  };

  const handleAddFound = () => {
    if (!found) return;
    const price = parseInt(customPrice) || found.price;
    const qty   = parseInt(customQty)   || 1;
    // Add `qty` times — or pass a custom override
    onAddToCart({ ...found, price }, qty);
    setFound(null);
    setInputVal('');
    if (mode === 'manual') inputRef.current?.focus();
  };

  const handleClose = () => {
    setMode('closed');
    setFound(null);
    setInputVal('');
    setNotFound(false);
  };

  const openManual = () => {
    setMode('manual');
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  return (
    <div style={{
      background: mode === 'closed'
        ? 'transparent'
        : 'linear-gradient(135deg,rgba(255,243,224,0.98),rgba(255,236,179,0.98))',
      borderRadius: '16px',
      border: mode !== 'closed' ? '2px solid #ffcc80' : '2px dashed #ffcc80',
      marginBottom: '20px',
      overflow: 'hidden',
      transition: 'all 0.3s ease',
      boxShadow: mode !== 'closed' ? '0 4px 20px rgba(230,81,0,0.15)' : 'none'
    }}>
      {/* ── Collapsed bar ── */}
      {mode === 'closed' && (
        <div style={{ display: 'flex', gap: '10px', padding: '14px 16px', alignItems: 'center' }}>
          <Scan size={20} style={{ color: '#e65100', flexShrink: 0 }} />
          <span style={{ fontWeight: 700, color: '#e65100', fontSize: '0.95rem', flex: 1 }}>
            Quét Mã Để Thêm Nhanh
          </span>
          <button className="btn btn-primary btn-sm" onClick={openManual} id="scan-manual-open" style={{ gap: '6px' }}>
            <Search size={14} /> Nhập Mã
          </button>
          <button className="btn btn-success btn-sm" onClick={() => setMode('camera')} id="scan-camera-open" style={{ gap: '6px' }}>
            <Camera size={14} /> Camera
          </button>
        </div>
      )}

      {/* ── Manual mode ── */}
      {mode === 'manual' && (
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Search size={16} style={{ color: '#e65100' }} />
              <span style={{ fontWeight: 700, color: '#e65100', fontSize: '0.95rem' }}>Nhập Mã / Tên Sản Phẩm</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-success btn-sm" onClick={() => setMode('camera')} style={{ gap: '5px' }}>
                <Camera size={13} /> Camera
              </button>
              <button style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: '#ffebee', color: '#c62828', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, cursor: 'pointer', border: 'none', transition: 'all 0.15s'
              }} onClick={handleClose} id="scan-close">
                <X size={14} />
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              ref={inputRef}
              className="input"
              placeholder="Nhập barcode (13 số) hoặc tên sản phẩm…"
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleManualSearch()}
              id="scan-bar-input"
              style={{ flex: 1 }}
            />
            <button className="btn btn-primary" onClick={handleManualSearch} id="scan-bar-search">
              Tìm
            </button>
          </div>

          {notFound && (
            <p style={{
              marginTop: '8px', fontSize: '0.85rem', color: '#c62828', fontWeight: 600,
              padding: '8px 12px', background: '#ffebee', borderRadius: '8px'
            }}>
              ❌ Không tìm thấy sản phẩm. Thử lại!
            </p>
          )}
        </div>
      )}

      {/* ── Camera mode ── */}
      {mode === 'camera' && (
        <div style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Camera size={16} style={{ color: '#2e7d32' }} />
              <span style={{ fontWeight: 700, color: '#2e7d32', fontSize: '0.95rem' }}>Quét Mã Barcode</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-primary btn-sm" onClick={openManual} style={{ gap: '5px' }}>
                <Search size={13} /> Nhập Tay
              </button>
              <button style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: '#ffebee', color: '#c62828', display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', border: 'none'
              }} onClick={handleClose}>
                <X size={14} />
              </button>
            </div>
          </div>

          {cameraError ? (
            <p style={{ color: '#c62828', fontSize: '0.85rem', fontWeight: 600, padding: '10px', background: '#ffebee', borderRadius: '8px' }}>
              ⚠️ {cameraError}
            </p>
          ) : (
            <div style={{
              position: 'relative', borderRadius: '12px', overflow: 'hidden',
              background: '#000', aspectRatio: '16/8', maxHeight: '220px'
            }}>
              <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />

              {/* Scan status indicator */}
              <div style={{
                position: 'absolute',
                top: 10,
                left: 0,
                right: 0,
                textAlign: 'center',
                color: 'white',
                fontSize: '0.8rem',
                textShadow: '0 1px 2px rgba(0,0,0,0.8)',
                zIndex: 10
              }}>
                {isScanning ? '🔍 Đang quét...' : '⚠️ Không thể quét'}
              </div>

              {/* Scan frame */}
              <div style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                pointerEvents: 'none'
              }}>
                <div style={{
                  width: '200px', height: '80px', position: 'relative'
                }}>
                  {/* Corner markers */}
                  {[['top','left'],['top','right'],['bottom','left'],['bottom','right']].map(([v,h]) => (
                    <div key={`${v}${h}`} style={{
                      position: 'absolute', [v]: 0, [h]: 0,
                      width: '20px', height: '20px',
                      borderTop: v === 'top' ? '3px solid #ff9800' : 'none',
                      borderBottom: v === 'bottom' ? '3px solid #ff9800' : 'none',
                      borderLeft: h === 'left' ? '3px solid #ff9800' : 'none',
                      borderRight: h === 'right' ? '3px solid #ff9800' : 'none',
                    }} />
                  ))}
                  {/* Scan line animation */}
                  <div style={{
                    position: 'absolute', left: 0, right: 0, height: '2px',
                    background: 'rgba(255,152,0,0.8)',
                    animation: 'scanLine 1.5s ease-in-out infinite',
                    top: '50%'
                  }} />
                </div>
              </div>
              {/* Info overlay */}
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0,
                background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
                padding: '12px 10px 8px',
                textAlign: 'center', color: 'rgba(255,255,255,0.85)', fontSize: '0.75rem', fontWeight: 500
              }}>
                Hướng camera vào mã vạch • Giữ thẳng 5–15cm
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Found product panel ── */}
      {found && (
        <div style={{
          margin: '0 14px 14px',
          background: flash ? '#e8f5e9' : 'white',
          borderRadius: '14px',
          border: `2px solid ${flash ? '#a5d6a7' : '#ffcc80'}`,
          overflow: 'hidden',
          transition: 'background 0.3s, border-color 0.3s',
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
        }}>
          {/* Product header */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 14px',
            background: 'linear-gradient(135deg,#e65100,#ff9800)',
            color: 'white'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Check size={18} />
              <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>Tìm thấy sản phẩm!</span>
            </div>
            <button onClick={() => setFound(null)} style={{
              background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%',
              width: '26px', height: '26px', cursor: 'pointer', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <X size={14} />
            </button>
          </div>

          <div style={{ padding: '14px' }}>
            {/* Product info */}
            <div style={{ marginBottom: '12px' }}>
              <p style={{ fontWeight: 800, fontSize: '1.05rem', color: '#212121', marginBottom: '2px' }}>
                {found.name}
              </p>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{
                  fontSize: '0.75rem', background: '#fff3e0', color: '#e65100',
                  padding: '2px 8px', borderRadius: '10px', fontWeight: 600
                }}>{found.category}</span>
                <span style={{ fontSize: '0.78rem', color: '#9e9e9e', fontFamily: 'monospace' }}>
                  📦 {found.barcode}
                </span>
                <span style={{
                  fontSize: '0.75rem', fontWeight: 600,
                  color: found.quantity < 10 ? '#c62828' : '#2e7d32',
                  background: found.quantity < 10 ? '#ffebee' : '#e8f5e9',
                  padding: '2px 8px', borderRadius: '10px',
                  border: `1px solid ${found.quantity < 10 ? '#ef9a9a' : '#a5d6a7'}`
                }}>
                  Còn: {found.quantity} cái
                </span>
              </div>
            </div>

            {/* Editable price + qty */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              <div>
                <label style={labelStyle}>
                  <Edit3 size={12} style={{ display: 'inline', marginRight: '4px' }} />
                  Giá Bán (đ)
                </label>
                <input
                  className="input"
                  type="number"
                  value={customPrice}
                  onChange={e => setCustomPrice(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddFound()}
                  id="scan-custom-price"
                  style={{
                    fontWeight: 800, fontSize: '1.05rem', color: '#e65100',
                    background: '#fff8f0', borderColor: '#ffcc80'
                  }}
                  min={0}
                />
                {customPrice && parseInt(customPrice) !== found.price && (
                  <p style={{ fontSize: '0.72rem', color: '#9e9e9e', marginTop: '3px' }}>
                    Gốc: {found.price.toLocaleString('vi-VN')}đ
                    &nbsp;
                    <button
                      onClick={() => setCustomPrice(String(found.price))}
                      style={{
                        color: '#e65100', background: 'none', border: 'none',
                        cursor: 'pointer', textDecoration: 'underline', fontSize: '0.72rem'
                      }}
                    >Khôi phục</button>
                  </p>
                )}
              </div>
              <div>
                <label style={labelStyle}>Số Lượng</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    style={{
                      width: '36px', height: '36px', borderRadius: '50%', border: 'none',
                      background: '#ffebee', color: '#c62828', fontWeight: 800, fontSize: '1.2rem',
                      cursor: 'pointer', flexShrink: 0, transition: 'all 0.15s',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}
                    onClick={() => setCustomQty(q => String(Math.max(1, parseInt(q) - 1)))}
                  >−</button>
                  <input
                    className="input"
                    type="number"
                    value={customQty}
                    min={1}
                    max={found.quantity}
                    onChange={e => setCustomQty(e.target.value)}
                    style={{ textAlign: 'center', fontWeight: 800, fontSize: '1.1rem', padding: '8px 4px' }}
                    id="scan-custom-qty"
                  />
                  <button
                    style={{
                      width: '36px', height: '36px', borderRadius: '50%', border: 'none',
                      background: '#e8f5e9', color: '#2e7d32', fontWeight: 800, fontSize: '1.2rem',
                      cursor: 'pointer', flexShrink: 0, transition: 'all 0.15s',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}
                    onClick={() => setCustomQty(q => String(Math.min(found.quantity, parseInt(q) + 1)))}
                  >+</button>
                </div>
              </div>
            </div>

            {/* Subtotal + Add button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                flex: 1, background: '#fff3e0', borderRadius: '10px', padding: '10px 14px',
                border: '1px solid #ffcc80'
              }}>
                <p style={{ fontSize: '0.75rem', color: '#9e9e9e', fontWeight: 600, marginBottom: '2px' }}>
                  Thành tiền
                </p>
                <p style={{ fontSize: '1.3rem', fontWeight: 900, color: '#e65100', letterSpacing: '-0.5px' }}>
                  {((parseInt(customPrice) || found.price) * (parseInt(customQty) || 1)).toLocaleString('vi-VN')}đ
                </p>
              </div>
              <button
                className="btn btn-primary"
                style={{ padding: '14px 20px', fontSize: '1rem', fontWeight: 800, gap: '8px', flexShrink: 0 }}
                onClick={handleAddFound}
                id="scan-add-to-cart"
                disabled={found.quantity <= 0}
              >
                <ShoppingCart size={18} />
                Thêm Vào Giỏ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// CSS for scan line animation (inject once)
const scanLineCSS = `
@keyframes scanLine {
  0%   { top: 10%; }
  50%  { top: 85%; }
  100% { top: 10%; }
}
`;
if (!document.getElementById('scan-line-style')) {
  const el = document.createElement('style');
  el.id = 'scan-line-style';
  el.textContent = scanLineCSS;
  document.head.appendChild(el);
}

const labelStyle = {
  display: 'block', fontSize: '0.75rem', fontWeight: 700,
  color: '#757575', marginBottom: '5px',
  textTransform: 'uppercase', letterSpacing: '0.3px'
};

// ─────────────────────────────────────────────
// Main Sales page
// ─────────────────────────────────────────────
export default function Sales({ products, cart, onAddToCart, onUpdateQty, onCheckout }) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');

  const categories = [...new Set(products.map(p => p.category))].sort();
  const cartTotal  = cart.reduce((sum, item) => sum + item.price * item.cartQty, 0);

  // onAddToCart từ scan bar — truyền product có thể custom giá + qty một lần
  const handleScanAdd = (product, qty = 1) => {
    onAddToCart(product, qty);
  };


  const available = products
    .filter(p => p.quantity > 0)
    .filter(p => {
      const s = search.toLowerCase();
      return p.name.toLowerCase().includes(s) || p.barcode.includes(s) || p.category.toLowerCase().includes(s);
    })
    .filter(p => !filterCat || p.category === filterCat);

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2 className="page-title">🛒 Bán Hàng</h2>
        {cart.length > 0 && (
          <span style={{
            background: 'linear-gradient(135deg,#e65100,#ff9800)',
            color: 'white', padding: '6px 16px',
            borderRadius: '20px', fontSize: '0.85rem', fontWeight: 700
          }}>
            {cart.length} loại • {cartTotal.toLocaleString('vi-VN')}đ
          </span>
        )}
      </div>

      {/* ── Scan bar (new!) ── */}
      <ScanBar products={products} onAddToCart={handleScanAdd} />

      <div className="sales-layout">
        {/* Left - Available Products */}
        <div>
          {/* Search + filter */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
              <Search size={15} style={{
                position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
                color: '#9e9e9e'
              }} />
              <input className="input"
                style={{ paddingLeft: '36px', padding: '10px 10px 10px 36px' }}
                placeholder="Tìm sản phẩm..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                id="sales-search" />
            </div>
            <select className="input" style={{ width: 'auto', minWidth: '140px' }}
              value={filterCat} onChange={e => setFilterCat(e.target.value)} id="sales-filter-cat">
              <option value="">Tất cả</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Products grid */}
          <div className="card">
            <div className="card-header" style={{ padding: '14px 18px' }}>
              <Package size={18} style={{ color: '#f57c00' }} />
              <h3 style={{ fontSize: '1rem' }}>
                Sản Phẩm Có Sẵn &nbsp;
                <span style={{ color: '#9e9e9e', fontWeight: 400, fontSize: '0.85rem' }}>({available.length})</span>
              </h3>
            </div>
            <div className="card-body">
              {available.length === 0 && (
                <p style={{ textAlign: 'center', color: '#9e9e9e', padding: '24px', fontWeight: 500 }}>
                  Không có sản phẩm
                </p>
              )}
              <div className="available-products">
                {available.map(product => {
                  const inCart = cart.find(c => c.id === product.id);
                  return (
                    <button
                      key={product.id}
                      className="product-quick"
                      onClick={() => onAddToCart(product)}
                      id={`quick-add-${product.id}`}
                      style={inCart ? { borderColor: '#f57c00', background: '#fff3e0' } : {}}
                    >
                      <p className="product-quick-name">
                        {inCart && (
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            width: '18px', height: '18px', background: '#e65100', color: 'white',
                            borderRadius: '50%', fontSize: '0.7rem', fontWeight: 800, marginRight: '6px', flexShrink: 0
                          }}>{inCart.cartQty}</span>
                        )}
                        {product.name}
                      </p>
                      <p className="product-quick-price">{product.price.toLocaleString('vi-VN')}đ</p>
                      <p className="product-quick-stock">Còn: {product.quantity} cái</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right - Cart */}
        <div className="sticky-cart">
          <div className="card">
            <div className="card-header" style={{ background: 'linear-gradient(135deg,#fff3e0,#ffe0b2)' }}>
              <ShoppingCart size={18} style={{ color: '#e65100' }} />
              <h3 style={{ fontSize: '1rem' }}>Giỏ Hàng</h3>
            </div>
            <div className="card-body">
              {cart.length === 0 ? (
                <div className="cart-empty">
                  <ShoppingCart size={40} style={{ marginBottom: '10px', opacity: 0.3 }} />
                  <p>Chưa có sản phẩm nào</p>
                  <p style={{ fontSize: '0.8rem', marginTop: '6px' }}>
                    Quét mã hoặc nhấp vào sản phẩm để thêm
                  </p>
                </div>
              ) : (
                <>
                  <div className="cart-scroll" style={{ maxHeight: '340px', overflowY: 'auto' }}>
                    {cart.map(item => (
                      <div key={item.id} className="cart-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <p className="cart-item-name">{item.name}</p>
                          <button
                            onClick={() => onUpdateQty(item.id, 0)}
                            style={{
                              width: '22px', height: '22px', borderRadius: '50%',
                              background: '#ffebee', color: '#c62828', fontWeight: 800,
                              fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              flexShrink: 0, marginLeft: '8px', transition: 'all 0.15s', border: 'none', cursor: 'pointer'
                            }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>

                        <div className="cart-item-controls">
                          <button className="cart-qty-btn minus"
                            onClick={() => onUpdateQty(item.id, item.cartQty - 1)}
                            id={`cart-minus-${item.id}`}>−</button>
                          <span className="cart-qty-value">{item.cartQty}</span>
                          <button className="cart-qty-btn plus"
                            onClick={() => onUpdateQty(item.id, item.cartQty + 1)}
                            id={`cart-plus-${item.id}`}>+</button>
                          <span style={{ fontSize: '0.85rem', color: '#9e9e9e', marginLeft: 'auto' }}>
                            ×{item.price.toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                        <p className="cart-item-total">
                          = {(item.price * item.cartQty).toLocaleString('vi-VN')}đ
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="cart-total">
                    <span className="cart-total-label">Tổng cộng:</span>
                    <span className="cart-total-value">{cartTotal.toLocaleString('vi-VN')}đ</span>
                  </div>

                  <button className="btn btn-checkout btn-block" onClick={onCheckout} id="btn-checkout">
                    <CreditCard size={20} /> Thanh Toán
                  </button>

                  <button
                    className="btn btn-ghost btn-block btn-sm"
                    style={{ marginTop: '10px' }}
                    onClick={() => {
                      if (window.confirm('Xóa toàn bộ giỏ hàng?')) {
                        cart.forEach(item => onUpdateQty(item.id, 0));
                      }
                    }}
                    id="btn-clear-cart"
                  >
                    Xóa giỏ hàng
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
