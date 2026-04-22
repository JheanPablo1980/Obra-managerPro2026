
import React, { useState, useMemo } from 'react';
import { ViewProps, Task } from '../../types';
import { MONTHS, DAYS_SHORT, formatTime, isSameDay } from '../../utils/dateUtils';
import { getStatusStyles } from '../StatusProvider';
import { Clock, User, ChevronLeft, Plus, AlignLeft, Users, LayoutList, LayoutGrid, Trash2, ArrowRight, UsersRound, ListFilter } from 'lucide-react';

export const DayView: React.FC<ViewProps & { 
  setView: (v: any) => void, 
  onAddTask: () => void, 
  onDeleteTask?: (id: string) => void,
  selectedTaskId?: string | null, 
  onDayClick?: (d: Date) => void 
}> = ({ currentDate, tasks, onEdit, setView, onAddTask, onDeleteTask, selectedTaskId, onDayClick }) => {
  const [hoveredTaskId, setHoveredTaskId] = useState<string | null>(null);
  const [displayMode, setDisplayMode] = useState<'day' | 'week'>('day');
  const [groupByResource, setGroupByResource] = useState<boolean>(false);
  const now = new Date();
  
  // Calculate tasks for a specific date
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

  const dayTasks = useMemo(() => getTasksForDate(currentDate), [currentDate, tasks]);

  const tasksGroupedByResource = useMemo(() => {
    if (!groupByResource) return null;
    const groups: Record<string, Task[]> = {};
    dayTasks.forEach(task => {
      const res = task.resource || 'Sin asignar';
      if (!groups[res]) groups[res] = [];
      groups[res].push(task);
    });
    return groups;
  }, [dayTasks, groupByResource]);

  // Generate next 7 days starting from currentDate
  const nextSevenDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(currentDate);
      d.setDate(d.getDate() + i);
      const dayTasks = getTasksForDate(d);
      const avgProgress = dayTasks.length > 0 
        ? Math.round(dayTasks.reduce((acc, t) => acc + t.progress, 0) / dayTasks.length) 
        : 0;
      return {
        date: d,
        tasks: dayTasks,
        avgProgress
      };
    });
  }, [currentDate, tasks]);

  const handleDayFocus = (date: Date) => {
    onDayClick?.(date);
    setDisplayMode('day');
  };

  const dayName = DAYS_SHORT[currentDate.getDay()];
  const monthName = MONTHS[currentDate.getMonth()];
  const fullDateStr = `${dayName}, ${currentDate.getDate()} de ${monthName} ${currentDate.getFullYear()}`;

  const renderTaskCard = (task: Task) => {
    const styles = getStatusStyles(task, now);
    const isSelected = selectedTaskId === task.id;
    const isHovered = hoveredTaskId === task.id;
    
    return (
      <div 
        key={task.id}
        onClick={() => onEdit(task)}
        onMouseEnter={() => setHoveredTaskId(task.id)}
        onMouseLeave={() => setHoveredTaskId(null)}
        className={`bg-white rounded-3xl p-6 shadow-sm border transition-all cursor-pointer group relative overflow-visible
          ${isSelected 
            ? 'ring-2 ring-blue-600 border-blue-200 shadow-xl scale-[1.01] z-20' 
            : 'border-slate-100 hover:shadow-md hover:border-slate-200'}`}
      >
        <div className={`absolute left-0 top-0 bottom-0 w-1.5 rounded-l-3xl ${styles.dot}`}></div>
        
        {/* Delete Action Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDeleteTask?.(task.id);
          }}
          className="absolute right-4 top-4 p-2 bg-rose-50 text-rose-400 rounded-xl hover:bg-rose-600 hover:text-white transition-all opacity-0 group-hover:opacity-100 shadow-sm z-10"
          title="Eliminar actividad"
        >
          <Trash2 size={16} />
        </button>
        
        {/* Tooltip Card (Solo Desktop) */}
        {isHovered && !isSelected && (
          <div className="absolute left-full ml-4 top-0 w-64 bg-slate-900 text-white p-5 rounded-2xl shadow-2xl z-50 pointer-events-none animate-in fade-in slide-in-from-left-2 hidden lg:block border border-slate-700">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${styles.dot}`}></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Detalles</span>
              </div>
              {task.isShared && (
                <Users size={12} className="text-blue-400" />
              )}
            </div>
            <div className="space-y-3">
              <div className="flex gap-2">
                <User size={14} className="text-blue-400 mt-0.5 shrink-0" />
                <div className="text-xs">
                  <p className="text-slate-500 font-bold uppercase text-[9px]">Responsable</p>
                  <p className="font-medium">{task.resource}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Clock size={14} className="text-blue-400 mt-0.5 shrink-0" />
                <div className="text-xs">
                  <p className="text-slate-500 font-bold uppercase text-[9px]">Horario</p>
                  <p className="font-medium">{formatTime(new Date(task.start))} - {formatTime(new Date(task.end))}</p>
                </div>
              </div>
              {task.description && (
                <div className="flex gap-2 border-t border-slate-800 pt-3 mt-1">
                  <AlignLeft size={14} className="text-blue-400 mt-0.5 shrink-0" />
                  <div className="text-xs">
                    <p className="text-slate-500 font-bold uppercase text-[9px]">Descripción</p>
                    <p className="leading-relaxed text-slate-300 italic">{task.description}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${styles.base}`}>
                {task.progress}% Completado
              </span>
              {task.isShared && (
                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                  <Users size={10} /> Compartido
                </span>
              )}
            </div>
            <h3 className={`text-lg font-bold transition-colors ${isSelected ? 'text-blue-600' : 'text-slate-900 group-hover:text-blue-600'}`}>
              {task.title}
            </h3>
            {task.description && (
              <p className="text-sm text-slate-500 line-clamp-1 leading-relaxed max-w-md">
                {task.description}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3 md:text-right md:items-end flex-none pr-8 md:pr-0">
            <div className="flex items-center gap-2 text-slate-600 font-medium text-sm">
              <Clock size={16} className="text-slate-400" />
              <span>{formatTime(new Date(task.start))} - {formatTime(new Date(task.end))}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 font-medium text-sm">
              <User size={16} className="text-slate-400" />
              <span>{task.resource}</span>
            </div>
          </div>
        </div>
        
        <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-1000 ${styles.dot}`}
            style={{ width: `${task.progress}%` }}
          ></div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between shadow-sm flex-none gap-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setView('month')}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-800 capitalize leading-tight">
              {displayMode === 'day' ? fullDateStr : `Pronóstico Semanal`}
            </h2>
            {(displayMode === 'week' || groupByResource) && (
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {displayMode === 'week' ? `Desde el ${currentDate.getDate()} de ${MONTHS[currentDate.getMonth()]}` : 'Agrupado por Responsable'}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {displayMode === 'day' && dayTasks.length > 0 && (
            <button 
              onClick={() => setGroupByResource(!groupByResource)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${groupByResource ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}
              title={groupByResource ? "Quitar agrupación" : "Agrupar por responsable"}
            >
              {groupByResource ? <ListFilter size={16} /> : <UsersRound size={16} />}
              <span className="hidden lg:inline">{groupByResource ? "Ver Lista Simple" : "Agrupar Personal"}</span>
            </button>
          )}

          <div className="bg-slate-100 p-1 rounded-xl flex border border-slate-200">
            <button 
              onClick={() => { setDisplayMode('day'); setGroupByResource(false); }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${displayMode === 'day' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <LayoutList size={14} />
              Día
            </button>
            <button 
              onClick={() => { setDisplayMode('week'); setGroupByResource(false); }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${displayMode === 'week' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <LayoutGrid size={14} />
              Semana
            </button>
          </div>

          <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block"></div>

          <button 
            onClick={onAddTask}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
          >
            <Plus size={18} strokeWidth={2.5} />
            <span className="hidden sm:inline">Añadir</span>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto h-full">
          {displayMode === 'day' ? (
            /* SINGLE DAY VIEW */
            <div className="max-w-3xl mx-auto space-y-8">
              {dayTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <div className="bg-slate-100 p-6 rounded-full mb-4">
                    <Clock size={40} className="opacity-20" />
                  </div>
                  <p className="font-medium mb-6">No hay actividades para hoy.</p>
                  <button 
                    onClick={onAddTask}
                    className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95 flex items-center gap-2"
                  >
                    <Plus size={20} /> Nueva Actividad
                  </button>
                </div>
              ) : groupByResource ? (
                /* GROUPED BY RESOURCE */
                <div className="space-y-12">
                  {/* Fixed typing error for resourceTasks by explicitly casting Object.entries result to [string, Task[]][] */}
                  {(Object.entries(tasksGroupedByResource || {}) as [string, Task[]][]).map(([resource, resourceTasks]) => (
                    <div key={resource} className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="flex items-center gap-3 px-2">
                        <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-100">
                          <User size={20} />
                        </div>
                        <div>
                          <h4 className="font-black text-slate-900 leading-none">{resource}</h4>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                            {resourceTasks.length} {resourceTasks.length === 1 ? 'Actividad' : 'Actividades'} hoy
                          </p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        {resourceTasks.map(task => renderTaskCard(task))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* SIMPLE LIST */
                <div className="space-y-4">
                  {dayTasks.map(task => renderTaskCard(task))}
                </div>
              )}
            </div>
          ) : (
            /* 7-DAY ENHANCED WEEK FORECAST */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
              {nextSevenDays.map((day, idx) => {
                const isDayToday = isSameDay(day.date, now);
                
                return (
                  <div 
                    key={idx}
                    className={`flex flex-col bg-white rounded-3xl border transition-all min-h-[450px] overflow-hidden group
                      ${isDayToday ? 'ring-2 ring-blue-600 border-blue-100 shadow-xl z-10' : 'border-slate-100 hover:border-slate-300 shadow-sm'}`}
                  >
                    <div className={`p-4 border-b flex flex-col gap-2 ${isDayToday ? 'bg-blue-600 text-white' : 'bg-slate-50'}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={`text-[10px] font-black uppercase tracking-widest ${isDayToday ? 'text-blue-100' : 'text-slate-400'}`}>
                            {DAYS_SHORT[day.date.getDay()]}
                          </p>
                          <h4 className="text-lg font-black leading-none">
                            {day.date.getDate()} {MONTHS[day.date.getMonth()].slice(0, 3)}
                          </h4>
                        </div>
                        {day.tasks.length > 0 && (
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold ${isDayToday ? 'bg-white/20' : 'bg-slate-200 text-slate-600'}`}>
                            {day.tasks.length}
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between text-[8px] font-black uppercase opacity-60">
                          <span>Progreso Medio</span>
                          <span>{day.avgProgress}%</span>
                        </div>
                        <div className={`w-full h-1 rounded-full overflow-hidden ${isDayToday ? 'bg-blue-800' : 'bg-slate-200'}`}>
                          <div 
                            className={`h-full transition-all duration-1000 ${isDayToday ? 'bg-white' : 'bg-blue-500'}`}
                            style={{ width: `${day.avgProgress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex-1 p-3 space-y-2 overflow-y-auto bg-slate-50/20">
                      {day.tasks.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-300 text-[9px] font-black uppercase tracking-widest py-10 opacity-50">
                          Sin Actividades
                        </div>
                      ) : (
                        day.tasks.map(task => {
                          const styles = getStatusStyles(task, now);
                          const isTaskEditing = selectedTaskId === task.id;
                          return (
                            <div 
                              key={task.id}
                              onClick={() => onEdit(task)}
                              className={`p-3 bg-white border rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer relative group/task
                                ${isTaskEditing ? 'border-blue-500 ring-1 ring-blue-500 scale-[1.02]' : 'border-slate-100 hover:border-blue-200'}`}
                            >
                              <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${styles.dot}`}></div>
                              
                              {/* Inline Trash for Week View Card */}
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteTask?.(task.id);
                                }}
                                className="absolute right-2 top-2 p-1.5 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover/task:opacity-100"
                              >
                                <Trash2 size={12} />
                              </button>

                              <h5 className="text-[11px] font-bold text-slate-800 line-clamp-2 leading-tight mb-1 group-hover/task:text-blue-600 pr-4">{task.title}</h5>
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] text-slate-400 font-medium">{formatTime(new Date(task.start))}</span>
                                <div className="flex items-center gap-1">
                                  {task.isShared && <Users size={10} className="text-blue-500 opacity-60" />}
                                  <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${styles.base}`}>{task.progress}%</span>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                    
                    <div className="p-3 border-t bg-slate-50/50">
                      <button 
                        onClick={() => handleDayFocus(day.date)}
                        className={`w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all
                          ${isDayToday 
                            ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md' 
                            : 'text-slate-600 hover:bg-white hover:text-blue-600 border border-transparent hover:border-slate-200'}`}
                      >
                        Enfocar <ArrowRight size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div className="h-24"></div>
        </div>
      </div>
    </div>
  );
};
