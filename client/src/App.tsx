import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { AssessmentPage } from './pages/AssessmentPage';
import { ResultsPage } from './pages/ResultsPage';
import { AdminPage } from './pages/AdminPage';
import { useAuthStore } from './store/authStore';

function App() {
  const { fetchMe, loadConfig } = useAuthStore();

  useEffect(() => {
    fetchMe();
    loadConfig();
  }, [fetchMe, loadConfig]);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/assessment/:id" element={<AssessmentPage />} />
              <Route path="/results/:id" element={<ResultsPage />} />
            </Route>
            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="/admin" element={<AdminPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          Purpose Discovery Platform - Discovery One: Gift Discovery
        </footer>
      </div>
    </BrowserRouter>
  );
}

function NotFound() {
  return <p className="mx-auto max-w-xl px-4 py-24 text-center text-slate-500">Page not found.</p>;
}

export default App;
