import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Bell } from 'lucide-react';

export const Notifications: React.FC = () => {
  const { notifications, clearNotifications } = useApp();

  useEffect(() => {
    if (notifications.length > 0) {
      const timer = setTimeout(() => {
        clearNotifications();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notifications, clearNotifications]);

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 left-4 z-[60] flex flex-col gap-2">
      {notifications.map((note, idx) => (
        <div key={idx} className="bg-[#7B2CBF] text-white p-4 rounded-xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-2">
            <div className="bg-white/20 p-2 rounded-full">
                <Bell size={20} className="text-white" />
            </div>
            <div className="flex-1">
                <p className="font-bold text-sm">Notificação</p>
                <p className="text-xs">{note}</p>
            </div>
        </div>
      ))}
    </div>
  );
};