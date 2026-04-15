import { useState } from 'react';
import { BarChart3, Tag, Users, Calendar, TrendingUp, Package } from 'lucide-react';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtMoney(val) {
  if (val >= 1000000) return `${(val / 1000000).toFixed(2)}M`;
  if (val >= 1000)    return `${(val / 1000).toFixed(0)}K`;
  return String(val);
}

function groupBy(arr, key) {
  return arr.reduce((acc, item) => {
    const k = item[key] || '—';
    if (!acc[k]) acc[k] = [];
    acc[k].push(item);
    return acc;
  }, {});
}

// ─── Sub-components ────────────────────────────────────────────────────────

/** Mini bar chart row */
function BarRow({ label, sub, value, max, color = '#e65100', rank }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div style={{ marginBottom: '18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '5px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
          {rank !== undefined && (
            <span style={{
              width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
              background: rank === 0 ? 'linear-gradient(135deg,#ffd700,#ffa000)' :
                          rank === 1 ? 'linear-gradient(135deg,#b0bec5,#607d8b)' :
                          rank === 2 ? 'linear-gradient(135deg,#ff8f00,#e65100)' : '#f5f5f5',
              color: rank < 3 ? 'white' : '#9e9e9e',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.7rem', fontWeight: 800
            }}>
              {rank + 1}
            </span>
          )}
          <div style={{ minWidth: 0 }}>
            <p style={{ fontWeight: 700, fontSize: '0.9rem', color: '#424242', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {label}
            </p>
            {sub && <p style={{ fontSize: '0.75rem', color: '#9e9e9e', marginTop: '1px' }}>{sub}</p>}
          </div>
        </div>
        <span style={{ fontWeight: 800, color, fontSize: '0.9rem', whiteSpace: 'nowrap', marginLeft: '12px' }}>
          {fmtMoney(value)}đ
        </span>
      </div>
      <div style={{ height: '7px', background: '#f5f5f5', borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${pct}%`,
          background: `linear-gradient(90deg,${color}aa,${color})`,
          borderRadius: '4px', transition: 'width 0.7s ease'
        }} />
      </div>
    </div>
  );
}

/** Summary badge */
function SummaryBadge({ icon, label, value, colorClass }) {
  return (
    <div className={`report-card ${colorClass}`}>
      <div style={{ position: 'relative', zIndex: 1 }}>
        <p className="report-card-label">{icon} {label}</p>
        <p className="report-card-value">{value}</p>
      </div>
    </div>
  );
}

// ─── Tab: Tổng Quan ───────────────────────────────────────────────────────────

function TabOverview({ sales, products }) {
  const totalRevenue  = sales.reduce((s, x) => s + x.amount, 0);
  const totalQty      = sales.reduce((s, x) => s + x.quantity, 0);
  const totalStock    = products.reduce((s, p) => s + p.quantity, 0);
  const lowStock      = products.filter(p => p.quantity < 10);

  // Top by product name
  const byProduct = groupBy(sales, 'productName');
  const topProducts = Object.entries(byProduct)
    .map(([name, rows]) => ({
      name,
      revenue: rows.reduce((s, r) => s + r.amount, 0),
      qty:     rows.reduce((s, r) => s + r.quantity, 0),
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const maxRev = topProducts[0]?.revenue || 0;

  return (
    <div>
      {/* Summary */}
      <div className="report-summary">
        <SummaryBadge icon="💰" label="Tổng Doanh Thu"
          value={`${fmtMoney(totalRevenue)}đ`} colorClass="orange" />
        <SummaryBadge icon="📦" label="Tổng Tồn Kho"
          value={totalStock} colorClass="amber" />
      </div>

      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px'
      }}>
        <div style={{
          background: '#e8f5e9', borderRadius: '12px', padding: '16px',
          border: '1px solid #a5d6a7'
        }}>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2e7d32', textTransform: 'uppercase' }}>Giao Dịch</p>
          <p style={{ fontSize: '1.8rem', fontWeight: 900, color: '#2e7d32' }}>{sales.length}</p>
        </div>
        <div style={{
          background: '#fff3e0', borderRadius: '12px', padding: '16px',
          border: '1px solid #ffcc80'
        }}>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#e65100', textTransform: 'uppercase' }}>SP Đã Bán</p>
          <p style={{ fontSize: '1.8rem', fontWeight: 900, color: '#e65100' }}>{totalQty}</p>
        </div>
      </div>

      {/* Top products */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card-header">
          <TrendingUp size={18} style={{ color: '#f57c00' }} />
          <h3 style={{ fontSize: '1rem' }}>Top Sản Phẩm Theo Doanh Thu</h3>
        </div>
        <div className="card-body">
          {topProducts.length === 0
            ? <p style={{ color: '#9e9e9e', textAlign: 'center', padding: '16px' }}>Chưa có dữ liệu</p>
            : topProducts.map((p, i) => (
              <BarRow key={p.name} rank={i} label={p.name}
                sub={`${p.qty} sản phẩm bán`} value={p.revenue} max={maxRev} />
            ))
          }
        </div>
      </div>

      {/* Low stock */}
      {lowStock.length > 0 && (
        <div className="card">
          <div className="card-header">
            <Package size={18} style={{ color: '#c62828' }} />
            <h3 style={{ fontSize: '1rem', color: '#c62828' }}>⚠️ Hàng Sắp Hết ({lowStock.length})</h3>
          </div>
          <div className="card-body">
            {lowStock.map(p => (
              <div key={p.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 12px', background: '#ffebee', borderRadius: '10px',
                marginBottom: '8px', border: '1px solid #ef9a9a'
              }}>
                <div>
                  <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{p.name}</span>
                  <span style={{ fontSize: '0.78rem', color: '#9e9e9e', marginLeft: '8px' }}>{p.category}</span>
                </div>
                <span style={{
                  fontWeight: 800, color: '#c62828', fontSize: '0.85rem',
                  background: 'white', padding: '3px 10px', borderRadius: '12px', border: '1px solid #ef9a9a'
                }}>
                  còn {p.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Tab: Theo Danh Mục ───────────────────────────────────────────────────────

function TabCategory({ sales }) {
  const byCat = groupBy(sales, 'category');
  const rows = Object.entries(byCat)
    .map(([cat, items]) => ({
      cat,
      revenue: items.reduce((s, r) => s + r.amount, 0),
      qty:     items.reduce((s, r) => s + r.quantity, 0),
      count:   items.length,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const maxRev = rows[0]?.revenue || 0;
  const totalRev = rows.reduce((s, r) => s + r.revenue, 0);

  // Category color map
  const catColors = [
    '#e65100','#f57c00','#ffa000','#1565c0','#2e7d32',
    '#6a1b9a','#1565c0','#00838f','#4e342e','#558b2f'
  ];

  return (
    <div>
      {/* Pie-like summary */}
      {rows.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#9e9e9e', padding: '40px', fontWeight: 600 }}>Chưa có dữ liệu</p>
      ) : (
        <>
          {/* Donut-style legend */}
          <div className="card" style={{ marginBottom: '16px' }}>
            <div className="card-header">
              <Tag size={18} style={{ color: '#f57c00' }} />
              <h3 style={{ fontSize: '1rem' }}>Doanh Thu Theo Danh Mục</h3>
            </div>
            <div className="card-body">
              {rows.map((r, i) => {
                const color = catColors[i % catColors.length];
                const pct = totalRev > 0 ? ((r.revenue / totalRev) * 100).toFixed(1) : 0;
                return (
                  <div key={r.cat} style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          width: '12px', height: '12px', borderRadius: '3px',
                          background: color, flexShrink: 0
                        }} />
                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#424242' }}>{r.cat}</span>
                        <span style={{
                          fontSize: '0.75rem', background: '#f5f5f5', color: '#757575',
                          padding: '2px 8px', borderRadius: '10px', fontWeight: 600
                        }}>{pct}%</span>
                      </div>
                      <span style={{ fontWeight: 800, color, fontSize: '0.9rem' }}>
                        {fmtMoney(r.revenue)}đ
                      </span>
                    </div>
                    <div style={{ height: '8px', background: '#f5f5f5', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${(r.revenue / maxRev) * 100}%`,
                        background: color, borderRadius: '4px', transition: 'width 0.7s ease'
                      }} />
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#9e9e9e', marginTop: '3px' }}>
                      {r.count} giao dịch · {r.qty} sản phẩm bán
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Table summary */}
          <div className="card">
            <div className="card-header">
              <BarChart3 size={18} style={{ color: '#f57c00' }} />
              <h3 style={{ fontSize: '1rem' }}>Chi Tiết Theo Danh Mục</h3>
            </div>
            <div className="overflow-x">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Danh Mục</th>
                    <th style={{ textAlign: 'center' }}>Giao Dịch</th>
                    <th style={{ textAlign: 'center' }}>SL Bán</th>
                    <th style={{ textAlign: 'right' }}>Doanh Thu</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.cat}>
                      <td>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '6px',
                          fontWeight: 600
                        }}>
                          <span style={{
                            width: '10px', height: '10px', borderRadius: '2px',
                            background: catColors[i % catColors.length], flexShrink: 0
                          }} />
                          {r.cat}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center', color: '#757575' }}>{r.count}</td>
                      <td style={{ textAlign: 'center', fontWeight: 700, color: '#f57c00' }}>{r.qty}</td>
                      <td style={{ textAlign: 'right', fontWeight: 800, color: '#e65100' }}>
                        {r.revenue.toLocaleString('vi-VN')}đ
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'right', fontWeight: 800, padding: '14px 16px', borderTop: '2px solid #ffcc80' }}>
                      Tổng:
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 900, color: '#e65100', padding: '14px 16px', borderTop: '2px solid #ffcc80', fontSize: '1.05rem' }}>
                      {totalRev.toLocaleString('vi-VN')}đ
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Tab: Theo Khách Hàng ────────────────────────────────────────────────────

