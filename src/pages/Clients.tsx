import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { Client } from '../types';
import { Plus, Search } from 'lucide-react';

export const Clients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', company: '' });

  useEffect(() => {
    const q = query(collection(db, 'clients'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setClients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client)));
    });
    return unsubscribe;
  }, []);

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'clients'), {
        ...newClient,
        createdAt: serverTimestamp()
      });
      setShowModal(false);
      setNewClient({ name: '', email: '', phone: '', company: '' });
    } catch (error) {
      console.error(error);
    }
  };

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.company?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Clients</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          <span>Add Client</span>
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Search clients..."
          className="w-full rounded-lg border border-slate-200 pl-10 pr-4 py-2 focus:border-blue-500 focus:outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClients.map(client => (
          <div key={client.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-lg text-slate-900">{client.name}</h3>
            <p className="text-slate-500 text-sm">{client.company || 'Individual'}</p>
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              <p>📧 {client.email}</p>
              <p>📞 {client.phone || 'N/A'}</p>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-8 max-w-md w-full">
            <h2 className="text-xl font-bold mb-6">Add New Client</h2>
            <form onSubmit={handleAddClient} className="space-y-4">
              <input
                placeholder="Full Name"
                required
                className="w-full border rounded-md px-3 py-2"
                value={newClient.name}
                onChange={e => setNewClient({...newClient, name: e.target.value})}
              />
              <input
                placeholder="Email"
                type="email"
                required
                className="w-full border rounded-md px-3 py-2"
                value={newClient.email}
                onChange={e => setNewClient({...newClient, email: e.target.value})}
              />
              <input
                placeholder="Phone"
                className="w-full border rounded-md px-3 py-2"
                value={newClient.phone}
                onChange={e => setNewClient({...newClient, phone: e.target.value})}
              />
              <input
                placeholder="Company Name"
                className="w-full border rounded-md px-3 py-2"
                value={newClient.company}
                onChange={e => setNewClient({...newClient, company: e.target.value})}
              />
              <div className="flex space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
