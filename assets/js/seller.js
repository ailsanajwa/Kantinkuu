import { showToast, attachRippleHandlers, formatCurrency, getCurrentSeller, STORAGE_KEYS } from './utils.js';
import { seedStorage } from './storage.js';

seedStorage();
attachRippleHandlers();

const sellerLoginForm = document.getElementById('sellerLoginForm');
const sellerEmail = document.getElementById('sellerEmail');
const sellerPassword = document.getElementById('sellerPassword');
const todayOrders = document.getElementById('todayOrders');
const processingOrders = document.getElementById('processingOrders');
const totalSales = document.getElementById('totalSales');
const rating = document.getElementById('rating');
const recentOrders = document.getElementById('recentOrders');
const sellerOrders = document.getElementById('sellerOrders');
const sellerOrderDetail = document.getElementById('sellerOrderDetail');
const sellerProcess = document.getElementById('sellerProcess');
const sellerAvatar = document.getElementById('sellerAvatar');
const sellerName = document.getElementById('sellerName');
const sellerDescription = document.getElementById('sellerDescription');
const sellerHours = document.getElementById('sellerHours');
const sellerLocation = document.getElementById('sellerLocation');
const editSellerProfile = document.getElementById('editSellerProfile');

async function loadSellerData() {
  const response = await fetch('assets/data/seller.json');
  return response.json();
}

sellerLoginForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const seller = await loadSellerData();
  if (sellerEmail.value === seller.email && sellerPassword.value === seller.password) {
    localStorage.setItem(STORAGE_KEYS.seller, JSON.stringify(seller));
    showToast('Login penjual berhasil');
    setTimeout(() => window.location.href = 'seller-dashboard.html', 500);
  } else {
    showToast('Email atau password penjual salah');
  }
});

function getOrders() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.orders) || '[]');
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
}

function renderDashboard() {
  const orders = getOrders();
  const pending = orders.filter((order) => order.status === 'Diproses' || order.status === 'Pesanan diterima');
  todayOrders.textContent = orders.length;
  processingOrders.textContent = pending.length;
  totalSales.textContent = formatCurrency(orders.reduce((sum, item) => sum + (item.total || 0), 0));
  rating.textContent = '4.8';
  recentOrders.innerHTML = orders.slice(0, 3).map((order) => `
    <div class="card order-card mt-2">
      <div class="space-between">
        <div>
          <h3>${order.customerName || 'Customer'}</h3>
          <div class="muted">${order.invoice || 'INV-001'}</div>
        </div>
        <span class="status-pill pending">${order.status || 'Pesanan diterima'}</span>
      </div>
      <div class="muted">${(order.items || []).map((item) => `${item.name} x${item.qty}`).join(', ')}</div>
    </div>
  `).join('');
}

function renderOrders() {
  const orders = getOrders();
  sellerOrders.innerHTML = orders.length ? orders.map((order) => `
    <div class="card order-card mt-2">
      <div class="space-between">
        <div>
          <h3>${order.customerName || 'Customer'}</h3>
          <div class="muted">${order.invoice || 'INV-001'}</div>
        </div>
        <span class="status-pill pending">${order.status || 'Pesanan diterima'}</span>
      </div>
      <div class="btn-row mt-2">
        <a href="seller-detail.html?id=${order.id}" class="btn ghost">Detail</a>
        <a href="seller-process.html?id=${order.id}" class="btn secondary">Proses</a>
      </div>
    </div>
  `).join('') : '<div class="empty-state card">Belum ada pesanan.</div>';
}

