'use client';

import React from 'react';
import {
  Receipt,
  Wand2,
  Trash2,
  Search,
  Calendar,
  X,
  Pencil,
  Inbox,
} from 'lucide-react';
import { Transaction, FilterType } from '@/types/expense';
import { CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/data/categories';
import { formatCurrency, formatReadableDateHeader } from '@/utils/formatters';

interface DailyTransactionsProps {
  transactions: Transaction[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterType: FilterType;
  onFilterTypeChange: (type: FilterType) => void;
  filterCategory: string;
  onFilterCategoryChange: (categoryId: string) => void;
  filterDate: string;
  onFilterDateChange: (date: string) => void;
  onClearDateFilter: () => void;
  onLoadSample: () => void;
  onClearAll: () => void;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
}

export const DailyTransactions: React.FC<DailyTransactionsProps> = ({
  transactions,
  searchQuery,
  onSearchChange,
  filterType,
  onFilterTypeChange,
  filterCategory,
  onFilterCategoryChange,
  filterDate,
  onFilterDateChange,
  onClearDateFilter,
  onLoadSample,
  onClearAll,
  onEdit,
  onDelete,
}) => {
  // Apply filtering
  const filtered = transactions.filter((tx) => {
    if (filterType !== 'all' && tx.type !== filterType) return false;
    if (filterCategory !== 'all' && tx.category !== filterCategory) return false;
    if (filterDate && tx.date !== filterDate) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const cat = CATEGORIES[tx.category] || CATEGORIES.other_exp;
      const matchTitle = tx.title.toLowerCase().includes(q);
      const matchNote = (tx.note || '').toLowerCase().includes(q);
      const matchCat =
        cat.ml.toLowerCase().includes(q) || cat.en.toLowerCase().includes(q);
      if (!matchTitle && !matchNote && !matchCat) return false;
    }
    return true;
  });

  // Calculate net amount for filtered items
  const filteredNet = filtered.reduce((acc, tx) => {
    const amt = Number(tx.amount) || 0;
    return tx.type === 'income' ? acc + amt : acc - amt;
  }, 0);

  // Sort by date descending, then createdAt descending
  const sorted = [...filtered].sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  // Group by Date
  const dateGroups = new Map<string, Transaction[]>();
  for (const tx of sorted) {
    if (!dateGroups.has(tx.date)) {
      dateGroups.set(tx.date, []);
    }
    dateGroups.get(tx.date)!.push(tx);
  }

  return (
    <section className="glass-card history-card">
      <div className="section-header history-header">
        <div className="section-title">
          <Receipt size={20} />
          <h3>ദിവസേനയുള്ള കണക്കുകൾ (Daily Transactions)</h3>
        </div>
        <div className="history-actions">
          <button
            type="button"
            className="text-btn"
            onClick={onLoadSample}
            title="സാമ്പിൾ ഡാറ്റ ചേർക്കുക"
          >
            <Wand2 size={14} />
            <span>സാമ്പിൾ ഡാറ്റ</span>
          </button>
          <button
            type="button"
            className="text-btn danger-text-btn"
            onClick={onClearAll}
            title="എല്ലാ കണക്കുകളും മായ്ക്കുക"
          >
            <Trash2 size={14} />
            <span>എല്ലാം മായ്ക്കുക</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        {/* Search Input */}
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="തിരയുക (Search description, note)..."
          />
        </div>

        {/* Filter Controls Row */}
        <div className="filter-controls">
          {/* Type Filter Pills */}
          <div className="filter-tabs">
            <button
              type="button"
              className={`filter-tab ${filterType === 'all' ? 'active' : ''}`}
              onClick={() => onFilterTypeChange('all')}
            >
              എല്ലാം (All)
            </button>
            <button
              type="button"
              className={`filter-tab ${filterType === 'expense' ? 'active' : ''}`}
              onClick={() => onFilterTypeChange('expense')}
            >
              ചെലവ്
            </button>
            <button
              type="button"
              className={`filter-tab ${filterType === 'income' ? 'active' : ''}`}
              onClick={() => onFilterTypeChange('income')}
            >
              വരവ്
            </button>
          </div>

          {/* Category Filter Select */}
          <div className="filter-select-wrap">
            <select
              value={filterCategory}
              onChange={(e) => onFilterCategoryChange(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">എല്ലാ കാറ്റഗറികളും (All Categories)</option>
              <optgroup label="ചെലവ് (Expenses)">
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.ml} ({c.en})
                  </option>
                ))}
              </optgroup>
              <optgroup label="വരവ് (Income)">
                {INCOME_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.ml} ({c.en})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Date Filter Input */}
          <div className="filter-date-wrap">
            <input
              type="date"
              value={filterDate}
              onChange={(e) => onFilterDateChange(e.target.value)}
              title="തീയതി തിരഞ്ഞെടുക്കുക (Filter by Date)"
            />
            {filterDate && (
              <button
                type="button"
                className="clear-date-btn"
                onClick={onClearDateFilter}
                title="തീയതി ഫിൽട്ടർ മാറ്റുക"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filtered Summary Strip */}
      <div className="filtered-strip">
        <span>{filtered.length} കണക്കുകൾ കാണിക്കുന്നു</span>
        <span>ആകെ: {formatCurrency(filteredNet)}</span>
      </div>

      {/* Transactions List Grouped by Date */}
      <div className="transactions-container">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Inbox size={28} />
            </div>
            <h4>കണക്കുകൾ ഒന്നും കണ്ടെത്തിയില്ല</h4>
            <p>ഇടതുവശത്തുള്ള ഫോം ഉപയോഗിച്ച് പുതിയ വരവ് അല്ലെങ്കിൽ ചെലവ് രേഖപ്പെടുത്തുക.</p>
          </div>
        ) : (
          Array.from(dateGroups.entries()).map(([dateStr, dayTxs]) => {
            let dayIncome = 0;
            let dayExpense = 0;
            for (const t of dayTxs) {
              if (t.type === 'income') dayIncome += Number(t.amount) || 0;
              else dayExpense += Number(t.amount) || 0;
            }

            return (
              <div key={dateStr} className="day-group">
                <div className="day-header">
                  <div className="day-date-label">
                    <Calendar size={15} style={{ color: 'var(--accent-primary)' }} />
                    <span>{formatReadableDateHeader(dateStr)}</span>
                  </div>
                  <div className="day-summary-pills">
                    {dayIncome > 0 && (
                      <span className="day-inc">+{formatCurrency(dayIncome)}</span>
                    )}
                    {dayExpense > 0 && (
                      <span className="day-exp">-{formatCurrency(dayExpense)}</span>
                    )}
                  </div>
                </div>
                <div className="day-items">
                  {dayTxs.map((tx) => {
                    const cat =
                      CATEGORIES[tx.category] ||
                      (tx.type === 'income' ? CATEGORIES.other_inc : CATEGORIES.other_exp);
                    const isIncome = tx.type === 'income';

                    return (
                      <div key={tx.id} className="tx-item">
                        <div className="tx-left">
                          <div
                            className="tx-cat-badge"
                            style={{
                              backgroundColor: `${cat.color}20`,
                              border: `1px solid ${cat.color}45`,
                            }}
                          >
                            {cat.emoji}
                          </div>
                          <div className="tx-details">
                            <div className="tx-title">{tx.title}</div>
                            <div className="tx-meta">
                              <span
                                className="tx-cat-tag"
                                style={{
                                  backgroundColor: `${cat.color}18`,
                                  color: cat.color,
                                }}
                              >
                                {cat.ml} • {cat.en}
                              </span>
                              {tx.note && <span className="tx-note">• {tx.note}</span>}
                            </div>
                          </div>
                        </div>
                        <div className="tx-right">
                          <div className={`tx-amount ${tx.type}`}>
                            {isIncome ? '+' : '-'}
                            {formatCurrency(tx.amount)}
                          </div>
                          <div className="tx-actions">
                            {tx.isAutoCarryForward ? (
                              <span className="auto-carry-badge" title="മുൻ മാസത്തെ ബാലൻസ് സ്വയം ചേർത്തത്">
                                Auto
                              </span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="tx-action-btn edit"
                                  onClick={() => onEdit(tx)}
                                  title="തിരുത്തുക (Edit)"
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="tx-action-btn delete"
                                  onClick={() => onDelete(tx.id)}
                                  title="നീക്കം ചെയ്യുക (Delete)"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
