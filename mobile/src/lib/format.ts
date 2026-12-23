import { UNPUBLISHED } from '@/lib/config';

export function isUnpublished(value?: string | null) {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/placeholder/i.test(trimmed)) return true;
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) return true;
  return false;
}

export function publishedText(value?: string | null) {
  return isUnpublished(value) ? UNPUBLISHED : String(value).trim();
}

export function formatWhen(value?: string | null) {
  if (!value) return UNPUBLISHED;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export function formatDay(value?: string | null) {
  if (!value) return UNPUBLISHED;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', { dateStyle: 'medium' });
}

export function labelize(value?: string | null) {
  if (!value) return '';
  return value.replaceAll('_', ' ');
}
