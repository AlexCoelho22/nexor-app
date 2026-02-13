import React, { useEffect, useState } from 'react';
import { Gift } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BirthdayOverlay: React.FC = () => {
  const { user } = useApp();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!user) return;
    const today = new Date();
    const birth = new Date(user.birthDate);
    
    if (today.getDate() === birth.getDate() && today.getMonth() === birth.getMonth()) {
      setShow(true);
      const timer = setTimeout(() => setShow(false), 8000); // Show for 8s
      return () => clearTimeout(timer);
    }
  }, [user]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 animate-in fade-in duration-1000">
      <div className="text-center p-8">
        <div className="animate-bounce mb-6 flex justify-center">
            <Gift size={64} className="text-[#9D4EDD]" />
        </div>
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#7B2CBF] to-[#D4AF37] mb-4">
          Feliz Aniversário!
        </h1>
        <p className="text-white text-lg max-w-xs mx-auto">
          Que seu patrimônio cresça ainda mais neste novo ano.
        </p>
        <p className="text-gray-400 mt-4 text-sm">– Equipe NΞXOR</p>
        
        {/* Simple CSS Confetti Particles simulation */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(20)].map((_, i) => (
                <div key={i} className="absolute animate-pulse" 
                     style={{
                         top: `${Math.random() * 100}%`,
                         left: `${Math.random() * 100}%`,
                         backgroundColor: ['#FFD700', '#7B2CBF', '#9D4EDD', '#FFFFFF'][i % 4],
                         width: '8px',
                         height: '8px',
                         borderRadius: '50%',
                         animation: `spin 1s linear infinite, fall ${2 + Math.random() * 3}s linear infinite`
                     }} 
                />
            ))}
        </div>
      </div>
    </div>
  );
};