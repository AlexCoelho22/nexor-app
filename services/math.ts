import { Investment, Transaction } from "../types";

export const FinancialMath = {
  // Saldo mensal = Total entradas - Total saídas
  calculateMonthlyBalance: (transactions: Transaction[], currentMonth: number, currentYear: number) => {
    const filtered = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const income = filtered.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = filtered.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

    return {
      income,
      expense,
      balance: income - expense
    };
  },

  // Investimentos Logic
  calculateInvestmentMetrics: (inv: Investment) => {
    // Total investido = quantidade × preço médio
    const totalInvested = inv.quantity * inv.averagePrice;
    
    // Valor atual = quantidade × preço atual
    const currentValue = inv.quantity * inv.currentPrice;
    
    // Lucro/prejuízo = valor atual - total investido
    const profitLoss = currentValue - totalInvested;
    
    // Rentabilidade %
    const profitability = totalInvested > 0 ? (profitLoss / totalInvested) * 100 : 0;
    
    // Renda passiva (Estimate)
    const annualPassive = (inv.dividendPerShare || 0) * inv.quantity * (inv.paymentFrequency === 'monthly' ? 12 : inv.paymentFrequency === 'quarterly' ? 4 : 1);

    return {
      totalInvested,
      currentValue,
      profitLoss,
      profitability,
      annualPassive,
      monthlyPassive: annualPassive / 12
    };
  }
};