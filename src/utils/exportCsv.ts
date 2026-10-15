import { Transaction } from '@/types/expense';
import { CATEGORIES } from '@/data/categories';
import { getTodayDateString } from './formatters';

export function exportTransactionsToCsv(transactions: Transaction[]): boolean {
  if (!transactions || transactions.length === 0) {
    return false;
  }

  const headers = ['Date', 'Type', 'Category (ML)', 'Category (EN)', 'Description', 'Amount (INR)', 'Note'];
  const rows = transactions.map((tx) => {
    const cat = CATEGORIES[tx.category] || CATEGORIES.other_exp;
    return [
      tx.date,
      tx.type.toUpperCase(),
      `"${cat.ml}"`,
      `"${cat.en}"`,
      `"${(tx.title || '').replace(/"/g, '""')}"`,
      tx.amount,
      `"${(tx.note || '').replace(/"/g, '""')}"`,
    ].join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `expense-tracker-${getTodayDateString(0)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
}
