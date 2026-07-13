import { STORAGE_KEYS } from './utils.js';

export function seedStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.orders)) {
    localStorage.setItem(STORAGE_KEYS.orders, '[]');
  }
  if (!localStorage.getItem(STORAGE_KEYS.history)) {
    localStorage.setItem(STORAGE_KEYS.history, '[]');
  }
  if (!localStorage.getItem(STORAGE_KEYS.status)) {
    localStorage.setItem(STORAGE_KEYS.status, '[]');
  }
  if (!localStorage.getItem(STORAGE_KEYS.cart)) {
    localStorage.setItem(STORAGE_KEYS.cart, '[]');
  }
}
