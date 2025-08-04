
'use client';

interface RealtimeIndicatorProps {
  isConnected: boolean;
}

export default function RealtimeIndicator({ isConnected }: RealtimeIndicatorProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}>
      </div>
      <span className={isConnected ? 'text-green-600' : 'text-red-600'}>
        {isConnected ? 'Conectado • Tempo Real' : 'Desconectado'}
      </span>
      {isConnected && (
        <i className="ri-wifi-line text-green-600 text-xs"></i>
      )}
    </div>
  );
}
