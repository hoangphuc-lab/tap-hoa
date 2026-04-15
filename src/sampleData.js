// Dữ liệu mẫu để demo
export const SAMPLE_PRODUCTS = [
  { id: 1, name: 'Gạo 5kg', category: 'Lương thực', price: 85000, quantity: 45, barcode: '8934844300001' },
  { id: 2, name: 'Dầu ăn 2L', category: 'Dầu ăn', price: 65000, quantity: 28, barcode: '8934844300002' },
  { id: 3, name: 'Muối 1kg', category: 'Gia vị', price: 15000, quantity: 60, barcode: '8934844300003' },
  { id: 4, name: 'Nước mắm 750ml', category: 'Gia vị', price: 28000, quantity: 35, barcode: '8934844300004' },
  { id: 5, name: 'Đường 1kg', category: 'Gia vị', price: 22000, quantity: 50, barcode: '8934844300005' },
  { id: 6, name: 'Cà phê 500g', category: 'Đồ uống', price: 95000, quantity: 22, barcode: '8934844300006' },
  { id: 7, name: 'Sữa tươi 1L', category: 'Sữa', price: 38000, quantity: 30, barcode: '8934844300007' },
  { id: 8, name: 'Mì gói (thùng 30)', category: 'Lương thực', price: 120000, quantity: 18, barcode: '8934844300008' },
  { id: 9, name: 'Bột giặt 3kg', category: 'Gia dụng', price: 85000, quantity: 15, barcode: '8934844300009' },
  { id: 10, name: 'Nước rửa chén 800ml', category: 'Gia dụng', price: 32000, quantity: 40, barcode: '8934844300010' },
];

// Schema sale mới gồm: customerPhone, customerName (tùy chọn)
export const SAMPLE_SALES = [
  { id: 1,  date: '2024-12-19', productName: 'Gạo 5kg',        category: 'Lương thực', quantity: 2, amount: 170000, customerPhone: '0901234567', customerName: 'Chị Lan' },
  { id: 2,  date: '2024-12-19', productName: 'Dầu ăn 2L',      category: 'Dầu ăn',    quantity: 1, amount: 65000,  customerPhone: '0901234567', customerName: 'Chị Lan' },
  { id: 3,  date: '2024-12-19', productName: 'Sữa tươi 1L',    category: 'Sữa',        quantity: 3, amount: 114000, customerPhone: '0912345678', customerName: 'Anh Tuấn' },
  { id: 4,  date: '2024-12-18', productName: 'Muối 1kg',        category: 'Gia vị',    quantity: 3, amount: 45000,  customerPhone: '0923456789', customerName: 'Chị Hoa' },
  { id: 5,  date: '2024-12-18', productName: 'Đường 1kg',       category: 'Gia vị',    quantity: 2, amount: 44000,  customerPhone: '0923456789', customerName: 'Chị Hoa' },
  { id: 6,  date: '2024-12-18', productName: 'Nước mắm 750ml', category: 'Gia vị',    quantity: 1, amount: 28000,  customerPhone: '0912345678', customerName: 'Anh Tuấn' },
  { id: 7,  date: '2024-12-17', productName: 'Cà phê 500g',     category: 'Đồ uống',   quantity: 1, amount: 95000,  customerPhone: '',           customerName: '' },
  { id: 8,  date: '2024-12-17', productName: 'Bột giặt 3kg',    category: 'Gia dụng',  quantity: 1, amount: 85000,  customerPhone: '0934567890', customerName: 'Chú Bình' },
  { id: 9,  date: '2024-12-16', productName: 'Gạo 5kg',         category: 'Lương thực',quantity: 1, amount: 85000,  customerPhone: '0934567890', customerName: 'Chú Bình' },
  { id: 10, date: '2024-12-16', productName: 'Mì gói (thùng 30)', category: 'Lương thực', quantity: 1, amount: 120000, customerPhone: '0945678901', customerName: 'Bà Nga' },
];
