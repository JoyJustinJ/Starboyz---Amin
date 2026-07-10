import React, { createContext, useContext, useReducer, useEffect, useState, useCallback } from 'react';

// ─── Types ──────────────────────────────────────────────────────────────────
export interface Item {
  code: string; name: string; category: string; unit: string;
  hsn: string; gst: number; stock: number; reorder: number;
  mrp: number; cost: number; sellingPrice: number;
}

export interface CartItem extends Item { qty: number; }

export interface Account {
  code: string; name: string; type: 'Supplier' | 'Customer';
  gstin: string; city: string; phone: string; balance: number; balType: string;
}

export interface DiscountScheme {
  id: string; name: string; type: 'pct' | 'flat';
  value: number; appliesTo: string; active: boolean;
}

export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  role: 'Super Admin' | 'Sub Admin';
}

export interface StockEntry {
  id: string; itemCode: string; itemName: string;
  txType: string; qty: number; reason: string; date: string;
}

export interface Sale {
  id: string; date: string; customer: string; items: CartItem[];
  grossTotal: number; discount: number; tax: number; netPayable: number;
}

export interface AppState {
  items: Item[];
  cart: CartItem[];
  accounts: Account[];
  discountSchemes: DiscountScheme[];
  stockEntries: StockEntry[];
  sales: Sale[];
  activeSchemeId: string | null;
  manualDiscount: { mode: 'pct' | 'rs'; value: number };
  categories: string[];
  users: User[];
  currentUser: User | null;
}

// ─── Toast System ─────────────────────────────────────────────────────────────
export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

// ─── Initial Data ────────────────────────────────────────────────────────────
const initialUsers: User[] = [
  { id: 'U001', username: 'admin', password: '123', name: 'Admin', role: 'Super Admin' },
];

const initialState: AppState = {
  items: [],
  cart: [],
  accounts: [],
  discountSchemes: [],
  stockEntries: [],
  sales: [],
  activeSchemeId: null,
  manualDiscount: { mode: 'pct', value: 0 },
  categories: [],
  users: initialUsers,
  currentUser: null,
};

// ─── LocalStorage Persistence ─────────────────────────────────────────────────
const STORAGE_KEY = 'master_assist_state_v3';

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as AppState;
    // Always reset cart on load; keep currentUser session
    return { ...parsed, cart: [] };
  } catch {
    return initialState;
  }
}

function saveState(state: AppState): void {
  try {
    // Don't persist cart to avoid stale checkouts
    const { cart: _cart, ...rest } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...rest, cart: [] }));
  } catch {
    // Storage quota exceeded – silently ignore
  }
}