function TabCustomers({ sales }) {
  const [expandedPhone, setExpandedPhone] = useState(null);
  const [searchPhone, setSearchPhone] = useState('');

  const withCustomer = sales.filter(s => s.customerPhone);
  const anonymous    = sales.filter(s => !s.customerPhone);

  // Group by phone
  const byPhone = groupBy(withCustomer, 'customerPhone');
  let customers = Object.entries(byPhone).map(([phone, rows]) => ({
    phone,
    name:    rows.find(r => r.customerName)?.customerName || 'Không tên',
    revenue: rows.reduce((s, r) => s + r.amount, 0),
    qty:     rows.reduce((s, r) => s + r.quantity, 0),
    count:   rows.length,
    lastDate: rows.map(r => r.date).sort().reverse()[0],
    orders:  rows,
  })).sort((a, b) => b.revenue - a.revenue);

  // Filter by search
  if (searchPhone.trim()) {
    const q = searchPhone.toLowerCase();
    customers = customers.filter(c =>
      c.phone.includes(q) || c.name.toLowerCase().includes(q)
    );
  }

  const maxRev = customers[0]?.revenue || 0;
  const totalKhach = customers.length;
  const totalAnon  = anonymous.length;

  return (
    <div>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
        <div style={{ background: '#e3f2fd', borderRadius: '12px', padding: '16px', border: '1px solid #90caf9' }}>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1565c0', textTransform: 'uppercase' }}>Khách Có SĐT</p>
          <p style={{ fontSize: '1.8rem', fontWeight: 900, color: '#1565c0' }}>{totalKhach}</p>
        </div>
        <div style={{ background: '#fafafa', borderRadius: '12px', padding: '16px', border: '1px solid #e0e0e0' }}>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#757575', textTransform: 'uppercase' }}>Không SĐT</p>
          <p style={{ fontSize: '1.8rem', fontWeight: 900, color: '#9e9e9e' }}>{totalAnon}</p>
        </div>
      </div>

      {/* Search */}
      {customers.length > 0 && (
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <span style={{
            position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
            color: '#bdbdbd', fontSize: '1rem'
          }}>🔍</span>
          <input
            className="input"
            style={{ paddingLeft: '40px' }}
            placeholder="Tìm theo SĐT hoặc tên..."
            value={searchPhone}
            onChange={e => setSearchPhone(e.target.value)}
            id="report-search-customer"
          />
        </div>
      )}

      {/* Customer list */}
      {customers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#9e9e9e' }}>
          <Users size={40} style={{ marginBottom: '10px', opacity: 0.3 }} />
          <p style={{ fontWeight: 600 }}>Chưa có khách hàng có SĐT</p>
          <p style={{ fontSize: '0.82rem', marginTop: '6px' }}>Nhập SĐT khi thanh toán để theo dõi lịch sử</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
          {customers.map((c, i) => (
            <div key={c.phone} style={{
              background: 'white', borderRadius: '14px',
              border: `2px solid ${expandedPhone === c.phone ? '#ff9800' : '#f0f0f0'}`,
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              transition: 'all 0.2s'
            }}>
              {/* Customer header row */}
              <button
                style={{
                  width: '100%', textAlign: 'left', padding: '14px 16px',
                  background: 'transparent', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '12px'
                }}
                onClick={() => setExpandedPhone(expandedPhone === c.phone ? null : c.phone)}
                id={`customer-row-${i}`}
              >
                {/* Rank + Avatar */}
                <div style={{
                  width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0,
                  background: i === 0 ? 'linear-gradient(135deg,#ffd700,#ffa000)' :
                              i === 1 ? 'linear-gradient(135deg,#b0bec5,#607d8b)' :
                              i === 2 ? 'linear-gradient(135deg,#ff8f00,#e65100)' :
                              'linear-gradient(135deg,#eeeeee,#bdbdbd)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: i < 3 ? 'white' : '#757575',
                  fontWeight: 800, fontSize: '1rem'
                }}>
                  {c.name ? c.name[0].toUpperCase() : '?'}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#212121' }}>
                      {c.name !== 'Không tên' ? c.name : ''}
                    </span>
                    <span style={{
                      fontSize: '0.8rem', color: '#1565c0', fontWeight: 600,
                      background: '#e3f2fd', padding: '2px 8px', borderRadius: '10px'
                    }}>
                      📞 {c.phone}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: '#9e9e9e', marginTop: '3px' }}>
                    {c.count} lần mua · {c.qty} sản phẩm · Lần cuối: {c.lastDate}
                  </p>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <p style={{ fontWeight: 900, color: '#e65100', fontSize: '0.95rem' }}>
                    {fmtMoney(c.revenue)}đ
                  </p>
                  <span style={{ fontSize: '0.75rem', color: '#9e9e9e' }}>
                    {expandedPhone === c.phone ? '▲' : '▼'} chi tiết
                  </span>
                </div>
              </button>

              {/* Bar inside card */}
              <div style={{ padding: '0 16px' }}>
                <div style={{ height: '4px', background: '#f5f5f5', borderRadius: '2px', overflow: 'hidden', marginBottom: '4px' }}>
                  <div style={{
                    height: '100%',
                    width: `${maxRev > 0 ? (c.revenue / maxRev) * 100 : 0}%`,
                    background: 'linear-gradient(90deg,#ff9800,#e65100)',
                    borderRadius: '2px', transition: 'width 0.7s ease'
                  }} />
                </div>
              </div>

              {/* Expanded: order detail */}
              {expandedPhone === c.phone && (
                <div style={{ padding: '12px 16px 16px', borderTop: '1px solid #f5f5f5', marginTop: '4px' }}>
                  <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#9e9e9e', textTransform: 'uppercase', marginBottom: '10px' }}>
                    Lịch Sử Mua Hàng
                  </p>
                  {c.orders.sort((a, b) => b.date.localeCompare(a.date)).map((o, oi) => (
                    <div key={oi} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '8px 12px', background: '#fafafa', borderRadius: '8px', marginBottom: '6px'
                    }}>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '0.88rem', color: '#424242' }}>{o.productName}</p>
                        <p style={{ fontSize: '0.75rem', color: '#9e9e9e' }}>
                          📅 {o.date} &nbsp;·&nbsp; SL: {o.quantity}
                          {o.category && <span> &nbsp;·&nbsp; {o.category}</span>}
                        </p>
                      </div>
                      <span style={{ fontWeight: 700, color: '#f57c00', fontSize: '0.88rem' }}>
                        {o.amount.toLocaleString('vi-VN')}đ
                      </span>
                    </div>
                  ))}
                  <div style={{
                    display: 'flex', justifyContent: 'flex-end',
                    paddingTop: '10px', borderTop: '1px dashed #ffcc80', marginTop: '8px'
                  }}>
                    <span style={{ fontWeight: 900, color: '#e65100' }}>
                      Tổng: {c.revenue.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Anonymous */}
      {anonymous.length > 0 && (
        <div className="card">
          <div className="card-header">
            <span>👤</span>
            <h3 style={{ fontSize: '0.95rem', color: '#9e9e9e' }}>
              Giao Dịch Khách Vãng Lai ({anonymous.length})
            </h3>
          </div>
          <div className="card-body">
            <p style={{ fontSize: '0.85rem', color: '#9e9e9e', marginBottom: '8px' }}>
              Tổng: {anonymous.reduce((s, r) => s + r.amount, 0).toLocaleString('vi-VN')}đ
            </p>
            {anonymous.slice(0, 5).map((o, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '8px 0', borderBottom: '1px solid #f5f5f5',
                fontSize: '0.85rem'
              }}>
                <span style={{ color: '#616161' }}>{o.date} · {o.productName}</span>
                <span style={{ fontWeight: 600, color: '#9e9e9e' }}>{o.amount.toLocaleString('vi-VN')}đ</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Tab: Lịch Sử Giao Dịch ──────────────────────────────────────────────────

function TabHistory({ sales, dateFilter }) {
  const total = sales.reduce((s, x) => s + x.amount, 0);
  return (
    <div className="card">
      <div className="card-header">
        <Calendar size={18} style={{ color: '#f57c00' }} />
        <h3 style={{ fontSize: '1rem' }}>
          Lịch Sử Giao Dịch
          <span style={{ fontWeight: 400, color: '#9e9e9e', fontSize: '0.82rem', marginLeft: '8px' }}>
            ({sales.length})
          </span>
        </h3>
      </div>
      <div className="overflow-x">
        {sales.length === 0 ? (
          <p style={{ padding: '30px', textAlign: 'center', color: '#9e9e9e', fontWeight: 500 }}>
            Không có giao dịch nào trong khoảng thời gian này
          </p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Sản Phẩm</th>
                <th>Danh Mục</th>
                <th>Khách Hàng</th>
                <th style={{ textAlign: 'center' }}>SL</th>
                <th style={{ textAlign: 'right' }}>Tiền</th>
              </tr>
            </thead>
            <tbody>
              {sales.map(s => (
                <tr key={s.id}>
                  <td style={{ color: '#757575', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>{s.date}</td>
                  <td style={{ fontWeight: 600, fontSize: '0.88rem' }}>{s.productName}</td>
                  <td>
                    {s.category && (
                      <span style={{
                        fontSize: '0.75rem', background: '#fff3e0', color: '#e65100',
                        padding: '2px 8px', borderRadius: '10px', fontWeight: 600
                      }}>{s.category}</span>
                    )}
                  </td>
                  <td style={{ fontSize: '0.82rem' }}>
                    {s.customerPhone ? (
                      <span>
                        {s.customerName && <strong style={{ color: '#1565c0' }}>{s.customerName}</strong>}
                        {s.customerName && s.customerPhone && ' · '}
                        <span style={{ color: '#9e9e9e' }}>{s.customerPhone}</span>
                      </span>
                    ) : (
                      <span style={{ color: '#bdbdbd', fontStyle: 'italic' }}>Vãng lai</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 700, color: '#f57c00' }}>{s.quantity}</td>
                  <td style={{ textAlign: 'right', fontWeight: 800, color: '#e65100', whiteSpace: 'nowrap' }}>
                    {s.amount.toLocaleString('vi-VN')}đ
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5} style={{ textAlign: 'right', fontWeight: 800, padding: '14px 16px', borderTop: '2px solid #ffcc80' }}>
                  Tổng cộng:
                </td>
                <td style={{ textAlign: 'right', fontWeight: 900, color: '#e65100', padding: '14px 16px', borderTop: '2px solid #ffcc80', fontSize: '1.05rem', whiteSpace: 'nowrap' }}>
                  {total.toLocaleString('vi-VN')}đ
                </td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
}

// ─── Main Reports Component ───────────────────────────────────────────────────

const TABS = [
  { id: 'overview',  icon: <BarChart3 size={16} />, label: 'Tổng Quan' },
  { id: 'category',  icon: <Tag size={16} />,       label: 'Theo Danh Mục' },
  { id: 'customers', icon: <Users size={16} />,      label: 'Theo Khách Hàng' },
  { id: 'history',   icon: <Calendar size={16} />,   label: 'Lịch Sử' },
];

export default function Reports({ products, sales }) {
  const [tab, setTab]         = useState('overview');
  const [dateFilter, setDateFilter] = useState('all');

  const today     = new Date().toISOString().split('T')[0];
  const thisMonth = today.substring(0, 7);

  const filteredSales = sales.filter(s => {
    if (dateFilter === 'today') return s.date === today;
    if (dateFilter === 'month') return s.date.startsWith(thisMonth);
    return true;
  });

  return (
    <div className="animate-in">
      {/* Page header + date filter */}
      <div className="page-header" style={{ flexWrap: 'wrap', gap: '15px' }}>
        <h2 className="page-title">📊 Báo Cáo</h2>
        
        <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '4px', background: '#f5f5f5', padding: '3px', borderRadius: '10px' }}>
            {['all', 'month', 'today', 'history'].includes(dateFilter) && ['all', 'month', 'today'].map(f => (
              <button
                key={f}
                className={`btn btn-sm ${dateFilter === f ? 'btn-primary' : 'btn-ghost'}`}
                style={{ fontSize: '0.75rem', padding: '6px 12px' }}
                onClick={() => setDateFilter(f)}
                id={`report-date-${f}`}
              >
                {{ all: 'Tất cả', month: 'Tháng này', today: 'Hôm nay' }[f]}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            <button 
              className="btn btn-ghost btn-sm" 
              style={{ background: '#e8f5e9', color: '#2e7d32', border: '1px solid #c8e6c9' }}
              onClick={() => {
                const headers = ["Ngày", "Sản phẩm", "Danh mục", "Khách hàng", "Số lượng", "Đơn giá", "Thành tiền"];
                const rows = filteredSales.map(s => [
                  s.date, 
                  s.productName, 
                  s.category || '', 
                  s.customerPhone || 'Vãng lai', 
                  s.quantity, 
                  s.price, 
                  s.amount
                ]);
                const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
                const blob = new Blob(["\ufeff" + csv], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download = `Bao_Cao_Tap_Hoa_${new Date().toISOString().split('T')[0]}.csv`;
                link.click();
              }}
            >
              📥 Xuất CSV
            </button>
            <button 
              className="btn btn-ghost btn-sm" 
              style={{ background: '#fff3e0', color: '#e65100', border: '1px solid #ffe0b2' }}
              onClick={() => window.print()}
            >
              🖨️ In
            </button>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div style={{
        display: 'flex', gap: '4px', overflowX: 'auto',
        marginBottom: '20px',
        background: 'rgba(255,255,255,0.7)',
        borderRadius: '12px', padding: '4px',
        border: '1px solid #f0f0f0',
        boxShadow: '0 1px 4px rgba(0,0,0,0.05)'
      }}>
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            id={`report-tab-${t.id}`}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '9px 14px',
              borderRadius: '9px',
              fontSize: '0.85rem', fontWeight: 600,
              whiteSpace: 'nowrap',
              transition: 'all 0.2s',
              background: tab === t.id
                ? 'linear-gradient(135deg,#e65100,#ff9800)' : 'transparent',
              color: tab === t.id ? 'white' : '#757575',
              boxShadow: tab === t.id ? '0 2px 8px rgba(230,81,0,0.3)' : 'none',
              cursor: 'pointer', border: 'none'
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="animate-in">
        {tab === 'overview'  && <TabOverview  sales={filteredSales} products={products} />}
        {tab === 'category'  && <TabCategory  sales={filteredSales} />}
        {tab === 'customers' && <TabCustomers sales={filteredSales} />}
        {tab === 'history'   && <TabHistory   sales={filteredSales} dateFilter={dateFilter} />}
      </div>
    </div>
  );
}
