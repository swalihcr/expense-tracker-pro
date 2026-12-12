export type TransactionType = 'expense' | 'income';

export interface Category {
  id: string;
  ml: string;
  en: string;
  emoji: string;
  color: string;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  userId?: string;
  type: TransactionType;
  title: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  note?: string;
  createdAt: number;
}

export interface TransactionInput {
  type: TransactionType;
  title: string;
  amount: number;
  category: string;
  date: string;
  note: string;
}

export interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'danger';
}

export type FilterType = 'all' | 'expense' | 'income';
