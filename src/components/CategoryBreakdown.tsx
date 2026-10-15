'use client';

import React from 'react';
import { PieChart } from 'lucide-react';
import { Transaction } from '@/types/expense';
import { CATEGORIES } from '@/data/categories';
import { formatCurrency } from '@/utils/formatters';

interface CategoryBreakdownProps {
  transactions: Transaction[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

export const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({
  transactions,
  selectedCategory,
  onSelectCategory,
}) => {
  const expenseTxs = transactions.filter((t) => t.type === 'expense');
  const totalExpense = expenseTxs.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  // Aggregate by category
  const totalsByCat: Record<string, number> = {};
  for (const tx of expenseTxs) {
    const catId = CATEGORIES[tx.category] ? tx.category : 'other_exp';
    totalsByCat[catId] = (totalsByCat[catId] || 0) + (Number(tx.amount) || 0);
  }

  const sortedStats = Object.entries(totalsByCat)
    .map(([catId, amount]) => ({
      cat: CATEGORIES[catId] || CATEGORIES.other_exp,
      amount,
      pct: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPct = 0;

  return (
    <section className="glass-card breakdown-card">
      <div className="section-header">
        <div className="section-title">
          <PieChart size={20} />
          <h3>കാറ്റഗറി തിരിച്ചുള്ള ചെലവ് (Category Wise)</h3>
        </div>
      </div>

      {/* Donut Chart + Legend Summary */}
      <div className="chart-container">
        <div className="donut-wrapper">
          <svg className="donut-chart" viewBox="0 0 120 120">
            <circle
              className="donut-bg"
              cx="60"
              cy="60"
              r={radius}
              fill="transparent"
              strokeWidth="14"
            />
            {totalExpense > 0 &&
              sortedStats.map((item) => {
                const segmentLength = (item.pct / 100) * circumference;
                const dashArray = `${segmentLength} ${circumference}`;
                const dashOffset = -(accumulatedPct / 100) * circumference;
                accumulatedPct += item.pct;

                const isSelected = selectedCategory === item.cat.id;

                return (
                  <circle
                    key={item.cat.id}
                    className="donut-segment"
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="transparent"
                    stroke={item.cat.color}
                    strokeWidth={isSelected ? '17' : '14'}
                    strokeDasharray={dashArray}
                    strokeDashoffset={dashOffset}
                    style={{
                      cursor: 'pointer',
                      opacity: selectedCategory !== 'all' && !isSelected ? 0.45 : 1,
                    }}
                    onClick={() => onSelectCategory(item.cat.id)}
                  >
                    <title>{`${item.cat.ml}: ${formatCurrency(item.amount)} (${item.pct.toFixed(1)}%)`}</title>
                  </circle>
                );
              })}
          </svg>
          <div className="donut-center">
            <span className="donut-center-label">ആകെ ചെലവ്</span>
            <strong className="donut-center-value">{formatCurrency(totalExpense)}</strong>
          </div>
        </div>
      </div>

      <div className="category-bars-list">
        {totalExpense <= 0 ? (
          <p
            style={{
              textAlign: 'center',
              color: 'var(--text-secondary)',
              fontSize: '0.84rem',
              padding: '1rem 0',
            }}
          >
            ചെലവുകൾ ചേർക്കുമ്പോൾ കാറ്റഗറി തിരിച്ചുള്ള കണക്ക് ഇവിടെ കാണാം.
          </p>
        ) : (
          sortedStats.map((item) => {
            const isSelected = selectedCategory === item.cat.id;
            return (
              <div
                key={item.cat.id}
                className={`cat-stat-item ${isSelected ? 'active' : ''}`}
                onClick={() => onSelectCategory(item.cat.id)}
                title="ഈ കാറ്റഗറി ഫിൽട്ടർ ചെയ്യാൻ ക്ലിക്ക് ചെയ്യുക"
              >
                <div className="cat-stat-top">
                  <span className="cat-stat-name">
                    <span>{item.cat.emoji}</span>
                    <span>
                      {item.cat.ml}{' '}
                      <small style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                        ({item.cat.en})
                      </small>
                    </span>
                  </span>
                  <div className="cat-stat-right">
                    <span className="cat-stat-amount">{formatCurrency(item.amount)}</span>
                    <span className="cat-stat-pct">{item.pct.toFixed(1)}%</span>
                  </div>
                </div>
                <div className="cat-progress-track">
                  <div
                    className="cat-progress-fill"
                    style={{
                      width: `${Math.max(item.pct, 2)}%`,
                      backgroundColor: item.cat.color,
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
