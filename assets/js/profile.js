import { showToast, attachRippleHandlers, updateCartCount, getCurrentUser } from './utils.js';
import { seedStorage } from './storage.js';

seedStorage();
attachRippleHandlers();
updateCartCount();

const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const profileAddress = document.getElementById('profileAddress');
const logoutBtn = document.getElementById('logoutBtn');

const user = getCurrentUser();
if (!user) {
  window.location.href = 'index.html';
}
profileName.textContent = user?.name || 'Nama User';
profileEmail.textContent = user?.email || 'email@example.com';
profileAddress.textContent = user?.address || '-';

logoutBtn?.addEventListener('click', () => {
  localStorage.removeItem('kantinku_user');
  showToast('Berhasil logout');
  setTimeout(() => window.location.href = 'index.html', 600);
});
