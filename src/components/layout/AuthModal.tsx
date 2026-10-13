import React, { useState } from 'react';
import { X, User, Lock, Mail, Shield, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { supabaseStorage } from '../../services/supabaseStorage';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    name: string;
    email: string;
    plan?: 'free' | 'pro' | 'business';
    totalLogins?: number;
    lastSignInAt?: string;
  } | null;
  onLogin: (name: string, email: string, plan?: 'free' | 'pro' | 'business', totalLogins?: number) => void;
  onLogout: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  onLogin,
  onLogout,
}) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendNotice, setResendNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleResendConfirmation = async () => {
    if (!email.trim()) return;
    setResending(true);
    setResendNotice(null);
    try {
      const ok = await supabaseStorage.resendConfirmation(email.trim());
      if (ok) {
        setResendNotice('Confirmation link resent! Check inbox/spam.');
      } else {
        setResendNotice('Could not send email. Check Supabase dashboard.');
      }
    } catch {
      setResendNotice('Failed to resend confirmation email.');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setErrorMsg(null);
    setResendNotice(null);
    setIsLoading(true);

    try {
      if (supabaseStorage.isAvailable()) {
        if (isSignUp) {
          const { data, error } = await supabaseStorage.signUp(
            email.trim(),
            password,
            name.trim()
          );
          if (error) {
            setErrorMsg(error.message);
            setIsLoading(false);
            return;
          }

          if (data.user && !data.session) {
            setErrorMsg('Email not confirmed: Account created! Please check your email inbox to verify, or turn off "Confirm email" in Supabase Auth settings.');
            setIsLoading(false);
            return;
          }

          if (data.user) {
            await supabaseStorage.recordLogin(data.user.id, email.trim());
          }
          const profile = await supabaseStorage.getCurrentUser();
          const displayName = profile?.name || data.user?.user_metadata?.full_name || name.trim() || email.split('@')[0];
          const plan = (profile?.plan || data.user?.user_metadata?.plan || 'free') as 'free' | 'pro' | 'business';
          onLogin(displayName, email.trim(), plan, profile?.totalLogins || 1);
        } else {
          const { data, error } = await supabaseStorage.signIn(
            email.trim(),
            password
          );
          if (error) {
            setErrorMsg(error.message);
            setIsLoading(false);
            return;
          }
          if (data.user) {
            await supabaseStorage.recordLogin(data.user.id, email.trim());
          }
          const profile = await supabaseStorage.getCurrentUser();
          const displayName = profile?.name || data.user?.user_metadata?.full_name || name.trim() || email.split('@')[0];
          const plan = (profile?.plan || data.user?.user_metadata?.plan || 'free') as 'free' | 'pro' | 'business';
          onLogin(displayName, email.trim(), plan, profile?.totalLogins || 1);
        }
      } else {
        const displayName = name.trim() || email.split('@')[0];
        onLogin(displayName, email.trim(), 'free', 1);
      }

      setSuccessMsg(true);
      setTimeout(() => {
        setSuccessMsg(false);
        onClose();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border shadow-xl max-w-sm w-full p-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-google-border dark:border-google-dark-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-google-blue flex items-center justify-center font-bold text-xs">
              Q
            </div>
            <h3 className="font-bold text-base text-google-text dark:text-google-dark-text">
              {user ? 'Account Profile' : isSignUp ? 'Create Qrixo Account' : 'Sign in to Qrixo'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-google-secondary hover:bg-google-hover transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-google-border dark:border-google-dark-border bg-gray-50/50 dark:bg-google-dark-elevated text-center">
              <div className="w-12 h-12 rounded-full bg-google-blue text-white flex items-center justify-center mx-auto text-lg font-bold mb-2 shadow-xs">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <h4 className="font-bold text-sm text-google-text dark:text-google-dark-text">
                {user.name}
              </h4>
              <p className="text-xs text-google-secondary font-mono mt-0.5">
                {user.email}
              </p>
              {/* Account Details & Plan Stats */}
              <div className="grid grid-cols-2 gap-2 mt-4 text-left">
                <div className="p-2.5 rounded-lg bg-white dark:bg-google-dark-surface border border-google-border dark:border-google-dark-border">
                  <span className="text-[10px] text-google-secondary block font-medium">Account Plan</span>
                  <span className="text-xs font-bold text-google-blue uppercase">
                    {user.plan === 'pro' ? 'Pro Studio' : user.plan === 'business' ? 'Business' : 'Starter Free'}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-google-dark-surface border border-google-border dark:border-google-dark-border">
                  <span className="text-[10px] text-google-secondary block font-medium">Total Logins</span>
                  <span className="text-xs font-bold text-google-text dark:text-google-dark-text font-mono">
                    {user.totalLogins ?? 1} {(user.totalLogins ?? 1) === 1 ? 'time' : 'times'}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between pt-3 border-t border-google-border dark:border-google-dark-border">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-950/50 text-green-800 dark:text-green-300 text-[10px] font-bold">
                  <CheckCircle2 className="w-3 h-3 text-google-success" />
                  <span>Cloud Synced</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    window.location.hash = 'pricing';
                  }}
                  className="text-xs text-google-blue hover:underline font-semibold"
                >
                  Change / Upgrade Plan &rarr;
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full py-2.5 px-4 rounded-xl border border-red-200 text-google-error hover:bg-red-50 text-xs font-semibold transition-colors"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                  Your Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-google-secondary absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs focus:outline-none focus:border-google-blue bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-google-secondary absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs focus:outline-none focus:border-google-blue bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-google-secondary absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs focus:outline-none focus:border-google-blue bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text"
                />
              </div>
            </div>

            {errorMsg && (
              errorMsg.toLowerCase().includes('email not confirmed') ? (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs border border-amber-200 dark:border-amber-800 space-y-2">
                  <div className="flex items-start gap-1.5 font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>Email Confirmation Required</span>
                  </div>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                    Supabase requires email confirmation before signing in. Check your email inbox (or spam) for the verification link.
                  </p>
                  <div className="p-2 rounded-lg bg-amber-100/70 dark:bg-amber-900/30 text-[10px] text-amber-800 dark:text-amber-300 leading-tight">
                    <strong>Tip:</strong> In Supabase Dashboard &rarr; <em>Authentication &rarr; Providers &rarr; Email</em>, uncheck <em>&ldquo;Confirm email&rdquo;</em> to allow instant logins without email links.
                  </div>
                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={resending}
                      onClick={handleResendConfirmation}
                      className="px-3 py-1 rounded-lg bg-amber-200 dark:bg-amber-800 hover:bg-amber-300 dark:hover:bg-amber-700 text-amber-900 dark:text-amber-100 text-xs font-semibold transition-colors"
                    >
                      {resending ? 'Resending...' : 'Resend Email Link'}
                    </button>
                    {resendNotice && (
                      <span className="text-[11px] text-google-success font-medium">
                        {resendNotice}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-google-error text-xs flex items-start gap-1.5 border border-red-200 dark:border-red-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-snug">{errorMsg}</span>
                </div>
              )
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-green-50 text-google-success text-xs flex items-center gap-1.5 border border-green-200">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Signed in successfully!</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-google-blue hover:bg-google-blue-hover disabled:opacity-50 text-white text-xs font-semibold shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-xs text-google-blue hover:underline"
              >
                {isSignUp
                  ? 'Already have an account? Sign in'
                  : "Don't have an account? Create one"}
              </button>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 dark:bg-google-dark-elevated text-[11px] text-google-secondary leading-relaxed flex items-start gap-2">
              <Shield className="w-4 h-4 text-google-blue shrink-0 mt-0.5" />
              <span>
                Anonymous mode is active: You can create and save QR codes locally without signing in.
              </span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
