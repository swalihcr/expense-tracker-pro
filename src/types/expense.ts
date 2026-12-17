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

export type DebtType = 'receivable' | 'payable';
export type DebtStatus = 'pending' | 'settled';

export interface Debt {
  id: string;
  userId?: string;
  debtType: DebtType;
  personName: string;
  amount: number;
  date: string; // YYYY-MM-DD
  dueDate?: string; // YYYY-MM-DD
  note?: string;
  status: DebtStatus;
  settledAt?: number;
  createdAt: number;
}

export interface DebtInput {
  debtType: DebtType;
  personName: string;
  amount: number;
  date: string;
  dueDate?: string;
  note: string;
}

export type DebtFilterType = 'all' | DebtType;
export type DebtStatusFilter = 'all' | DebtStatus;
export type AppTab = 'transactions' | 'kadam';

export interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'danger';
}

export type FilterType = 'all' | 'expense' | 'income';
