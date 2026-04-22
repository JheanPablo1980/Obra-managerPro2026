
import React, { useMemo } from 'react';
import { ViewProps, Task, Person } from '../../types';
import { getStatusStyles } from '../StatusProvider';
import { User, Users, Clock, AlertCircle } from 'lucide-react';
import { isSameDay, MONTHS } from '../../utils/dateUtils';

export const ResourceView: React.FC<ViewProps> = ({ tasks, people = [], onEdit, currentDate }) => {
  const now = new Date();

  const groupedTasks = useMemo(() => {
    const groups: Record<string, Task[]> = {};
    
    // Initialize groups with all known people
    people.forEach(p => {
      groups[p.name] = [];
    });
    
    // Add "Unassigned" group if needed
    groups['Sin asignar'] = [];

    // Filter tasks for the current month
    const monthTasks = tasks.filter(t => {
      const d = new Date(t.start);
      return d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear();
    });

    monthTasks.forEach(task => {
      const res = task.resource || 'Sin asignar';
      if (!groups[res]) groups[res] = [];
      groups[res].push(task);
    });

    return groups;
  }, [tasks, people, currentDate]);

  return (
    <div className="flex flex-col h-full bg-slate-100/30 overflow-hidden">
      <div className="flex-none p-4 px-6 bg-white border-b flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Carga de Trabajo por Personal</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
            Actividades de {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
          </p>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
           <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Al día</div>
           <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500"></div> En curso</div>
           <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-rose-500"></div> Retraso</div>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-6 h-full min-w-max pb-4">
          {/* Fixed typing error by explicitly casting Object.entries result to [string, Task[]][] to avoid 'unknown' type issues */}
          {(Object.entries(groupedTasks) as [string, Task[]][]).map(([resourceName, resourceTasks]) => {
            const person = people.find(p => p.name === resourceName);
            const totalTasks = resourceTasks.length;
            const completedTasks = resourceTasks.filter(t => t.progress === 100).length;
            const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

            return (
              <div key={resourceName} className="w-80 flex flex-col bg-slate-50/50 rounded-[32px] border border-slate-200/60 shadow-sm overflow-hidden">
                {/* Column Header */}
                <div className="p-5 bg-white border-b border-slate-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-lg
                      ${resourceName === 'Sin asignar' ? 'bg-slate-300' : 'bg-blue-600 shadow-blue-100'}`}>
                      {resourceName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 leading-none">{resourceName}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">
                        {person?.position || (resourceName === 'Sin asignar' ? 'Tareas huérfanas' : 'Personal externo')}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                      <span>Rendimiento Mes</span>
                      <span>{progressPct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-600 transition-all duration-1000" 
                        style={{ width: `${progressPct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Task List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {resourceTasks.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center py-12 text-slate-300 opacity-60">
                      <AlertCircle size={32} strokeWidth={1.5} />
                      <p className="text-[10px] font-black uppercase mt-3 tracking-tighter">Sin asignaciones</p>
                    </div>
                  ) : (
                    resourceTasks.sort((a,b) => new Date(a.start).getTime() - new Date(b.start).getTime()).map(task => {
                      const styles = getStatusStyles(task, now);
                      const isToday = isSameDay(new Date(task.start), now);

                      return (
                        <div
                          key={task.id}
                          onClick={() => onEdit(task)}
                          className={`bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group relative overflow-hidden
                            ${isToday ? 'ring-1 ring-blue-100' : ''}`}
                        >
                          <div className={`absolute left-0 top-0 bottom-0 w-1 ${styles.dot}`}></div>
                          <div className="flex items-center justify-between mb-2">
                            <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${styles.base}`}>
                              {task.progress}%
                            </span>
                            {task.isShared && <Users size={10} className="text-blue-400" />}
                          </div>
                          <h5 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
                            {task.title}
                          </h5>
                          <div className="mt-3 flex items-center justify-between text-slate-400">
                            <div className="flex items-center gap-1.5">
                              <Clock size={10} />
                              <span className="text-[9px] font-bold">
                                {new Date(task.start).getDate()} {MONTHS[new Date(task.start).getMonth()].slice(0,3)}
                              </span>
                            </div>
                            {isToday && (
                              <span className="text-[8px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-1.5 rounded-full">Hoy</span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
