import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import { theme } from './theme';
import NotFound from './pages/NotFound';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppThemeProvider } from './context/AppThemeContext';
import SplashScreen from './components/ui/SplashScreen';
import CustomCursor from './components/ui/CustomCursor';
import ThemeColorPicker from './components/ui/ThemeColorPicker';

// ─────────────────────────────────────────────────────────────────────────────
//  ProtectedRoute: Uses Firebase AuthContext instead of localStorage.
//  Redirects to /login if there is no authenticated user, or if the user's
//  email has not been verified yet.
// ─────────────────────────────────────────────────────────────────────────────
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();

  // Not logged in → redirect to login
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but email not verified → redirect to login with a message
  if (!currentUser.emailVerified) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  // Inject static (non-brand) theme CSS variables once on mount.
  // Brand variables are now managed by AppThemeContext / applyTheme().
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-accent-gold', theme.colors.accentGold);
    root.style.setProperty('--color-accent-gold-dark', theme.colors.accentGoldDark);
    root.style.setProperty('--color-backdrop', theme.colors.backdrop);
    root.style.setProperty('--color-bg-main', theme.colors.bgMain);
    root.style.setProperty('--color-bg-card', theme.colors.bgCard);
    root.style.setProperty('--color-border-default', theme.colors.borderDefault);
    root.style.setProperty('--color-border-light', theme.colors.borderLight);
    root.style.setProperty('--color-text-main', theme.colors.textMain);
    root.style.setProperty('--color-text-secondary', theme.colors.textSecondary);
    root.style.setProperty('--color-text-muted', theme.colors.textMuted);
    root.style.setProperty('--color-danger', theme.colors.danger);
    root.style.setProperty('--color-danger-hover', theme.colors.dangerHover);
  }, []);

  return (
    <Routes>
      {/* Redirect root to /login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public auth routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected dashboard — requires verified Firebase user */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Fallback for unmatched routes */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const SPLASH_SESSION_KEY = 'vishnunest_splash_shown';

const App: React.FC = () => {
  // Show splash ONLY on the very first load of this browser tab.
  // sessionStorage persists across refreshes within the same tab,
  // so a page refresh will skip the splash screen.
  const [showSplash, setShowSplash] = useState(
    () => !sessionStorage.getItem(SPLASH_SESSION_KEY)
  );

  const handleSplashComplete = () => {
    sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    setShowSplash(false);
  };


  return (
    // AppThemeProvider manages the 5 brand color palettes globally.
    // AuthProvider + ToastProvider wrap everything so any component can call useAuth() and useToast()
    <AppThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <CustomCursor />
          {showSplash ? (
            <SplashScreen onComplete={handleSplashComplete} />
          ) : (
            <BrowserRouter>
              <ThemeColorPicker />
              <AppRoutes />
            </BrowserRouter>
          )}
        </ToastProvider>
      </AuthProvider>
    </AppThemeProvider>
  );
};

export default App;
