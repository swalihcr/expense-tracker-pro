'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Transaction, TransactionType, FilterType, ToastNotification } from '@/types/expense';
import { getDefaultSampleTransactions } from '@/data/categories';
import { getTodayDateString } from '@/utils/formatters';
import { exportTransactionsToCsv } from '@/utils/exportCsv';
import { Header } from '@/components/Header';
import { SummaryCards } from '@/components/SummaryCards';
import { TransactionForm } from '@/components/TransactionForm';
import { CategoryBreakdown } from '@/components/CategoryBreakdown';
import { DailyTransactions } from '@/components/DailyTransactions';
import { Toast } from '@/components/Toast';

const STORAGE_KEY = 'malayalam_expense_tracker_v1';
const THEME_KEY = 'malayalam_expense_tracker_theme';

export default function ExpenseTrackerPage() {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<string>('');

  // Toast notifications
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'danger' = 'success') => {
    const id = 'toast_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  // Initial load from localStorage
  useEffect(() => {
    // Theme
    const savedTheme = (localStorage.getItem(THEME_KEY) as 'dark' | 'light') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Transactions
    const savedTxs = localStorage.getItem(STORAGE_KEY);
    if (savedTxs === null) {
      const defaultData = getDefaultSampleTransactions(getTodayDateString);
      setTransactions(defaultData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    } else {
      try {
        const parsed = JSON.parse(savedTxs);
        setTransactions(Array.isArray(parsed) ? parsed : []);
      } catch (e) {
        setTransactions([]);
      }
    }

    setMounted(true);
  }, []);

  // Sync transactions to localStorage
  const updateTransactions = (newTxs: Transaction[]) => {
    setTransactions(newTxs);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newTxs));
  };

  // Toggle Theme
  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem(THEME_KEY, nextTheme);
  };

  // Export to CSV
  const handleExportCsv = () => {
    if (transactions.length === 0) {
      showToast('ഡൗൺലോഡ് ചെയ്യാൻ കണക്കുകൾ ഇല്ല!', 'danger');
      return;
    }
    const success = exportTransactionsToCsv(transactions);
    if (success) {
      showToast('CSV ഫയൽ ഡൗൺലോഡ് ചെയ്തു!', 'success');
    }
  };

  // Add / Edit Transaction
  const handleFormSubmit = (data: {
    type: TransactionType;
    title: string;
    amount: number;
    date: string;
    category: string;
    note: string;
  }) => {
    if (editingTransaction) {
      // Update
      const updated = transactions.map((t) =>
        t.id === editingTransaction.id
          ? {
              ...t,
              ...data,
            }
          : t
      );
      updateTransactions(updated);
      setEditingTransaction(null);
      showToast('കണക്ക് വിജയകരമായി തിരുത്തി! (Updated)', 'success');
    } else {
      // Create
      const newTx: Transaction = {
        id: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        ...data,
        createdAt: Date.now(),
      };
      const updated = [newTx, ...transactions];
      updateTransactions(updated);
      showToast(
        data.type === 'income'
          ? 'പുതിയ വരവ് ചേർത്തു! (Income added)'
          : 'പുതിയ ചെലവ് ചേർത്തു! (Expense added)',
        'success'
      );
    }
  };

  // Delete Transaction
  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter((t) => t.id !== id);
    if (editingTransaction && editingTransaction.id === id) {
      setEditingTransaction(null);
    }
    updateTransactions(updated);
    showToast('കണക്ക് നീക്കം ചെയ്തു (Deleted)', 'danger');
  };

  // Load Sample Data
  const handleLoadSample = () => {
    const samples = getDefaultSampleTransactions(getTodayDateString);
    updateTransactions(samples);
    setEditingTransaction(null);
    showToast('സാമ്പിൾ ഡാറ്റ ചേർത്തു! (Sample data loaded)', 'success');
  };

  // Clear All
  const handleClearAll = () => {
    if (transactions.length === 0) return;
    if (window.confirm('എല്ലാ വരവ്-ചെലവ് കണക്കുകളും മായ്ക്കണമെന്ന് ഉറപ്പാണോ? (Clear all entries?)')) {
      updateTransactions([]);
      setEditingTransaction(null);
      showToast('എല്ലാ കണക്കുകളും നീക്കം ചെയ്തു (All cleared)', 'danger');
    }
  };

  // Category Filter Toggle from Donut Chart / List
  const handleSelectCategory = (catId: string) => {
    if (filterCategory === catId) {
      setFilterCategory('all');
    } else {
      setFilterCategory(catId);
    }
  };

  // Summary Calculations
  const { totalIncome, totalExpense, balance, todayExpense, incomeCount } = useMemo(() => {
    const todayStr = getTodayDateString(0);
    let inc = 0;
    let exp = 0;
    let todayExp = 0;
    let incCount = 0;

    for (const tx of transactions) {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        inc += amt;
        incCount++;
      } else {
        exp += amt;
        if (tx.date === todayStr) {
          todayExp += amt;
        }
      }
    }

    return {
      totalIncome: inc,
      totalExpense: exp,
      balance: inc - exp,
      todayExpense: todayExp,
      incomeCount: incCount,
    };
  }, [transactions]);

  // Header date text
  const currentDateText = useMemo(() => {
    const now = new Date();
    return now.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }, []);

  if (!mounted) {
    return (
      <div className="app-container" style={{ opacity: 0 }}>
        {/* Prevent hydration flash */}
      </div>
    );
  }

  return (
    <>
      {/* Background Decorative Glows */}
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />

      <div className="app-container">
        {/* Header / Navbar */}
        <Header
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onExportCsv={handleExportCsv}
          currentDateText={currentDateText}
        />

        {/* Top Summary Cards */}
        <SummaryCards
          balance={balance}
          totalIncome={totalIncome}
          totalExpense={totalExpense}
          todayExpense={todayExpense}
          incomeCount={incomeCount}
          totalCount={transactions.length}
        />

        {/* Main Content Grid */}
        <main className="main-grid">
          {/* Left Column: Add/Edit Transaction & Category Breakdown */}
          <div className="left-col">
            <TransactionForm
              editingTransaction={editingTransaction}
              onSubmit={handleFormSubmit}
              onCancelEdit={() => setEditingTransaction(null)}
            />

            <CategoryBreakdown
              transactions={transactions}
              selectedCategory={filterCategory}
              onSelectCategory={handleSelectCategory}
            />
          </div>

          {/* Right Column: Filters & Daily Transactions List */}
          <div className="right-col">
            <DailyTransactions
              transactions={transactions}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filterType={filterType}
              onFilterTypeChange={setFilterType}
              filterCategory={filterCategory}
              onFilterCategoryChange={setFilterCategory}
              filterDate={filterDate}
              onFilterDateChange={setFilterDate}
              onClearDateFilter={() => setFilterDate('')}
              onLoadSample={handleLoadSample}
              onClearAll={handleClearAll}
              onEdit={(tx) => {
                setEditingTransaction(tx);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onDelete={handleDeleteTransaction}
            />
          </div>
        </main>

        <footer className="app-footer">
          <p>
            Expense Tracker • വരവ്-ചെലവ് കണക്ക് • നിങ്ങളുടെ ഡാറ്റ സുരക്ഷിതമായി ബ്രൗസറിൽ സൂക്ഷിക്കുന്നു
          </p>
        </footer>
      </div>

      {/* Toast Notifications */}
      <Toast toasts={toasts} />
    </>
  );
}
