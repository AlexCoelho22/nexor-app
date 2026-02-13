export type ThemeMode = 'dark' | 'light';

export type TransactionType = 'income' | 'expense';

export type AssetType = 'acao' | 'fii' | 'etf' | 'tesouro' | 'cdb' | 'crypto' | 'other';

export interface UserProfile {
  name: string;
  birthDate: string; // ISO string YYYY-MM-DD
  avatarUrl?: string;
  email?: string;
}

export interface Transaction {
  id: string;
  name: string;
  amount: number;
  date: string;
  category: string;
  type: TransactionType;
  note?: string;
}

export interface Investment {
  id: string;
  name: string;
  ticker: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  type: AssetType;
  dividendPerShare?: number;
  paymentFrequency?: 'monthly' | 'yearly' | 'quarterly';
  nextPaymentDate?: string; // ISO string YYYY-MM-DD
}

export interface FinancialSummary {
  totalNetWorth: number;
  availableBalance: number;
  totalInvested: number;
  totalIncome: number;
  totalExpense: number;
  monthlyBalance: number;
  passiveIncomeMonthly: number;
}

export interface AppState {
  user: UserProfile | null;
  transactions: Transaction[];
  investments: Investment[];
  theme: ThemeMode;
  isOnline: boolean;
  notifications: string[];
}