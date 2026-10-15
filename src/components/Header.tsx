'use client';

import React from 'react';
import { Wallet, Calendar, Download, Sun, Moon } from 'lucide-react';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onExportCsv: () => void;
  currentDateText: string;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  onExportCsv,
  currentDateText,
}) => {
  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-logo">
          <Wallet size={24} />
        </div>
        <div className="brand-text">
          <h1>Expense Tracker</h1>
          <p>വരവ്-ചെലവ് കണക്ക് പുസ്തകം</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="today-badge" id="currentDateBadge">
          <Calendar size={15} />
          <span>{currentDateText}</span>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={onExportCsv}
          title="CSV ഡൗൺലോഡ് ചെയ്യുക (Export CSV)"
        >
          <Download size={17} />
          <span className="btn-label">CSV</span>
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          title="നിറം മാറ്റുക (Toggle Theme)"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
};
