'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';
import { AuthShell } from '@/components/AuthShell';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg('ദയവായി ഇമെയിലും പാസ്‌വേഡും നൽകുക.');
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setErrorMsg('Supabase കണക്ഷൻ സജ്ജമാക്കിയിട്ടില്ല.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes('invalid login credentials')) {
          setErrorMsg('തെറ്റായ ഇമെയിൽ അല്ലെങ്കിൽ പാസ്‌വേഡ് (Invalid email or password).');
        } else if (error.message.toLowerCase().includes('email not confirmed')) {
          setErrorMsg('ദയവായി നിങ്ങളുടെ ഇമെയിൽ വെരിഫൈ ചെയ്യുക (Please confirm your email).');
        } else {
          setErrorMsg(error.message);
        }
        return;
      }

      router.replace('/');
    } catch (err) {
      setErrorMsg('ലോഗിൻ ചെയ്യുന്നതിനിടെ ഒരു പിശക് സംഭവിച്ചു. വീണ്ടും ശ്രമിക്കുക.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="ലോഗിൻ ചെയ്യുക (Sign In)"
      subtitle="നിങ്ങളുടെ വരവ്-ചെലവ് കണക്കുകൾ കാണാൻ ലോഗിൻ ചെയ്യുക"
      footer={
        <>
          <span>അക്കൗണ്ട് ഇല്ലേ?</span>
          <Link href="/signup">പുതിയ അക്കൗണ്ട് തുടങ്ങുക (Sign Up)</Link>
        </>
      }
    >
      {errorMsg && (
        <div className="auth-alert error" role="alert">
          <AlertCircle />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label htmlFor="loginEmail">
            ഇമെയിൽ (Email) <span className="req">*</span>
          </label>
          <div className="input-wrapper">
            <Mail size={17} className="input-icon" />
            <input
              id="loginEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="loginPassword">
            പാസ്‌വേഡ് (Password) <span className="req">*</span>
          </label>
          <div className="input-wrapper password-wrapper">
            <Lock size={17} className="input-icon" />
            <input
              id="loginPassword"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="inline-spinner" />
              <span>ലോഗിൻ ചെയ്യുന്നു...</span>
            </>
          ) : (
            <>
              <LogIn size={18} />
              <span>ലോഗിൻ ചെയ്യുക (Login)</span>
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
