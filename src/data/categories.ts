import { Category, Transaction } from '@/types/expense';

export const CATEGORIES: Record<string, Category> = {
  // Expense Categories
  food: { id: 'food', ml: 'ഭക്ഷണം', en: 'Food & Dining', emoji: '🍔', color: '#f97316', type: 'expense' },
  travel: { id: 'travel', ml: 'യാത്ര', en: 'Travel & Fuel', emoji: '🚗', color: '#3b82f6', type: 'expense' },
  shopping: { id: 'shopping', ml: 'ഷോപ്പിംഗ്', en: 'Shopping', emoji: '🛍️', color: '#ec4899', type: 'expense' },
  bills: { id: 'bills', ml: 'ബില്ലുകൾ', en: 'Bills & Utilities', emoji: '💡', color: '#eab308', type: 'expense' },
  health: { id: 'health', ml: 'ആരോഗ്യം', en: 'Health & Medical', emoji: '🏥', color: '#ef4444', type: 'expense' },
  entertainment: { id: 'entertainment', ml: 'വിനോദം', en: 'Entertainment', emoji: '🎬', color: '#a855f7', type: 'expense' },
  education: { id: 'education', ml: 'വിദ്യാഭ്യാസം', en: 'Education', emoji: '📚', color: '#06b6d4', type: 'expense' },
  other_exp: { id: 'other_exp', ml: 'മറ്റുള്ളവ', en: 'Other Expense', emoji: '📦', color: '#64748b', type: 'expense' },

  // Income Categories
  salary: { id: 'salary', ml: 'ശമ്പളം', en: 'Salary', emoji: '💰', color: '#10b981', type: 'income' },
  business: { id: 'business', ml: 'ബിസിനസ്സ്', en: 'Business', emoji: '📈', color: '#14b8a6', type: 'income' },
  freelance: { id: 'freelance', ml: 'ഫ്രീലാൻസ്', en: 'Freelance', emoji: '💻', color: '#6366f1', type: 'income' },
  other_inc: { id: 'other_inc', ml: 'മറ്റു വരുമാനം', en: 'Other Income', emoji: '✨', color: '#8b5cf6', type: 'income' },
};

export const EXPENSE_CATEGORIES = Object.values(CATEGORIES).filter((c) => c.type === 'expense');
export const INCOME_CATEGORIES = Object.values(CATEGORIES).filter((c) => c.type === 'income');

export function getDefaultSampleTransactions(getTodayDateStr: (offsetDays?: number) => string): Transaction[] {
  const today = getTodayDateStr(0);
  const yesterday = getTodayDateStr(1);
  const twoDaysAgo = getTodayDateStr(2);
  const now = Date.now();

  return [
    {
      id: 'tx_sample_1',
      type: 'income',
      title: 'മാസ ശമ്പളം (Monthly Salary)',
      amount: 35000,
      category: 'salary',
      date: twoDaysAgo,
      note: 'Bank Transfer',
      createdAt: now - 300000,
    },
    {
      id: 'tx_sample_2',
      type: 'expense',
      title: 'സൂപ്പർമാർക്കറ്റ് & പച്ചക്കറി (Groceries)',
      amount: 1250,
      category: 'food',
      date: yesterday,
      note: 'UPI Payment',
      createdAt: now - 240000,
    },
    {
      id: 'tx_sample_3',
      type: 'expense',
      title: 'പെട്രോൾ & ബസ് ചാർജ് (Fuel & Travel)',
      amount: 650,
      category: 'travel',
      date: yesterday,
      note: 'Bike Petrol',
      createdAt: now - 180000,
    },
    {
      id: 'tx_sample_4',
      type: 'expense',
      title: 'കറന്റ് ബിൽ & മൊബൈൽ റീചാർജ്',
      amount: 1499,
      category: 'bills',
      date: today,
      note: 'KSEB + Jio',
      createdAt: now - 120000,
    },
    {
      id: 'tx_sample_5',
      type: 'expense',
      title: 'ഉച്ചഭക്ഷണം & ചായ (Lunch & Tea)',
      amount: 280,
      category: 'food',
      date: today,
      note: 'Hotel Rahmath',
      createdAt: now - 60000,
    },
  ];
}
