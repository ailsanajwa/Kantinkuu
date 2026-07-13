import { attachRippleHandlers, formatCurrency, updateCartCount } from './utils.js';
import { seedStorage } from './storage.js';

seedStorage();
attachRippleHandlers();
updateCartCount();

const activeOrder = document.getElementById('activeOrder');
const orderHistory = document.getElementById('orderHistory');

function getOrders() {
  return JSON.parse(localStorage.getItem('kantinku_orders') || '[]');
}

function getStatusList() {
  return JSON.parse(localStorage.getItem('kantinku_status') || '[]');
}

function renderOrder() {
  const orders = getOrders();
  const statusList = getStatusList();
  if (!orders.length) {
    activeOrder.innerHTML = '<div class="empty-state card">Belum ada pesanan aktif.</div>';
    orderHistory.innerHTML = '<div class="empty-state card">Tidak ada riwayat pesanan.</div>';
    return;
  }
  const latest = orders[orders.length - 1];
  const status = statusList.find((entry) => entry.orderId === latest.id);
  const steps = status?.steps || ['Pesanan diterima', 'Sedang disiapkan', 'Siap Diambil', 'Selesai'];
  const currentStep = steps.indexOf(latest.status) >= 0 ? steps.indexOf(latest.status) : 0;
  activeOrder.innerHTML = `
    <div class="card order-card">
      <div class="space-between">
        <div>
          <h3>Pesanan #${latest.id}</h3>
          <div class="muted">${new Date(latest.createdAt).toLocaleString('id-ID')}</div>
        </div>
        <span class="status-pill">${latest.status}</span>
      </div>
      <div class="timeline">
        ${steps.map((step, index) => `
          <div class="timeline-item ${index <= currentStep ? 'active' : ''}">
            <div class="timeline-dot"></div>
            <div>
              <strong>${step}</strong>
              <div class="muted">${index === currentStep ? 'Saat ini' : 'Tahap berikutnya'}</div>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="summary-card">
        <div class="summary-row"><span>Invoice</span><span>${latest.invoice || 'INV-001'}</span></div>
        <div class="summary-row"><span>Total</span><span>${formatCurrency(latest.total || 0)}</span></div>
      </div>
    </div>
  `;

  orderHistory.innerHTML = orders.slice(0, 3).map((order) => `
    <div class="card order-card mt-2">
      <div class="space-between">
        <div>
          <h3>Pesanan #${order.id}</h3>
          <div class="muted">${new Date(order.createdAt).toLocaleString('id-ID')}</div>
        </div>
        <span class="status-pill">${order.status}</span>
      </div>
      <div class="muted">${order.items.map((item) => `${item.name} x${item.qty}`).join(', ')}</div>
    </div>
  `).join('');
}

setInterval(() => {
  const orders = getOrders();
  if (!orders.length) return;
  const latest = orders[orders.length - 1];
  const statusList = getStatusList();
  const status = statusList.find((entry) => entry.orderId === latest.id);
  const steps = status?.steps || ['Pesanan diterima', 'Sedang disiapkan', 'Siap Diambil', 'Selesai'];
  const index = steps.indexOf(latest.status);
  const nextIndex = index < steps.length - 1 ? index + 1 : index;
  latest.status = steps[nextIndex];
  const updatedOrders = orders.slice(0, -1).concat(latest);
  localStorage.setItem('kantinku_orders', JSON.stringify(updatedOrders));
  renderOrder();
}, 5000);

renderOrder();
