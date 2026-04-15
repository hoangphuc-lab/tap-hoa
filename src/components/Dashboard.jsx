import { TrendingUp, Package, ShoppingBag, Receipt } from 'lucide-react';

export default function Dashboard({ products, sales }) {
  const totalRevenue = sales.reduce((sum, s) => sum + s.amount, 0);
  const totalProducts = products.length;
  const totalQuantity = products.reduce((sum, p) => sum + p.quantity, 0);
  const totalTransactions = sales.length;

  const topProducts = [...products]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const recentSales = sales.slice(0, 6);

  return (
    <div className="animate-in">
      {/* Stats Grid */}
      <div className="stats-grid" style={{ marginBottom: '28px' }}>
        <div className="stat-card orange animate-in stagger-1">
          <div className="stat-card-content">
            <div>
              <p className="stat-label">Doanh Thu</p>
              <p className="stat-value orange">
                {totalRevenue >= 1000000
                  ? `${(totalRevenue / 1000000).toFixed(1)}M`
                  : `${(totalRevenue / 1000).toFixed(0)}K`}đ
              </p>
            </div>
            <div className="stat-icon orange">
              <TrendingUp size={28} />
            </div>
          </div>
        </div>

        <div className="stat-card amber animate-in stagger-2">
          <div className="stat-card-content">
            <div>
              <p className="stat-label">Sản Phẩm</p>
              <p className="stat-value amber">{totalProducts}</p>
            </div>
            <div className="stat-icon amber">
              <Package size={28} />
            </div>
          </div>
        </div>

        <div className="stat-card green animate-in stagger-3">
          <div className="stat-card-content">
            <div>
              <p className="stat-label">Tồn Kho</p>
              <p className="stat-value green">{totalQuantity}</p>
            </div>
            <div className="stat-icon green">
              <ShoppingBag size={28} />
            </div>
          </div>
        </div>

        <div className="stat-card red animate-in stagger-4">
          <div className="stat-card-content">
            <div>
              <p className="stat-label">Giao Dịch</p>
              <p className="stat-value red">{totalTransactions}</p>
            </div>
            <div className="stat-icon red">
              <Receipt size={28} />
            </div>
          </div>
        </div>
      </div>

      {/* Tables */}
      <div className="section-grid">
        {/* Top Products */}
        <div className="card animate-in stagger-2">
          <div className="card-header">
            <span style={{ fontSize: '1.3rem' }}>🏆</span>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Top Tồn Kho</h3>
          </div>
          <div className="card-body">
            {topProducts.map((p, i) => (
              <div key={p.id} className="list-item" style={{ marginBottom: i === topProducts.length - 1 ? 0 : '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{
                    width: '28px', height: '28px',
                    background: i === 0 ? 'linear-gradient(135deg,#ffd700,#ffa000)' :
                      i === 1 ? 'linear-gradient(135deg,#90a4ae,#607d8b)' :
                        i === 2 ? 'linear-gradient(135deg,#ff8f00,#e65100)' : '#f5f5f5',
                    color: i < 3 ? 'white' : '#757575',
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.75rem', fontWeight: 700, flexShrink: 0
                  }}>
                    {i + 1}
                  </span>
                  <div>
                    <p className="list-item-name">{p.name}</p>
                    <p className="list-item-sub">{p.category}</p>
                  </div>
                </div>
                <span style={{
                  background: 'linear-gradient(135deg,#fff3e0,#ffe0b2)',
                  color: '#e65100',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  border: '1px solid #ffcc02'
                }}>
                  {p.quantity} cái
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Sales */}
        <div className="card animate-in stagger-3">
          <div className="card-header">
            <span style={{ fontSize: '1.3rem' }}>📋</span>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Giao Dịch Gần Đây</h3>
          </div>
          <div className="card-body">
            {recentSales.length === 0 && (
              <p style={{ color: '#9e9e9e', textAlign: 'center', padding: '20px' }}>
                Chưa có giao dịch nào
              </p>
            )}
            {recentSales.map((s, i) => (
              <div key={s.id}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 14px',
                  background: '#fffde7',
                  borderRadius: '10px',
                  marginBottom: i === recentSales.length - 1 ? 0 : '8px',
                  border: '1px solid #fff9c4',
                  transition: 'all 0.2s'
                }}>
                <div>
                  <p style={{ fontWeight: 600, color: '#424242', fontSize: '0.92rem' }}>
                    {s.productName}
                  </p>
                  <p style={{ fontSize: '0.78rem', color: '#9e9e9e', marginTop: '2px' }}>
                    📅 {s.date} &nbsp;·&nbsp; SL: {s.quantity}
                  </p>
                </div>
                <span style={{
                  fontWeight: 800, color: '#f57c00', fontSize: '0.95rem'
                }}>
                  {s.amount.toLocaleString('vi-VN')}đ
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low stock warning */}
      {products.filter(p => p.quantity < 10).length > 0 && (
        <div style={{
          marginTop: '20px',
          background: 'linear-gradient(135deg,#fff3e0,#fce4ec)',
          borderRadius: '14px',
          padding: '20px',
          border: '2px solid #ffcc80'
        }} className="animate-in">
          <p style={{ fontWeight: 700, fontSize: '1rem', color: '#e65100', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            ⚠️ Sản Phẩm Sắp Hết Hàng
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {products.filter(p => p.quantity < 10).map(p => (
              <span key={p.id} style={{
                background: 'white',
                color: '#c62828',
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '0.82rem',
                fontWeight: 600,
                border: '1px solid #ef9a9a'
              }}>
                {p.name} — còn {p.quantity}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
