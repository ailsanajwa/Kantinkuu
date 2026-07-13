import { showToast, attachRippleHandlers, formatCurrency, getCurrentUser, updateCartCount, loadJSON } from './utils.js';
import { seedStorage } from './storage.js';

seedStorage();
attachRippleHandlers();
updateCartCount();

const userName = document.getElementById('userName');
const vendorList = document.getElementById('vendorList');
const recommendationList = document.getElementById('recommendationList');
const searchInput = document.getElementById('searchInput');

const user = getCurrentUser();
if (!user) {
  window.location.href = 'index.html';
}
userName.textContent = user?.name?.split(' ')[0] || 'User';

async function renderVendors() {
  const data = await loadJSON('assets/data/menu.json');
  const vendors = data.vendors || [];
  vendorList.innerHTML = '';
  vendors.forEach((vendor) => {
    const card = document.createElement('div');
    card.className = 'card vendor-card';
    card.innerHTML = `
      <img class="vendor-thumb" src="${vendor.image}" alt="${vendor.name}" loading="lazy" />
      <div class="vendor-meta">
        <h3>${vendor.name}</h3>
        <div class="meta">${vendor.tagline}</div>
        <div class="meta mt-2"><i class="fa-solid fa-location-dot"></i> ${vendor.location}</div>
        <div class="meta"><i class="fa-solid fa-star" style="color: #ffb800"></i> ${vendor.rating}</div>
      </div>
    `;
    card.addEventListener('click', () => {
      localStorage.setItem('selectedVendor', JSON.stringify(vendor));
      window.location.href = 'menu.html';
    });
    vendorList.appendChild(card);
  });
}

async function renderRecommendations() {
  const data = await loadJSON('assets/data/menu.json');
  const items = data.vendors.flatMap((vendor) => vendor.items.map((item) => ({ ...item, vendorName: vendor.name })));
  const filtered = items.filter((item) => item.category !== 'Snack').slice(0, 4);
  recommendationList.innerHTML = '';
  filtered.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'card menu-card';
    card.innerHTML = `
      <img src="${item.image}" style="border-radius:16px; height:140px; object-fit:cover;" alt="${item.name}" loading="lazy" />
      <h3>${item.name}</h3>
      <div class="meta">${item.vendorName}</div>
      <div class="price">${formatCurrency(item.price)}</div>
      <button class="btn mt-2" data-item='${JSON.stringify(item)}'>Tambah</button>
    `;
    card.querySelector('button').addEventListener('click', () => addToCart(item));
    recommendationList.appendChild(card);
  });
}

function addToCart(item) {
  const cart = JSON.parse(localStorage.getItem('kantinku_cart') || '[]');
  const existing = cart.find((entry) => entry.id === item.id);
  if (existing) existing.qty += 1; else cart.push({ ...item, qty: 1 });
  localStorage.setItem('kantinku_cart', JSON.stringify(cart));
  updateCartCount();
  showToast(`${item.name} ditambahkan`);
}

searchInput?.addEventListener('input', async (event) => {
  const keyword = event.target.value.toLowerCase();
  const data = await loadJSON('assets/data/menu.json');
  const vendors = data.vendors.filter((vendor) => vendor.name.toLowerCase().includes(keyword) || vendor.tagline.toLowerCase().includes(keyword));
  vendorList.innerHTML = '';
  vendors.forEach((vendor) => {
    const card = document.createElement('div');
    card.className = 'card vendor-card';
    card.innerHTML = `
      <img class="vendor-thumb" src="${vendor.image}" alt="${vendor.name}" loading="lazy" />
      <div class="vendor-meta">
        <h3>${vendor.name}</h3>
        <div class="meta">${vendor.tagline}</div>
      </div>
    `;
    card.addEventListener('click', () => {
      localStorage.setItem('selectedVendor', JSON.stringify(vendor));
      window.location.href = 'menu.html';
    });
    vendorList.appendChild(card);
  });
});

renderVendors();
renderRecommendations();
