export function formatRupiah(amount: number): string {
  const safeNum = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rp${String(safeNum).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function formatRupiahInput(value: number | string | undefined): string {
  if (value === undefined || value === null || value === '') return '';
  const numStr = String(value).replace(/\D/g, '');
  if (!numStr) return '';
  return `Rp${numStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function parseRupiahInput(displayValue: string | undefined): number {
  if (!displayValue) return 0;
  const cleaned = displayValue.replace(/\D/g, '');
  return cleaned ? Number(cleaned) : 0;
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function sanitizeWhatsappNumber(raw: string): string {
  const digitsOnly = raw.replace(/\D/g, '');
  if (digitsOnly.startsWith('08')) {
    return `62${digitsOnly.slice(1)}`;
  }
  return digitsOnly;
}

export function isValidWhatsappNumber(raw: string): boolean {
  const cleaned = raw.trim();
  return /^\d{8,15}$/.test(cleaned);
}
