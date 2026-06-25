import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar  from './components/layout/Sidebar';
import Topbar   from './components/layout/Topbar';
import Login    from './pages/Login';
import Dashboard  from './pages/Dashboard';
import Courses    from './pages/Courses';
import Tasks      from './pages/Tasks';
import FocusTimer from './pages/FocusTimer';
import Analytics  from './pages/Analytics';

/* ── Protected layout wrapper ── */
function AppLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-center" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-wrapper">
        <Topbar />
        <Routes>
          <Route path="/"         element={<Dashboard />} />
          <Route path="/courses"  element={<Courses />}   />
          <Route path="/tasks"    element={<Tasks />}     />
          <Route path="/timer"    element={<FocusTimer />}/>
          <Route path="/analytics"element={<Analytics />} />
          <Route path="*"         element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

/* ── Root ── */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthRedirect />} />
          <Route path="/*"     element={<AppLayout />}    />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

/* Redirect logged-in users away from /login */
function AuthRedirect() {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : <Login />;
}
