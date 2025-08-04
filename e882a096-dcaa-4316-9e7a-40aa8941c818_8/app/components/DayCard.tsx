'use client';

import { Task } from '../types/Task';
import TaskItem from './TaskItem';

interface DayCardProps {
  day: string;
  tasks: Task[];
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

export default function DayCard({ 
  day, 
  tasks, 
  onAddTask, 
  onEditTask, 
  onDeleteTask 
}: DayCardProps) {
  const getDayColor = (day: string) => {
    const colors = {
      'Segunda-feira': 'from-blue-500 to-blue-600',
      'Terça-feira': 'from-green-500 to-green-600',
      'Quarta-feira': 'from-purple-500 to-purple-600',
      'Quinta-feira': 'from-orange-500 to-orange-600',
      'Sexta-feira': 'from-red-500 to-red-600',
      'Sábado': 'from-indigo-500 to-indigo-600',
      'Domingo': 'from-pink-500 to-pink-600'
    };
    return colors[day as keyof typeof colors] || 'from-gray-500 to-gray-600';
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className={`bg-gradient-to-r ${getDayColor(day)} px-6 py-4`}>
        <h3 className="text-white font-semibold text-lg text-center">
          {day}
        </h3>
      </div>
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm text-gray-500">
            {tasks.length} {tasks.length === 1 ? 'tarefa' : 'tarefas'}
          </span>
          <button
            onClick={onAddTask}
            className="w-8 h-8 flex items-center justify-center bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors !rounded-button"
          >
            <i className="ri-add-line text-lg"></i>
          </button>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto">
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <i className="ri-calendar-line text-3xl mb-2 block"></i>
              <p className="text-sm">Nenhuma tarefa agendada</p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onEdit={() => onEditTask(task)}
                onDelete={() => onDeleteTask(task.id)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}