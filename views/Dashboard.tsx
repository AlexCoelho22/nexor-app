import React from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, XAxis, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Wallet } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { summary, user, theme, transactions } = useApp();
  const isDark = theme === 'dark';

  // Prepare Chart Data
  const categoryData = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc: any[], t) => {
        const existing = acc.find(i => i.name === t.category);
        if (existing) { existing.value += t.amount; }
        else { acc.push({ name: t.category, value: t.amount }); }
        return acc;
    }, []);

  const COLORS = ['#7B2CBF', '#9D4EDD', '#D4AF37', '#FF0054', '#00B4D8'];

  // Mock historic data for the line chart (In real app, calculate from history)
  const historyData = [
    { month: 'Jan', value: summary.totalNetWorth * 0.8 },
    { month: 'Fev', value: summary.totalNetWorth * 0.85 },
    { month: 'Mar', value: summary.totalNetWorth * 0.9 },
    { month: 'Abr', value: summary.totalNetWorth },
  ];

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700">
      {/* Header Profile */}
      <div className="flex items-center gap-4 mb-8">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl font-bold shadow-lg ${isDark ? 'bg-[#141419] border border-[#7B2CBF] text-[#9D4EDD]' : 'bg-white border border-[#D4AF37] text-[#D4AF37]'}`}>
          {user?.name.charAt(0)}
        </div>
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wider">Bem-vindo de volta</p>
          <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{user?.name}</h2>
        </div>
      </div>

      {/* Main Stats */}
      <Card className="relative overflow-hidden">
        <div className={`absolute -right-10 -top-10 w-40 h-40 rounded-full blur-[50px] opacity-20 ${isDark ? 'bg-[#9D4EDD]' : 'bg-[#D4AF37]'}`}></div>
        <h3 className="text-gray-500 text-sm uppercase tracking-wider mb-1">Patrimônio Total</h3>
        <div className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-[#D4AF37]'}`}>
          R$ {summary.totalNetWorth.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </div>
        
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className={`p-3 rounded-xl ${isDark ? 'bg-[#0B0B0F]' : 'bg-gray-50'}`}>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span className="text-xs text-gray-500">Disponível</span>
            </div>
            <p className={`font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>R$ {summary.availableBalance.toLocaleString('pt-BR')}</p>
          </div>
          <div className={`p-3 rounded-xl ${isDark ? 'bg-[#0B0B0F]' : 'bg-gray-50'}`}>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-[#7B2CBF]"></div>
              <span className="text-xs text-gray-500">Investido</span>
            </div>
            <p className={`font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>R$ {summary.totalInvested.toLocaleString('pt-BR')}</p>
          </div>
        </div>
      </Card>

      {/* Monthly Flux */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
           <div className="flex items-center gap-3 mb-2">
             <div className="p-2 rounded-full bg-green-500/10 text-green-500"><TrendingUp size={18}/></div>
             <span className="text-xs text-gray-500">Entradas</span>
           </div>
           <p className={`text-lg font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
             + R$ {summary.totalIncome.toLocaleString('pt-BR')}
           </p>
        </Card>
        <Card>
           <div className="flex items-center gap-3 mb-2">
             <div className="p-2 rounded-full bg-red-500/10 text-red-500"><TrendingDown size={18}/></div>
             <span className="text-xs text-gray-500">Saídas</span>
           </div>
           <p className={`text-lg font-bold ${isDark ? 'text-red-400' : 'text-red-600'}`}>
             - R$ {summary.totalExpense.toLocaleString('pt-BR')}
           </p>
        </Card>
      </div>

      {/* Charts Area */}
      <Card title="Evolução Patrimonial">
        <div className="h-48 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={historyData}>
              <XAxis dataKey="month" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: isDark ? '#141419' : '#FFF', border: 'none', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                itemStyle={{ color: isDark ? '#FFF' : '#000' }}
              />
              <Line type="monotone" dataKey="value" stroke={isDark ? '#9D4EDD' : '#D4AF37'} strokeWidth={3} dot={{ r: 4, fill: isDark ? '#0B0B0F' : '#FFF', strokeWidth: 2 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card title="Despesas por Categoria">
        <div className="h-48 w-full flex items-center justify-between">
            <ResponsiveContainer width="50%" height="100%">
                <PieChart>
                    <Pie data={categoryData} innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="value">
                        {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                        ))}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
            <div className="w-1/2 space-y-2">
                {categoryData.slice(0, 4).map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                            <span className="text-gray-500">{item.name}</span>
                        </div>
                        <span className={isDark ? 'text-white' : 'text-gray-900'}>{Math.round((item.value / summary.totalExpense) * 100)}%</span>
                    </div>
                ))}
            </div>
        </div>
      </Card>
    </div>
  );
};