import { showToast, attachRippleHandlers, formatCurrency, updateCartCount, getCart, saveCart } from './utils.js';
import { seedStorage } from './storage.js';

seedStorage();
attachRippleHandlers();
updateCartCount();

const cartItems = document.getElementById('cartItems');
const checkoutBtn = document.getElementById('checkoutBtn');
const subtotalEl = document.getElementById('subtotal');
const serviceFeeEl = document.getElementById('serviceFee');
const grandTotalEl = document.getElementById('grandTotal');

function renderCart() {
  const cart = getCart();
  if (!cart.length) {
    cartItems.innerHTML = '<div class="empty-state card">Keranjangmu masih kosong.</div>';
    subtotalEl.textContent = formatCurrency(0);
    serviceFeeEl.textContent = formatCurrency(0);
    grandTotalEl.textContent = formatCurrency(0);
    return;
  }
  cartItems.innerHTML = cart.map((item) => `
    <div class="card cart-item">
      <div class="d-flex">
        <img src="${item.image}" alt="${item.name}" style="width:60px; height:60px; border-radius:14px; object-fit:cover;" loading="lazy" />
        <div>
          <h3>${item.name}</h3>
          <div class="price">${formatCurrency(item.price)}</div>
          <div class="qty-controls">
            <button class="qty-btn" data-action="decrease" data-id="${item.id}">-</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" data-action="increase" data-id="${item.id}">+</button>
          </div>
        </div>
      </div>
      <div>
        <button class="btn ghost" data-action="remove" data-id="${item.id}">Delete</button>
      </div>
    </div>
  `).join('');
  cartItems.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => updateCartItem(button.dataset.id, button.dataset.action));
  });
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const serviceFee = Math.round(subtotal * 0.05);
  subtotalEl.textContent = formatCurrency(subtotal);
  serviceFeeEl.textContent = formatCurrency(serviceFee);
  grandTotalEl.textContent = formatCurrency(subtotal + serviceFee);
}

function updateCartItem(id, action) {
  const cart = getCart();
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  if (action === 'increase') item.qty += 1;
  if (action === 'decrease') {
    item.qty -= 1;
    if (item.qty <= 0) {
      const idx = cart.findIndex((entry) => entry.id === id);
      cart.splice(idx, 1);
    }
  }
  if (action === 'remove') {
    const idx = cart.findIndex((entry) => entry.id === id);
    cart.splice(idx, 1);
  }
  saveCart(cart);
  updateCartCount();
  renderCart();
}

checkoutBtn?.addEventListener('click', () => {
  const cart = getCart();
  if (!cart.length) {
    showToast('Keranjang masih kosong');
    return;
  }
  const orders = JSON.parse(localStorage.getItem('kantinku_orders') || '[]');
  const invoices = JSON.parse(localStorage.getItem('kantinku_history') || '[]');
  const statusList = JSON.parse(localStorage.getItem('kantinku_status') || '[]');
  const order = { id: Date.now(), items: cart, total: cart.reduce((sum, item) => sum + item.price * item.qty, 0) + Math.round(cart.reduce((sum, item) => sum + item.price * item.qty, 0) * 0.05), status: 'Pesanan diterima', createdAt: new Date().toISOString(), ...{ invoice: 'INV-001' } };
  orders.push(order);
  invoices.push(order);
  statusList.push({ orderId: order.id, steps: ['Pesanan diterima', 'Sedang disiapkan', 'Siap Diambil', 'Selesai'] });
  localStorage.setItem('kantinku_orders', JSON.stringify(orders));
  localStorage.setItem('kantinku_history', JSON.stringify(invoices));
  localStorage.setItem('kantinku_status', JSON.stringify(statusList));
  saveCart([]);
  updateCartCount();
  showToast('Pesanan berhasil dibuat');
  setTimeout(() => window.location.href = 'order.html', 600);
});

renderCart();
