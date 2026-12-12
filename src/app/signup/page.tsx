'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';
import { AuthShell } from '@/components/AuthShell';

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password || !confirmPassword) {
      setErrorMsg('ദയവായി എല്ലാ വിവരങ്ങളും നൽകുക.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('പാസ്‌വേഡ് കുറഞ്ഞത് 6 അക്ഷരങ്ങൾ ഉണ്ടായിരിക്കണം (Min 6 characters).');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('പാസ്‌വേഡുകൾ തമ്മിൽ പൊരുത്തപ്പെടുന്നില്ല (Passwords do not match).');
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setErrorMsg('Supabase കണക്ഷൻ സജ്ജമാക്കിയിട്ടില്ല.');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes('already registered')) {
          setErrorMsg('ഈ ഇമെയിൽ ഉപയോഗിച്ച് ഇതിനകം അക്കൗണ്ട് ഉണ്ട്. ദയവായി ലോഗിൻ ചെയ്യുക.');
        } else {
          setErrorMsg(error.message);
        }
        return;
      }

      if (data.session) {
        // Auto-confirmed: redirect directly to dashboard
        router.replace('/');
      } else {
        // Email confirmation enabled in Supabase
        setSuccessMsg(
          'അക്കൗണ്ട് വിജയകരമായി തുടങ്ങി! നിങ്ങളുടെ ഇമെയിൽ പരിശോധിച്ച് കൺഫേം ചെയ്ത ശേഷം ലോഗിൻ ചെയ്യുക.'
        );
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setErrorMsg('രജിസ്റ്റർ ചെയ്യുന്നതിനിടെ ഒരു പിശക് സംഭവിച്ചു. വീണ്ടും ശ്രമിക്കുക.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="പുതിയ അക്കൗണ്ട് (Sign Up)"
      subtitle="സ്വന്തമായി വരവ്-ചെലവ് കണക്കുകൾ സൂക്ഷിക്കാൻ രജിസ്റ്റർ ചെയ്യുക"
      footer={
        <>
          <span>ഇതിനകം അക്കൗണ്ട് ഉണ്ടോ?</span>
          <Link href="/login">ലോഗിൻ ചെയ്യുക (Login)</Link>
        </>
      }
    >
      {errorMsg && (
        <div className="auth-alert error" role="alert">
          <AlertCircle />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="auth-alert success" role="status">
          <CheckCircle2 />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSignUp}>
        <div className="form-group">
          <label htmlFor="signupEmail">
            ഇമെയിൽ (Email) <span className="req">*</span>
          </label>
          <div className="input-wrapper">
            <Mail size={17} className="input-icon" />
            <input
              id="signupEmail"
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
          <label htmlFor="signupPassword">
            പാസ്‌വേഡ് (Password) <span className="req">*</span>
          </label>
          <div className="input-wrapper password-wrapper">
            <Lock size={17} className="input-icon" />
            <input
              id="signupPassword"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="കുറഞ്ഞത് 6 അക്ഷരങ്ങൾ"
              autoComplete="new-password"
              minLength={6}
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

        <div className="form-group">
          <label htmlFor="signupConfirmPassword">
            പാസ്‌വേഡ് ഉറപ്പിക്കുക (Confirm Password) <span className="req">*</span>
          </label>
          <div className="input-wrapper">
            <Lock size={17} className="input-icon" />
            <input
              id="signupConfirmPassword"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="പാസ്‌വേഡ് വീണ്ടും നൽകുക"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </div>
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="inline-spinner" />
              <span>അക്കൗണ്ട് തുടങ്ങുന്നു...</span>
            </>
          ) : (
            <>
              <UserPlus size={18} />
              <span>രജിസ്റ്റർ ചെയ്യുക (Create Account)</span>
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
