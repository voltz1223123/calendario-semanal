'use client';

import { useState, useEffect } from 'react';
import { supabase, taskService, SupabaseTask } from '../../lib/supabase';
import DayCard from './DayCard';
import TaskModal from './TaskModal';
import ShareModal from './ShareModal';
import RealtimeIndicator from './RealtimeIndicator';
import { Task, TaskFormData } from '../types/Task';

const DAYS_OF_WEEK = [
  'Segunda-feira',
  'Terça-feira', 
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo'
];

// Convert Supabase task to local Task interface
const convertSupabaseTask = (supabaseTask: SupabaseTask): Task => ({
  id: supabaseTask.id,
  dia_semana: supabaseTask.day_of_week,
  titulo: supabaseTask.title,
  horario: supabaseTask.time_slot,
  descricao: supabaseTask.description
});

// Convert local Task to Supabase format
const convertToSupabaseTask = (task: TaskFormData, calendarId: string, dayOfWeek: string) => ({
  calendar_id: calendarId,
  day_of_week: dayOfWeek,
  title: task.titulo,
  time_slot: task.horario,
  description: task.descricao
});

export default function WeeklyCalendar() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [calendarId, setCalendarId] = useState<string>('');
  const [isSharedCalendar, setIsSharedCalendar] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sharedId = urlParams.get('calendar');
    
    if (sharedId) {
      setCalendarId(sharedId);
      setIsSharedCalendar(true);
      initializeCalendar(sharedId);
    } else {
      const existingId = localStorage.getItem('calendar_id');
      if (existingId) {
        setCalendarId(existingId);
        initializeCalendar(existingId);
      } else {
        const newId = generateCalendarId();
        setCalendarId(newId);
        localStorage.setItem('calendar_id', newId);
        initializeCalendar(newId);
      }
    }
  }, []);

  const generateCalendarId = () => {
    return 'cal_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  };

  const initializeCalendar = async (id: string) => {
    setIsLoading(true);
    
    try {
      // Load initial tasks
      const supabaseTasks = await taskService.getTasks(id);
      const convertedTasks = supabaseTasks.map(convertSupabaseTask);
      setTasks(convertedTasks);
      setIsConnected(true);
      
      // Set up real-time subscription
      const unsubscribe = taskService.subscribeToTasks(id, (supabaseTasks) => {
        const convertedTasks = supabaseTasks.map(convertSupabaseTask);
        setTasks(convertedTasks);
        setIsConnected(true);
      });
      
      // Cleanup function
      return unsubscribe;
      
    } catch (error) {
      console.error('Error initializing calendar:', error);
      setIsConnected(false);
      // Load from localStorage as fallback
      loadLocalTasks(id);
    } finally {
      setIsLoading(false);
    }
  };

  const loadLocalTasks = (id: string) => {
    try {
      const storageKey = `calendar_${id}`;
      const savedTasks = localStorage.getItem(storageKey);
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      }
    } catch (error) {
      console.error('Error loading local tasks:', error);
    }
  };

  const saveTask = async (task: Task) => {
    try {
      if (editingTask) {
        // Update existing task
        const updates = {
          day_of_week: task.dia_semana,
          title: task.titulo,
          time_slot: task.horario,
          description: task.descricao
        };
        await taskService.updateTask(task.id, updates);
      } else {
        // Create new task
        const taskData = convertToSupabaseTask(
          {
            titulo: task.titulo,
            horario: task.horario,
            descricao: task.descricao
          },
          calendarId,
          task.dia_semana
        );
        await taskService.createTask(taskData);
      }
      
      setIsConnected(true);
      
    } catch (error) {
      console.error('Error saving task:', error);
      setIsConnected(false);
      
      // Fallback to localStorage
      const updatedTasks = [...tasks];
      const existingIndex = updatedTasks.findIndex(t => t.id === task.id);
      if (existingIndex >= 0) {
        updatedTasks[existingIndex] = task;
      } else {
        updatedTasks.push(task);
      }
      setTasks(updatedTasks);
      
      const storageKey = `calendar_${calendarId}`;
      localStorage.setItem(storageKey, JSON.stringify(updatedTasks));
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await taskService.deleteTask(taskId);
      setIsConnected(true);
      
    } catch (error) {
      console.error('Error deleting task:', error);
      setIsConnected(false);
      
      // Fallback to localStorage
      const updatedTasks = tasks.filter(task => task.id !== taskId);
      setTasks(updatedTasks);
      
      const storageKey = `calendar_${calendarId}`;
      localStorage.setItem(storageKey, JSON.stringify(updatedTasks));
    }
  };

  const handleAddTask = (day: string) => {
    setSelectedDay(day);
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setSelectedDay(task.dia_semana);
    setIsModalOpen(true);
  };

  const handleDeleteTask = (taskId: string) => {
    deleteTask(taskId);
  };

  const handleSaveTask = (formData: TaskFormData) => {
    if (editingTask) {
      const updatedTask = { ...editingTask, ...formData };
      saveTask(updatedTask);
    } else {
      const newTask: Task = {
        id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        dia_semana: selectedDay,
        ...formData
      };
      saveTask(newTask);
    }
    setIsModalOpen(false);
    setEditingTask(null);
    setSelectedDay('');
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
    setSelectedDay('');
  };

  const handleShareCalendar = () => {
    setIsShareModalOpen(true);
  };

  const getTasksForDay = (day: string) => {
    return tasks
      .filter(task => task.dia_semana === day)
      .sort((a, b) => a.horario.localeCompare(b.horario));
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Connecting to cloud database...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <RealtimeIndicator isConnected={isConnected} />
        </div>
        <button
          onClick={handleShareCalendar}
          className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors !rounded-button"
        >
          <i className="ri-share-line"></i>
          {isSharedCalendar ? 'Shared Calendar' : 'Share'}
        </button>
      </div>

      {isSharedCalendar && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
          <div className="flex items-center gap-2">
            <i className="ri-share-line text-green-600"></i>
            <span className="text-green-800 font-medium">
              You are viewing a shared calendar
            </span>
          </div>
          <p className="text-green-700 text-sm mt-1">
            ID: {calendarId} • Real-time sync active • {tasks.length} tasks loaded
          </p>
        </div>
      )}

      {!isConnected && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
          <div className="flex items-center gap-2">
            <i className="ri-wifi-off-line text-yellow-600"></i>
            <span className="text-yellow-800 font-medium">
              Offline mode - Changes will sync when connection is restored
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {DAYS_OF_WEEK.map((day) => (
          <DayCard
            key={day}
            day={day}
            tasks={getTasksForDay(day)}
            onAddTask={() => handleAddTask(day)}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
          />
        ))}
      </div>

      {isModalOpen && (
        <TaskModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSave={handleSaveTask}
          selectedDay={selectedDay}
          editingTask={editingTask}
        />
      )}

      {isShareModalOpen && (
        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          calendarId={calendarId}
          tasks={tasks}
        />
      )}
    </div>
  );
}