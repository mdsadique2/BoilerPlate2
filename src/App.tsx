import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Spinner } from './components/Spinner/Spinner.tsx';
import { I18nProvider, useI18n } from './i18n/I18nContext.tsx';
import { AuthPage } from './Pages/AuthPage/AuthPage.tsx';
import { ContentDetailPage } from './Pages/ContentDetailPage/ContentDetailPage.tsx';
import { ContentViewerPage } from './Pages/ContentViewerPage/ContentViewerPage.tsx';
import { CreatorListingsPage } from './Pages/CreatorListingsPage/CreatorListingsPage.tsx';
import { CreatorStudioPage } from './Pages/CreatorStudioPage/CreatorStudioPage.tsx';
import { PurchaseDashboardPage } from './Pages/PurchaseDashboardPage/PurchaseDashboardPage.tsx';
import { UserLibraryPage } from './Pages/UserLibraryPage/UserLibraryPage.tsx';
import { AuthProvider, useAuth } from './state/AuthContext.tsx';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const { tShared } = useI18n();

  if (loading) {
    return <Spinner size="lg" label={tShared('loadingText')} centered />;
  }
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  return <>{children}</>;
}

function DefaultHomeRedirect() {
  const { user, loading, profileMode } = useAuth();
  const { tShared } = useI18n();

  if (loading) {
    return <Spinner size="lg" label={tShared('loadingText')} centered />;
  }
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  return <Navigate to={profileMode === 'creator' ? '/creator/studio' : '/dashboard'} replace />;
}

export function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />
            <Route
              path="/creator/studio"
              element={
                <ProtectedRoute>
                  <CreatorStudioPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/creator/listings"
              element={
                <ProtectedRoute>
                  <CreatorListingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <PurchaseDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/library"
              element={
                <ProtectedRoute>
                  <UserLibraryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/content/:contentId"
              element={
                <ProtectedRoute>
                  <ContentDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/use/:contentId"
              element={
                <ProtectedRoute>
                  <ContentViewerPage />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<DefaultHomeRedirect />} />
            <Route path="*" element={<DefaultHomeRedirect />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </I18nProvider>
  );
}

export default App;
