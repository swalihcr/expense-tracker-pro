'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Wallet, Sun, Moon } from 'lucide-react';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/hooks/useTheme';
import { SupabaseSetupNotice } from '@/components/SupabaseSetupNotice';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

export const AuthShell: React.FC<AuthShellProps> = ({
  title,
  subtitle,
  children,
  footer,
}) => {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [checkingSession, setCheckingSession] = useState(true);
  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!configured) {
      setCheckingSession(false);
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setCheckingSession(false);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      if (session) {
        router.replace('/');
      } else {
        setCheckingSession(false);
      }
    });

    return () => {
      active = false;
    };
  }, [configured, router]);

  if (!configured) {
    return (
      <>
        <div className="bg-glow bg-glow-1" />
        <div className="bg-glow bg-glow-2" />
        <SupabaseSetupNotice />
      </>
    );
  }

  if (checkingSession) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span>പരിശോധിക്കുന്നു... (Checking session)</span>
      </div>
    );
  }

  return (
    <>
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />

      <div className="auth-topbar">
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title="നിറം മാറ്റുക (Toggle Theme)"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <Wallet size={28} />
            </div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          {children}

          <div className="auth-footer-link">{footer}</div>
        </div>
      </div>
    </>
  );
};
