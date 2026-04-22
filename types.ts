
export type TaskStatus = 'completed' | 'overdue' | 'in-progress' | 'pending';

export interface Task {
  id: string;
  title: string;
  resource: string;
  progress: number;
  start: Date;
  end: Date;
  description: string;
  isShared?: boolean;
  created_at?: string;
}

export interface Person {
  id: string;
  name: string;
  position: string;
}

export interface PredefinedActivity {
  id: string;
  title: string;
}

export type ViewType = 'month' | 'week' | 'agenda' | 'day' | 'resource';

export interface StatusStyle {
  base: string;
  dot: string;
}

export interface ViewProps {
  currentDate: Date;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDayClick?: (date: Date) => void;
  onDeleteTask?: (id: string) => void;
  zoomLevel?: number;
  people?: Person[];
}
