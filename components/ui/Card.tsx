import React from 'react';
import { useApp } from '../../context/AppContext';

export const Card: React.FC<{ children: React.ReactNode, className?: string, title?: string }> = ({ children, className = '', title }) => {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  return (
    <div className={`p-5 rounded-2xl shadow-lg transition-all duration-300 ${isDark ? 'bg-[#141419] border border-[#2A2A35] shadow-[0_0_15px_rgba(0,0,0,0.5)]' : 'bg-white border border-gray-100 shadow-xl shadow-gray-200/50'} ${className}`}>
      {title && (
        <h3 className={`text-sm font-semibold mb-4 uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          {title}
        </h3>
      )}
      {children}
    </div>
  );
};