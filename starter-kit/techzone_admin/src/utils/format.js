import { categoryNames } from '../data/sample.js';

export function formatPrice(price) {
  const num = Number(price);
  if (!Number.isFinite(num)) return '0 ₫';
  return `${new Intl.NumberFormat('vi-VN').format(num)} ₫`;
}

export function getCategoryName(categoryId, categories = []) {
  const found = categories.find((c) => c.id === categoryId);
  if (found) return found.name;
  return categoryNames[categoryId] || categoryId || '';
}