import React, { useEffect, useRef } from 'react';
import { Save, Printer, RefreshCw, LogOut, Settings, HelpCircle, FileDown, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface HeaderProps {
  toggleSidebar: () => void;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ toggleSidebar, setActiveTab }) => {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { state, dispatch } = useApp();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // F3 to focus search
      if (e.key === 'F3') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      // Ctrl+S to Save
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
      // Ctrl+P to Print
      if (e.ctrlKey && e.key === 'p') {
        e.preventDefault();
        window.print();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSave = () => {
    localStorage.setItem('master_assist_state', JSON.stringify(state));
    alert('Current state saved locally.');
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `master_assist_export_${new Date().toISOString().slice(0, 10)}.json`);
    dlAnchorElem.click();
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
            onClick={() => alert('No help documentation available yet.')}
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
          <button className="btn" title="Export to Excel" onClick={handleExport}>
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
                if (e.key === 'Enter') {
                  e.currentTarget.value = '';
                }
              }}
            />
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-muted" size={12} />
          </div>
        </div>
      </div>
    </header>
  );
};
