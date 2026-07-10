import React, { useEffect, useRef, useState } from 'react';
import { Save, Printer, RefreshCw, LogOut, Settings, HelpCircle, FileDown, Search, X, Book } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface HeaderProps {
  toggleSidebar: () => void;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ toggleSidebar, setActiveTab }) => {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { state, dispatch, showToast } = useApp();
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F3') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
      if (e.ctrlKey && e.key === 'p') {
        e.preventDefault();
        window.print();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state]);

  const handleSave = () => {
    try {
      localStorage.setItem('master_assist_state_v3', JSON.stringify({ ...state, cart: [] }));
      showToast('Data saved to local storage successfully.', 'success');
    } catch {
      showToast('Failed to save – storage quota may be full.', 'error');
    }
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `master_assist_export_${new Date().toISOString().slice(0, 10)}.json`);
    dlAnchorElem.click();
    showToast('Export downloaded successfully.', 'success');
  };

  return (
    <header className="bg-bg-toolbar border-b border-border-dark flex flex-col z-10">
      {/* Top Application Title Bar */}
      <div style={{ 
        height: '36px', 
        background: 'linear-gradient(90deg, #0f172a 0%, #1e293b 100%)', 
        color: '#e2e8f0', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        padding: '0 16px', 
        fontSize: '12px', 
        fontWeight: 500,
        boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '0.3px' }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 4px #10b981' }}></div>
          <span style={{ fontWeight: 600, color: 'white' }}>Master Assist ERP</span>
          <span style={{ color: '#94a3b8' }}>|</span>
          <span style={{ color: '#cbd5e1' }}>Main Branch: City Center</span>
          <span style={{ color: '#94a3b8' }}>|</span>
          <span style={{ color: '#86efac', fontSize: 11 }}>
            {state.items.length} Items · {state.accounts.length} Accounts · {state.sales.length} Sales
          </span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.1)', padding: '4px 10px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ 
              width: '18px', height: '18px', borderRadius: '50%', background: 'var(--primary)', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '10px', fontWeight: 'bold'
            }}>
              {state.currentUser?.name?.charAt(0).toUpperCase()}
            </div>
            <span style={{ color: 'white', fontWeight: 600 }}>{state.currentUser?.name}</span>
            <span style={{ color: '#94a3b8', fontSize: '11px' }}>({state.currentUser?.role})</span>
          </div>
          
          <div style={{ width: '1px', height: '14px', background: 'rgba(255,255,255,0.2)' }}></div>
          
          <button 
            onClick={() => setShowHelp(true)}
            style={{ background: 'transparent', border: 'none', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontSize: '12px', transition: 'color 0.2s' }}
            onMouseOver={e => e.currentTarget.style.color = 'white'}
            onMouseOut={e => e.currentTarget.style.color = '#cbd5e1'}
          >
            <HelpCircle size={14} /> Help
          </button>
          
          <button 
            onClick={() => dispatch({ type: 'LOGOUT' })}
            style={{ background: 'transparent', border: 'none', color: '#fca5a5', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontSize: '12px', transition: 'color 0.2s' }}
            onMouseOver={e => e.currentTarget.style.color = '#ef4444'}
            onMouseOut={e => e.currentTarget.style.color = '#fca5a5'}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      {/* Ribbon / Toolbar */}
      <div className="h-12 bg-bg-toolbar flex items-center justify-between px-2 shadow-sm">
        <div className="flex items-center gap-1">
          <button className="btn" title="Save / Submit (Ctrl+S)" onClick={handleSave}>
            <Save size={14} className="text-primary" /> Save
          </button>
          <button className="btn" title="Print Document (Ctrl+P)" onClick={() => window.print()}>
            <Printer size={14} className="text-muted" /> Print
          </button>
          <button className="btn" title="Export to JSON" onClick={handleExport}>
            <FileDown size={14} className="text-success" /> Export
          </button>
          <div className="w-px h-6 bg-border mx-1"></div>
          <button className="btn btn-icon" title="Refresh (F5)" onClick={() => window.location.reload()}>
            <RefreshCw size={14} />
          </button>
          <button className="btn btn-icon" title="System Settings" onClick={() => setActiveTab('settings')}>
            <Settings size={14} />
          </button>
        </div>
        
        <div className="flex items-center gap-2 w-64">
          <div className="relative w-full">
            <input 
              ref={searchInputRef}
              type="text" 
              placeholder="Global Search (F3)..." 
              className="input pl-7 text-xs bg-white h-7"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                  const q = e.currentTarget.value.trim().toLowerCase();
                  const match = state.items.find(i => i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q));
                  if (match) {
                    showToast(`Found: ${match.name} (${match.code}) — Stock: ${match.stock}`, 'info');
                  } else {
                    showToast(`No item found for "${q}"`, 'warning');
                  }
                  e.currentTarget.value = '';
                }
              }}
            />
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-muted" size={12} />
          </div>
        </div>
      </div>

      {/* Help Modal */}
      {showHelp && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="system-panel" style={{ width: 480, background: 'white', maxHeight: '80vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="system-header" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Book size={14} /> Keyboard Shortcuts & Help</span>
              <button className="btn-icon" onClick={() => setShowHelp(false)}><X size={14} /></button>
            </div>
            <div style={{ padding: 16, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                ['F3', 'Focus Global Search bar'],
                ['Ctrl + S', 'Save current state to LocalStorage'],
                ['Ctrl + P', 'Print current page'],
                ['F8 (POS)', 'Cash payment checkout'],
                ['F9 (POS)', 'Card/UPI payment checkout'],
                ['F10 (POS)', 'Generate & Print Bill'],
              ].map(([key, desc]) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                  <code style={{ background: '#f1f3f4', padding: '2px 8px', borderRadius: 3, fontSize: 12, fontWeight: 700, border: '1px solid var(--border-dark)' }}>{key}</code>
                  <span style={{ color: 'var(--text-muted)' }}>{desc}</span>
                </div>
              ))}
              <div style={{ marginTop: 8, padding: 10, background: '#e8f0fe', borderRadius: 3, fontSize: 12, color: 'var(--primary)' }}>
                <strong>Master Assist ERP v3.0.1 (Enterprise)</strong><br />
                All data is auto-persisted to browser LocalStorage. Use Database → Backup to create a portable JSON export.
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