// ─── Actions ──────────────────────────────────────────────────────────────────
type Action =
  | { type: 'ADD_TO_CART';        payload: Item }
  | { type: 'REMOVE_FROM_CART';   payload: string }
  | { type: 'UPDATE_CART_QTY';    payload: { code: string; qty: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_MANUAL_DISCOUNT'; payload: { mode: 'pct' | 'rs'; value: number } }
  | { type: 'SET_ACTIVE_SCHEME';  payload: string | null }
  | { type: 'RECORD_SALE';        payload: Sale }
  | { type: 'ADD_ACCOUNT';        payload: Account }
  | { type: 'UPDATE_ACCOUNT';     payload: Account }
  | { type: 'DELETE_ACCOUNT';     payload: string }
  | { type: 'ADD_SCHEME';         payload: DiscountScheme }
  | { type: 'UPDATE_SCHEME';      payload: DiscountScheme }
  | { type: 'TOGGLE_SCHEME';      payload: string }
  | { type: 'DELETE_SCHEME';      payload: string }
  | { type: 'UPDATE_ITEM';        payload: Item }
  | { type: 'ADD_ITEM';           payload: Item }
  | { type: 'DELETE_ITEM';        payload: string }
  | { type: 'POST_STOCK_ENTRY';   payload: StockEntry }
  | { type: 'RESTORE_STATE';      payload: AppState }
  | { type: 'LOGIN';              payload: User }
  | { type: 'LOGOUT' }
  | { type: 'ADD_USER';           payload: User }
  | { type: 'UPDATE_USER';        payload: User }
  | { type: 'DELETE_USER';        payload: string }
  | { type: 'CLEAR_TRANSACTIONS' }
  | { type: 'RESET_STOCK' }
  | { type: 'CLEAR_CUSTOMERS' }
  | { type: 'CLEAR_STOCK_ENTRIES' }
  | { type: 'CLEAR_ITEMS' }
  | { type: 'FACTORY_RESET' }
  | { type: 'ADD_CATEGORY';       payload: string }
  | { type: 'DELETE_CATEGORY';    payload: string };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const exists = state.cart.find(c => c.code === action.payload.code);
      if (exists) {
        return { ...state, cart: state.cart.map(c => c.code === action.payload.code ? { ...c, qty: c.qty + 1 } : c) };
      }
      return { ...state, cart: [...state.cart, { ...action.payload, qty: 1 }] };
    }
    case 'REMOVE_FROM_CART':
      return { ...state, cart: state.cart.filter(c => c.code !== action.payload) };
    case 'UPDATE_CART_QTY':
      return { ...state, cart: state.cart.map(c => c.code === action.payload.code ? { ...c, qty: Math.max(1, action.payload.qty) } : c) };
    case 'CLEAR_CART':
      return { ...state, cart: [] };
    case 'SET_MANUAL_DISCOUNT':
      return { ...state, manualDiscount: action.payload };
    case 'SET_ACTIVE_SCHEME':
      return { ...state, activeSchemeId: action.payload };
    case 'RECORD_SALE': {
      const newItems = state.items.map(item => {
        const cartItem = action.payload.items.find(c => c.code === item.code);
        if (cartItem) return { ...item, stock: Math.max(0, item.stock - cartItem.qty) };
        return item;
      });
      return { ...state, sales: [...state.sales, action.payload], cart: [], items: newItems };
    }
    case 'ADD_ACCOUNT':
      return { ...state, accounts: [...state.accounts, action.payload] };
    case 'UPDATE_ACCOUNT':
      return { ...state, accounts: state.accounts.map(a => a.code === action.payload.code ? action.payload : a) };
    case 'DELETE_ACCOUNT':
      return { ...state, accounts: state.accounts.filter(a => a.code !== action.payload) };
    case 'ADD_SCHEME':
      return { ...state, discountSchemes: [...state.discountSchemes, action.payload] };
    case 'UPDATE_SCHEME':
      return { ...state, discountSchemes: state.discountSchemes.map(s => s.id === action.payload.id ? action.payload : s) };
    case 'TOGGLE_SCHEME':
      return { ...state, discountSchemes: state.discountSchemes.map(s => s.id === action.payload ? { ...s, active: !s.active } : s) };
    case 'DELETE_SCHEME':
      return { ...state, discountSchemes: state.discountSchemes.filter(s => s.id !== action.payload) };
    case 'UPDATE_ITEM':
      return { ...state, items: state.items.map(i => i.code === action.payload.code ? action.payload : i) };
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.payload] };
    case 'DELETE_ITEM':
      return { ...state, items: state.items.filter(i => i.code !== action.payload) };
    case 'POST_STOCK_ENTRY': {
      const entry = action.payload;
      const isDebit = entry.txType.startsWith('Debit');
      const newItems = state.items.map(i => {
        if (i.code === entry.itemCode) {
          const newStock = isDebit ? i.stock + entry.qty : Math.max(0, i.stock - entry.qty);
          return { ...i, stock: newStock };
        }
        return i;
      });
      return { ...state, items: newItems, stockEntries: [...state.stockEntries, entry] };
    }
    case 'RESTORE_STATE':
      return { ...action.payload, cart: [] };
    case 'LOGIN':
      return { ...state, currentUser: action.payload };
    case 'LOGOUT':
      return { ...state, currentUser: null };
    case 'ADD_USER':
      return { ...state, users: [...state.users, action.payload] };
    case 'UPDATE_USER':
      return { ...state, users: state.users.map(u => u.id === action.payload.id ? action.payload : u) };
    case 'DELETE_USER':
      return { ...state, users: state.users.filter(u => u.id !== action.payload) };
    case 'CLEAR_TRANSACTIONS':
      return { ...state, sales: [] };
    case 'RESET_STOCK':
      return { ...state, items: state.items.map(i => ({ ...i, stock: 0 })) };
    case 'CLEAR_CUSTOMERS':
      return { ...state, accounts: state.accounts.filter(a => a.type !== 'Customer') };
    case 'CLEAR_STOCK_ENTRIES':
      return { ...state, stockEntries: [] };
    case 'CLEAR_ITEMS':
      return { ...state, items: [], stockEntries: [] };
    case 'FACTORY_RESET':
      return { ...initialState, currentUser: state.currentUser };
    case 'ADD_CATEGORY':
      if (state.categories.includes(action.payload)) return state;
      return { ...state, categories: [...state.categories, action.payload] };
    case 'DELETE_CATEGORY':
      return { ...state, categories: state.categories.filter(c => c !== action.payload) };
    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────
interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  // Computed helpers
  activeScheme: DiscountScheme | null;
  subTotal: number;
  schemeDiscount: number;
  manualDiscountAmt: number;
  taxableAmt: number;
  totalTax: number;
  netPayable: number;
  // Toast helpers
  toasts: Toast[];
  showToast: (message: string, type?: Toast['type']) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Persist state to localStorage on every change (debounced via useEffect)
  useEffect(() => {
    saveState(state);
  }, [state]);

  const showToast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  }, []);

  const activeScheme = state.discountSchemes.find(s => s.id === state.activeSchemeId && s.active) ?? null;

  const subTotal = state.cart.reduce((s, i) => s + i.qty * i.sellingPrice, 0);

  const schemeDiscount = (() => {
    if (!activeScheme) return 0;
    if (activeScheme.type === 'pct') return subTotal * (activeScheme.value / 100);
    return Math.min(activeScheme.value, subTotal);
  })();

  const manualDiscountAmt = (() => {
    const { mode, value } = state.manualDiscount;
    const afterScheme = subTotal - schemeDiscount;
    if (mode === 'pct') return afterScheme * (value / 100);
    return Math.min(value, afterScheme);
  })();

  const taxableAmt = subTotal - schemeDiscount - manualDiscountAmt;

  const totalTax = state.cart.reduce((sum, item) => {
    const itemBase = subTotal > 0 ? (item.qty * item.sellingPrice / subTotal) * taxableAmt : 0;
    return sum + itemBase * (item.gst / 100);
  }, 0);

  const netPayable = Math.round(taxableAmt + totalTax);

  return (
    <AppContext.Provider value={{ state, dispatch, activeScheme, subTotal, schemeDiscount, manualDiscountAmt, taxableAmt, totalTax, netPayable, toasts, showToast }}>
      {children}
      {/* Toast Notification Layer */}
      <div
        aria-live="polite"
        aria-atomic="false"
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          pointerEvents: 'none',
        }}
      >
        {toasts.map(t => (
          <div
            key={t.id}
            role="status"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 16px',
              borderRadius: 6,
              fontSize: 13,
              fontWeight: 600,
              color: 'white',
              boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
              animation: 'toastIn 0.3s ease-out',
              background:
                t.type === 'success' ? '#1e8e3e' :
                t.type === 'error'   ? '#d93025' :
                t.type === 'warning' ? '#f29900' : '#1a73e8',
              pointerEvents: 'auto',
              minWidth: 240,
              maxWidth: 380,
            }}
          >
            <span style={{ fontSize: 16 }}>
              {t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : t.type === 'warning' ? '⚠' : 'ℹ'}
            </span>
            {t.message}
          </div>
        ))}
      </div>
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes toastIn { from { opacity: 0; } to { opacity: 1; } }
        }
      `}</style>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
