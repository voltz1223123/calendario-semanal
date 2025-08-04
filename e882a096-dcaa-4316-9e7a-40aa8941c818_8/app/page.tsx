
'use client';

import { Suspense } from 'react';
import WeeklyCalendar from './components/WeeklyCalendar';

function CalendarWrapper() {
  return <WeeklyCalendar />;
}

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4 font-['Pacifico']">
            Agenda Semanal
          </h1>
          <p className="text-gray-600 text-lg">
            Organize e compartilhe seus compromissos em tempo real
          </p>
        </div>
        <Suspense fallback={
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        }>
          <CalendarWrapper />
        </Suspense>
      </div>
    </div>
  );
}
