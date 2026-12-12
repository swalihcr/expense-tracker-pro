'use client';

import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  Pencil,
  ArrowDownRight,
  ArrowUpRight,
  FileText,
  CalendarDays,
  StickyNote,
  CheckCircle2,
} from 'lucide-react';
import { Transaction, TransactionInput, TransactionType } from '@/types/expense';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/data/categories';
import { getTodayDateString } from '@/utils/formatters';

interface TransactionFormProps {
  editingTransaction: Transaction | null;
  onSubmit: (data: TransactionInput) => Promise<boolean> | boolean;
  onCancelEdit: () => void;
  isSubmitting?: boolean;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  editingTransaction,
  onSubmit,
  onCancelEdit,
  isSubmitting = false,
}) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayDateString(0));
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].id);
  const [note, setNote] = useState('');

  // When editingTransaction changes
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      setAmount(String(editingTransaction.amount));
      setDate(editingTransaction.date);
      setCategory(editingTransaction.category);
      setNote(editingTransaction.note || '');
    } else {
      resetForm();
    }
  }, [editingTransaction]);

  const resetForm = () => {
    setType('expense');
    setTitle('');
    setAmount('');
    setDate(getTodayDateString(0));
    setCategory(EXPENSE_CATEGORIES[0].id);
    setNote('');
  };

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const validCats = newType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    const catStillValid = validCats.some((c) => c.id === category);
    if (!catStillValid) {
      setCategory(validCats[0].id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) {
      return;
    }

    const ok = await onSubmit({
      type,
      title: title.trim(),
      amount: numAmount,
      date: date || getTodayDateString(0),
      category: category || (type === 'expense' ? 'other_exp' : 'other_inc'),
      note: note.trim(),
    });

    if (ok && !editingTransaction) {
      resetForm();
    }
  };

  const currentCategories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <section className="glass-card form-card">
      <div className="section-header">
        <div className="section-title">
          {editingTransaction ? <Pencil size={20} /> : <PlusCircle size={20} />}
          <h3>
            {editingTransaction
              ? 'കണക്ക് തിരുത്തുക (Edit Entry)'
              : 'പുതിയ കണക്ക് ചേർക്കുക (Add Entry)'}
          </h3>
        </div>
        {editingTransaction && (
          <button
            type="button"
            className="cancel-edit-btn"
            onClick={onCancelEdit}
          >
            റദ്ദാക്കുക (Cancel)
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} autoComplete="off">
        {/* Type Selector: Expense vs Income */}
        <div
          className="type-toggle-group"
          role="radiogroup"
          aria-label="Transaction Type"
        >
          <button
            type="button"
            className={`type-toggle expense-toggle ${type === 'expense' ? 'active' : ''}`}
            onClick={() => handleTypeChange('expense')}
          >
            <ArrowDownRight size={17} />
            <span>ചെലവ് (Expense)</span>
          </button>

          <button
            type="button"
            className={`type-toggle income-toggle ${type === 'income' ? 'active' : ''}`}
            onClick={() => handleTypeChange('income')}
          >
            <ArrowUpRight size={17} />
            <span>വരവ് (Income)</span>
          </button>
        </div>

        {/* Description / Title */}
        <div className="form-group">
          <label htmlFor="txTitle">
            വിവരണം (Description) <span className="req">*</span>
          </label>
          <div className="input-wrapper">
            <FileText size={17} className="input-icon" />
            <input
              type="text"
              id="txTitle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ഉദാ: ഉച്ചഭക്ഷണം, ബസ് ചാർജ്, ശമ്പളം..."
              required
              maxLength={60}
            />
          </div>
        </div>

        {/* Amount & Date Row */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="txAmount">
              തുക (Amount ₹) <span className="req">*</span>
            </label>
            <div className="input-wrapper">
              <span className="currency-prefix">₹</span>
              <input
                type="number"
                id="txAmount"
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
            <label htmlFor="txDate">
              തീയതി (Date) <span className="req">*</span>
            </label>
            <div className="input-wrapper">
              <CalendarDays size={17} className="input-icon" />
              <input
                type="date"
                id="txDate"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        {/* Category Visual Grid */}
        <div className="form-group">
          <label>
            കാറ്റഗറി തിരഞ്ഞെടുക്കുക (Category) <span className="req">*</span>
          </label>
          <div className="category-chip-grid">
            {currentCategories.map((cat) => {
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`category-chip ${isSelected ? 'active' : ''}`}
                  onClick={() => setCategory(cat.id)}
                >
                  <span className="chip-emoji">{cat.emoji}</span>
                  <span className="chip-text">
                    <span className="chip-ml">{cat.ml}</span>
                    <span className="chip-en">{cat.en}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Note */}
        <div className="form-group">
          <label htmlFor="txNote">കുറിപ്പ് (Optional Note)</label>
          <div className="input-wrapper">
            <StickyNote size={17} className="input-icon" />
            <input
              type="text"
              id="txNote"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="കൂടുതൽ വിവരങ്ങൾ (ഉദാ: UPI, Cash)..."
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
                {editingTransaction
                  ? 'മാറ്റങ്ങൾ സേവ് ചെയ്യുക (Update Entry)'
                  : 'കണക്കിൽ ചേർക്കുക (Save Entry)'}
              </span>
            </>
          )}
        </button>
      </form>
    </section>
  );
};
