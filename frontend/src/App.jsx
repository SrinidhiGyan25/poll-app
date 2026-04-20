import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PollDetail from './pages/PollDetail';
import Results from './pages/Results';
import Wallet from './pages/Wallet';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCreatePoll from './pages/admin/AdminCreatePoll';
import AdminPollDetail from './pages/admin/AdminPollDetail';
import Layout from './components/Layout';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1a1a2e', color: '#e8e0d0', border: '1px solid #c9a84c' },
          success: { iconTheme: { primary: '#c9a84c', secondary: '#1a1a2e' } },
          error: { iconTheme: { primary: '#e85d4a', secondary: '#1a1a2e' } }
        }} />
        <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="poll/:id" element={<PollDetail />} />
            <Route path="results/:id" element={<Results />} />
            <Route path="wallet" element={<Wallet />} />
          </Route>
          <Route path="/admin" element={<AdminRoute><Layout admin /></AdminRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="create" element={<AdminCreatePoll />} />
            <Route path="poll/:id" element={<AdminPollDetail />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
