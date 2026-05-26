import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, onSnapshot, where } from 'firebase/firestore';
import { Document, Client } from '../types';
import { CreditCard } from 'lucide-react';

export const Payments: React.FC = () => {
  const [invoices, setInvoices] = useState<Document[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'documents'), where('type', '==', 'invoice'), where('status', '==', 'approved'));
    const unsubscribe = onSnapshot(q, (s) => setInvoices(s.docs.map(d => ({ id: d.id, ...d.data() } as Document))));
    onSnapshot(collection(db, 'clients'), (s) => setClients(s.docs.map(d => ({ id: d.id, ...d.data() } as Client))));
    return unsubscribe;
  }, []);

  const handlePaystackPayment = (invoice: Document) => {
    const client = clients.find(c => c.id === invoice.clientId);
    const handler = (window as any).PaystackPop.setup({
      key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_test_mock_key',
      email: client?.email || 'customer@example.com',
      amount: invoice.content.total * 100, // in kobo/cents
      currency: 'NGN',
      callback: (response: any) => {
        alert('Payment successful! Reference: ' + response.reference);
      },
      onClose: () => {
        alert('Transaction was not completed, window closed.');
      },
    });
    handler.openIframe();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Payments & Collections</h1>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Invoice #</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Client</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Amount</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {invoices.map(inv => (
              <tr key={inv.id} className="hover:bg-slate-50 transition">
                <td className="px-6 py-4 font-medium text-slate-900">{inv.content.invoiceNumber}</td>
                <td className="px-6 py-4 text-slate-600">{clients.find(c => c.id === inv.clientId)?.name || 'Unknown'}</td>
                <td className="px-6 py-4 text-slate-900 font-semibold">₦{inv.content.total.toLocaleString()}</td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => handlePaystackPayment(inv)}
                    className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 font-medium"
                  >
                    <CreditCard size={18} />
                    <span>Collect via Paystack</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
