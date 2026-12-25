import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useTheme } from '../../app/ThemeContext';
import { useAuth } from '../../app/AuthContext';
import { apiRequest, errorText } from '../../lib/api';

export function SignInPage() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, signIn } = useAuth();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';
  const [view, setView] = useState<'signin' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    try {
      const res = await apiRequest<null>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      });
      setInfo(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset request.');
    }
  };

  if (status === 'signed_in') return <Navigate to={from} replace />;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-lg bg-surface text-on-surface">
      <div className="w-full max-w-md flex flex-col gap-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-md">
            <div className="w-10 h-10 rounded-md bg-primary text-white flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-headline text-headline-md leading-none">BuildCore</div>
              <div className="font-body text-label-sm text-on-surface-muted mt-xs">
                Real Estate CRM &amp; ERP
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light or dark mode"
            className="w-9 h-9 rounded bg-surface-card border border-outline flex items-center justify-center text-on-surface-muted hover:text-on-surface"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>

        <div className="bc-card p-2xl flex flex-col gap-lg shadow-lg">
          {view === 'signin' ? (
            <>
              <div>
                <h1 className="font-headline text-headline-lg text-on-surface">Sign In</h1>
                <p className="font-body text-body-sm text-on-surface-muted mt-xs">
                  Access your BuildCore workspace via server-verified authentication.
                </p>
              </div>

              {error && (
                <div className="rounded bg-danger-container border border-danger/30 px-md py-sm text-body-sm text-on-danger-container">
                  {error}
                </div>
              )}

              <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-md">
                <label className="flex flex-col gap-xs">
                  <span className="font-body text-label-lg text-on-surface">Work Email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.in"
                    autoComplete="email"
                    className="bc-input"
                  />
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-body text-label-lg text-on-surface">Password</span>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="bc-input w-full pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                      className="absolute right-md top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface"
                    >
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>

                <div className="flex items-center justify-between text-body-sm">
                  <span className="inline-flex items-center gap-xs text-on-surface-muted">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                    2FA enforced for privileged roles
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setInfo(null);
                      setView('forgot');
                    }}
                    className="text-accent font-semibold hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button type="submit" disabled={loading} className="bc-btn-primary py-sm mt-xs">
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              <div className="pt-md border-t border-outline flex flex-col gap-xs text-body-sm">
                <span className="text-on-surface font-semibold">Demo accounts</span>
                <span className="text-on-surface-muted">
                  Sign in as <span className="font-mono">role@buildcore.test</span>, for example{' '}
                  <span className="font-mono">super_admin@buildcore.test</span> or{' '}
                  <span className="font-mono">sales_exec@buildcore.test</span>. Ask your administrator for
                  the demo password.
                </span>
              </div>
            </>
          ) : (
            <>
              <div>
                <h1 className="font-headline text-headline-lg text-on-surface">Reset Password</h1>
                <p className="font-body text-body-sm text-on-surface-muted mt-xs">
                  Enter your registered work email to request a password reset link.
                </p>
              </div>
              {error && (
                <div className="rounded bg-danger-container px-md py-sm text-body-sm text-on-danger-container">
                  {error}
                </div>
              )}
              {info && (
                <div className="rounded bg-success-container px-md py-sm text-body-sm text-on-success-container">
                  {info}
                </div>
              )}
              <form onSubmit={(e) => void handleForgot(e)} className="flex flex-col gap-md">
                <label className="flex flex-col gap-xs">
                  <span className="font-body text-label-lg text-on-surface">Work Email</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.in"
                    className="bc-input"
                  />
                </label>
                <button type="submit" className="bc-btn-primary py-sm">
                  Send Reset Link
                </button>
                <button
                  type="button"
                  onClick={() => setView('signin')}
                  className="bc-btn-secondary py-sm"
                >
                  Back to Sign In
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
