import { useState } from 'react';
import { Plus, Edit2, Trash2, Search, Package, Scan } from 'lucide-react';

export default function Products({ products, onAdd, onEdit, onDelete }) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');

  const categories = [...new Set(products.map(p => p.category))].sort();

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
      || p.barcode.includes(search)
      || p.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCat || p.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="animate-in">
      {/* Page header */}
      <div className="page-header">
        <h2 className="page-title">📦 Quản Lý Sản Phẩm</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="btn btn-ghost"
            style={{
              background: 'linear-gradient(135deg,#fff3e0,#ffe0b2)',
              color: '#e65100', borderColor: '#ffcc80'
            }}
            onClick={() => onAdd(true)}
            id="btn-scan-add-product"
          >
            <Scan size={18} />
            <span>Quét Mã</span>
          </button>
          <button className="btn btn-primary" id="btn-add-product" onClick={() => onAdd(false)}>
            <Plus size={18} />
            <span>Thêm Mới</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap'
      }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
          <Search size={16} style={{
            position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
            color: '#9e9e9e'
          }} />
          <input
            className="input"
            style={{ paddingLeft: '40px' }}
            placeholder="Tìm theo tên, barcode, danh mục..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            id="product-search"
          />
        </div>
        <select
          className="input"
          style={{ width: 'auto', minWidth: '150px' }}
          value={filterCat}
          onChange={e => setFilterCat(e.target.value)}
          id="product-filter-cat"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Count */}
      <p style={{ fontSize: '0.85rem', color: '#9e9e9e', marginBottom: '16px', fontWeight: 500 }}>
        Hiển thị {filtered.length}/{products.length} sản phẩm
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9e9e9e' }}>
          <Package size={48} style={{ marginBottom: '12px', opacity: 0.4 }} />
          <p style={{ fontWeight: 600 }}>Không tìm thấy sản phẩm nào</p>
        </div>
      ) : (
        <div className="product-grid">
          {filtered.map((product, i) => (
            <div
              key={product.id}
              className="product-card animate-in"
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              <div className="product-card-accent" />
              <div className="product-card-body">
                {/* Category badge */}
                <span style={{
                  display: 'inline-block',
                  background: 'linear-gradient(135deg,#fff3e0,#ffe0b2)',
                  color: '#e65100',
                  padding: '3px 10px',
                  borderRadius: '20px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  border: '1px solid #ffcc80',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  {product.category}
                </span>

                <h3 className="product-name">{product.name}</h3>

                <div className="product-barcode">
                  <span>📦</span>
                  <span>{product.barcode}</span>
                </div>

                <div className="product-meta">
                  <span className="product-price">
                    {product.price.toLocaleString('vi-VN')}đ
                  </span>
                  <span className={`product-qty ${product.quantity < 10 ? 'low' : ''}`}
                    style={product.quantity < 10 ? {
                      background: '#ffebee', color: '#c62828', borderColor: '#ef9a9a'
                    } : {}}>
                    {product.quantity < 10 ? '⚠️ ' : ''}{product.quantity} cái
                  </span>
                </div>

                <div className="product-actions">
                  <button
                    className="btn btn-info btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => onEdit(product)}
                    id={`btn-edit-${product.id}`}
                  >
                    <Edit2 size={14} /> Sửa
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => onDelete(product.id)}
                    id={`btn-delete-${product.id}`}
                  >
                    <Trash2 size={14} /> Xóa
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
