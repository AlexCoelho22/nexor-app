import React from 'react';
import { useApp } from '../context/AppContext';
import { LayoutDashboard, Wallet, TrendingUp, Settings, Sun, Moon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, setTheme } = useApp();
  const location = useLocation();

  const isDark = theme === 'dark';

  const navItems = [
    { icon: LayoutDashboard, label: 'Painel', path: '/' },
    { icon: Wallet, label: 'Transações', path: '/transactions' },
    { icon: TrendingUp, label: 'Investimentos', path: '/investments' },
    { icon: Settings, label: 'Ajustes', path: '/settings' },
  ];

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-[#F5F5F7] text-slate-900'}`}>
      
      {/* Mobile Top Bar */}
      <div className={`fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center ${isDark ? 'bg-[#0B0B0F]/90 border-b border-[#2A2A35]' : 'bg-white/90 border-b border-gray-200'} backdrop-blur-md`}>
        <h1 className={`text-xl font-bold tracking-widest ${isDark ? 'text-transparent bg-clip-text bg-gradient-to-r from-[#7B2CBF] to-[#9D4EDD]' : 'text-[#D4AF37]'}`}>
          NΞXOR
        </h1>
        <button 
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className={`p-2 rounded-full ${isDark ? 'bg-[#141419] text-[#9D4EDD]' : 'bg-gray-100 text-[#D4AF37]'}`}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      {/* Main Content Area */}
      <main className="pt-20 pb-24 px-4 max-w-7xl mx-auto">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className={`fixed bottom-0 w-full z-50 ${isDark ? 'bg-[#0B0B0F] border-t border-[#2A2A35]' : 'bg-white border-t border-gray-200'} pb-safe`}>
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link key={item.path} to={item.path} className="flex flex-col items-center justify-center w-full h-full">
                <div className={`relative p-2 rounded-xl transition-all duration-300 ${isActive ? (isDark ? 'bg-[#7B2CBF]/20' : 'bg-[#D4AF37]/10') : ''}`}>
                  <Icon 
                    size={22} 
                    className={`${isActive ? (isDark ? 'text-[#9D4EDD]' : 'text-[#D4AF37]') : (isDark ? 'text-gray-500' : 'text-gray-400')}`} 
                  />
                  {isActive && (
                    <span className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${isDark ? 'bg-[#9D4EDD]' : 'bg-[#D4AF37]'}`} />
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};