import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Header from './components/layout/Header';
import LoginPage from './pages/LoginPage';
import ProjectListPage from './pages/ProjectListPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import ProjectFormPage from './pages/ProjectFormPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen pond-bg flex items-center justify-center">
        <div className="text-center">
          <span className="text-6xl animate-bounce inline-block">🐸</span>
          <p className="mt-4 text-emerald-300/70 italic font-serif">
            The pond is waking up...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen pond-bg relative">
      {/* Ambient pond decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {/* Water ripples */}
        <div className="water-ripple" style={{ top: '20%', left: '5%' }} />
        <div className="water-ripple" style={{ top: '60%', right: '10%', animationDelay: '-2s' }} />
        <div className="water-ripple" style={{ bottom: '30%', left: '15%', animationDelay: '-4s' }} />
      </div>

      <Header />
      <main className="container mx-auto px-4 py-6 relative z-10">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Navigate to="/projects" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects"
        element={
          <ProtectedRoute>
            <AppLayout>
              <ProjectListPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/new"
        element={
          <ProtectedRoute>
            <AppLayout>
              <ProjectFormPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/:id"
        element={
          <ProtectedRoute>
            <AppLayout>
              <ProjectDetailPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/:id/edit"
        element={
          <ProtectedRoute>
            <AppLayout>
              <ProjectFormPage />
            </AppLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
