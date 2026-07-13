export const STORAGE_KEYS = {
  user: 'kantinku_user',
  seller: 'kantinku_seller',
  cart: 'kantinku_cart',
  orders: 'kantinku_orders',
  history: 'kantinku_history',
  status: 'kantinku_status',
};

export function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
}

export function showToast(message, elementId = 'toast') {
  const toast = document.getElementById(elementId);
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('show'), 2000);
}

export function createRipple(event, button) {
  const circle = document.createElement('span');
  const diameter = Math.max(button.clientWidth, button.clientHeight);
  const radius = diameter / 2;
  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
  circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
  circle.className = 'ripple';
  button.appendChild(circle);
  setTimeout(() => circle.remove(), 600);
}

export function attachRippleHandlers() {
  document.querySelectorAll('.btn, .chip, .vendor-card, .menu-card').forEach((el) => {
    el.addEventListener('click', (event) => {
      if (event.target.closest('a')) return;
      createRipple(event, el);
    });
  });
}

export async function loadJSON(path) {
  const response = await fetch(path);
  return response.json();
}

export function getCurrentUser() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.user) || 'null');
}

export function getCurrentSeller() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.seller) || 'null');
}

export function saveCart(cart) {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
}

export function getCart() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || '[]');
}

export function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('#cartCount').forEach((el) => {
    el.textContent = count;
    el.style.display = count ? 'inline-flex' : 'none';
  });
}

export function generateInvoice() {
  const now = new Date();
  return {
    invoice: `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    date: now.toLocaleDateString('id-ID'),
    time: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    queue: Math.floor(100 + Math.random() * 900),
    pickupCode: `KP-${Math.floor(1000 + Math.random() * 9000)}`,
  };
}
