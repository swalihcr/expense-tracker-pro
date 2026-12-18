'use client';

import React, { useState, useMemo } from 'react';
import {
  PiggyBank,
  Calendar,
  FileText,
  StickyNote,
  CheckCircle2,
  Pencil,
  Trash2,
  Search,
  PlusCircle,
  Inbox,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { SavingsEntry, SavingsInput } from '@/types/expense';
import {
  formatCurrency,
  formatMonthYearLabel,
  getCurrentMonthString,
} from '@/utils/formatters';

interface SavingsSectionProps {
  savings: SavingsEntry[];
  loading: boolean;
  isSubmitting: boolean;
  onCreateSavings: (input: SavingsInput) => Promise<boolean>;
  onUpdateSavings: (id: string, input: SavingsInput) => Promise<boolean>;
  onDeleteSavings: (id: string) => Promise<void>;
}

export const SavingsSection: React.FC<SavingsSectionProps> = ({
  savings,
  loading,
  isSubmitting,
  onCreateSavings,
  onUpdateSavings,
  onDeleteSavings,
}) => {
  const currentMonth = getCurrentMonthString();

  // Form State
  const [editingEntry, setEditingEntry] = useState<SavingsEntry | null>(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [receivedMonth, setReceivedMonth] = useState(currentMonth);
  const [note, setNote] = useState('');

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState<string>('all');

  const resetForm = () => {
    setEditingEntry(null);
    setTitle('');
    setAmount('');
    setReceivedMonth(currentMonth);
    setNote('');
  };

  const handleStartEdit = (entry: SavingsEntry) => {
    setEditingEntry(entry);
    setTitle(entry.title);
    setAmount(String(entry.amount));
    setReceivedMonth(entry.receivedMonth);
    setNote(entry.note || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) {
      return;
    }

    const payload: SavingsInput = {
      title: title.trim(),
      amount: numAmount,
      receivedMonth: receivedMonth || currentMonth,
      note: note.trim(),
    };

    const ok = editingEntry
      ? await onUpdateSavings(editingEntry.id, payload)
      : await onCreateSavings(payload);

    if (ok) {
      resetForm();
    }
  };

  // Summary calculations
  const { totalSavings, currentMonthSavings, currentMonthCount } = useMemo(() => {
    let total = 0;
    let thisMonth = 0;
    let thisMonthCnt = 0;

    for (const s of savings) {
      const amt = Number(s.amount) || 0;
      total += amt;
      if (s.receivedMonth === currentMonth) {
        thisMonth += amt;
        thisMonthCnt++;
      }
    }

    return {
      totalSavings: total,
      currentMonthSavings: thisMonth,
      currentMonthCount: thisMonthCnt,
    };
  }, [savings, currentMonth]);

  // Unique months for filter dropdown
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const s of savings) {
      if (s.receivedMonth) set.add(s.receivedMonth);
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [savings]);

  // Filtered entries
  const filteredSavings = useMemo(() => {
    return savings.filter((s) => {
      if (monthFilter !== 'all' && s.receivedMonth !== monthFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = s.title.toLowerCase().includes(q);
        const matchNote = (s.note || '').toLowerCase().includes(q);
        const matchMonth = formatMonthYearLabel(s.receivedMonth).toLowerCase().includes(q);
        if (!matchTitle && !matchNote && !matchMonth) return false;
      }
      return true;
    });
  }, [savings, monthFilter, searchQuery]);

  const filteredSum = useMemo(() => {
    return filteredSavings.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
  }, [filteredSavings]);

  return (
    <>
      {/* Savings Summary Cards */}
      <section className="summary-grid" aria-label="Savings Summary">
        {/* Total Savings in Hand */}
        <div className="summary-card savings-total-card">
          <div className="card-top">
            <div>
              <span className="card-label">കൈവശമുള്ള ആകെ സേവിംഗ്സ് (Total Savings)</span>
              <h2 className="card-amount">{formatCurrency(totalSavings)}</h2>
            </div>
            <div className="card-icon balance-icon">
              <PiggyBank size={22} />
            </div>
          </div>
          <div className="card-footer">
            <span className="status-pill">
              <Sparkles size={14} />
              <span>
                {savings.length > 0
                  ? `${savings.length} സേവിംഗ്സ് എൻട്രികൾ`
                  : 'സേവിംഗ്സ് ചേർത്തു തുടങ്ങാം'}
              </span>
            </span>
          </div>
        </div>

        {/* This Month's Savings */}
        <div className="summary-card income-card">
          <div className="card-top">
            <div>
              <span className="card-label">
                ഈ മാസത്തെ സേവിംഗ്സ് ({formatMonthYearLabel(currentMonth)})
              </span>
              <h2 className="card-amount income-text">
                {formatCurrency(currentMonthSavings)}
              </h2>
            </div>
            <div className="card-icon income-icon">
              <Calendar size={22} />
            </div>
          </div>
          <div className="card-footer">
            <span className="meta-text">
              <strong>{currentMonthCount}</strong> തവണ ഈ മാസം ലഭിച്ചു
            </span>
          </div>
        </div>

        {/* Months Count */}
        <div className="summary-card">
          <div className="card-top">
            <div>
              <span className="card-label">സേവിംഗ്സ് ഉള്ള മാസങ്ങൾ (Active Months)</span>
              <h2 className="card-amount">{availableMonths.length}</h2>
            </div>
            <div className="card-icon" style={{ background: 'rgba(99, 102, 241, 0.14)', color: 'var(--accent-primary)', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
              <Wallet size={22} />
            </div>
          </div>
          <div className="card-footer">
            <span className="meta-text">
              വരവ്-ചെലവിൽ നിന്ന് വേറിട്ട സേവിംഗ്സ്
            </span>
          </div>
        </div>
      </section>

      {/* Main Two-Column Savings Layout */}
      <main className="main-grid">
        {/* Left Column: Add / Edit Savings Form */}
        <div className="left-col">
          <section className="glass-card form-card">
            <div className="section-header">
              <div className="section-title">
                {editingEntry ? <Pencil size={20} /> : <PlusCircle size={20} />}
                <h3>
                  {editingEntry
                    ? 'സേവിംഗ്സ് തിരുത്തുക (Edit Savings)'
                    : 'പുതിയ സേവിംഗ്സ് ചേർക്കുക (Add Savings)'}
                </h3>
              </div>
              {editingEntry && (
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
              {/* Description / Source */}
              <div className="form-group">
                <label htmlFor="savingsTitle">
                  വിവരണം / ഉറവിടം (Source) <span className="req">*</span>
                </label>
                <div className="input-wrapper">
                  <FileText size={17} className="input-icon" />
                  <input
                    type="text"
                    id="savingsTitle"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="ഉദാ: ശമ്പള സേവിംഗ്സ്, ബോണസ്, ചിട്ടി..."
                    required
                    maxLength={60}
                  />
                </div>
              </div>

              {/* Amount & Month Received */}
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="savingsAmount">
                    തുക (Amount ₹) <span className="req">*</span>
                  </label>
                  <div className="input-wrapper">
                    <span className="currency-prefix">₹</span>
                    <input
                      type="number"
                      id="savingsAmount"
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
                  <label htmlFor="savingsMonth">
                    ലഭിച്ച മാസം (Month) <span className="req">*</span>
                  </label>
                  <div className="input-wrapper">
                    <Calendar size={17} className="input-icon" />
                    <input
                      type="month"
                      id="savingsMonth"
                      value={receivedMonth}
                      onChange={(e) => setReceivedMonth(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Optional Note */}
              <div className="form-group">
                <label htmlFor="savingsNote">കുറിപ്പ് (Optional Note)</label>
                <div className="input-wrapper">
                  <StickyNote size={17} className="input-icon" />
                  <input
                    type="text"
                    id="savingsNote"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="ഉദാ: Bank Account, Cash in Wallet..."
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
                      {editingEntry
                        ? 'മാറ്റങ്ങൾ സേവ് ചെയ്യുക (Update Savings)'
                        : 'സേവിംഗ്സിൽ ചേർക്കുക (Save)'}
                    </span>
                  </>
                )}
              </button>
            </form>
          </section>
        </div>

        {/* Right Column: Savings List & Month Filter */}
        <div className="right-col">
          <section className="glass-card history-card">
            <div className="section-header history-header">
              <div className="section-title">
                <PiggyBank size={20} />
                <h3>സേവിംഗ്സ് വിവരങ്ങൾ (Savings History)</h3>
              </div>
              <span className="kadam-separate-tag">
                കൈവശമുള്ള സേവിംഗ്സ്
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
                  placeholder="തിരയുക (Search source, month, note)..."
                />
              </div>

              <div className="filter-controls">
                <div className="filter-select-wrap">
                  <select
                    value={monthFilter}
                    onChange={(e) => setMonthFilter(e.target.value)}
                    aria-label="Filter savings by month"
                  >
                    <option value="all">എല്ലാ മാസങ്ങളും (All Months)</option>
                    {availableMonths.map((m) => (
                      <option key={m} value={m}>
                        {formatMonthYearLabel(m)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Filtered Summary Strip */}
            <div className="filtered-strip">
              <span>{filteredSavings.length} സേവിംഗ്സ് കാണിക്കുന്നു</span>
              <span>ആകെ: {formatCurrency(filteredSum)}</span>
            </div>

            {/* List */}
            {loading ? (
              <div className="loading-screen" style={{ minHeight: '220px' }}>
                <div className="spinner" />
                <span>സേവിംഗ്സ് ലോഡ് ചെയ്യുന്നു...</span>
              </div>
            ) : filteredSavings.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <Inbox size={28} />
                </div>
                <h4>സേവിംഗ്സ് ഒന്നും ചേർത്തിട്ടില്ല</h4>
                <p>
                  നിങ്ങളുടെ കൈവശം സേവിംഗ്സ് ആയി ഉള്ള പണം ഇടതുവശത്തെ ഫോം വഴി ഏത് മാസത്തേതാണെന്ന് ചേർക്കാം.
                </p>
              </div>
            ) : (
              <div className="transactions-container">
                <div className="day-group">
                  <div className="day-items">
                    {filteredSavings.map((entry) => (
                      <div key={entry.id} className="tx-item">
                        <div className="tx-left">
                          <div
                            className="tx-cat-badge"
                            style={{
                              backgroundColor: 'var(--income-bg)',
                              border: '1px solid var(--income-border)',
                              color: 'var(--income-color)',
                            }}
                          >
                            <PiggyBank size={20} />
                          </div>

                          <div className="tx-details">
                            <div className="tx-title">{entry.title}</div>
                            <div className="tx-meta">
                              <span
                                className="tx-cat-tag"
                                style={{
                                  backgroundColor: 'rgba(99, 102, 241, 0.14)',
                                  color: 'var(--accent-primary)',
                                }}
                              >
                                📅 ലഭിച്ച മാസം: {formatMonthYearLabel(entry.receivedMonth)}
                              </span>
                              {entry.note && (
                                <span className="tx-note">• {entry.note}</span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="tx-right">
                          <div className="tx-amount income">
                            {formatCurrency(entry.amount)}
                          </div>
                          <div className="tx-actions">
                            <button
                              type="button"
                              className="tx-action-btn edit"
                              onClick={() => handleStartEdit(entry)}
                              title="തിരുത്തുക (Edit)"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="tx-action-btn delete"
                              onClick={() => {
                                if (editingEntry?.id === entry.id) {
                                  resetForm();
                                }
                                onDeleteSavings(entry.id);
                              }}
                              title="നീക്കം ചെയ്യുക (Delete)"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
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
