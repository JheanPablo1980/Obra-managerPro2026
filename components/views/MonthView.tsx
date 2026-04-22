
import React, { useMemo } from 'react';
import { ViewProps, Task } from '../../types';
import { getMonthDays, isSameDay, DAYS_SHORT } from '../../utils/dateUtils';
import { getStatusStyles } from '../StatusProvider';
import { Users } from 'lucide-react';

export const MonthView: React.FC<ViewProps> = ({ currentDate, tasks, onEdit, onDayClick, zoomLevel = 1 }) => {
  const days = useMemo(() => getMonthDays(currentDate), [currentDate]);
  const now = new Date();

  const getTasksForDate = (date: Date) => {
    return tasks.filter(task => {
      const taskStart = new Date(task.start);
      const taskEnd = new Date(task.end);
      const d = new Date(date);
      d.setHours(0,0,0,0);
      const ts = new Date(taskStart); ts.setHours(0,0,0,0);
      const te = new Date(taskEnd); te.setHours(23,59,59,999);
      return d >= ts && d <= te;
    });
  };

  const cellMinHeight = 160 * zoomLevel;
  const maxVisibleTasks = zoomLevel < 1.2 ? 4 : zoomLevel < 1.8 ? 6 : 10;

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="grid grid-cols-7 border-b shadow-sm flex-none py-2 bg-slate-50">
        {DAYS_SHORT.map((d, i) => (
          <div key={d} className={`text-center text-[11px] font-bold uppercase tracking-wider 
            ${i === 0 || i === 6 ? 'text-rose-400' : 'text-slate-500'}`}>
            {d}
          </div>
        ))}
      </div>
      
      <div className="flex-1 overflow-y-auto grid grid-cols-7 auto-rows-fr gap-px bg-slate-200 border-l border-t">
        {days.map((dayObj, idx) => {
          const dayTasks = getTasksForDate(dayObj.date);
          const isToday = isSameDay(dayObj.date, now);
          
          return (
            <div
              key={idx}
              onClick={() => onDayClick?.(dayObj.date)}
              className={`bg-white p-1 flex flex-col cursor-pointer hover:bg-slate-50 transition-colors 
                ${!dayObj.isCurrentMonth ? 'text-slate-300' : 'text-slate-800'}`}
              style={{ minHeight: `${cellMinHeight}px` }}
            >
              <div className="flex justify-center mt-1 mb-1">
                <span className={`font-semibold flex items-center justify-center rounded-full transition-all duration-200
                  ${zoomLevel >= 1.5 ? 'w-8 h-8 text-base' : 'w-6 h-6 text-xs'}
                  ${isToday ? 'bg-blue-600 text-white shadow-md' : ''}`}>
                  {dayObj.date.getDate()}
                </span>
              </div>
              
              <div className="flex-1 flex flex-col gap-0.5 overflow-hidden">
                {dayTasks.slice(0, maxVisibleTasks).map(task => (
                  <div
                    key={task.id}
                    onClick={(e) => { e.stopPropagation(); onEdit(task); }}
                    className={`rounded-[4px] px-1.5 py-0.5 font-medium truncate shadow-sm leading-tight text-[10px] flex items-center justify-between
                      ${zoomLevel >= 1.5 ? 'text-[11px]' : ''}
                      ${getStatusStyles(task, now).base}`}
                    title={`${task.title} - ${task.resource}${task.isShared ? ' (Compartido)' : ''}`}
                  >
                    <span className="truncate flex-1">{task.title}</span>
                    {task.isShared && <Users size={10} className="ml-1 opacity-60" />}
                  </div>
                ))}
                {dayTasks.length > maxVisibleTasks && (
                  <span className="text-slate-400 text-center font-medium mt-0.5 text-[9px]">
                    +{dayTasks.length - maxVisibleTasks} más
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
