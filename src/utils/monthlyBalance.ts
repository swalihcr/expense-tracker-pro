import { Transaction } from '@/types/expense';
import {
  formatMonthYearLabel,
  getCurrentMonthString,
  shiftMonthString,
} from './formatters';

/**
 * Computes the transactions to display for a specific month (`YYYY-MM`),
 * including automatic carry-forward of any positive balance from the previous month
 * as an income entry under `other_inc` ("മറ്റു വരുമാനം") titled:
 * `"previous Balance is <Month Year>"`.
 */
export function computeMonthlyViewTransactions(
  allTransactions: Transaction[],
  selectedMonth: string
): Transaction[] {
  const selectedMonthTxs = allTransactions.filter((tx) =>
    tx.date.startsWith(selectedMonth)
  );

  if (allTransactions.length === 0) {
    return selectedMonthTxs;
  }

  // Find earliest month in allTransactions
  let minMonth = allTransactions[0].date.slice(0, 7);
  for (const tx of allTransactions) {
    const m = tx.date.slice(0, 7);
    if (m && m < minMonth) {
      minMonth = m;
    }
  }

  if (selectedMonth <= minMonth) {
    return selectedMonthTxs;
  }

  // Group income and expense totals by month (YYYY-MM)
  const monthlyTotals = new Map<string, { income: number; expense: number }>();
  for (const tx of allTransactions) {
    const m = tx.date.slice(0, 7);
    if (!m) continue;
    const entry = monthlyTotals.get(m) || { income: 0, expense: 0 };
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      entry.income += amt;
    } else {
      entry.expense += amt;
    }
    monthlyTotals.set(m, entry);
  }

  // Walk month-by-month from minMonth up to the month immediately before selectedMonth
  const prevMonth = shiftMonthString(selectedMonth, -1);
  let cursor = minMonth;
  let runningCarryForward = 0;
  let guard = 0;

  while (cursor <= prevMonth && guard < 600) {
    const totals = monthlyTotals.get(cursor) || { income: 0, expense: 0 };
    const endBalance = runningCarryForward + totals.income - totals.expense;
    runningCarryForward = endBalance > 0 ? endBalance : 0;

    if (cursor === prevMonth) break;
    cursor = shiftMonthString(cursor, 1);
    guard++;
  }

  if (runningCarryForward <= 0) {
    return selectedMonthTxs;
  }

  const prevMonthLabel = formatMonthYearLabel(prevMonth);
  const carryForwardTx: Transaction = {
    id: `carry_forward_${selectedMonth}`,
    type: 'income',
    title: `previous Balance is ${prevMonthLabel}`,
    amount: Number(runningCarryForward.toFixed(2)),
    category: 'other_inc',
    date: `${selectedMonth}-01`,
    note: `${prevMonthLabel} ബാലൻസ്`,
    createdAt: 0,
    isAutoCarryForward: true,
  };

  return [...selectedMonthTxs, carryForwardTx];
}

/**
 * Generates sorted YYYY-MM options covering all transaction months,
 * the current month, the selected month, and a couple of adjacent months.
 */
export function getAvailableMonthOptions(
  allTransactions: Transaction[],
  selectedMonth: string
): string[] {
  const currentMonth = getCurrentMonthString();
  const monthSet = new Set<string>([
    currentMonth,
    shiftMonthString(currentMonth, -1),
    shiftMonthString(currentMonth, 1),
    selectedMonth,
  ]);

  for (const tx of allTransactions) {
    const m = tx.date.slice(0, 7);
    if (m && /^\d{4}-\d{2}$/.test(m)) {
      monthSet.add(m);
    }
  }

  return Array.from(monthSet).sort((a, b) => b.localeCompare(a));
}
