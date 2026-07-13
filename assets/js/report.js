import { formatCurrency, getCurrentSeller, STORAGE_KEYS } from './utils.js';
import { seedStorage } from './storage.js';

seedStorage();

const salesChart = document.getElementById('salesChart');
const reportRevenue = document.getElementById('reportRevenue');
const reportOrders = document.getElementById('reportOrders');

const seller = getCurrentSeller();
if (!seller) {
  window.location.href = 'seller-login.html';
}

function getOrders() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.orders) || '[]');
}

function renderChart() {
  const orders = getOrders();
  const labels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const data = labels.map(() => orders.reduce((sum, order) => sum + (order.total || 0), 0) / 7);
  if (salesChart) {
    new Chart(salesChart, {
      type: 'bar',
      data: {
        labels,
        datasets: [{ label: 'Penjualan', data, backgroundColor: '#ff7a00' }],
      },
      options: { responsive: true, plugins: { legend: { display: false } } },
    });
  }
  reportRevenue.textContent = formatCurrency(orders.reduce((sum, order) => sum + (order.total || 0), 0));
  reportOrders.textContent = orders.length;
}

renderChart();
