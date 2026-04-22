
import React from 'react';
import { ViewProps, Task } from '../../types';
import { MONTHS, DAYS_SHORT, isSameDay } from '../../utils/dateUtils';
import { getAgendaStyles } from '../StatusProvider';
import { Users, Trash2 } from 'lucide-react';

export const AgendaView: React.FC<ViewProps & { onDeleteTask?: (id: string) => void }> = ({ currentDate, tasks, onEdit, onDeleteTask }) => {
  const now = new Date();
  
  // Get all days for the current month to show agenda
  const daysInAgenda = Array.from({ length: 31 }, (_, i) => {
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), i + 1);
    return d.getMonth() === currentDate.getMonth() ? d : null;
  }).filter(Boolean) as Date[];

  const getTasksForDate = (date: Date) => {
    return tasks.filter(t => {
      const ts = new Date(t.start); ts.setHours(0,0,0,0);
      const te = new Date(t.end); te.setHours(23,59,59,999);
      const d = new Date(date); d.setHours(0,0,0,0);
      return d >= ts && d <= te;
    }).sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {daysInAgenda.map((day) => {
          const dayTasks = getTasksForDate(day);
          const isToday = isSameDay(day, now);
          if (dayTasks.length === 0 && !isToday) return null;

          return (
            <div key={day.toISOString()} className="flex gap-4 items-start animate-in fade-in slide-in-from-bottom-2">
              <div className="flex flex-col items-center w-12 pt-1 flex-shrink-0">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${isToday ? 'text-blue-600' : 'text-slate-400'}`}>
                  {DAYS_SHORT[day.getDay()]}
                </span>
                <span className={`text-xl font-bold flex items-center justify-center w-9 h-9 rounded-full -mt-0.5 
                  ${isToday ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-700'}`}>
                  {day.getDate()}
                </span>
              </div>
              
              <div className="flex-1 space-y-3 pt-0.5">
                {dayTasks.length === 0 && (
                  <div className="py-2 text-sm text-slate-400 italic font-medium">No hay actividades programadas.</div>
                )}
                {dayTasks.map(task => (
                  <div 
                    key={task.id} 
                    onClick={() => onEdit(task)} 
                    className={`group relative p-4 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-center min-h-[70px] ${getAgendaStyles(task, now)}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm md:text-base leading-tight">{task.title}</h4>
                        {task.isShared && <Users size={14} className="opacity-50" />}
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteTask?.(task.id);
                          }}
                          className="p-1.5 bg-black/5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-rose-500 hover:text-white transition-all"
                          title="Eliminar"
                        >
                          <Trash2 size={14} />
                        </button>
                        <span className="text-[10px] bg-black/10 px-1.5 py-0.5 rounded-md font-bold uppercase">
                          {task.progress}%
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-80 text-xs md:text-sm font-medium">
                      <span>{task.resource}</span>
                      {task.description && <span className="truncate hidden sm:inline">• {task.description}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        <div className="h-24"></div>
      </div>
    </div>
  );
};
