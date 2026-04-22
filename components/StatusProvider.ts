
import { Task, TaskStatus, StatusStyle } from '../types';

export const getTaskStatus = (task: Task, now: Date): TaskStatus => {
  if (task.progress === 100) return 'completed';
  if (now > new Date(task.end) && task.progress < 100) return 'overdue';
  if (task.progress > 0) return 'in-progress';
  return 'pending';
};

export const getStatusStyles = (task: Task, now: Date): StatusStyle => {
  const status = getTaskStatus(task, now);
  const styles: Record<TaskStatus, StatusStyle> = {
    'completed': { 
      base: 'bg-emerald-100 text-emerald-900 border-l-4 border-emerald-500', 
      dot: 'bg-emerald-600' 
    },
    'overdue': { 
      base: 'bg-rose-100 text-rose-900 border-l-4 border-rose-500', 
      dot: 'bg-rose-600' 
    },
    'in-progress': { 
      base: 'bg-amber-100 text-amber-900 border-l-4 border-amber-500', 
      dot: 'bg-amber-600' 
    },
    'pending': { 
      base: 'bg-sky-100 text-sky-900 border-l-4 border-sky-500', 
      dot: 'bg-sky-600' 
    }
  };
  return styles[status];
};

export const getAgendaStyles = (task: Task, now: Date): string => {
  const status = getTaskStatus(task, now);
  const styles: Record<TaskStatus, string> = {
    'completed': 'bg-[#6EE7B7] text-emerald-950',
    'overdue': 'bg-[#FDA4AF] text-rose-950',
    'in-progress': 'bg-[#FDBA74] text-amber-950',
    'pending': 'bg-[#93C5FD] text-sky-950'
  };
  return styles[status];
};
