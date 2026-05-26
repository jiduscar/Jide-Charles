import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Clients } from './pages/Clients';
import { Projects } from './pages/Projects';
import { AIGenerator } from './components/AIGenerator';
import { Payments } from './pages/Payments';
import { AdminDashboard } from './pages/AdminDashboard';

// Placeholder Pages
const Dashboard = () => <div><h1 className="text-2xl font-bold">Dashboard</h1><p>Welcome to AI Business Studio JL</p></div>;

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return user ? <>{children}</> : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="clients" element={<Clients />} />
            <Route path="projects" element={<Projects />} />
            <Route path="proposals" element={<AIGenerator type="proposal" title="Proposals" />} />
            <Route path="invoices" element={<AIGenerator type="invoice" title="Invoices" />} />
            <Route path="receipts" element={<AIGenerator type="receipt" title="Receipts" />} />
            <Route path="website" element={<AIGenerator type="website_content" title="Website Content" />} />
            <Route path="email" element={<AIGenerator type="email" title="Email Assistant" />} />
            <Route path="social" element={<AIGenerator type="social_media" title="Social Media" />} />
            <Route path="payments" element={<Payments />} />
            <Route path="admin" element={<AdminDashboard />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