function renderDetail() {
  const params = new URLSearchParams(window.location.search);
  const orderId = Number(params.get('id'));
  const orders = getOrders();
  const order = orders.find((entry) => entry.id === orderId);
  if (!order) {
    sellerOrderDetail.innerHTML = '<div class="empty-state card">Pesanan tidak ditemukan.</div>';
    return;
  }
  sellerOrderDetail.innerHTML = `
    <div class="card order-card">
      <h3>Invoice ${order.invoice || 'INV-001'}</h3>
      <div class="muted">Nama: ${order.customerName || 'Customer'}</div>
      <div class="muted">Meja: ${order.table || 'Online'}</div>
      <div class="muted">Catatan: ${order.notes || '-'}</div>
      <div class="summary-card">
        ${(order.items || []).map((item) => `<div class="summary-row"><span>${item.name} x${item.qty}</span><span>${formatCurrency(item.price * item.qty)}</span></div>`).join('')}
        <div class="summary-row total-row"><span>Total</span><span>${formatCurrency(order.total || 0)}</span></div>
      </div>
      <div class="btn-row mt-2">
        <button class="btn" data-action="accept">Terima</button>
        <button class="btn ghost" data-action="reject">Tolak</button>
      </div>
    </div>
  `;
  sellerOrderDetail.querySelector('[data-action="accept"]').addEventListener('click', () => updateOrderStatus(orderId, 'Diproses'));
  sellerOrderDetail.querySelector('[data-action="reject"]').addEventListener('click', () => updateOrderStatus(orderId, 'Ditolak'));
}

function renderProcess() {
  const params = new URLSearchParams(window.location.search);
  const orderId = Number(params.get('id'));
  const orders = getOrders();
  const order = orders.find((entry) => entry.id === orderId);
  if (!order) {
    sellerProcess.innerHTML = '<div class="empty-state card">Pesanan tidak ditemukan.</div>';
    return;
  }
  const steps = ['Pesanan diterima', 'Sedang disiapkan', 'Siap Diambil', 'Selesai'];
  const currentIndex = steps.indexOf(order.status || 'Pesanan diterima');
  sellerProcess.innerHTML = `
    <div class="card order-card">
      <h3>${order.customerName || 'Customer'}</h3>
      <div class="timeline">
        ${steps.map((step, index) => `
          <div class="timeline-item ${index <= currentIndex ? 'active' : ''}">
            <div class="timeline-dot"></div>
            <div><strong>${step}</strong></div>
          </div>
        `).join('')}
      </div>
      <div class="btn-row mt-2">
        <button class="btn" data-action="next">Update Status</button>
      </div>
    </div>
  `;
  sellerProcess.querySelector('[data-action="next"]').addEventListener('click', () => updateOrderStatus(orderId, steps[Math.min(currentIndex + 1, steps.length - 1)]));
}

function updateOrderStatus(orderId, newStatus) {
  const orders = getOrders();
  const order = orders.find((entry) => entry.id === orderId);
  if (!order) return;
  order.status = newStatus;
  saveOrders(orders);
  showToast('Status diperbarui');
  setTimeout(() => window.location.reload(), 500);
}

function renderSellerProfile() {
  const seller = getCurrentSeller();
  if (!seller) return;
  sellerAvatar.src = seller.image;
  sellerName.textContent = seller.name;
  sellerDescription.textContent = seller.description;
  sellerHours.textContent = seller.hours;
  sellerLocation.textContent = seller.location;
}

editSellerProfile?.addEventListener('click', () => {
  const seller = getCurrentSeller();
  if (!seller) return;
  const name = prompt('Nama kantin', seller.name);
  const description = prompt('Deskripsi', seller.description);
  const hours = prompt('Jam operasional', seller.hours);
  const location = prompt('Lokasi', seller.location);
  const updated = { ...seller, name, description, hours, location };
  localStorage.setItem(STORAGE_KEYS.seller, JSON.stringify(updated));
  renderSellerProfile();
  showToast('Profil kantin diperbarui');
});

if (window.location.pathname.includes('seller-dashboard.html')) renderDashboard();
if (window.location.pathname.includes('seller-orders.html')) renderOrders();
if (window.location.pathname.includes('seller-detail.html')) renderDetail();
if (window.location.pathname.includes('seller-process.html')) renderProcess();
if (window.location.pathname.includes('seller-profile.html')) renderSellerProfile();
