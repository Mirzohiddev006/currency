import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar, { Brand, MobileSidebar } from './components/layout/Sidebar';
import { IconButton } from './components/ui/Button';
import LoadingSpinner from './components/ui/LoadingSpinner';
import { useAuthStore } from './hooks/useAuth';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const RatesPage = lazy(() => import('./pages/Rates'));
const UsersPage = lazy(() => import('./pages/Users'));
const BroadcastPage = lazy(() => import('./pages/Broadcast'));
const BanksPage = lazy(() => import('./pages/Banks'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Logs = lazy(() => import('./pages/Logs'));
const Login = lazy(() => import('./pages/Login'));

function PageLoader() {
  return <LoadingSpinner className="min-h-[40vh]" />;
}

function ProtectedLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-amber-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-surface-950"
      >
        Asosiy kontentga o'tish
      </a>

      <Sidebar />
      <MobileSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-surface-800 bg-surface-950/85 px-4 backdrop-blur lg:hidden">
          <IconButton
            icon={Menu}
            label="Menyuni ochish"
            aria-expanded={menuOpen}
            aria-controls="mobile-sidebar"
            onClick={() => setMenuOpen(true)}
          />
          <Brand />
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/rates" element={<RatesPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/broadcast" element={<BroadcastPage />} />
              <Route path="/banks" element={<BanksPage />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/logs" element={<Logs />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { token, isLoading, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isLoading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <AuthGuard>
                <ProtectedLayout />
              </AuthGuard>
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
