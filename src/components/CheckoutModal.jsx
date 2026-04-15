import { useState, useEffect, useRef } from 'react';
import { X, User, Phone, CreditCard, ShoppingCart } from 'lucide-react';

/**
 * CheckoutModal — popup nhập thông tin khách hàng trước khi thanh toán
 * Props:
 *   cart        — array các item trong giỏ
 *   onConfirm   — fn({ customerPhone, customerName }) => void
 *   onClose     — fn() => void
 */
export default function CheckoutModal({ cart, onConfirm, onClose }) {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const phoneRef = useRef(null);

  const cartTotal = cart.reduce((s, i) => s + i.price * i.cartQty, 0);

  useEffect(() => {
    phoneRef.current?.focus();
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const validatePhone = (val) => {
    if (!val) return ''; // phone là tùy chọn
    const clean = val.replace(/\s/g, '');
    if (!/^(0|\+84)[0-9]{8,10}$/.test(clean)) return 'Số điện thoại không hợp lệ';
    return '';
  };

  const handlePhoneChange = (e) => {
    const val = e.target.value;
    setPhone(val);
    setPhoneError(validatePhone(val));
  };

  const [showPreview, setShowPreview] = useState(false);

  const handleConfirm = () => {
    const err = validatePhone(phone);
    if (err) { setPhoneError(err); return; }
    onConfirm({ customerPhone: phone.trim(), customerName: name.trim() });
  };

  const handleSkip = () => {
    onConfirm({ customerPhone: '', customerName: '' });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
        {/* Header */}
        <div className="modal-header" style={{
          background: 'linear-gradient(135deg,#fff3e0,#ffe0b2)',
          borderBottom: 'none',
          position: 'sticky', top: 0, zIndex: 10
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CreditCard size={22} style={{ color: '#e65100' }} />
            <h2 style={{ color: '#e65100' }}>Xác Nhận Thanh Toán</h2>
          </div>
          <button className="modal-close" onClick={onClose} id="checkout-close">
            <X size={20} />
          </button>
        </div>

        {/* Info & Receipt Mode Toggles */}
        <div style={{ display: 'flex', borderBottom: '1px solid #f0f0f0' }}>
          <button 
            onClick={() => setShowPreview(false)}
            style={{
              flex: 1, padding: '12px', border: 'none', background: !showPreview ? 'white' : '#fafafa',
              fontWeight: 700, color: !showPreview ? '#e65100' : '#9e9e9e',
              borderBottom: !showPreview ? '3px solid #e65100' : 'none', cursor: 'pointer'
            }}
          >
            📋 Thông Tin
          </button>
          <button 
            onClick={() => setShowPreview(true)}
            style={{
              flex: 1, padding: '12px', border: 'none', background: showPreview ? 'white' : '#fafafa',
              fontWeight: 700, color: showPreview ? '#e65100' : '#9e9e9e',
              borderBottom: showPreview ? '3px solid #e65100' : 'none', cursor: 'pointer'
            }}
          >
            📄 Xem Hóa Đơn
          </button>
        </div>

        {!showPreview ? (
          <>
            {/* Cart summary */}
            <div style={{ background: '#fafafa', padding: '14px 24px', borderBottom: '1px solid #f0f0f0' }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#9e9e9e', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                Tóm Tắt Đơn Hàng ({cart.length} sản phẩm)
              </p>
              <div style={{ maxHeight: '120px', overflowY: 'auto' }}>
                {cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', padding: '3px 0', color: '#424242' }}>
                    <span>{item.name} ×{item.cartQty}</span>
                    <span style={{ fontWeight: 600 }}>{(item.price * item.cartQty).toLocaleString('vi-VN')}đ</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', paddingTop: '10px', borderTop: '2px dashed #ffcc80' }}>
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Tổng cộng:</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#e65100', letterSpacing: '-0.5px' }}>
                  {cartTotal.toLocaleString('vi-VN')}đ
                </span>
              </div>
            </div>

            {/* Customer form */}
            <div className="modal-body">
              <p style={{ fontSize: '0.88rem', color: '#757575', fontWeight: 500 }}>
                Nhập thông tin khách hàng để tích điểm <em>(tùy chọn)</em>
              </p>

              <div>
                <label style={labelStyle}><Phone size={14} style={{ display: 'inline', marginRight: '6px' }} />Số Điện Thoại</label>
                <input ref={phoneRef} className="input" type="tel" placeholder="VD: 0901 234 567" value={phone} onChange={handlePhoneChange} 
                  onKeyDown={e => e.key === 'Enter' && handleConfirm()} id="checkout-phone" style={phoneError ? { borderColor: '#c62828' } : {}} />
                {phoneError && <p style={{ fontSize: '0.78rem', color: '#c62828', marginTop: '4px' }}>⚠️ {phoneError}</p>}
              </div>

              <div>
                <label style={labelStyle}><User size={14} style={{ display: 'inline', marginRight: '6px' }} />Tên Khách Hàng</label>
                <input className="input" type="text" placeholder="VD: Chị Lan, Anh Tuấn..." value={name} onChange={e => setName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleConfirm()} id="checkout-name" />
              </div>
            </div>
          </>
        ) : (
          <div style={{ padding: '20px' }}>
            <div className="receipt-preview printable-receipt">
              <div className="receipt-header">
                <h3 style={{ margin: 0 }}>CỬA HÀNG TẠP HÓA</h3>
                <p style={{ fontSize: '0.8rem', margin: '4px 0' }}>HÓA ĐƠN BÁN LẺ</p>
                <p style={{ fontSize: '0.7rem', opacity: 0.7 }}>{new Date().toLocaleString('vi-VN')}</p>
              </div>
              
              <div style={{ borderBottom: '1px solid #eee', marginBottom: '10px', paddingBottom: '5px' }}>
                <p style={{ fontSize: '0.8rem', margin: '2px 0' }}>Khách: {name || 'Vãng lai'}</p>
                <p style={{ fontSize: '0.8rem', margin: '2px 0' }}>SĐT: {phone || '—'}</p>
              </div>

              {cart.map(item => (
                <div key={item.id} className="receipt-row">
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0 }}>{item.name}</p>
                    <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.7 }}>
                      {item.cartQty} x {item.price.toLocaleString('vi-VN')}
                    </p>
                  </div>
                  <span style={{ alignSelf: 'flex-end' }}>
                    {(item.price * item.cartQty).toLocaleString('vi-VN')}
                  </span>
                </div>
              ))}

              <div className="receipt-total">
                <div className="receipt-row">
                  <span>TỔNG CỘNG:</span>
                  <span>{cartTotal.toLocaleString('vi-VN')}đ</span>
                </div>
              </div>

              <div className="receipt-footer">
                <p>Cảm ơn quý khách!</p>
                <p>Hẹn gặp lại!</p>
              </div>
            </div>
            
            <button 
              className="btn btn-ghost btn-block" 
              style={{ marginTop: '15px', background: '#ffe0b2', color: '#e65100', border: '1px solid #ffcc80' }}
              onClick={handlePrint}
            >
              🖨️ In Hóa Đơn Ngay
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="modal-footer" style={{ flexDirection: 'column', gap: '10px' }}>
          <button className="btn btn-checkout btn-block" onClick={handleConfirm} id="checkout-confirm">
            <CreditCard size={18} />
            Hoàn Tất Thanh Toán
          </button>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={handleSkip} id="checkout-skip">
              <ShoppingCart size={16} /> Bỏ qua lưu khách
            </button>
            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose} id="checkout-cancel">Hủy</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: 700,
  color: '#616161',
  marginBottom: '6px',
  textTransform: 'uppercase',
  letterSpacing: '0.3px'
};
