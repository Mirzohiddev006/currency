import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Banknote, Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';
import { useAuthStore } from '../hooks/useAuth';
import { errorMessage } from '../lib/format';
import { Alert, Button, Input } from '../components/ui';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err: unknown) {
      setError(errorMessage(err));
    }

    setLoading(false);
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-amber-400/[0.07] blur-3xl" />
        <div className="absolute -right-24 bottom-1/4 h-80 w-80 rounded-full bg-sky-500/[0.06] blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      </div>

      <div className="relative w-full max-w-[420px] animate-slide-up">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-surface-950 shadow-[0_16px_40px_-12px_rgba(251,191,36,0.6)]">
            <Banknote className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">Valyuta Tracker</h1>
          <p className="mt-1.5 text-sm text-slate-400">Admin paneliga kirish</p>
        </div>

        <div className="rounded-2xl border border-surface-800 bg-surface-900/85 p-6 shadow-pop backdrop-blur sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email"
              type="email"
              name="email"
              autoComplete="username"
              inputMode="email"
              leftIcon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              required
              autoFocus
            />

            <Input
              label="Parol"
              type={showPass ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              leftIcon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
              required
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? 'Parolni yashirish' : "Parolni ko'rsatish"}
                  aria-pressed={showPass}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-surface-800 hover:text-slate-100"
                >
                  {showPass ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              }
            />

            {error && <Alert tone="error">{error}</Alert>}

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading} icon={LogIn}>
              {loading ? 'Kirilmoqda...' : 'Kirish'}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">O'zbekiston Banklar Valyuta Kursi © 2026</p>
      </div>
    </main>
  );
}
