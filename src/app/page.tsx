'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import {
  Transaction,
  TransactionInput,
  FilterType,
  ToastNotification,
  Debt,
  DebtInput,
  DebtStatus,
  SavingsEntry,
  SavingsInput,
  AppTab,
} from '@/types/expense';
import {
  Wallet,
  HandCoins,
  PiggyBank,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { getDefaultSampleTransactions } from '@/data/categories';
import {
  getTodayDateString,
  getCurrentMonthString,
  formatMonthYearLabel,
  shiftMonthString,
} from '@/utils/formatters';
import {
  computeMonthlyViewTransactions,
  getAvailableMonthOptions,
} from '@/utils/monthlyBalance';
import { exportTransactionsToCsv } from '@/utils/exportCsv';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  fetchUserTransactions,
  createTransaction,
  createManyTransactions,
  updateTransaction,
  deleteTransactionById,
  deleteAllUserTransactions,
} from '@/lib/transactionsService';
import {
  fetchUserDebts,
  createDebt,
  updateDebt,
  updateDebtStatus,
  deleteDebtById,
} from '@/lib/debtsService';
import {
  fetchUserSavings,
  createSavings,
  updateSavings,
  deleteSavingsById,
} from '@/lib/savingsService';
import { useTheme } from '@/hooks/useTheme';
import { Header } from '@/components/Header';
import { SummaryCards } from '@/components/SummaryCards';
import { TransactionForm } from '@/components/TransactionForm';
import { CategoryBreakdown } from '@/components/CategoryBreakdown';
import { DailyTransactions } from '@/components/DailyTransactions';
import { KadamSection } from '@/components/KadamSection';
import { SavingsSection } from '@/components/SavingsSection';
import { Toast } from '@/components/Toast';
import { SupabaseSetupNotice } from '@/components/SupabaseSetupNotice';

