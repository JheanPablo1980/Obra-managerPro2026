
import React, { useMemo } from 'react';
import { ViewProps } from '../../types';
import { DAYS_SHORT, MONTHS, isSameDay } from '../../utils/dateUtils';
import { getStatusStyles } from '../StatusProvider';
import { Users, Clock } from 'lucide-react';

export const WeekView: React.FC<ViewProps> = ({ currentDate, tasks, onEdit, onDayClick }) => {
  const now = new Date();

  // Calculate the start of the week (Sunday)
  const weekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - day);
    
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(startOfWeek);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [currentDate]);

  const getTasksForDate = (date: Date) => {
    return tasks.filter(task => {
      const taskStart = new Date(task.start);
      const taskEnd = new Date(task.end);
      const d = new Date(date);
      d.setHours(0,0,0,0);
      const ts = new Date(taskStart); ts.setHours(0,0,0,0);
      const te = new Date(taskEnd); te.setHours(23,59,59,999);
      return d >= ts && d <= te;
    }).sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  };

  return (
    <div className="flex flex-col h-full bg-slate-100/50 overflow-hidden">
      {/* Week Header */}
      <div className="grid grid-cols-7 border-b bg-white shadow-sm flex-none">
        {weekDays.map((day, idx) => {
          const isToday = isSameDay(day, now);
          return (
            <div 
              key={idx} 
              onClick={() => onDayClick?.(day)}
              className="py-4 flex flex-col items-center gap-1 border-r border-slate-100 last:border-r-0 cursor-pointer hover:bg-slate-50 transition-colors"
            >
              <span className={`text-[10px] font-black uppercase tracking-widest ${isToday ? 'text-blue-600' : 'text-slate-400'}`}>
                {DAYS_SHORT[day.getDay()]}
              </span>
              <span className={`text-xl font-black w-10 h-10 flex items-center justify-center rounded-2xl transition-all
                ${isToday ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 scale-110' : 'text-slate-700'}`}>
                {day.getDate()}
              </span>
            </div>
          );
        })}
      </div>

      {/* Week Grid Body */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-7 gap-4 h-full min-w-[800px]">
          {weekDays.map((day, idx) => {
            const dayTasks = getTasksForDate(day);
            return (
              <div key={idx} className="flex flex-col gap-3 min-h-[500px]">
                {dayTasks.length === 0 ? (
                  <div className="flex-1 border-2 border-dashed border-slate-200 rounded-3xl flex items-center justify-center p-4">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-tighter text-center leading-tight">
                      Sin actividades
                    </span>
                  </div>
                ) : (
                  dayTasks.map(task => {
                    const styles = getStatusStyles(task, now);
                    return (
                      <div
                        key={task.id}
                        onClick={() => onEdit(task)}
                        className={`p-3 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group relative overflow-hidden`}
                      >
                        <div className={`absolute left-0 top-0 bottom-0 w-1 ${styles.dot}`}></div>
                        <div className="flex items-center justify-between mb-1.5">
                           <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${styles.base}`}>
                            {task.progress}%
                          </span>
                          {task.isShared && <Users size={10} className="text-blue-400" />}
                        </div>
                        <h4 className="text-[11px] font-bold text-slate-800 line-clamp-2 leading-tight group-hover:text-blue-600 transition-colors">
                          {task.title}
                        </h4>
                        <div className="mt-2 flex items-center gap-1.5 text-slate-400">
                          <Clock size={10} />
                          <span className="text-[9px] font-bold">
                            {new Date(task.start).getHours()}:{new Date(task.start).getMinutes().toString().padStart(2, '0')}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
