import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { Transaction } from '../types';
import { Plus, Trash2, Calendar, Tag } from 'lucide-react';
import { format } from 'date-fns';

export const Transactions: React.FC = () => {
  const { transactions, addTransaction, removeTransaction, theme } = useApp();
  const isDark = theme === 'dark';
  const [showForm, setShowForm] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    type: 'expense',
    category: 'Geral',
    date: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTrans: Transaction = {
      id: Date.now().toString(),
      name: formData.name,
      amount: parseFloat(formData.amount),
      type: formData.type as 'income' | 'expense',
      category: formData.category,
      date: formData.date
    };
    addTransaction(newTrans);
    setShowForm(false);
    setFormData({ name: '', amount: '', type: 'expense', category: 'Geral', date: new Date().toISOString().split('T')[0] });
  };

  return (
    <div className="animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Transações</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className={`p-3 rounded-full shadow-lg transition-transform hover:scale-110 ${isDark ? 'bg-[#7B2CBF] text-white shadow-[#7B2CBF]/40' : 'bg-[#D4AF37] text-white shadow-[#D4AF37]/40'}`}
        >
          <Plus size={24} />
        </button>
      </div>

      {showForm && (
        <Card className="mb-6 animate-in slide-in-from-top-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex gap-2 mb-2">
                {['expense', 'income'].map(t => (
                    <button 
                        key={t}
                        type="button"
                        onClick={() => setFormData({...formData, type: t})}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold uppercase transition-colors ${formData.type === t ? (t === 'income' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500') : (isDark ? 'bg-[#0B0B0F] text-gray-500' : 'bg-gray-100 text-gray-500')}`}
                    >
                        {t === 'income' ? 'Entrada' : 'Saída'}
                    </button>
                ))}
            </div>
            <input 
              type="text" placeholder="Descrição" required
              value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
              className={`w-full p-3 rounded-xl outline-none ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50 text-gray-900'}`}
            />
            <div className="flex gap-4">
                 <input 
                  type="number" placeholder="Valor" required
                  value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})}
                  className={`flex-1 p-3 rounded-xl outline-none ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50 text-gray-900'}`}
                />
                <input 
                  type="date" required
                  value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})}
                  className={`w-36 p-3 rounded-xl outline-none ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50 text-gray-900'}`}
                />
            </div>
            <select 
                value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                className={`w-full p-3 rounded-xl outline-none ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50 text-gray-900'}`}
            >
                <option>Alimentação</option>
                <option>Lazer</option>
                <option>Contas</option>
                <option>Transporte</option>
                <option>Saúde</option>
                <option>Investimento</option>
                <option>Salário</option>
                <option>Outros</option>
            </select>
            <button type="submit" className={`w-full py-3 rounded-xl font-bold ${isDark ? 'bg-[#9D4EDD] text-white' : 'bg-[#D4AF37] text-white'}`}>
                Salvar
            </button>
          </form>
        </Card>
      )}

      <div className="space-y-4">
        {transactions.length === 0 ? (
            <div className="text-center py-10 text-gray-500">Nenhuma transação registrada.</div>
        ) : (
            transactions.slice().reverse().map(t => (
            <Card key={t.id} className="flex items-center justify-between !p-4">
                <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full ${t.type === 'income' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                    {t.type === 'income' ? <Plus size={20} /> : <Tag size={20} />}
                </div>
                <div>
                    <h4 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{t.name}</h4>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar size={10} />
                        <span>{format(new Date(t.date), 'dd/MM/yyyy')}</span>
                        <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                        <span>{t.category}</span>
                    </div>
                </div>
                </div>
                <div className="flex items-center gap-4">
                    <span className={`font-bold ${t.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                        {t.type === 'income' ? '+' : '-'} R$ {t.amount.toLocaleString('pt-BR')}
                    </span>
                    <button onClick={() => removeTransaction(t.id)} className="text-gray-600 hover:text-red-500">
                        <Trash2 size={16} />
                    </button>
                </div>
            </Card>
            ))
        )}
      </div>
    </div>
  );
};