export default function ExpenseTrackerPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const configured = isSupabaseConfigured();

  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [debtsLoading, setDebtsLoading] = useState(false);
  const [savingsLoading, setSavingsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDebtSubmitting, setIsDebtSubmitting] = useState(false);
  const [isSavingsSubmitting, setIsSavingsSubmitting] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('transactions');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthString());
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [savings, setSavings] = useState<SavingsEntry[]>([]);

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

  const loadTransactions = useCallback(async () => {
    setDataLoading(true);
    try {
      const rows = await fetchUserTransactions();
      setTransactions(rows);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ഡാറ്റ ലോഡ് ചെയ്യുന്നതിൽ പിശക്';
      showToast(`പിശക്: ${msg}`, 'danger');
    } finally {
      setDataLoading(false);
    }
  }, [showToast]);

  const loadDebts = useCallback(async () => {
    setDebtsLoading(true);
    try {
      const rows = await fetchUserDebts();
      setDebts(rows);

      // Show a toast reminder if any pending debt is due today or overdue
      const todayStr = getTodayDateString(0);
      const urgentCount = rows.filter(
        (d) => d.status === 'pending' && Boolean(d.dueDate) && d.dueDate! <= todayStr
      ).length;
      if (urgentCount > 0) {
        showToast(
          `ഓർമ്മപ്പെടുത്തൽ: ${urgentCount} കടം (Debt) തീയതി ഇന്ന്/കഴിഞ്ഞു!`,
          'danger'
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'കടം കണക്കുകൾ ലോഡ് ചെയ്യുന്നതിൽ പിശക്';
      showToast(`പിശക്: ${msg}`, 'danger');
    } finally {
      setDebtsLoading(false);
    }
  }, [showToast]);

  const loadSavings = useCallback(async () => {
    setSavingsLoading(true);
    try {
      const rows = await fetchUserSavings();
      setSavings(rows);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'സേവിംഗ്സ് ലോഡ് ചെയ്യുന്നതിൽ പിശക്';
      showToast(`പിശക്: ${msg}`, 'danger');
    } finally {
      setSavingsLoading(false);
    }
  }, [showToast]);

  // Check Auth Session & Subscribe to Auth Changes
  useEffect(() => {
    if (!configured) {
      setAuthLoading(false);
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      if (!session?.user) {
        setAuthLoading(false);
        router.replace('/login');
        return;
      }
      setUser(session.user);
      setAuthLoading(false);
      loadTransactions();
      loadDebts();
      loadSavings();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (!session?.user) {
        setUser(null);
        setTransactions([]);
        setDebts([]);
        setSavings([]);
        router.replace('/login');
      } else {
        setUser(session.user);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [configured, router, loadTransactions, loadDebts, loadSavings]);

  // Logout Handler
  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    router.replace('/login');
  };

  // Monthly filtered transactions + automatic previous month balance carry-forward
  const monthlyTransactions = useMemo(() => {
    return computeMonthlyViewTransactions(transactions, selectedMonth);
  }, [transactions, selectedMonth]);

  const monthOptions = useMemo(() => {
    return getAvailableMonthOptions(transactions, selectedMonth);
  }, [transactions, selectedMonth]);

  // Export to CSV (exports selected month's view)
  const handleExportCsv = () => {
    if (monthlyTransactions.length === 0) {
      showToast('ഡൗൺലോഡ് ചെയ്യാൻ കണക്കുകൾ ഇല്ല!', 'danger');
      return;
    }
    const success = exportTransactionsToCsv(monthlyTransactions);
    if (success) {
      showToast('CSV ഫയൽ ഡൗൺലോഡ് ചെയ്തു!', 'success');
    }
  };

  // Add / Edit Transaction in Supabase
  const handleFormSubmit = async (data: TransactionInput): Promise<boolean> => {
    if (!user) return false;
    setIsSubmitting(true);

    try {
      if (editingTransaction) {
        const updatedTx = await updateTransaction(editingTransaction.id, data);
        setTransactions((prev) =>
          prev.map((t) => (t.id === updatedTx.id ? updatedTx : t))
        );
        setEditingTransaction(null);
        const updatedMonth = updatedTx.date.slice(0, 7);
        if (updatedMonth && updatedMonth !== selectedMonth) {
          setSelectedMonth(updatedMonth);
        }
        showToast('കണക്ക് വിജയകരമായി തിരുത്തി! (Updated)', 'success');
      } else {
        const createdTx = await createTransaction(user.id, data);
        setTransactions((prev) => [createdTx, ...prev]);
        const createdMonth = createdTx.date.slice(0, 7);
        if (createdMonth && createdMonth !== selectedMonth) {
          setSelectedMonth(createdMonth);
        }
        showToast(
          data.type === 'income'
            ? 'പുതിയ വരവ് ചേർത്തു! (Income added)'
            : 'പുതിയ ചെലവ് ചേർത്തു! (Expense added)',
          'success'
        );
      }
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'സേവ് ചെയ്യുന്നതിൽ പിശക്';
      showToast(`പിശക്: ${msg}`, 'danger');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Transaction from Supabase
  const handleDeleteTransaction = async (id: string) => {
    try {
      await deleteTransactionById(id);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      if (editingTransaction && editingTransaction.id === id) {
        setEditingTransaction(null);
      }
      showToast('കണക്ക് നീക്കം ചെയ്തു (Deleted)', 'danger');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'നീക്കം ചെയ്യുന്നതിൽ പിശക്';
      showToast(`പിശക്: ${msg}`, 'danger');
    }
  };

  // Load Sample Data into Supabase
  const handleLoadSample = async () => {
    if (!user) return;
    try {
      const sampleInputs: TransactionInput[] = getDefaultSampleTransactions(getTodayDateString).map(
        ({ type, title, amount, category, date, note }) => ({
          type,
          title,
          amount,
          category,
          date,
          note: note || '',
        })
      );
      const inserted = await createManyTransactions(user.id, sampleInputs);
      setTransactions((prev) => [...inserted, ...prev]);
      setEditingTransaction(null);
      showToast('സാമ്പിൾ ഡാറ്റ Supabase-ൽ ചേർത്തു! (Sample data saved)', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'സാമ്പിൾ ഡാറ്റ ചേർക്കുന്നതിൽ പിശക്';
      showToast(`പിശക്: ${msg}`, 'danger');
    }
  };

  // Clear All User Transactions in Supabase
  const handleClearAll = async () => {
    if (!user || transactions.length === 0) return;
    if (window.confirm('എല്ലാ വരവ്-ചെലവ് കണക്കുകളും മായ്ക്കണമെന്ന് ഉറപ്പാണോ? (Clear all entries?)')) {
      try {
        await deleteAllUserTransactions(user.id);
        setTransactions([]);
        setEditingTransaction(null);
        showToast('എല്ലാ കണക്കുകളും നീക്കം ചെയ്തു (All cleared)', 'danger');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'മായ്ക്കുന്നതിൽ പിശക്';
        showToast(`പിശക്: ${msg}`, 'danger');
      }
    }
  };

  // Category Filter Toggle from Donut Chart / List
  const handleSelectCategory = (catId: string) => {
    setFilterCategory((prev) => (prev === catId ? 'all' : catId));
  };

  // Summary Calculations (for the selected month + carry forward)
  const { totalIncome, totalExpense, balance, todayExpense, incomeCount } = useMemo(() => {
    const todayStr = getTodayDateString(0);
    let inc = 0;
    let exp = 0;
    let todayExp = 0;
    let incCount = 0;

    for (const tx of monthlyTransactions) {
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
  }, [monthlyTransactions]);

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

  if (!configured) {
    return (
      <>
        <div className="bg-glow bg-glow-1" />
        <div className="bg-glow bg-glow-2" />
        <SupabaseSetupNotice />
      </>
    );
  }

  if (authLoading || !user) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span>ലോഡ് ചെയ്യുന്നു... (Loading your account)</span>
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
          onToggleTheme={toggleTheme}
          onExportCsv={handleExportCsv}
          currentDateText={currentDateText}
          userEmail={user.email}
          onLogout={handleLogout}
        />

        {/* Mode Switcher Tabs: Varavu-Chelavu | Debt | Savings */}
        <div className="mode-tabs-bar" role="tablist" aria-label="Dashboard Sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'transactions'}
            className={`mode-tab ${activeTab === 'transactions' ? 'active' : ''}`}
            onClick={() => setActiveTab('transactions')}
          >
            <Wallet size={17} />
            <span>വരവ്-ചെലവ് (Income & Expense)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'kadam'}
            className={`mode-tab ${activeTab === 'kadam' ? 'active' : ''}`}
            onClick={() => setActiveTab('kadam')}
          >
            <HandCoins size={17} />
            <span>കടം (Debt)</span>
            {debts.filter((d) => d.status === 'pending').length > 0 && (
              <span className="mode-tab-badge">
                {debts.filter((d) => d.status === 'pending').length}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'savings'}
            className={`mode-tab ${activeTab === 'savings' ? 'active' : ''}`}
            onClick={() => setActiveTab('savings')}
          >
            <PiggyBank size={17} />
            <span>Savings</span>
          </button>
        </div>

        {activeTab === 'transactions' ? (
          <>
            {/* Monthly Filter / Selector Bar */}
            <div className="month-selector-bar">
              <div className="month-selector-info">
                <Calendar size={18} />
                <span>
                  തിരഞ്ഞെടുത്ത മാസം: <strong>{formatMonthYearLabel(selectedMonth)}</strong>
                </span>
              </div>

              <div className="month-selector-controls">
                <button
                  type="button"
                  className="month-nav-btn"
                  onClick={() => setSelectedMonth((m) => shiftMonthString(m, -1))}
                  title="മുൻ മാസം (Previous Month)"
                  aria-label="Previous Month"
                >
                  <ChevronLeft size={18} />
                </button>

                <select
                  className="month-select"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  aria-label="Select Month and Year"
                >
                  {monthOptions.map((m) => (
                    <option key={m} value={m}>
                      {formatMonthYearLabel(m)}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="month-nav-btn"
                  onClick={() => setSelectedMonth((m) => shiftMonthString(m, 1))}
                  title="അടുത്ത മാസം (Next Month)"
                  aria-label="Next Month"
                >
                  <ChevronRight size={18} />
                </button>

                {selectedMonth !== getCurrentMonthString() && (
                  <button
                    type="button"
                    className="current-month-btn"
                    onClick={() => setSelectedMonth(getCurrentMonthString())}
                  >
                    ഈ മാസം (Current)
                  </button>
                )}
              </div>
            </div>

            {/* Top Summary Cards */}
            <SummaryCards
              balance={balance}
              totalIncome={totalIncome}
              totalExpense={totalExpense}
              todayExpense={todayExpense}
              incomeCount={incomeCount}
              totalCount={monthlyTransactions.length}
            />

            {/* Main Content Grid */}
            <main className="main-grid">
              {/* Left Column: Add/Edit Transaction & Category Breakdown */}
              <div className="left-col">
                <TransactionForm
                  editingTransaction={editingTransaction}
                  onSubmit={handleFormSubmit}
                  onCancelEdit={() => setEditingTransaction(null)}
                  isSubmitting={isSubmitting}
                />

                <CategoryBreakdown
                  transactions={monthlyTransactions}
                  selectedCategory={filterCategory}
                  onSelectCategory={handleSelectCategory}
                />
              </div>

              {/* Right Column: Filters & Daily Transactions List */}
              <div className="right-col">
                {dataLoading ? (
                  <section className="glass-card">
                    <div className="loading-screen" style={{ minHeight: '280px' }}>
                      <div className="spinner" />
                      <span>കണക്കുകൾ ലോഡ് ചെയ്യുന്നു...</span>
                    </div>
                  </section>
                ) : (
                  <DailyTransactions
                    transactions={monthlyTransactions}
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
                )}
              </div>
            </main>
          </>
        ) : activeTab === 'kadam' ? (
          <KadamSection
            debts={debts}
            loading={debtsLoading}
            isSubmitting={isDebtSubmitting}
            onCreateDebt={async (input: DebtInput) => {
              if (!user) return false;
              setIsDebtSubmitting(true);
              try {
                const created = await createDebt(user.id, input);
                setDebts((prev) => [created, ...prev]);
                showToast(
                  input.debtType === 'receivable'
                    ? 'കിട്ടാനുള്ള കടം രേഖപ്പെടുത്തി! (Saved)'
                    : 'കൊടുക്കാനുള്ള കടം രേഖപ്പെടുത്തി! (Saved)',
                  'success'
                );
                return true;
              } catch (err) {
                const msg = err instanceof Error ? err.message : 'സേവ് ചെയ്യുന്നതിൽ പിശക്';
                showToast(`പിശക്: ${msg}`, 'danger');
                return false;
              } finally {
                setIsDebtSubmitting(false);
              }
            }}
            onUpdateDebt={async (id: string, input: DebtInput) => {
              setIsDebtSubmitting(true);
              try {
                const updated = await updateDebt(id, input);
                setDebts((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
                showToast('കടം കണക്ക് തിരുത്തി! (Updated)', 'success');
                return true;
              } catch (err) {
                const msg = err instanceof Error ? err.message : 'തിരുത്തുന്നതിൽ പിശക്';
                showToast(`പിശക്: ${msg}`, 'danger');
                return false;
              } finally {
                setIsDebtSubmitting(false);
              }
            }}
            onToggleStatus={async (id: string, nextStatus: DebtStatus) => {
              try {
                const updated = await updateDebtStatus(id, nextStatus);
                setDebts((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
                showToast(
                  nextStatus === 'settled'
                    ? 'കടം തീർത്തതായി രേഖപ്പെടുത്തി! (Settled)'
                    : 'കടം വീണ്ടും തീർക്കാനുള്ളതിലേക്ക് മാറ്റി! (Reopened)',
                  'success'
                );
              } catch (err) {
                const msg = err instanceof Error ? err.message : 'അപ്ഡേറ്റ് ചെയ്യുന്നതിൽ പിശക്';
                showToast(`പിശക്: ${msg}`, 'danger');
              }
            }}
            onDeleteDebt={async (id: string) => {
              try {
                await deleteDebtById(id);
                setDebts((prev) => prev.filter((d) => d.id !== id));
                showToast('കടം കണക്ക് നീക്കം ചെയ്തു (Deleted)', 'danger');
              } catch (err) {
                const msg = err instanceof Error ? err.message : 'നീക്കം ചെയ്യുന്നതിൽ പിശക്';
                showToast(`പിശക്: ${msg}`, 'danger');
              }
            }}
          />
        ) : (
          <SavingsSection
            savings={savings}
            loading={savingsLoading}
            isSubmitting={isSavingsSubmitting}
            onCreateSavings={async (input: SavingsInput) => {
              if (!user) return false;
              setIsSavingsSubmitting(true);
              try {
                const created = await createSavings(user.id, input);
                setSavings((prev) => [created, ...prev]);
                showToast('സേവിംഗ്സ് ചേർത്തു! (Saved)', 'success');
                return true;
              } catch (err) {
                const msg = err instanceof Error ? err.message : 'സേവ് ചെയ്യുന്നതിൽ പിശക്';
                showToast(`പിശക്: ${msg}`, 'danger');
                return false;
              } finally {
                setIsSavingsSubmitting(false);
              }
            }}
            onUpdateSavings={async (id: string, input: SavingsInput) => {
              setIsSavingsSubmitting(true);
              try {
                const updated = await updateSavings(id, input);
                setSavings((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
                showToast('സേവിംഗ്സ് തിരുത്തി! (Updated)', 'success');
                return true;
              } catch (err) {
                const msg = err instanceof Error ? err.message : 'തിരുത്തുന്നതിൽ പിശക്';
                showToast(`പിശക്: ${msg}`, 'danger');
                return false;
              } finally {
                setIsSavingsSubmitting(false);
              }
            }}
            onDeleteSavings={async (id: string) => {
              try {
                await deleteSavingsById(id);
                setSavings((prev) => prev.filter((s) => s.id !== id));
                showToast('സേവിംഗ്സ് നീക്കം ചെയ്തു (Deleted)', 'danger');
              } catch (err) {
                const msg = err instanceof Error ? err.message : 'നീക്കം ചെയ്യുന്നതിൽ പിശക്';
                showToast(`പിശക്: ${msg}`, 'danger');
              }
            }}
          />
        )}

        <footer className="app-footer">
          <p>
            Expense Tracker • വരവ്-ചെലവ് കണക്ക് • നിങ്ങളുടെ ഡാറ്റ Supabase-ൽ സുരക്ഷിതമായി സൂക്ഷിക്കുന്നു
          </p>
        </footer>
      </div>

      {/* Toast Notifications */}
      <Toast toasts={toasts} />
    </>
  );
}
