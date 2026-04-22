
import React, { useState, useEffect } from 'react';
import { X, Plus, Edit2, User, Clock, Users, Trash2, ChevronDown } from 'lucide-react';
import { Task, Person, PredefinedActivity } from '../types';

interface TaskFormModalProps {
  initialData: Task | null;
  defaultDate?: Date;
  onClose: () => void;
  onSave: (taskData: Omit<Task, 'id'> & { id?: string }) => void;
  onDelete?: (id: string) => void;
  people?: Person[];
  activities?: PredefinedActivity[];
}

export const TaskFormModal: React.FC<TaskFormModalProps> = ({ 
  initialData, defaultDate, onClose, onSave, onDelete, 
  people = [], activities = [] 
}) => {
  const toLocalISO = (date: Date) => {
    const d = new Date(date);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };

  const [formData, setFormData] = useState({
    title: '',
    resource: '',
    progress: 0,
    start: toLocalISO(defaultDate || new Date()),
    end: toLocalISO(defaultDate || new Date()),
    description: '',
    isShared: false
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        resource: initialData.resource,
        progress: initialData.progress,
        start: toLocalISO(new Date(initialData.start)),
        end: toLocalISO(new Date(initialData.end)),
        description: initialData.description || '',
        isShared: initialData.isShared || false
      });
    }
  }, [initialData]);

  const handleStartChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStart = e.target.value;
    setFormData(prev => ({
      ...prev,
      start: newStart,
      // Sincronizamos automáticamente la fecha de fin con la de inicio
      end: newStart
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: initialData?.id,
      start: new Date(formData.start),
      end: new Date(formData.end)
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg relative z-10 animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b bg-slate-50/50 rounded-t-[32px]">
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-3">
            <div className="p-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-100">
              {initialData ? <Edit2 size={20}/> : <Plus size={20}/>}
            </div>
            {initialData ? 'Editar Actividad' : 'Nueva Actividad'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-2xl transition-all text-slate-400 hover:text-rose-500">
            <X size={24}/>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 overflow-y-auto space-y-6">
          {/* Title with Datalist or Select */}
          <div className="space-y-1">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Actividad</label>
            <div className="relative group">
              <input 
                required 
                type="text" 
                list="predefined-activities"
                value={formData.title} 
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all font-bold text-slate-800 placeholder-slate-300"
                placeholder="Escribe o selecciona una actividad..."
              />
              <datalist id="predefined-activities">
                {activities.map(a => <option key={a.id} value={a.title} />)}
              </datalist>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Resource with Datalist or Select */}
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Responsable</label>
              <div className="relative">
                <User size={18} className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none"/>
                <input 
                  type="text" 
                  list="predefined-people"
                  value={formData.resource} 
                  onChange={e => setFormData({...formData, resource: e.target.value})}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-sm font-bold text-slate-800"
                  placeholder="Responsable..."
                />
                <datalist id="predefined-people">
                  {people.map(p => <option key={p.id} value={p.name}>{p.position}</option>)}
                </datalist>
              </div>
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1 flex justify-between">
                Progreso <span>{formData.progress}%</span>
              </label>
              <div className="relative pt-2">
                <input 
                  type="range" 
                  min="0" max="100" step="5"
                  value={formData.progress} 
                  onChange={e => setFormData({...formData, progress: parseInt(e.target.value)})}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Fecha Inicio</label>
              <div className="relative">
                <Clock size={18} className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none"/>
                <input 
                  required
                  type="datetime-local" 
                  value={formData.start} 
                  onChange={handleStartChange}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-sm font-bold text-slate-800"
                />
              </div>
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Fecha Fin</label>
              <div className="relative">
                <Clock size={18} className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none"/>
                <input 
                  required
                  type="datetime-local" 
                  value={formData.end} 
                  onChange={e => setFormData({...formData, end: e.target.value})}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-sm font-bold text-slate-800"
                />
              </div>
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Notas / Detalles</label>
            <textarea 
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})}
              rows={3}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-sm font-bold text-slate-800 resize-none"
              placeholder="Añade detalles relevantes de la obra..."
            ></textarea>
          </div>

          <div className="bg-blue-50/50 p-5 rounded-3xl flex items-center justify-between border border-blue-100">
            <div className="flex items-center gap-4">
              <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-md shadow-blue-100">
                <Users size={18} />
              </div>
              <div>
                <p className="text-sm font-black text-slate-800 leading-none">Visibilidad Compartida</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-1">Disponible para todo el equipo</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.isShared} 
                onChange={e => setFormData({...formData, isShared: e.target.checked})}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          
          <div className="flex gap-4 pt-6 border-t border-slate-100">
            <button 
              type="button" 
              onClick={onClose}
              className="px-6 py-4 bg-slate-100 text-slate-600 font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-slate-200 transition-all active:scale-95"
            >
              Cerrar
            </button>
            
            {initialData && onDelete && (
              <button 
                type="button" 
                onClick={() => onDelete(initialData.id)}
                className="p-4 bg-rose-50 text-rose-600 rounded-2xl hover:bg-rose-100 transition-all flex items-center justify-center border border-rose-100 shadow-sm"
                title="Eliminar actividad"
              >
                <Trash2 size={20} />
              </button>
            )}

            <button 
              type="submit"
              className="flex-1 py-4 px-6 bg-blue-600 text-white font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all active:scale-95"
            >
              {initialData ? 'Actualizar Cambios' : 'Confirmar Registro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
