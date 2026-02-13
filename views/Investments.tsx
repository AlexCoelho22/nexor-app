import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { Investment, AssetType } from '../types';
import { FinancialMath } from '../services/math';
import { MarketService } from '../services/market';
import { Plus, Trash2, RefreshCw, Calendar, Loader2, Info, Pencil, X } from 'lucide-react';

export const Investments: React.FC = () => {
  const { investments, addInvestment, removeInvestment, editInvestment, theme, isOnline } = useApp();
  const isDark = theme === 'dark';
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [form, setForm] = useState<Partial<Investment>>({
    type: 'acao', quantity: 0, averagePrice: 0, currentPrice: 0, nextPaymentDate: ''
  });

  const resetForm = () => {
      setForm({ type: 'acao', quantity: 0, averagePrice: 0, currentPrice: 0, nextPaymentDate: '', ticker: '', dividendPerShare: 0 });
      setEditingId(null);
      setShowForm(false);
  };

  const handleEditClick = (inv: Investment) => {
      setForm(inv);
      setEditingId(inv.id);
      setShowForm(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleForm = () => {
      if (showForm) {
          resetForm();
      } else {
          setShowForm(true);
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!form.ticker) return;

    setLoading(true);

    try {
        let details = { name: form.name || '' };
        
        // If adding new, or if editing and name is missing, fetch name.
        if (!editingId || !form.name) {
            details = await MarketService.fetchAssetDetails(form.ticker);
        }

        // Fetch/Set Date Automatically if empty
        let paymentDate = form.nextPaymentDate;
        if (!paymentDate) {
            paymentDate = await MarketService.fetchNextDividend(form.ticker, form.type as AssetType);
        }

        const investmentData: Investment = {
            id: editingId || Date.now().toString(),
            name: details.name || form.name || 'Ativo', // Use existing name if editing and present
            ticker: form.ticker.toUpperCase(),
            quantity: Number(form.quantity),
            averagePrice: Number(form.averagePrice),
            currentPrice: Number(form.currentPrice),
            type: form.type as AssetType,
            dividendPerShare: Number(form.dividendPerShare || 0),
            paymentFrequency: 'monthly',
            nextPaymentDate: paymentDate
        };

        if (editingId) {
            editInvestment(investmentData);
        } else {
            addInvestment(investmentData);
        }
        
        resetForm();
    } catch (error) {
        alert("Erro ao processar ativo. Verifique sua conexão.");
    } finally {
        setLoading(false);
    }
  };

  const handleUpdatePrices = () => {
      alert("Simulando atualização de cotações em tempo real via Internet...");
  };

  return (
    <div className="pb-20 animate-in fade-in duration-500">
        <div className="flex justify-between items-center mb-6">
            <div>
                 <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Carteira</h2>
                 <p className="text-xs text-gray-500 uppercase tracking-wider">Gestão de Ativos</p>
            </div>
            <div className="flex gap-2">
                <button 
                onClick={handleUpdatePrices}
                disabled={!isOnline}
                className={`p-3 rounded-full transition-all ${isDark ? 'bg-[#141419] text-[#9D4EDD]' : 'bg-white text-[#D4AF37]'} ${!isOnline && 'opacity-50'}`}
                >
                <RefreshCw size={24} className={!isOnline ? '' : 'hover:rotate-180 transition-transform duration-500'}/>
                </button>
                <button 
                onClick={toggleForm}
                className={`p-3 rounded-full shadow-lg transition-transform ${isDark ? 'bg-[#7B2CBF] text-white' : 'bg-[#D4AF37] text-white'} ${showForm ? 'rotate-90 bg-red-500' : ''}`}
                >
                    {showForm ? <X size={24} /> : <Plus size={24} />}
                </button>
            </div>
        </div>

        {showForm && (
            <Card className="mb-6 border-l-4 border-l-[#7B2CBF]">
                <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                    <h3 className={`col-span-2 text-sm font-bold uppercase ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {editingId ? 'Editar Ativo' : 'Novo Ativo'}
                    </h3>
                    
                    {/* Ticker Input Only */}
                    <input className={`col-span-2 p-3 rounded-lg outline-none uppercase font-bold tracking-widest ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50'}`} placeholder="Ticker (Ex: PETR4)" value={form.ticker || ''} onChange={e => setForm({...form, ticker: e.target.value})} required />
                    
                    <select className={`p-3 rounded-lg outline-none ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50'}`} value={form.type} onChange={e => setForm({...form, type: e.target.value as AssetType})}>
                        <option value="acao">Ação</option>
                        <option value="fii">FII</option>
                        <option value="crypto">Cripto</option>
                        <option value="tesouro">Tesouro</option>
                        <option value="etf">ETF</option>
                    </select>
                    
                    <input type="number" className={`p-3 rounded-lg outline-none ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50'}`} placeholder="Qtd" value={form.quantity || ''} onChange={e => setForm({...form, quantity: Number(e.target.value)})} required />
                    <input type="number" step="0.01" className={`p-3 rounded-lg outline-none ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50'}`} placeholder="Preço Médio" value={form.averagePrice || ''} onChange={e => setForm({...form, averagePrice: Number(e.target.value)})} required />
                    <input type="number" step="0.01" className={`p-3 rounded-lg outline-none ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50'}`} placeholder="Preço Atual" value={form.currentPrice || ''} onChange={e => setForm({...form, currentPrice: Number(e.target.value)})} required />
                    
                    <div className="col-span-2 grid grid-cols-2 gap-4">
                         <input type="number" step="0.01" className={`p-3 rounded-lg outline-none ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50'}`} placeholder="Dividendos (R$)" value={form.dividendPerShare || ''} onChange={e => setForm({...form, dividendPerShare: Number(e.target.value)})} />
                         <div className="relative">
                             <input type="date" className={`w-full p-3 rounded-lg outline-none ${isDark ? 'bg-[#0B0B0F] text-white' : 'bg-gray-50'}`} placeholder="Data Pagamento" value={form.nextPaymentDate || ''} onChange={e => setForm({...form, nextPaymentDate: e.target.value})} />
                             <span className="absolute -top-2 left-2 text-[10px] bg-[#7B2CBF] text-white px-1 rounded">Opcional</span>
                         </div>
                    </div>
                    
                    <button type="submit" disabled={loading} className={`col-span-2 py-3 rounded-lg font-bold mt-2 flex items-center justify-center gap-2 ${isDark ? 'bg-[#9D4EDD]' : 'bg-[#D4AF37]'} text-white disabled:opacity-50`}>
                        {loading ? <Loader2 className="animate-spin" /> : (editingId ? 'SALVAR ALTERAÇÕES' : 'ADICIONAR ATIVO')}
                    </button>
                    {loading && <p className="col-span-2 text-center text-xs text-gray-500">Buscando dados na rede...</p>}
                </form>
            </Card>
        )}

        <div className="space-y-4">
            {investments.map(inv => {
                const metrics = FinancialMath.calculateInvestmentMetrics(inv);
                const isProfit = metrics.profitLoss >= 0;

                return (
                    <Card key={inv.id} className="relative overflow-hidden group">
                        <div className={`absolute left-0 top-0 bottom-0 w-1 ${inv.type === 'crypto' ? 'bg-orange-500' : inv.type === 'fii' ? 'bg-blue-500' : 'bg-[#7B2CBF]'}`}></div>
                        
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>{inv.ticker}</h3>
                                <p className="text-xs text-gray-500">{inv.name}</p>
                            </div>
                            <div className="text-right">
                                <p className={`font-bold ${isProfit ? 'text-green-500' : 'text-red-500'}`}>
                                    {isProfit ? '+' : ''}{metrics.profitability.toFixed(2)}%
                                </p>
                                <p className="text-xs text-gray-500">Rentabilidade</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-sm mb-4">
                            <div>
                                <p className="text-gray-500 text-xs">Qtd</p>
                                <p className={isDark ? 'text-gray-300' : 'text-gray-700'}>{inv.quantity}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 text-xs">Atual</p>
                                <p className={isDark ? 'text-gray-300' : 'text-gray-700'}>R$ {inv.currentPrice}</p>
                            </div>
                             <div>
                                <p className="text-gray-500 text-xs">Total</p>
                                <p className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>R$ {metrics.currentValue.toLocaleString('pt-BR')}</p>
                            </div>
                        </div>

                        <div className="flex justify-between items-center gap-2">
                             {metrics.monthlyPassive > 0 && (
                                <div className={`flex-1 p-2 rounded flex justify-between items-center text-xs ${isDark ? 'bg-[#7B2CBF]/10 text-[#9D4EDD]' : 'bg-[#D4AF37]/10 text-[#D4AF37]'}`}>
                                    <span>Renda Mensal (Est.)</span>
                                    <span className="font-bold">R$ {metrics.monthlyPassive.toFixed(2)}</span>
                                </div>
                             )}
                             {inv.nextPaymentDate && (
                                 <div className={`p-2 rounded flex items-center gap-1 text-xs ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                                     <Calendar size={12} />
                                     <span>{new Date(inv.nextPaymentDate + 'T12:00:00').toLocaleDateString('pt-BR')}</span>
                                     <span className="text-[9px] opacity-60 ml-1 border px-1 rounded">EST</span>
                                 </div>
                             )}
                        </div>

                        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleEditClick(inv)} className="p-1 text-blue-400 hover:text-blue-300 bg-white/10 rounded">
                                <Pencil size={18} />
                            </button>
                            <button onClick={() => removeInvestment(inv.id)} className="p-1 text-red-500 hover:text-red-400 bg-white/10 rounded">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </Card>
                );
            })}
        </div>
    </div>
  );
};