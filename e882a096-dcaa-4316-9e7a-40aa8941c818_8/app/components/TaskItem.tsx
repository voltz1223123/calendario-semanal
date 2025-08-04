'use client';

import { Task } from '../types/Task';

interface TaskItemProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
}

export default function TaskItem({ task, onEdit, onDelete }: TaskItemProps) {
  return (
    <div className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors border border-gray-100">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-semibold text-gray-800 text-sm leading-tight">
          {task.titulo}
        </h4>
        <div className="flex gap-1 ml-2">
          <button
            onClick={onEdit}
            className="w-6 h-6 flex items-center justify-center text-blue-500 hover:text-blue-700 transition-colors"
          >
            <i className="ri-edit-line text-sm"></i>
          </button>
          <button
            onClick={onDelete}
            className="w-6 h-6 flex items-center justify-center text-red-500 hover:text-red-700 transition-colors"
          >
            <i className="ri-delete-bin-line text-sm"></i>
          </button>
        </div>
      </div>
      
      <div className="flex items-center gap-2 mb-2">
        <i className="ri-time-line text-xs text-gray-500"></i>
        <span className="text-xs text-gray-600 font-medium">
          {task.horario}
        </span>
      </div>
      
      {task.descricao && (
        <p className="text-xs text-gray-600 leading-relaxed">
          {task.descricao}
        </p>
      )}
    </div>
  );
}