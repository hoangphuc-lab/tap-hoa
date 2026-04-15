import { useState, useEffect, useCallback } from 'react';
import { Home, Scan, Package, ShoppingCart, BarChart3, Cloud, CloudOff } from 'lucide-react';

import Dashboard from './components/Dashboard';
import Products from './components/Products';
import ScanPage from './components/ScanPage';
import Sales from './components/Sales';
import Reports from './components/Reports';
import ProductModal from './components/ProductModal';
import CheckoutModal from './components/CheckoutModal';

import { FIREBASE_CONFIG, USE_DEMO_MODE } from './firebaseConfig';
import { SAMPLE_PRODUCTS, SAMPLE_SALES } from './sampleData';

// ─────────────────────────────────────────────
//  LOCAL STORAGE helpers
// ─────────────────────────────────────────────
const LS_PRODUCTS = 'tapHoa_products';
const LS_SALES    = 'tapHoa_sales';
const DATA_VERSION = 'tapHoa_v2'; // tăng khi schema thay đổi

// Tự động xóa dữ liệu cũ khi schema thay đổi
if (!localStorage.getItem(DATA_VERSION)) {
  localStorage.removeItem(LS_PRODUCTS);
  localStorage.removeItem(LS_SALES);
  localStorage.setItem(DATA_VERSION, '1');
}

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function saveLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// ─────────────────────────────────────────────
//  Toast component (inline, lightweight)
// ─────────────────────────────────────────────
function Toast({ toasts }) {
  return (
    <div style={{
      position: 'fixed', bottom: '28px', left: '50%', transform: 'translateX(-50%)',
      display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 500,
      alignItems: 'center', pointerEvents: 'none'
    }}>
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
//  Main App
// ─────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState('dashboard');
  const [products, setProducts] = useState(() => loadLS(LS_PRODUCTS, SAMPLE_PRODUCTS));
  const [sales, setSales]       = useState(() => loadLS(LS_SALES, SAMPLE_SALES));
  const [cart, setCart]         = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);

  // Modal
  const [showModal, setShowModal]     = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData]       = useState(emptyForm());

  // Firebase / sync
  const [isOnline, setIsOnline]       = useState(navigator.onLine);
  const [syncStatus, setSyncStatus]   = useState('✅ Đồng bộ');

  // Toast
  const [toasts, setToasts] = useState([]);
  const [autoScan, setAutoScan] = useState(false);

  function emptyForm() {
    return { name: '', category: '', price: '', quantity: '', barcode: '' };
  }

  // ── Persist to localStorage whenever data changes ──
  useEffect(() => { saveLS(LS_PRODUCTS, products); }, [products]);
  useEffect(() => { saveLS(LS_SALES, sales); }, [sales]);

  // ── Online / offline ──
  useEffect(() => {
    const on  = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  // ── Firebase sync (only when not demo mode) ──
  const syncFirebase = useCallback(async (dataType, data) => {
    if (USE_DEMO_MODE) return;
    try {
      setSyncStatus('⏳ Đang lưu...');
      await fetch(`${FIREBASE_CONFIG.databaseURL}/${dataType}.json`, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      });
      setSyncStatus('✅ Đồng bộ');
    } catch {
      setSyncStatus('❌ Lỗi đồng bộ');
    }
  }, []);

  // ── Toast helper ──
  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2800);
  }, []);

  // ── Product CRUD ──
  const handleAddProduct = (shouldScan = false) => {
    setEditingProduct(null);
    setFormData(emptyForm());
    setAutoScan(shouldScan);
    setShowModal(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setFormData({ ...product, price: String(product.price), quantity: String(product.quantity) });
    setAutoScan(false);
    setShowModal(true);
  };

  const handleSaveProduct = () => {
    const { name, category, price, quantity, barcode } = formData;
    if (!name.trim() || !category.trim() || !price || !quantity || !barcode.trim()) {
      showToast('⚠️ Vui lòng điền đầy đủ thông tin!', 'error');
      return;
    }
    const parsed = { ...formData, price: parseInt(price), quantity: parseInt(quantity) };
    let updated;
    if (editingProduct) {
      updated = products.map(p => p.id === editingProduct.id ? { ...parsed, id: editingProduct.id } : p);
      showToast('✅ Đã cập nhật sản phẩm!');
    } else {
      updated = [...products, { ...parsed, id: Date.now() }];
      showToast('✅ Đã thêm sản phẩm mới!');
    }
    setProducts(updated);
    syncFirebase('products', updated);
    setShowModal(false);
  };

  const handleDeleteProduct = (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa sản phẩm này?')) return;
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    syncFirebase('products', updated);
    showToast('🗑️ Đã xóa sản phẩm');
  };

  // ── Cart ──
  const handleAddToCart = (product, qty = 1) => {
    if (product.quantity <= 0) {
      showToast('❌ Sản phẩm đã hết hàng!', 'error');
      return;
    }
    setCart(prev => {
      // Find existing by id — if price changed, treat as new entry (custom price)
      const existing = prev.find(c => c.id === product.id && c.price === product.price);
      if (existing) {
        const newQty = existing.cartQty + qty;
        if (newQty > product.quantity) {
          showToast('⚠️ Đã đạt số lượng tối đa!', 'error');
          return prev;
        }
        return prev.map(c =>
          (c.id === product.id && c.price === product.price)
            ? { ...c, cartQty: newQty }
            : c
        );
      }
      const addQty = Math.min(qty, product.quantity);
      return [...prev, { ...product, cartQty: addQty }];
    });
  };


  const handleUpdateQty = (id, qty) => {
    if (qty <= 0) {
      setCart(prev => prev.filter(c => c.id !== id));
    } else {
      const product = products.find(p => p.id === id);
      if (product && qty > product.quantity) {
        showToast('⚠️ Vượt số lượng tồn kho!', 'error');
        return;
      }
      setCart(prev => prev.map(c => c.id === id ? { ...c, cartQty: qty } : c));
    }
  };

  // Mở modal xác nhận thanh toán
  const handleCheckout = () => {
    if (cart.length === 0) { showToast('⚠️ Giỏ hàng trống!', 'error'); return; }
    setShowCheckout(true);
  };

  // Xác nhận thanh toán với thông tin khách hàng
  const handleConfirmCheckout = ({ customerPhone, customerName }) => {
    const today = new Date().toISOString().split('T')[0];
    const newSales = cart.map(item => ({
      id: Date.now() + Math.random(),
      date: today,
      productName: item.name,
      category: item.category || '',
      quantity: item.cartQty,
      amount: item.price * item.cartQty,
      customerPhone,
      customerName,
    }));
    const updatedSales = [...newSales, ...sales];
    setSales(updatedSales);

    const updatedProducts = products.map(p => {
      const ci = cart.find(c => c.id === p.id);
      return ci ? { ...p, quantity: Math.max(0, p.quantity - ci.cartQty) } : p;
    });
    setProducts(updatedProducts);

    syncFirebase('products', updatedProducts);
    syncFirebase('sales', updatedSales);

    const total = cart.reduce((s, c) => s + c.price * c.cartQty, 0);
    setCart([]);
    setShowCheckout(false);
    const who = customerName ? ` — ${customerName}` : customerPhone ? ` — ${customerPhone}` : '';
    showToast(`✅ Thanh toán thành công${who}! ${total.toLocaleString('vi-VN')}đ`);
  };

  // ── Nav config ──
  const navItems = [
    { id: 'dashboard', icon: <Home size={18} />, label: 'Dashboard' },
    { id: 'scan',      icon: <Scan size={18} />, label: 'Quét Mã' },
    { id: 'products',  icon: <Package size={18} />, label: 'Sản Phẩm' },
    { id: 'sales',     icon: <ShoppingCart size={18} />, label: `Bán Hàng`, badge: cart.length },
    { id: 'reports',   icon: <BarChart3 size={18} />, label: 'Báo Cáo' },
  ];

  return (
    <>
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <span className="header-brand-icon">🏪</span>
            <h1>Quản Lý Cửa Hàng</h1>
          </div>
          <div className="header-status">
            {USE_DEMO_MODE ? (
              <span className="status-badge">
                📱 Demo Mode
              </span>
            ) : (
              <span className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
                {isOnline ? <Cloud size={13} /> : <CloudOff size={13} />}
                {syncStatus}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ── Navigation ── */}
      <nav className="app-nav">
        <div className="nav-inner">
          {navItems.map(item => (
            <button
              key={item.id}
              className={`nav-btn ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
              id={`nav-${item.id}`}
            >
              {item.icon}
              {item.label}
              {item.badge > 0 && (
                <span className="nav-badge">{item.badge}</span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* ── Main content ── */}
      <main className="app-main">
        {page === 'dashboard' && <Dashboard products={products} sales={sales} />}
        {page === 'scan'      && (
          <ScanPage
            products={products}
            onAddToCart={handleAddToCart}
            onEdit={(p) => {
              handleEditProduct(p);
              setPage('products');
            }}
          />
        )}
        {page === 'products'  && (
          <Products
            products={products}
            onAdd={handleAddProduct}
            onEdit={handleEditProduct}
            onDelete={handleDeleteProduct}
          />
        )}
        {page === 'sales' && (
          <Sales
            products={products}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onCheckout={handleCheckout}
          />
        )}
        {page === 'reports' && <Reports products={products} sales={sales} />}
      </main>

      {/* ── Product modal ── */}
      {showModal && (
        <ProductModal
          editingProduct={editingProduct}
          formData={formData}
          autoScan={autoScan}
          onChange={setFormData}
          onSave={handleSaveProduct}
          onClose={() => { setShowModal(false); setAutoScan(false); }}
        />
      )}

      {/* ── Checkout modal ── */}
      {showCheckout && (
        <CheckoutModal
          cart={cart}
          onConfirm={handleConfirmCheckout}
          onClose={() => setShowCheckout(false)}
        />
      )}

      {/* ── Toasts ── */}
      <Toast toasts={toasts} />
    </>
  );
}
