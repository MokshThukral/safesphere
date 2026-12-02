'use client';

import { useEffect, useState } from 'react';
import { getSocket } from '@/lib/socket';
import { AlertTriangle, X } from 'lucide-react';

interface Alert { id: string; message: string; severity: string; }

export default function AlertToast() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const s = getSocket();
    s.on('incident-alert', (a: any) => {
      setAlerts((prev) => [{ id: `${Date.now()}`, message: a.message, severity: a.severity }, ...prev].slice(0, 4));
    });
    return () => { s.off('incident-alert'); };
  }, []);

  if (!alerts.length) return null;

  const colors: Record<string, string> = {
    critical: 'bg-red-50 border-red-300 text-red-800',
    high: 'bg-orange-50 border-orange-300 text-orange-800',
    medium: 'bg-yellow-50 border-yellow-300 text-yellow-800',
    low: 'bg-blue-50 border-blue-300 text-blue-800',
  };

  return (
    <div className="fixed top-4 right-4 z-[200] space-y-2 w-96">
      {alerts.map((a) => (
        <div key={a.id} className={`flex items-start gap-3 p-4 rounded-xl border shadow-lg ${colors[a.severity] || colors.low}`}>
          <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <p className="text-sm font-medium flex-1">{a.message}</p>
          <button onClick={() => setAlerts((p) => p.filter((x) => x.id !== a.id))} className="opacity-50 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
