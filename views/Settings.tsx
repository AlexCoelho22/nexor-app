import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { UserProfile } from '../types';
import { User, Database, Download, Trash, Moon, Sun, Save } from 'lucide-react';

export const Settings: React.FC = () => {
  const { user, updateUserProfile, theme, setTheme, resetData, transactions, investments } = useApp();
  const isDark = theme === 'dark';

  const [form, setForm] = useState<UserProfile>(user || { name: '', birthDate: '', email: '' });
  const [msg, setMsg] = useState('');

  const handleSave = () => {
    updateUserProfile(form);
    setMsg('Perfil atualizado com sucesso!');
    setTimeout(() => setMsg(''), 3000);
  };

  const handleExport = () => {
    const data = {
        user,
        transactions,
        investments,
        exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexor_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleReset = () => {
      if(window.confirm("Tem certeza? Isso apagará TODOS os dados locais.")) {
          resetData();
      }
  };

  return (
    <div className="animate-in fade-in duration-500 pb-20 space-y-6">
        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Ajustes</h2>

        {/* Profile Section */}
        <Card title="Perfil do Investidor">
            <div className="space-y-4">
                <div>
                    <label className="text-xs text-gray-500 uppercase">Nome</label>
                    <input 
                        className={`w-full p-3 rounded-lg outline-none mt-1 ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50'}`}
                        value={form.name}
                        onChange={e => setForm({...form, name: e.target.value})}
                    />
                </div>
                <div>
                    <label className="text-xs text-gray-500 uppercase">Data de Nascimento</label>
                    <input 
                        type="date"
                        className={`w-full p-3 rounded-lg outline-none mt-1 ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50'}`}
                        value={form.birthDate}
                        onChange={e => setForm({...form, birthDate: e.target.value})}
                    />
                </div>
                <button onClick={handleSave} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold ${isDark ? 'bg-[#7B2CBF] text-white' : 'bg-[#D4AF37] text-white'}`}>
                    <Save size={16} /> Salvar Perfil
                </button>
                {msg && <p className="text-green-500 text-sm">{msg}</p>}
            </div>
        </Card>

        {/* Appearance */}
        <Card title="Aparência">
             <div className="flex items-center justify-between">
                 <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Tema do Aplicativo</span>
                 <button 
                    onClick={() => setTheme(isDark ? 'light' : 'dark')}
                    className={`p-2 rounded-full border ${isDark ? 'border-gray-700 bg-[#0B0B0F]' : 'border-gray-200 bg-gray-50'}`}
                 >
                     {isDark ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-slate-700" />}
                 </button>
             </div>
        </Card>

        {/* Data Management */}
        <Card title="Gestão de Dados">
            <div className="space-y-4">
                <button onClick={handleExport} className={`w-full flex items-center justify-between p-4 rounded-xl border transition-colors ${isDark ? 'border-gray-700 hover:bg-[#0B0B0F]' : 'border-gray-200 hover:bg-gray-50'}`}>
                    <div className="flex items-center gap-3">
                        <Download className="text-blue-500" />
                        <div className="text-left">
                            <p className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Exportar Backup</p>
                            <p className="text-xs text-gray-500">Baixar JSON com todos os dados</p>
                        </div>
                    </div>
                </button>

                 <button onClick={handleReset} className={`w-full flex items-center justify-between p-4 rounded-xl border border-red-500/30 bg-red-500/5 hover:bg-red-500/10 transition-colors`}>
                    <div className="flex items-center gap-3">
                        <Trash className="text-red-500" />
                        <div className="text-left">
                            <p className="font-bold text-red-500">Apagar Tudo</p>
                            <p className="text-xs text-red-400">Resetar aplicativo para estado inicial</p>
                        </div>
                    </div>
                </button>
            </div>
        </Card>
    </div>
  );
};