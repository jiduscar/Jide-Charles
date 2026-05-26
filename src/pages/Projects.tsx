import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { Project, Client } from '../types';
import { Plus, Briefcase } from 'lucide-react';

export const Projects: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', clientId: '', status: 'active' });

  useEffect(() => {
    const pq = query(collection(db, 'projects'));
    const unsubscribeProjects = onSnapshot(pq, (snapshot) => {
      setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
    });

    const cq = query(collection(db, 'clients'));
    const unsubscribeClients = onSnapshot(cq, (snapshot) => {
      setClients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client)));
    });

    return () => {
      unsubscribeProjects();
      unsubscribeClients();
    };
  }, []);

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'projects'), {
        ...newProject,
        createdAt: serverTimestamp()
      });
      setShowModal(false);
      setNewProject({ name: '', description: '', clientId: '', status: 'active' });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          <span>New Project</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(project => {
          const client = clients.find(c => c.id === project.clientId);
          return (
            <div key={project.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Briefcase size={20} />
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  project.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'
                }`}>
                  {project.status.toUpperCase()}
                </span>
              </div>
              <h3 className="font-bold text-lg text-slate-900">{project.name}</h3>
              <p className="text-slate-500 text-sm mt-1">{client?.name || 'No Client'}</p>
              <p className="mt-4 text-sm text-slate-600 line-clamp-2">{project.description}</p>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-8 max-w-md w-full">
            <h2 className="text-xl font-bold mb-6">Create New Project</h2>
            <form onSubmit={handleAddProject} className="space-y-4">
              <select
                required
                className="w-full border rounded-md px-3 py-2"
                value={newProject.clientId}
                onChange={e => setNewProject({...newProject, clientId: e.target.value})}
              >
                <option value="">Select Client</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name} - {c.company}</option>)}
              </select>
              <input
                placeholder="Project Name"
                required
                className="w-full border rounded-md px-3 py-2"
                value={newProject.name}
                onChange={e => setNewProject({...newProject, name: e.target.value})}
              />
              <textarea
                placeholder="Description"
                required
                rows={3}
                className="w-full border rounded-md px-3 py-2"
                value={newProject.description}
                onChange={e => setNewProject({...newProject, description: e.target.value})}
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
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
