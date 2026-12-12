'use client';

import React from 'react';
import { Wallet, Calendar, Download, Sun, Moon, LogOut, User } from 'lucide-react';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onExportCsv: () => void;
  currentDateText: string;
  userEmail?: string;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  onExportCsv,
  currentDateText,
  userEmail,
  onLogout,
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

        {userEmail && (
          <div className="user-pill" title={userEmail}>
            <User size={15} />
            <span>{userEmail}</span>
          </div>
        )}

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

        {onLogout && (
          <button
            type="button"
            className="icon-btn logout-btn"
            onClick={onLogout}
            title="ലോഗൗട്ട് ചെയ്യുക (Logout)"
            aria-label="Logout"
          >
            <LogOut size={17} />
            <span className="btn-label">Logout</span>
          </button>
        )}
      </div>
    </header>
  );
};
