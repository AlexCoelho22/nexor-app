import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState, FinancialSummary, Investment, Transaction, UserProfile, ThemeMode } from '../types';
import { StorageService } from '../services/storage';
import { FinancialMath } from '../services/math';

interface AppContextType extends AppState {
  setTheme: (theme: ThemeMode) => void;
  addTransaction: (t: Transaction) => void;
  removeTransaction: (id: string) => void;
  addInvestment: (i: Investment) => void;
  editInvestment: (i: Investment) => void;
  removeInvestment: (id: string) => void;
  updateUserProfile: (p: UserProfile) => void;
  resetData: () => void;
  clearNotifications: () => void;
  summary: FinancialSummary;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_STATE: AppState = {
  user: null,
  transactions: [],
  investments: [],
  theme: 'dark',
  isOnline: navigator.onLine,
  notifications: []
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [summary, setSummary] = useState<FinancialSummary>({
    totalNetWorth: 0,
    availableBalance: 0,
    totalInvested: 0,
    totalIncome: 0,
    totalExpense: 0,
    monthlyBalance: 0,
    passiveIncomeMonthly: 0
  });

  // Load from storage on mount
  useEffect(() => {
    const loadedUser = StorageService.load<UserProfile>('user');
    const loadedTrans = StorageService.load<Transaction[]>('transactions') || [];
    const loadedInv = StorageService.load<Investment[]>('investments') || [];
    const loadedTheme = StorageService.load<ThemeMode>('theme') || 'dark';

    // Default user if none exists (Auth removed)
    const currentUser = loadedUser || { name: 'Investidor', birthDate: '2000-01-01', email: '' };

    setState(prev => ({
      ...prev,
      user: currentUser,
      transactions: loadedTrans,
      investments: loadedInv,
      theme: loadedTheme,
    }));

    // Check for dividends today
    const today = new Date().toISOString().split('T')[0];
    const newNotifications: string[] = [];
    loadedInv.forEach(inv => {
        if (inv.nextPaymentDate === today) {
            newNotifications.push(`💰 Dividendos de ${inv.ticker} caindo hoje!`);
        }
    });
    if (newNotifications.length > 0) {
        setState(prev => ({ ...prev, notifications: newNotifications }));
    }

    const handleOnline = () => setState(s => ({ ...s, isOnline: true }));
    const handleOffline = () => setState(s => ({ ...s, isOnline: false }));

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Recalculate summary whenever data changes
  useEffect(() => {
    const now = new Date();
    const monthlyStats = FinancialMath.calculateMonthlyBalance(state.transactions, now.getMonth(), now.getFullYear());
    
    // Calculate total available cash (Accumulated form all time)
    const allTimeIncome = state.transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const allTimeExpense = state.transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const availableBalance = allTimeIncome - allTimeExpense;

    let totalInvestedValue = 0;
    let totalPassiveYearly = 0;

    state.investments.forEach(inv => {
      const metrics = FinancialMath.calculateInvestmentMetrics(inv);
      totalInvestedValue += metrics.currentValue;
      totalPassiveYearly += metrics.annualPassive;
    });

    // Patrimônio total = Saldo disponível + Investimentos
    const totalNetWorth = availableBalance + totalInvestedValue;

    setSummary({
      totalNetWorth,
      availableBalance,
      totalInvested: totalInvestedValue,
      totalIncome: monthlyStats.income,
      totalExpense: monthlyStats.expense,
      monthlyBalance: monthlyStats.balance,
      passiveIncomeMonthly: totalPassiveYearly / 12
    });

    // Persist data
    if (state.user) StorageService.save('user', state.user);
    StorageService.save('transactions', state.transactions);
    StorageService.save('investments', state.investments);
    StorageService.save('theme', state.theme);

  }, [state.transactions, state.investments, state.user, state.theme]);

  const setTheme = (theme: ThemeMode) => setState(prev => ({ ...prev, theme }));

  const addTransaction = (t: Transaction) => setState(prev => ({ ...prev, transactions: [...prev.transactions, t] }));
  
  const removeTransaction = (id: string) => setState(prev => ({ ...prev, transactions: prev.transactions.filter(t => t.id !== id) }));

  const addInvestment = (i: Investment) => setState(prev => ({ ...prev, investments: [...prev.investments, i] }));

  const editInvestment = (updatedInv: Investment) => {
    setState(prev => ({
        ...prev,
        investments: prev.investments.map(inv => inv.id === updatedInv.id ? updatedInv : inv)
    }));
  };
  
  const removeInvestment = (id: string) => setState(prev => ({ ...prev, investments: prev.investments.filter(i => i.id !== id) }));

  const updateUserProfile = (p: UserProfile) => setState(prev => ({ ...prev, user: p }));

  const resetData = () => {
      StorageService.clear();
      setState(INITIAL_STATE);
      window.location.reload();
  };

  const clearNotifications = () => setState(prev => ({ ...prev, notifications: [] }));

  return (
    <AppContext.Provider value={{ ...state, summary, setTheme, addTransaction, removeTransaction, addInvestment, editInvestment, removeInvestment, updateUserProfile, resetData, clearNotifications }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};