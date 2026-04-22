
import React, { useState, useEffect } from 'react';
import { X, UserPlus, Hammer, Trash2, Plus, Briefcase, ChevronRight } from 'lucide-react';
import { Person, PredefinedActivity } from '../types';
import { taskService } from '../lib/firebase';

interface SettingsModalProps {
  onClose: () => void;
  onRefresh: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, onRefresh }) => {
  const [activeTab, setActiveTab] = useState<'people' | 'activities'>('people');
  const [people, setPeople] = useState<Person[]>([]);
  const [activities, setActivities] = useState<PredefinedActivity[]>([]);
  const [loading, setLoading] = useState(false);

  const [newPerson, setNewPerson] = useState({ name: '', position: '' });
  const [newActivity, setNewActivity] = useState({ title: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [p, a] = await Promise.all([taskService.getPeople(), taskService.getActivities()]);
      setPeople(p);
      setActivities(a);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddPerson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPerson.name) return;
    await taskService.upsertPerson(newPerson);
    setNewPerson({ name: '', position: '' });
    fetchData();
    onRefresh();
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActivity.title) return;
    await taskService.upsertActivity(newActivity);
    setNewActivity({ title: '' });
    fetchData();
    onRefresh();
  };

  const handleDeletePerson = async (id: string) => {
    await taskService.deletePerson(id);
    fetchData();
    onRefresh();
  };

  const handleDeleteActivity = async (id: string) => {
    await taskService.deleteActivity(id);
    fetchData();
    onRefresh();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-2xl relative z-10 animate-in zoom-in-95 duration-300 flex flex-col h-[600px] overflow-hidden">
        <div className="flex items-center justify-between p-8 border-b bg-slate-50/50">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Configuración</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Gestión de recursos y actividades</p>
          </div>
          <button onClick={onClose} className="p-2.5 hover:bg-slate-200 rounded-2xl transition-all text-slate-400 hover:text-rose-500">
            <X size={24}/>
          </button>
        </div>

        <div className="flex h-full overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-48 border-r bg-slate-50 p-4 space-y-2 flex-none">
            <button 
              onClick={() => setActiveTab('people')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all
                ${activeTab === 'people' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-500 hover:bg-slate-200'}`}
            >
              <UserPlus size={16} /> Personal
            </button>
            <button 
              onClick={() => setActiveTab('activities')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all
                ${activeTab === 'activities' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-500 hover:bg-slate-200'}`}
            >
              <Hammer size={16} /> Actividades
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-8 bg-white">
            {activeTab === 'people' ? (
              <div className="space-y-6">
                <form onSubmit={handleAddPerson} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Registrar Nuevo Responsable</h3>
                  <div className="grid grid-cols-1 gap-3">
                    <input 
                      type="text" 
                      placeholder="Nombre Completo"
                      value={newPerson.name}
                      onChange={e => setNewPerson({...newPerson, name: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-bold"
                    />
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Briefcase size={14} className="absolute left-3 top-3.5 text-slate-400" />
                        <input 
                          type="text" 
                          placeholder="Cargo / Puesto"
                          value={newPerson.position}
                          onChange={e => setNewPerson({...newPerson, position: e.target.value})}
                          className="w-full pl-9 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-bold"
                        />
                      </div>
                      <button type="submit" className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-md">
                        <Plus size={20} strokeWidth={3} />
                      </button>
                    </div>
                  </div>
                </form>

                <div className="space-y-2">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest px-2">Lista de Personal ({people.length})</h3>
                  <div className="grid gap-2">
                    {people.map(p => (
                      <div key={p.id} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl hover:border-blue-200 group transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-black text-xs">
                            {p.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-black text-slate-900 leading-none">{p.name}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{p.position}</p>
                          </div>
                        </div>
                        <button onClick={() => handleDeletePerson(p.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <form onSubmit={handleAddActivity} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Nueva Actividad Predefinida</h3>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Nombre de la actividad (ej. Excavación)"
                      value={newActivity.title}
                      onChange={e => setNewActivity({...newActivity, title: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-bold"
                    />
                    <button type="submit" className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-md">
                      <Plus size={20} strokeWidth={3} />
                    </button>
                  </div>
                </form>

                <div className="space-y-2">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest px-2">Actividades ({activities.length})</h3>
                  <div className="grid gap-2">
                    {activities.map(a => (
                      <div key={a.id} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl hover:border-blue-200 group transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
                            <ChevronRight size={14} />
                          </div>
                          <p className="text-sm font-black text-slate-900">{a.title}</p>
                        </div>
                        <button onClick={() => handleDeleteActivity(a.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
