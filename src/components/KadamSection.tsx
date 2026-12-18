'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  HandCoins,
  ArrowUpRight,
  ArrowDownLeft,
  User,
  CalendarDays,
  StickyNote,
  CheckCircle2,
  Pencil,
  Trash2,
  Search,
  Clock,
  Check,
  RotateCcw,
  PlusCircle,
  Inbox,
  Scale,
  Bell,
  AlertTriangle,
} from 'lucide-react';
import {
  Debt,
  DebtInput,
  DebtType,
  DebtFilterType,
  DebtStatusFilter,
  DebtStatus,
} from '@/types/expense';
import { formatCurrency, getTodayDateString } from '@/utils/formatters';

interface KadamSectionProps {
  debts: Debt[];
  loading: boolean;
  isSubmitting: boolean;
  onCreateDebt: (input: DebtInput) => Promise<boolean>;
  onUpdateDebt: (id: string, input: DebtInput) => Promise<boolean>;
  onToggleStatus: (id: string, nextStatus: DebtStatus) => Promise<void>;
  onDeleteDebt: (id: string) => Promise<void>;
}

export const KadamSection: React.FC<KadamSectionProps> = ({
  debts,
  loading,
  isSubmitting,
  onCreateDebt,
  onUpdateDebt,
  onToggleStatus,
  onDeleteDebt,
}) => {
  // Form State
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  const [debtType, setDebtType] = useState<DebtType>('receivable');
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayDateString(0));
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<DebtFilterType>('all');
  const [statusFilter, setStatusFilter] = useState<DebtStatusFilter>('pending');

  // Browser Notification permission state
  const [notifPermission, setNotifPermission] = useState<string>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPermission(Notification.permission);
    }
  }, []);

  // Compute due-date reminders for pending debts
  const dueReminders = useMemo(() => {
    const today = getTodayDateString(0);
    const d = new Date();
    d.setDate(d.getDate() + 3);
    const threeDaysLater = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    return debts
      .filter((item) => item.status === 'pending' && Boolean(item.dueDate) && item.dueDate! <= threeDaysLater)
      .map((item) => {
        const due = item.dueDate!;
        const urgency: 'overdue' | 'today' | 'soon' =
          due < today ? 'overdue' : due === today ? 'today' : 'soon';
        return { ...item, urgency };
      })
      .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
  }, [debts]);

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted' && dueReminders.length > 0) {
      const first = dueReminders[0];
      new Notification('കടം (Debt) Reminder', {
        body: `${first.personName} - ${formatCurrency(first.amount)} (${
          first.debtType === 'payable' ? 'കൊടുക്കാനുള്ളത്' : 'കിട്ടാനുള്ളത്'
        }) Due: ${first.dueDate}`,
      });
    }
  };

  const resetForm = () => {
    setEditingDebt(null);
    setDebtType('receivable');
    setPersonName('');
    setAmount('');
    setDate(getTodayDateString(0));
    setDueDate('');
    setNote('');
  };

  const handleStartEdit = (debt: Debt) => {
    setEditingDebt(debt);
    setDebtType(debt.debtType);
    setPersonName(debt.personName);
    setAmount(String(debt.amount));
    setDate(debt.date);
    setDueDate(debt.dueDate || '');
    setNote(debt.note || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const numAmount = parseFloat(amount);
    if (!personName.trim() || isNaN(numAmount) || numAmount <= 0) {
      return;
    }

    const payload: DebtInput = {
      debtType,
      personName: personName.trim(),
      amount: numAmount,
      date: date || getTodayDateString(0),
      dueDate: dueDate || '',
      note: note.trim(),
    };

    const ok = editingDebt
      ? await onUpdateDebt(editingDebt.id, payload)
      : await onCreateDebt(payload);

    if (ok) {
      resetForm();
    }
  };

  // Summary calculations (strictly pending debts, completely separate from main income/expense)
  const {
    totalReceivable,
    totalPayable,
    receivableCount,
    payableCount,
    settledCount,
    netKadam,
  } = useMemo(() => {
    let rec = 0;
    let pay = 0;
    let recCnt = 0;
    let payCnt = 0;
    let setCnt = 0;

    for (const d of debts) {
      const amt = Number(d.amount) || 0;
      if (d.status === 'settled') {
        setCnt++;
        continue;
      }
      if (d.debtType === 'receivable') {
        rec += amt;
        recCnt++;
      } else {
        pay += amt;
        payCnt++;
      }
    }

    return {
      totalReceivable: rec,
      totalPayable: pay,
      receivableCount: recCnt,
      payableCount: payCnt,
      settledCount: setCnt,
      netKadam: rec - pay,
    };
  }, [debts]);

  // Filtered list
  const filteredDebts = useMemo(() => {
    return debts.filter((d) => {
      if (typeFilter !== 'all' && d.debtType !== typeFilter) return false;
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = d.personName.toLowerCase().includes(q);
        const matchNote = (d.note || '').toLowerCase().includes(q);
        if (!matchName && !matchNote) return false;
      }
      return true;
    });
  }, [debts, typeFilter, statusFilter, searchQuery]);

  const filteredTotal = useMemo(() => {
    return filteredDebts.reduce((acc, d) => {
      const amt = Number(d.amount) || 0;
      return d.debtType === 'receivable' ? acc + amt : acc - amt;
    }, 0);
  }, [filteredDebts]);

  let netStatusText = 'എല്ലാ കടങ്ങളും തീർന്നു!';
  if (receivableCount + payableCount > 0) {
    if (netKadam > 0) {
      netStatusText = 'നിങ്ങൾക്ക് കൂടുതൽ കിട്ടാനുണ്ട്';
    } else if (netKadam < 0) {
      netStatusText = 'നിങ്ങൾ കൂടുതൽ കൊടുക്കാനുണ്ട്';
    } else {
      netStatusText = 'കൊടുക്കാനുള്ളതും കിട്ടാനുള്ളതും തുല്യം';
    }
  }

  return (
    <>
      {/* Due Date Reminder Banner */}
      {dueReminders.length > 0 && (
        <div className="debt-reminder-banner" role="alert">
          <div className="debt-reminder-header">
            <div className="debt-reminder-title">
              <AlertTriangle size={18} />
              <span>
                കടം (Debt) ഓർമ്മപ്പെടുത്തൽ: {dueReminders.length} കണക്കുകൾ തീയതി എത്താറായി / കഴിഞ്ഞു!
              </span>
            </div>
            {typeof window !== 'undefined' &&
              'Notification' in window &&
              notifPermission !== 'granted' && (
                <button
                  type="button"
                  className="reminder-notif-btn"
                  onClick={handleEnableNotifications}
                >
                  <Bell size={14} />
                  <span>നോട്ടിഫിക്കേഷൻ അനുവദിക്കുക</span>
                </button>
              )}
          </div>
          <div className="debt-reminder-list">
            {dueReminders.map((rem) => (
              <div key={rem.id} className={`debt-reminder-pill ${rem.urgency}`}>
                <span className="rem-person">{rem.personName}</span>
                <span className="rem-type">
                  {rem.debtType === 'payable' ? 'കൊടുക്കാനുള്ളത്' : 'കിട്ടാനുള്ളത്'}
                </span>
                <strong>{formatCurrency(rem.amount)}</strong>
                <span className="rem-due">
                  {rem.urgency === 'overdue'
                    ? `സമയം കഴിഞ്ഞു (${rem.dueDate})`
                    : rem.urgency === 'today'
                    ? 'ഇന്ന് അവസാന തീയതി!'
                    : `Due: ${rem.dueDate}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Kadam Summary Cards (Separate from Varavu-Chelavu) */}
      <section className="summary-grid" aria-label="Debt Summary">
        {/* To Receive Card */}
        <div className="summary-card income-card">
          <div className="card-top">
            <div>
              <span className="card-label">കിട്ടാനുള്ളത് (To Receive)</span>
              <h2 className="card-amount income-text">{formatCurrency(totalReceivable)}</h2>
            </div>
            <div className="card-icon income-icon">
              <ArrowDownLeft size={22} />
            </div>
          </div>
          <div className="card-footer">
            <span className="meta-text">
              <strong>{receivableCount}</strong> പേരിൽ നിന്ന് കിട്ടാനുണ്ട്
            </span>
          </div>
        </div>

        {/* To Pay Card */}
        <div className="summary-card expense-card">
          <div className="card-top">
            <div>
              <span className="card-label">കൊടുക്കാനുള്ളത് (To Pay)</span>
              <h2 className="card-amount expense-text">{formatCurrency(totalPayable)}</h2>
            </div>
            <div className="card-icon expense-icon">
              <ArrowUpRight size={22} />
            </div>
          </div>
          <div className="card-footer">
            <span className="meta-text">
              <strong>{payableCount}</strong> പേർക്ക് കൊടുക്കാനുണ്ട്
            </span>
          </div>
        </div>

        {/* Net Kadam Card */}
        <div className="summary-card kadam-net-card">
          <div className="card-top">
            <div>
              <span className="card-label">നെറ്റ് കടം (Net Debt)</span>
              <h2 className="card-amount">{formatCurrency(netKadam)}</h2>
            </div>
            <div className="card-icon balance-icon">
              <Scale size={22} />
            </div>
          </div>
          <div className="card-footer">
            <span className="status-pill">
              <HandCoins size={14} />
              <span>
                {netStatusText} ({settledCount} തീർത്തത്)
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Two-Column Kadam Layout */}
      <main className="main-grid">
        {/* Left Column: Add / Edit Kadam Form */}
        <div className="left-col">
          <section className="glass-card form-card">
            <div className="section-header">
              <div className="section-title">
                {editingDebt ? <Pencil size={20} /> : <PlusCircle size={20} />}
                <h3>
                  {editingDebt
                    ? 'കടം തിരുത്തുക (Edit Debt)'
                    : 'പുതിയ കടം ചേർക്കുക (Add Debt)'}
                </h3>
              </div>
              {editingDebt && (
                <button
                  type="button"
                  className="cancel-edit-btn"
                  onClick={resetForm}
                >
                  റദ്ദാക്കുക (Cancel)
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} autoComplete="off">
              {/* Type Selector: Receivable vs Payable */}
              <div
                className="type-toggle-group"
                role="radiogroup"
                aria-label="Kadam Type"
              >
                <button
                  type="button"
                  className={`type-toggle income-toggle ${debtType === 'receivable' ? 'active' : ''}`}
                  onClick={() => setDebtType('receivable')}
                >
                  <ArrowDownLeft size={17} />
                  <span>കിട്ടാനുള്ളത് (Receive)</span>
                </button>

                <button
                  type="button"
                  className={`type-toggle expense-toggle ${debtType === 'payable' ? 'active' : ''}`}
                  onClick={() => setDebtType('payable')}
                >
                  <ArrowUpRight size={17} />
                  <span>കൊടുക്കാനുള്ളത് (Pay)</span>
                </button>
              </div>

              {/* Person Name */}
              <div className="form-group">
                <label htmlFor="kadamPerson">
                  {debtType === 'receivable'
                    ? 'ആരിൽ നിന്ന് കിട്ടാനുണ്ട്? (Person Name)'
                    : 'ആർക്ക് കൊടുക്കാനുണ്ട്? (Person Name)'}{' '}
                  <span className="req">*</span>
                </label>
                <div className="input-wrapper">
                  <User size={17} className="input-icon" />
                  <input
                    type="text"
                    id="kadamPerson"
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    placeholder="ഉദാ: രാഹുൽ, അജയ്, സുഹൃത്ത്..."
                    required
                    maxLength={60}
                  />
                </div>
              </div>

              {/* Amount & Date Row */}
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="kadamAmount">
                    തുക (Amount ₹) <span className="req">*</span>
                  </label>
                  <div className="input-wrapper">
                    <span className="currency-prefix">₹</span>
                    <input
                      type="number"
                      id="kadamAmount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      step="0.01"
                      min="0.01"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="kadamDate">
                    തീയതി (Date) <span className="req">*</span>
                  </label>
                  <div className="input-wrapper">
                    <CalendarDays size={17} className="input-icon" />
                    <input
                      type="date"
                      id="kadamDate"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Optional Due Date */}
              <div className="form-group">
                <label htmlFor="kadamDueDate">
                  തിരിച്ചു നൽകേണ്ട തീയതി (Due Date - Optional)
                </label>
                <div className="input-wrapper">
                  <Clock size={17} className="input-icon" />
                  <input
                    type="date"
                    id="kadamDueDate"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Optional Note */}
              <div className="form-group">
                <label htmlFor="kadamNote">കുറിപ്പ് (Optional Note)</label>
                <div className="input-wrapper">
                  <StickyNote size={17} className="input-icon" />
                  <input
                    type="text"
                    id="kadamNote"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="ഉദാ: GPay വഴി കൊടുത്തത്, ബസ് ചാർജ്..."
                    maxLength={80}
                  />
                </div>
              </div>

              <button type="submit" className="submit-btn" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <span className="inline-spinner" />
                    <span>സേവ് ചെയ്യുന്നു...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={19} />
                    <span>
                      {editingDebt
                        ? 'മാറ്റങ്ങൾ സേവ് ചെയ്യുക (Update Debt)'
                        : 'കടം രേഖപ്പെടുത്തുക (Save Debt)'}
                    </span>
                  </>
                )}
              </button>
            </form>
          </section>
        </div>

        {/* Right Column: Kadam List & Filters */}
        <div className="right-col">
          <section className="glass-card history-card">
            <div className="section-header history-header">
              <div className="section-title">
                <HandCoins size={20} />
                <h3>കടം (Debt) കണക്കുകൾ</h3>
              </div>
              <span className="kadam-separate-tag">
                വരവ്-ചെലവുമായി ബന്ധമില്ലാത്തത്
              </span>
            </div>

            {/* Filter Bar */}
            <div className="filter-bar">
              <div className="search-box">
                <Search size={16} className="search-icon" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="പേര് അല്ലെങ്കിൽ കുറിപ്പ് തിരയുക (Search person, note)..."
                />
              </div>

              <div className="filter-controls">
                {/* Type Filter Pills */}
                <div className="filter-tabs">
                  <button
                    type="button"
                    className={`filter-tab ${typeFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setTypeFilter('all')}
                  >
                    എല്ലാം
                  </button>
                  <button
                    type="button"
                    className={`filter-tab ${typeFilter === 'receivable' ? 'active' : ''}`}
                    onClick={() => setTypeFilter('receivable')}
                  >
                    കിട്ടാനുള്ളത്
                  </button>
                  <button
                    type="button"
                    className={`filter-tab ${typeFilter === 'payable' ? 'active' : ''}`}
                    onClick={() => setTypeFilter('payable')}
                  >
                    കൊടുക്കാനുള്ളത്
                  </button>
                </div>

                {/* Status Filter Pills */}
                <div className="filter-tabs">
                  <button
                    type="button"
                    className={`filter-tab ${statusFilter === 'pending' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('pending')}
                  >
                    തീർക്കാനുള്ളത്
                  </button>
                  <button
                    type="button"
                    className={`filter-tab ${statusFilter === 'settled' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('settled')}
                  >
                    തീർത്തത്
                  </button>
                  <button
                    type="button"
                    className={`filter-tab ${statusFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('all')}
                  >
                    എല്ലാം
                  </button>
                </div>
              </div>
            </div>

            {/* Filtered Summary Strip */}
            <div className="filtered-strip">
              <span>{filteredDebts.length} കടം കണക്കുകൾ കാണിക്കുന്നു</span>
              <span>നെറ്റ്: {formatCurrency(filteredTotal)}</span>
            </div>

            {/* Debts List */}
            {loading ? (
              <div className="loading-screen" style={{ minHeight: '220px' }}>
                <div className="spinner" />
                <span>കടം കണക്കുകൾ ലോഡ് ചെയ്യുന്നു...</span>
              </div>
            ) : filteredDebts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <Inbox size={28} />
                </div>
                <h4>കടം കണക്കുകൾ ഒന്നും കണ്ടെത്തിയില്ല</h4>
                <p>
                  ആർക്കെങ്കിലും കൊടുക്കാനുള്ളതോ ആരിൽ നിന്നെങ്കിലും കിട്ടാനുള്ളതോ ആയ തുക ഇടതുവശത്തെ ഫോം വഴി ചേർക്കാം.
                </p>
              </div>
            ) : (
              <div className="transactions-container">
                <div className="day-group">
                  <div className="day-items">
                    {filteredDebts.map((debt) => {
                      const isReceivable = debt.debtType === 'receivable';
                      const isSettled = debt.status === 'settled';

                      return (
                        <div
                          key={debt.id}
                          className={`tx-item kadam-item ${isSettled ? 'settled' : ''}`}
                        >
                          <div className="tx-left">
                            <div
                              className="tx-cat-badge"
                              style={{
                                backgroundColor: isReceivable
                                  ? 'var(--income-bg)'
                                  : 'var(--expense-bg)',
                                border: `1px solid ${
                                  isReceivable
                                    ? 'var(--income-border)'
                                    : 'var(--expense-border)'
                                }`,
                                color: isReceivable
                                  ? 'var(--income-color)'
                                  : 'var(--expense-color)',
                              }}
                            >
                              {isReceivable ? (
                                <ArrowDownLeft size={20} />
                              ) : (
                                <ArrowUpRight size={20} />
                              )}
                            </div>

                            <div className="tx-details">
                              <div className="tx-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                                <span>{debt.personName}</span>
                                <span
                                  className={`kadam-status-badge ${
                                    isSettled ? 'settled' : 'pending'
                                  }`}
                                >
                                  {isSettled ? 'തീർത്തു ✓' : 'തീർക്കാനുള്ളത്'}
                                </span>
                              </div>
                              <div className="tx-meta">
                                <span
                                  className="tx-cat-tag"
                                  style={{
                                    backgroundColor: isReceivable
                                      ? 'var(--income-bg)'
                                      : 'var(--expense-bg)',
                                    color: isReceivable
                                      ? 'var(--income-color)'
                                      : 'var(--expense-color)',
                                  }}
                                >
                                  {isReceivable
                                    ? 'കിട്ടാനുള്ളത് (To Receive)'
                                    : 'കൊടുക്കാനുള്ളത് (To Pay)'}
                                </span>
                                <span>• {debt.date}</span>
                                {debt.dueDate && (
                                  <span className="kadam-due-tag">
                                    • Due: {debt.dueDate}
                                  </span>
                                )}
                                {debt.note && (
                                  <span className="tx-note">• {debt.note}</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="tx-right">
                            <div
                              className={`tx-amount ${
                                isReceivable ? 'income' : 'expense'
                              }`}
                              style={{
                                textDecoration: isSettled ? 'line-through' : 'none',
                                opacity: isSettled ? 0.65 : 1,
                              }}
                            >
                              {formatCurrency(debt.amount)}
                            </div>

                            <div className="tx-actions">
                              <button
                                type="button"
                                className={`settle-btn ${isSettled ? 'reopen' : ''}`}
                                onClick={() =>
                                  onToggleStatus(
                                    debt.id,
                                    isSettled ? 'pending' : 'settled'
                                  )
                                }
                                title={
                                  isSettled
                                    ? 'തീർക്കാനുള്ളതിലേക്ക് മാറ്റുക (Reopen)'
                                    : 'തീർത്തതായി രേഖപ്പെടുത്തുക (Mark Settled)'
                                }
                              >
                                {isSettled ? (
                                  <>
                                    <RotateCcw size={13} />
                                    <span>Reopen</span>
                                  </>
                                ) : (
                                  <>
                                    <Check size={13} />
                                    <span>തീർത്തു</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                className="tx-action-btn edit"
                                onClick={() => handleStartEdit(debt)}
                                title="തിരുത്തുക (Edit)"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                className="tx-action-btn delete"
                                onClick={() => {
                                  if (editingDebt?.id === debt.id) {
                                    resetForm();
                                  }
                                  onDeleteDebt(debt.id);
                                }}
                                title="നീക്കം ചെയ്യുക (Delete)"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
};
