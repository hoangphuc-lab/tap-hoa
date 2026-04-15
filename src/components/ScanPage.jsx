import { useState, useCallback } from 'react';
import { Camera, Scan, Check, X, ShoppingCart, Search, Edit3 } from 'lucide-react';
import { useZXingScanner } from '../hooks/useZXingScanner';

export default function ScanPage({ products, onAddToCart, onEdit }) {
  const [cameraActive, setCameraActive] = useState(false);
  const [scannedProduct, setScannedProduct] = useState(null);
  const [scanMessage, setScanMessage] = useState('');
  const [manualInput, setManualInput] = useState('');

  // Callback khi phát hiện mã vạch
  const handleBarcodeDetected = useCallback((barcode) => {
    console.log('Detected barcode:', barcode);

    // Tìm sản phẩm với nhiều cách khớp
    const p = products.find(prod => {
      // Khớp chính xác
      if (prod.barcode === barcode) return true;
      // Khớp chứa mã
      if (prod.barcode.includes(barcode)) return true;
      // Khớp nếu mã sản phẩm chứa trong mã đọc được
      if (barcode.includes(prod.barcode)) return true;
      return false;
    });

    if (p) {
      setScannedProduct(p);
      setScanMessage(`✅ Đã tìm thấy: ${barcode}`);
      setTimeout(() => setScanMessage(''), 3000);
    } else {
      setScanMessage(`⚠️ Không tìm thấy sản phẩm với mã: ${barcode}`);
      setTimeout(() => setScanMessage(''), 3000);
    }
  }, [products]);

  // Sử dụng hook ZXing
  const { videoRef, error: cameraError, isScanning } = useZXingScanner(
    handleBarcodeDetected,
    cameraActive
  );

  const handleManualSearch = () => {
    const q = manualInput.trim();
    if (!q) return;

    const p = products.find(prod =>
      prod.barcode.includes(q) ||
      prod.name.toLowerCase().includes(q.toLowerCase())
    );

    if (p) {
      setScannedProduct(p);
      setManualInput('');
      setScanMessage('');
    } else {
      setScanMessage('❌ Không tìm thấy sản phẩm!');
      setTimeout(() => setScanMessage(''), 2000);
    }
  };

  const handleCloseCamera = () => {
    setCameraActive(false);
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2 className="page-title">🔍 Kiểm Tra Thông Tin</h2>
      </div>

      <div className="scan-layout">
        {/* Tra cứu */}
        <div>
          <div className="card" style={{ marginBottom: '16px' }}>
            <div className="card-header">
              <Camera size={18} style={{ color: '#e65100' }} />
              <h3 style={{ fontSize: '1rem' }}>Sử Dụng Camera</h3>
            </div>
            <div className="card-body">
              {!cameraActive ? (
                <div style={{
                  padding: '40px 20px', textAlign: 'center', background: '#fff8f0',
                  borderRadius: '16px', border: '2px dashed #ffe0b2'
                }}>
                  <Scan size={48} style={{ color: '#ffb74d', marginBottom: '16px', opacity: 0.6 }} />
                  <p style={{ fontWeight: 600, color: '#e65100', marginBottom: '8px' }}>
                    Quét barcode để xem giá & tồn kho nhanh
                  </p>
                  <p style={{ fontSize: '0.8rem', color: '#9e9e9e', marginBottom: '16px' }}>
                    Hỗ trợ: EAN-13, EAN-8, UPC-A, Code 128
                  </p>
                  <button
                    className="btn btn-primary btn-block btn-lg"
                    onClick={() => setCameraActive(true)}
                  >
                    <Camera size={20} /> Bật Camera
                  </button>
                </div>
              ) : (
                <div>
                  <div style={{
                    position: 'relative',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    background: '#000',
                    aspectRatio: '4/3'
                  }}>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />

                    {/* Overlay khung quét */}
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      pointerEvents: 'none'
                    }}>
                      <div style={{
                        width: '260px',
                        height: '120px',
                        border: '3px solid #ff9800',
                        borderRadius: '8px',
                        position: 'relative',
                        background: 'rgba(255, 152, 0, 0.05)'
                      }}>
                        {/* Góc khung */}
                        <div style={{ position: 'absolute', top: -2, left: -2, width: 20, height: 20, borderTop: '4px solid #ff5722', borderLeft: '4px solid #ff5722' }} />
                        <div style={{ position: 'absolute', top: -2, right: -2, width: 20, height: 20, borderTop: '4px solid #ff5722', borderRight: '4px solid #ff5722' }} />
                        <div style={{ position: 'absolute', bottom: -2, left: -2, width: 20, height: 20, borderBottom: '4px solid #ff5722', borderLeft: '4px solid #ff5722' }} />
                        <div style={{ position: 'absolute', bottom: -2, right: -2, width: 20, height: 20, borderBottom: '4px solid #ff5722', borderRight: '4px solid #ff5722' }} />

                        {/* Đường scan */}
                        {isScanning && (
                          <div style={{
                            position: 'absolute',
                            left: 0,
                            right: 0,
                            height: 2,
                            background: '#ff5722',
                            animation: 'scanMove 2s linear infinite',
                            boxShadow: '0 0 8px #ff5722'
                          }} />
                        )}
                      </div>
                    </div>

                    {/* Trạng thái */}
                    <div style={{
                      position: 'absolute',
                      bottom: 10,
                      left: 0,
                      right: 0,
                      textAlign: 'center',
                      color: 'white',
                      fontSize: '0.8rem',
                      textShadow: '0 1px 2px rgba(0,0,0,0.8)'
                    }}>
                      {isScanning ? '🔍 Đang quét...' : '⚠️ Không thể quét'}
                    </div>
                  </div>

                  {cameraError && (
                    <p style={{
                      marginTop: '10px',
                      fontSize: '0.85rem',
                      color: '#c62828',
                      fontWeight: 600,
                      padding: '10px',
                      background: '#ffebee',
                      borderRadius: '8px'
                    }}>
                      {cameraError}
                    </p>
                  )}

                  <button
                    className="btn btn-danger btn-block"
                    style={{ marginTop: '12px' }}
                    onClick={handleCloseCamera}
                  >
                    <X size={18} /> Đóng Camera
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <Search size={18} style={{ color: '#e65100' }} />
              <h3 style={{ fontSize: '1rem' }}>Tìm Kiếm Thủ Công</h3>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  className="input"
                  placeholder="Mã vạch hoặc tên..."
                  value={manualInput}
                  onChange={e => setManualInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleManualSearch()}
                />
                <button className="btn btn-primary" onClick={handleManualSearch}>Tìm</button>
              </div>
              {scanMessage && (
                <p style={{
                  marginTop: '10px',
                  fontSize: '0.85rem',
                  color: scanMessage.includes('✅') ? '#2e7d32' : '#c62828',
                  fontWeight: 600,
                  padding: '10px',
                  background: scanMessage.includes('✅') ? '#e8f5e9' : '#ffebee',
                  borderRadius: '8px'
                }}>
                  {scanMessage}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Kết quả */}
        <div>
          {scannedProduct ? (
            <div className="card animate-in" style={{
              background: 'linear-gradient(135deg, #ffffff, #fffdfa)',
              border: '2px solid #ffcc80',
              boxShadow: '0 8px 30px rgba(230,81,0,0.12)'
            }}>
              <div className="card-header" style={{ background: 'linear-gradient(135deg,#ffcc80,#ffa000)', color: 'white', border: 'none' }}>
                <Check size={20} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Kết Quả Tra Cứu</h3>
                <button
                  onClick={() => setScannedProduct(null)}
                  style={{
                    background: 'rgba(255,255,255,0.2)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '28px',
                    height: '28px',
                    color: 'white',
                    cursor: 'pointer',
                    marginLeft: 'auto'
                  }}
                >
                  <X size={16} />
                </button>
              </div>
              <div className="card-body" style={{ padding: '24px' }}>
                <p style={{
                  fontSize: '0.8rem',
                  color: '#9e9e9e',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Tên Sản Phẩm
                </p>
                <h2 style={{
                  fontSize: '1.8rem',
                  fontWeight: 900,
                  color: '#212121',
                  marginBottom: '20px',
                  lineHeight: 1.2
                }}>
                  {scannedProduct.name}
                </h2>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '16px',
                  marginBottom: '24px'
                }}>
                  <div style={{
                    background: '#fff3e0',
                    padding: '16px',
                    borderRadius: '16px',
                    border: '1px solid #ffe0b2'
                  }}>
                    <p style={{
                      fontSize: '0.75rem',
                      color: '#e65100',
                      fontWeight: 700,
                      marginBottom: '4px'
                    }}>
                      GIÁ BÁN
                    </p>
                    <p style={{
                      fontSize: '1.5rem',
                      fontWeight: 900,
                      color: '#e65100'
                    }}>
                      {scannedProduct.price.toLocaleString('vi-VN')}đ
                    </p>
                  </div>
                  <div style={{
                    background: scannedProduct.quantity < 10 ? '#ffebee' : '#e8f5e9',
                    padding: '16px',
                    borderRadius: '16px',
                    border: `1px solid ${scannedProduct.quantity < 10 ? '#ffcdd2' : '#c8e6c9'}`
                  }}>
                    <p style={{
                      fontSize: '0.75rem',
                      color: scannedProduct.quantity < 10 ? '#c62828' : '#2e7d32',
                      fontWeight: 700,
                      marginBottom: '4px'
                    }}>
                      TỒN KHO
                    </p>
                    <p style={{
                      fontSize: '1.5rem',
                      fontWeight: 900,
                      color: scannedProduct.quantity < 10 ? '#c62828' : '#2e7d32'
                    }}>
                      {scannedProduct.quantity} cái
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    className="btn btn-primary btn-block btn-lg"
                    style={{ height: '54px', fontSize: '1.05rem', fontWeight: 800 }}
                    onClick={() => {
                      onAddToCart(scannedProduct);
                      setScanMessage('✅ Đã thêm vào giỏ hàng!');
                      setTimeout(() => setScanMessage(''), 2000);
                    }}
                  >
                    <ShoppingCart size={20} /> Thêm Vào Giỏ
                  </button>
                  <button
                    className="btn btn-ghost btn-block"
                    onClick={() => onEdit(scannedProduct)}
                  >
                    <Edit3 size={18} /> Chỉnh Sửa Thông Tin
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div style={{
              height: '100%',
              minHeight: '300px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#bdbdbd',
              background: '#fafafa',
              borderRadius: '20px',
              border: '2px dashed #e0e0e0',
              padding: '30px',
              textAlign: 'center'
            }}>
              <Search size={64} style={{ opacity: 0.1, marginBottom: '16px' }} />
              <p style={{ fontSize: '1.1rem', fontWeight: 700 }}>Chưa Có Sản Phẩm Được Chọn</p>
              <p style={{ fontSize: '0.9rem', marginTop: '8px' }}>
                Quét mã hoặc nhập mã vạch để tra cứu nhanh thông tin sản phẩm và tồn kho.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* CSS Animation */}
      <style>{`
        @keyframes scanMove {
          0% { top: 0; }
          50% { top: 100%; }
          100% { top: 0; }
        }
      `}</style>
    </div>
  );
}
