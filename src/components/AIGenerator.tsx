import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, onSnapshot, serverTimestamp, doc, updateDoc, where } from 'firebase/firestore';
import { Document, Project, Client } from '../types';
import { generateContent } from '../services/ai';
import { Wand2, Check, Clock, Eye, Download } from 'lucide-react';
import { exportToPDF } from '../lib/pdfExport';

interface GeneratorProps {
  type: Document['type'];
  title: string;
}

export const AIGenerator: React.FC<GeneratorProps> = ({ type, title }) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({ projectId: '', prompt: '' });

  useEffect(() => {
    const q = query(collection(db, 'documents'), where('type', '==', type));
    const unsubscribeDocs = onSnapshot(q, (snapshot) => {
      setDocuments(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Document)));
    });

    onSnapshot(query(collection(db, 'projects')), (s) => setProjects(s.docs.map(d => ({ id: d.id, ...d.data() } as any))));
    onSnapshot(query(collection(db, 'clients')), (s) => setClients(s.docs.map(d => ({ id: d.id, ...d.data() } as any))));

    return unsubscribeDocs;
  }, [type]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const selectedProject = projects.find(p => p.id === formData.projectId);
      const selectedClient = clients.find(c => c.id === selectedProject?.clientId);

      const content = await generateContent(type, {
        project: selectedProject?.name,
        clientName: selectedClient?.name,
        prompt: formData.prompt
      });

      await addDoc(collection(db, 'documents'), {
        type,
        projectId: formData.projectId,
        clientId: selectedClient?.id || '',
        title: `${title} - ${new Date().toLocaleDateString()}`,
        content,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setFormData({ ...formData, prompt: '' });
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApprove = async (id: string) => {
    await updateDoc(doc(db, 'documents', id), {
      status: 'approved',
      updatedAt: serverTimestamp()
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Generate New {title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <select
            className="w-full border rounded-md px-3 py-2"
            value={formData.projectId}
            onChange={e => setFormData({ ...formData, projectId: e.target.value })}
          >
            <option value="">Select Project (Optional)</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <textarea
            placeholder="Specific instructions or context..."
            className="w-full border rounded-md px-3 py-2"
            value={formData.prompt}
            onChange={e => setFormData({ ...formData, prompt: e.target.value })}
          />
        </div>
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="mt-4 flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          <Wand2 size={18} />
          <span>{isGenerating ? 'Generating...' : 'Generate with AI'}</span>
        </button>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Generated History</h2>
        <div className="grid grid-cols-1 gap-4">
          {documents.map(doc => (
            <div key={doc.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="font-bold text-slate-900">{doc.title}</h3>
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full flex items-center space-x-1 ${
                    doc.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {doc.status === 'approved' ? <Check size={12} /> : <Clock size={12} />}
                    <span>{doc.status.toUpperCase()}</span>
                  </span>
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  Project: {projects.find(p => p.id === doc.projectId)?.name || 'N/A'}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => exportToPDF(doc)}
                  className="p-2 text-slate-400 hover:text-blue-600 transition"
                  title="Export to PDF"
                >
                  <Download size={20} />
                </button>
                <button className="p-2 text-slate-400 hover:text-blue-600 transition">
                  <Eye size={20} />
                </button>
                {doc.status === 'pending' && (
                  <button
                    onClick={() => handleApprove(doc.id)}
                    className="bg-green-600 text-white px-4 py-1.5 rounded-md text-sm hover:bg-green-700 transition"
                  >
                    Approve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
