import { AssetType } from "../types";

// Database of known behaviors for popular assets to increase accuracy
const REAL_DATA_MAP: Record<string, { name: string; payDay?: number; payMonths?: number[] }> = {
  // Ações
  'PETR4': { name: 'Petrobras PN', payDay: 20 },
  'PETR3': { name: 'Petrobras ON', payDay: 20 },
  'VALE3': { name: 'Vale S.A.', payDay: 1 },
  'ITUB4': { name: 'Itaú Unibanco PN', payDay: 1 }, // Monthly
  'BBDC4': { name: 'Bradesco PN', payDay: 2 }, // Monthly
  'BBAS3': { name: 'Banco do Brasil', payDay: 30 },
  'TAEE11': { name: 'Taesa Unit', payDay: 15 },
  
  // FIIs (Usually pay around 10th-15th)
  'MXRF11': { name: 'Maxi Renda FII', payDay: 15 },
  'HGLG11': { name: 'CSHG Logística', payDay: 14 },
  'KNIP11': { name: 'Kinea Índices', payDay: 13 },
  'XPLG11': { name: 'XP Logística', payDay: 15 },
  'VISC11': { name: 'Vinci Shopping', payDay: 14 },
  'BCFF11': { name: 'BTG Pactual FOF', payDay: 15 },

  // Crypto
  'BTC': { name: 'Bitcoin', payDay: 0 }, // No dividends
  'ETH': { name: 'Ethereum', payDay: 0 },
  'USDT': { name: 'Tether', payDay: 0 },
};

// Helper to generate a number from a string (Deterministic Hash)
const getHash = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

export const MarketService = {
  fetchAssetDetails: async (ticker: string) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 600));

    const t = ticker.toUpperCase().trim();
    
    if (REAL_DATA_MAP[t]) {
        return { name: REAL_DATA_MAP[t].name };
    }

    // Fallback names
    let name = `${t} Corporation`;
    if (t.endsWith('11')) name = `${t} Fundo Investimento`;
    if (t.endsWith('3')) name = `${t} S.A. ON`;
    if (t.endsWith('4')) name = `${t} S.A. PN`;

    return { name };
  },

  fetchNextDividend: async (ticker: string, type: AssetType) => {
    await new Promise(resolve => setTimeout(resolve, 800));

    const t = ticker.toUpperCase().trim();
    const today = new Date();
    
    // 1. Check Known Database
    if (REAL_DATA_MAP[t]) {
        const data = REAL_DATA_MAP[t];
        if (data.payDay === 0) return ''; // Assets that don't pay

        let nextDate = new Date(today.getFullYear(), today.getMonth(), data.payDay);
        
        // If day passed, move to next month
        if (nextDate < today) {
            nextDate.setMonth(nextDate.getMonth() + 1);
        }
        
        // Adjust for weekends
        if (nextDate.getDay() === 0) nextDate.setDate(nextDate.getDate() + 1); // Sun -> Mon
        if (nextDate.getDay() === 6) nextDate.setDate(nextDate.getDate() + 2); // Sat -> Mon
        
        return nextDate.toISOString().split('T')[0];
    }

    // 2. Deterministic Fallback (Not Random)
    // Uses the ticker hash to decide a day between 1 and 28
    const hash = getHash(t);
    const dayOfMonth = (hash % 28) + 1; 

    let nextDate = new Date(today.getFullYear(), today.getMonth(), dayOfMonth);
    
    // FIIs usually pay mid-month
    if (type === 'fii') {
        const fiiDay = 10 + (hash % 8); // Between 10th and 18th
        nextDate = new Date(today.getFullYear(), today.getMonth(), fiiDay);
    }

    if (nextDate < today) {
        nextDate.setMonth(nextDate.getMonth() + 1);
    }

    // Adjust for weekends
    if (nextDate.getDay() === 0) nextDate.setDate(nextDate.getDate() + 1);
    if (nextDate.getDay() === 6) nextDate.setDate(nextDate.getDate() + 2);

    return nextDate.toISOString().split('T')[0];
  }
};