import React from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  FileCheck,
  Globe,
  Mail,
  MessageSquare,
  Settings,
  LogOut,
  CreditCard
} from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/clients', label: 'Clients', icon: Users },
  { path: '/projects', label: 'Projects', icon: Briefcase },
  { path: '/proposals', label: 'Proposals', icon: FileText },
  { path: '/invoices', label: 'Invoices', icon: FileCheck },
  { path: '/receipts', label: 'Receipts', icon: FileCheck },
  { path: '/website', label: 'Website Content', icon: Globe },
  { path: '/email', label: 'Email Assistant', icon: Mail },
  { path: '/social', label: 'Social Media', icon: MessageSquare },
  { path: '/payments', label: 'Payments', icon: CreditCard },
  { path: '/admin', label: 'Admin', icon: Settings },
];

export const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200">
        <div className="p-6">
          <h1 className="text-xl font-bold text-blue-600">AI Studio JL</h1>
        </div>
        <nav className="mt-4 px-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-8 w-64 px-4">
          <button
            onClick={handleSignOut}
            className="flex items-center space-x-3 px-4 py-2 w-full text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
};
