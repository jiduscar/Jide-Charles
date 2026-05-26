import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { UserProfile } from '../types';
import { Users, Briefcase, FileText, TrendingUp } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [stats, setStats] = useState({ clients: 0, projects: 0, documents: 0 });

  useEffect(() => {
    onSnapshot(collection(db, 'users'), (s) => setUsers(s.docs.map(d => d.data() as UserProfile)));
    onSnapshot(collection(db, 'clients'), (s) => setStats(prev => ({ ...prev, clients: s.size })));
    onSnapshot(collection(db, 'projects'), (s) => setStats(prev => ({ ...prev, projects: s.size })));
    onSnapshot(collection(db, 'documents'), (s) => setStats(prev => ({ ...prev, documents: s.size })));
  }, []);

  const statCards = [
    { label: 'Total Clients', value: stats.clients, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Active Projects', value: stats.projects, icon: Briefcase, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Generated Docs', value: stats.documents, icon: FileText, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Platform Users', value: users.length, icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Admin Management</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className={`p-3 w-fit rounded-lg ${stat.bg} ${stat.color} mb-4`}>
              <stat.icon size={24} />
            </div>
            <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-lg font-bold">Team Members</h2>
        </div>
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Name</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Email</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.map(u => (
              <tr key={u.uid}>
                <td className="px-6 py-4 font-medium text-slate-900">{u.displayName}</td>
                <td className="px-6 py-4 text-slate-600">{u.email}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    u.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {u.role.toUpperCase()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
