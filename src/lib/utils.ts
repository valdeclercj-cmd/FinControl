import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, currency: string = 'BRL (R$)', lang: string = 'pt-BR') {
  const code = currency.split(' ')[0] || 'BRL';
  return new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'pt-BR', {
    style: 'currency',
    currency: code,
  }).format(value);
}

export function formatDate(date: string | number | Date, lang: string = 'pt-BR') {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
}

export function formatRelativeDate(dateStr: string, lang: string = 'pt-BR') {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return lang === 'en' ? 'Today' : 'Hoje';
  if (d.toDateString() === yesterday.toDateString()) return lang === 'en' ? 'Yesterday' : 'Ontem';
  
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'pt-BR', {
    day: '2-digit',
    month: 'long',
  }).format(d);
}
