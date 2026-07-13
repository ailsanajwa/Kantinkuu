import { showToast, attachRippleHandlers, getCurrentUser, getCurrentSeller, STORAGE_KEYS } from './utils.js';
import { seedStorage } from './storage.js';

seedStorage();
attachRippleHandlers();

const loginForm = document.getElementById('loginForm');
const registerBtn = document.getElementById('registerBtn');

async function loadUsers() {
  const response = await fetch('assets/data/users.json');
  return response.json();
}

loginForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const users = await loadUsers();
  const match = users.find((user) => user.email === email && user.password === password);
  if (match) {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(match));
    showToast('Login berhasil');
    setTimeout(() => window.location.href = 'home.html', 600);
  } else {
    showToast('Email atau password salah');
  }
});

registerBtn?.addEventListener('click', async () => {
  const users = await loadUsers();
  const name = prompt('Nama lengkap');
  const email = prompt('Email');
  const password = prompt('Password');
  const address = prompt('Alamat');
  const newUser = { id: Date.now(), name, email, password, address, phone: '' };
  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(newUser));
  showToast('Akun berhasil dibuat');
  window.location.href = 'home.html';
});

if (window.location.pathname.includes('home.html')) {
  const user = getCurrentUser();
  if (!user) window.location.href = 'index.html';
}

if (window.location.pathname.includes('seller-dashboard.html') || window.location.pathname.includes('seller-orders.html') || window.location.pathname.includes('seller-detail.html') || window.location.pathname.includes('seller-process.html') || window.location.pathname.includes('seller-report.html') || window.location.pathname.includes('seller-profile.html')) {
  const seller = getCurrentSeller();
  if (!seller) window.location.href = 'seller-login.html';
}
