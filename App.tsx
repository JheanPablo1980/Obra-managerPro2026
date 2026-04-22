
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  getAuth, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { 
  Calendar, ChevronLeft, ChevronRight, Plus, AlignJustify, 
  Grid3X3, ZoomIn, ZoomOut, Trash2, 
  AlertTriangle, RefreshCcw, CalendarDays, Settings, UsersRound,
  LogIn, LogOut
} from 'lucide-react';
import { ViewType, Task, Person, PredefinedActivity } from './types';
import { MONTHS, DAYS_SHORT } from './utils/dateUtils';
import { MonthView } from './components/views/MonthView';
import { AgendaView } from './components/views/AgendaView';
import { DayView } from './components/views/DayView';
import { WeekView } from './components/views/WeekView';
import { ResourceView } from './components/views/ResourceView';
import { TaskFormModal } from './components/TaskFormModal';
import { SettingsModal } from './components/SettingsModal';
import { taskService, auth, signInWithGoogle, logout } from './lib/firebase';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewType>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [activities, setActivities] = useState<PredefinedActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{show: boolean, taskId: string | null}>({ show: false, taskId: null });

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [t, p, a] = await Promise.all([
        taskService.getTasks(),
        taskService.getPeople(),
        taskService.getActivities()
      ]);
      setTasks(t);
      setPeople(p);
      setActivities(a);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Error al cargar datos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [fetchData, user]);

  const headerTitle = useMemo(() => {
    if (view === 'week') {
      const start = new Date(currentDate);
      start.setDate(start.getDate() - start.getDay());
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      return `${start.getDate()} - ${end.getDate()} ${MONTHS[end.getMonth()]}`;
    }
    return `${MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  }, [currentDate, view]);

  const handlePrev = () => {
    const d = new Date(currentDate);
    if (view === 'day') d.setDate(d.getDate() - 1);
    else if (view === 'week') d.setDate(d.getDate() - 7);
    else d.setMonth(d.getMonth() - 1);
    setCurrentDate(d);
  };

  const handleNext = () => {
    const d = new Date(currentDate);
    if (view === 'day') d.setDate(d.getDate() + 1);
    else if (view === 'week') d.setDate(d.getDate() + 7);
    else d.setMonth(d.getMonth() + 1);
    setCurrentDate(d);
  };

  const handleSaveTask = async (taskData: Omit<Task, 'id'> & { id?: string }) => {
    try {
      setLoading(true);
      const savedTask = await taskService.upsertTask(taskData);
      if (taskData.id) setTasks(prev => prev.map(t => t.id === savedTask.id ? savedTask : t));
      else setTasks(prev => [...prev, savedTask]);
      setIsFormModalOpen(false);
      setEditingTask(null);
    } catch (err: any) {
      alert('Error al guardar: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteConfirmation.taskId) return;
    try {
      setLoading(true);
      await taskService.deleteTask(deleteConfirmation.taskId);
      setTasks(prev => prev.filter(t => t.id !== deleteConfirmation.taskId));
      setDeleteConfirmation({ show: false, taskId: null });
      setIsFormModalOpen(false);
      setEditingTask(null);
    } catch (err: any) {
      alert('Error al eliminar: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const taskToDelete = useMemo(() => tasks.find(t => t.id === deleteConfirmation.taskId), [deleteConfirmation.taskId, tasks]);

  const renderView = () => {
    switch (view) {
      case 'month':
        return <MonthView currentDate={currentDate} tasks={tasks} onEdit={(t) => { setEditingTask(t); setIsFormModalOpen(true); }} onDayClick={(d) => { setCurrentDate(d); setView('day'); }} zoomLevel={zoomLevel} />;
      case 'week':
        return <WeekView currentDate={currentDate} tasks={tasks} onEdit={(t) => { setEditingTask(t); setIsFormModalOpen(true); }} onDayClick={(d) => { setCurrentDate(d); setView('day'); }} />;
      case 'agenda':
        return <AgendaView currentDate={currentDate} tasks={tasks} onEdit={(t) => { setEditingTask(t); setIsFormModalOpen(true); }} onDeleteTask={(id) => setDeleteConfirmation({ show: true, taskId: id })} />;
      case 'day':
        return <DayView currentDate={currentDate} tasks={tasks} onEdit={(t) => { setEditingTask(t); setIsFormModalOpen(true); }} setView={setView} onAddTask={() => { setEditingTask(null); setIsFormModalOpen(true); }} onDeleteTask={(id) => setDeleteConfirmation({ show: true, taskId: id })} selectedTaskId={editingTask?.id} onDayClick={(d) => setCurrentDate(d)} />;
      case 'resource':
        return <ResourceView currentDate={currentDate} tasks={tasks} onEdit={(t) => { setEditingTask(t); setIsFormModalOpen(true); }} people={people} />;
      default: return null;
    }
  };

  if (!user && !loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-50 font-sans p-4">
        <div className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-blue-100 flex flex-col items-center max-w-sm w-full border border-slate-100">
          <div className="bg-blue-600 p-6 rounded-[2rem] text-white shadow-xl shadow-blue-200 mb-8 animate-bounce">
            <Calendar size={48} strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-2 text-center leading-tight">ObraManager Pro</h1>
          <p className="text-sm text-slate-500 font-medium mb-10 text-center">Gestiona tus obras y proyectos con sincronización en tiempo real.</p>
          
          <button 
            onClick={signInWithGoogle}
            className="w-full bg-slate-900 text-white py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-200"
          >
            <LogIn size={20} />
            Continuar con Google
          </button>
          
          <p className="mt-8 text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
            Seguro & En la Nube
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4 flex flex-col md:flex-row md:items-center justify-between shadow-sm z-30 gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-2.5 rounded-2xl text-white shadow-xl shadow-blue-200">
            <Calendar size={24} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 leading-tight tracking-tight">ObraManager Pro</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1">
              Control de Proyectos <span className="w-1 h-1 bg-slate-300 rounded-full"></span> Firebase Cloud
            </p>
          </div>
        </div>

        <div className="flex items-center bg-slate-100 rounded-2xl p-1.5 border border-slate-200 self-center">
          <button onClick={handlePrev} className="p-2 hover:bg-white hover:shadow-md rounded-xl transition-all text-slate-600">
            <ChevronLeft size={20}/>
          </button>
          <span className="font-black w-48 text-center text-sm capitalize text-slate-800 select-none">
            {view === 'day' ? `${DAYS_SHORT[currentDate.getDay()]} ${currentDate.getDate()}, ${MONTHS[currentDate.getMonth()]}` : headerTitle}
          </span>
          <button onClick={handleNext} className="p-2 hover:bg-white hover:shadow-md rounded-xl transition-all text-slate-600">
            <ChevronRight size={20}/>
          </button>
        </div>

        <div className="flex items-center gap-3 justify-end">
          {user && (
            <div className="flex items-center gap-2 mr-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-2xl">
              {user.photoURL && <img src={user.photoURL} alt={user.displayName || ''} className="w-6 h-6 rounded-full" />}
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight truncate max-w-[100px] hidden sm:inline">
                {user.displayName || user.email}
              </span>
              <button 
                onClick={() => logout()}
                className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                title="Cerrar Sesión"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}

          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-3 bg-slate-100 text-slate-500 rounded-2xl border border-slate-200 hover:bg-white hover:text-blue-600 hover:shadow-lg transition-all"
            title="Configuración"
          >
            <Settings size={20} />
          </button>

          <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button onClick={() => setView('month')} className={`p-2 rounded-xl transition-all ${view === 'month' ? 'bg-white shadow-lg text-blue-600' : 'text-slate-500 hover:text-slate-800'}`} title="Vista Mes">
              <Grid3X3 size={20} />
            </button>
            <button onClick={() => setView('week')} className={`p-2 rounded-xl transition-all ${view === 'week' ? 'bg-white shadow-lg text-blue-600' : 'text-slate-500 hover:text-slate-800'}`} title="Vista Semana">
              <CalendarDays size={20} />
            </button>
            <button onClick={() => setView('resource')} className={`p-2 rounded-xl transition-all ${view === 'resource' ? 'bg-white shadow-lg text-blue-600' : 'text-slate-500 hover:text-slate-800'}`} title="Vista por Responsable">
              <UsersRound size={20} />
            </button>
            <button onClick={() => setView('agenda')} className={`p-2 rounded-xl transition-all ${view === 'agenda' ? 'bg-white shadow-lg text-blue-600' : 'text-slate-500 hover:text-slate-800'}`} title="Vista Agenda">
              <AlignJustify size={20} />
            </button>
          </div>

          <button onClick={() => { setEditingTask(null); setIsFormModalOpen(true); }} className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-2xl shadow-xl shadow-blue-200 hover:shadow-blue-300 transition-all active:scale-95">
            <Plus size={24} strokeWidth={3} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 z-40 bg-white/60 backdrop-blur-[1px] flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <RefreshCcw className="animate-spin text-blue-600" size={32} />
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sincronizando...</p>
            </div>
          </div>
        )}
        {error && (
          <div className="p-4 bg-rose-50 border-b border-rose-100 text-rose-600 text-xs font-bold flex items-center justify-center gap-2">
            <AlertTriangle size={14} /> {error} 
            <button onClick={fetchData} className="underline ml-2">Reintentar</button>
          </div>
        )}
        <div className="h-full">{renderView()}</div>
      </main>

      {isFormModalOpen && (
        <TaskFormModal 
          initialData={editingTask} 
          defaultDate={currentDate} 
          onClose={() => { setIsFormModalOpen(false); setEditingTask(null); }} 
          onSave={handleSaveTask} 
          onDelete={(id) => setDeleteConfirmation({ show: true, taskId: id })} 
          people={people} 
          activities={activities} 
        />
      )}
      {isSettingsOpen && <SettingsModal onClose={() => setIsSettingsOpen(false)} onRefresh={fetchData} />}

      {deleteConfirmation.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDeleteConfirmation({show: false, taskId: null})}></div>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm relative z-10 animate-in zoom-in duration-200 p-8 text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-3xl bg-rose-100 text-rose-600 mb-6">
              <Trash2 size={32} />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">¿Eliminar actividad?</h3>
            <div className="mb-6">
              <p className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-1">Actividad seleccionada:</p>
              <p className="text-sm text-slate-700 font-bold bg-slate-50 p-3 rounded-xl border border-slate-100">
                {taskToDelete?.title || 'Cargando...'}
              </p>
            </div>
            <p className="text-sm text-slate-500 font-medium mb-8">Esta acción no se puede deshacer y se borrará permanentemente.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteConfirmation({show: false, taskId: null})} 
                className="flex-1 py-3.5 bg-slate-100 text-slate-700 font-bold rounded-2xl hover:bg-slate-200 transition-all"
              >
                Cancelar
              </button>
              <button 
                onClick={handleDeleteTask} 
                className="flex-1 py-3.5 bg-rose-600 text-white font-bold rounded-2xl hover:bg-rose-700 shadow-lg shadow-rose-200 transition-all"
              >
                Sí, Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
