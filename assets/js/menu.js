import { showToast, attachRippleHandlers, formatCurrency, updateCartCount, loadJSON } from './utils.js';
import { seedStorage } from './storage.js';

seedStorage();
attachRippleHandlers();
updateCartCount();

const vendorName = document.getElementById('vendorName');
const vendorLocation = document.getElementById('vendorLocation');
const menuList = document.getElementById('menuList');
const categoryChips = document.getElementById('categoryChips');
const menuSearch = document.getElementById('menuSearch');

let selectedCategory = 'Semua';
let currentItems = [];

function getSelectedVendor() {
  return JSON.parse(localStorage.getItem('selectedVendor') || 'null');
}

function renderCategories(items) {
  const categories = ['Semua', ...new Set(items.map((item) => item.category))];
  categoryChips.innerHTML = categories.map((category) => `
    <button class="chip ${selectedCategory === category ? 'active' : ''}" data-category="${category}">${category}</button>
  `).join('');
  categoryChips.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      selectedCategory = chip.dataset.category;
      renderMenu(currentItems);
    });
  });
}

function renderMenu(items) {
  currentItems = items;
  let filtered = items;
  if (selectedCategory !== 'Semua') filtered = items.filter((item) => item.category === selectedCategory);
  const keyword = menuSearch.value.toLowerCase();
  filtered = filtered.filter((item) => item.name.toLowerCase().includes(keyword));
  menuList.innerHTML = filtered.length ? filtered.map((item) => `
    <div class="card menu-card">
      <img src="${item.image}" style="border-radius:16px; height:140px; object-fit:cover;" alt="${item.name}" loading="lazy" />
      <h3>${item.name}</h3>
      <div class="meta">${item.category}</div>
      <div class="price">${formatCurrency(item.price)}</div>
      <button class="btn mt-2 add-btn" data-item='${JSON.stringify(item)}'>Tambah</button>
    </div>
  `).join('') : '<div class="empty-state card">Tidak ada menu sesuai pencarian.</div>';
  menuList.querySelectorAll('.add-btn').forEach((button) => button.addEventListener('click', () => addToCart(JSON.parse(button.dataset.item))));
}

function addToCart(item) {
  const cart = JSON.parse(localStorage.getItem('kantinku_cart') || '[]');
  const existing = cart.find((entry) => entry.id === item.id);
  if (existing) existing.qty += 1; else cart.push({ ...item, qty: 1 });
  localStorage.setItem('kantinku_cart', JSON.stringify(cart));
  updateCartCount();
  showToast(`${item.name} ditambahkan`);
}

async function init() {
  const vendor = getSelectedVendor();
  if (!vendor) {
    window.location.href = 'home.html';
    return;
  }
  vendorName.textContent = vendor.name;
  vendorLocation.textContent = vendor.location;
  const data = await loadJSON('assets/data/menu.json');
  const vendorData = data.vendors.find((entry) => entry.id === vendor.id);
  renderCategories(vendorData.items);
  renderMenu(vendorData.items);
}

menuSearch?.addEventListener('input', () => renderMenu(currentItems));
init();
