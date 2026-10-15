'use client';

import React from 'react';
import { Landmark, Sparkles, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';

interface SummaryCardsProps {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  todayExpense: number;
  incomeCount: number;
  totalCount: number;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  balance,
  totalIncome,
  totalExpense,
  todayExpense,
  incomeCount,
  totalCount,
}) => {
  let statusText = 'കണക്കുകൾ സ്വയം അപ്ഡേറ്റ് ചെയ്യുന്നു';
  if (totalCount === 0) {
    statusText = 'കണക്കുകൾ ചേർത്തു തുടങ്ങാം';
  } else if (balance < 0) {
    statusText = 'ശ്രദ്ധിക്കുക: ചെലവ് വരവിനേക്കാൾ കൂടുതലാണ്!';
  } else if (totalIncome > 0) {
    const savingsPct = Math.round((balance / totalIncome) * 100);
    statusText = `മിച്ചം: ${savingsPct}% ബാലൻസ് ലഭ്യമാണ്`;
  }

  return (
    <section className="summary-grid" aria-label="Account Summary">
      {/* Total Balance Card */}
      <div className="summary-card balance-card">
        <div className="card-top">
          <div>
            <span className="card-label">ആകെ ബാലൻസ് (Total Balance)</span>
            <h2 className="card-amount">{formatCurrency(balance)}</h2>
          </div>
          <div className="card-icon balance-icon">
            <Landmark size={22} />
          </div>
        </div>
        <div className="card-footer">
          <span className="status-pill">
            <Sparkles size={14} />
            <span>{statusText}</span>
          </span>
        </div>
      </div>

      {/* Total Income Card */}
      <div className="summary-card income-card">
        <div className="card-top">
          <div>
            <span className="card-label">ആകെ വരവ് (Total Income)</span>
            <h2 className="card-amount income-text">{formatCurrency(totalIncome)}</h2>
          </div>
          <div className="card-icon income-icon">
            <TrendingUp size={22} />
          </div>
        </div>
        <div className="card-footer">
          <span className="meta-text">
            {incomeCount} വരവ് എൻട്രികൾ ({totalCount} ആകെ)
          </span>
        </div>
      </div>

      {/* Total Expense Card */}
      <div className="summary-card expense-card">
        <div className="card-top">
          <div>
            <span className="card-label">ആകെ ചെലവ് (Total Expense)</span>
            <h2 className="card-amount expense-text">{formatCurrency(totalExpense)}</h2>
          </div>
          <div className="card-icon expense-icon">
            <TrendingDown size={22} />
          </div>
        </div>
        <div className="card-footer">
          <span className="meta-text">
            ഇന്നത്തെ ചെലവ് (Today): <strong>{formatCurrency(todayExpense)}</strong>
          </span>
        </div>
      </div>
    </section>
  );
};
