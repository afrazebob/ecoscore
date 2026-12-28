const pad2 = (n) => String(n).padStart(2, '0');

export function formatDateTime(iso) {
  const d = new Date(iso);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} às ${pad2(
    d.getHours()
  )}:${pad2(d.getMinutes())}`;
}

export function formatDate(iso) {
  const d = new Date(iso);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function normalizeText(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function parseNumber(text) {
  const n = parseFloat(String(text).replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
}
