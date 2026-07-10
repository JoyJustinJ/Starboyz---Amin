import React, { useState } from 'react';
import {
  LayoutDashboard, ShoppingCart, Truck, Settings, Users, FileText, Menu, ChevronRight,
  Package, Tag, TrendingUp, Database, Barcode, BarChart2
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  toggleSidebar: () => void;
}

const menuSections = [
  {
    title: 'Core',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={15} /> },
      { id: 'pos', label: 'Point of Sale / Bill', icon: <ShoppingCart size={15} /> },
      { id: 'purchase', label: 'Purchase Entry', icon: <Truck size={15} /> },
    ],
  },
  {
    title: 'Masters',
    items: [
      { id: 'accounts',   label: 'Account Master',     icon: <Users size={15} /> },
      { id: 'stock',      label: 'Stock Management',   icon: <Package size={15} /> },
      { id: 'ratemaster', label: 'Rate / Unit Master', icon: <Tag size={15} /> },
      { id: 'barcodegen', label: 'Barcode Generator',  icon: <Barcode size={15} /> },
    ],
  },
  {
    title: 'Finance',
    items: [
      { id: 'ledger', label: 'Party Ledger', icon: <BarChart2 size={15} /> },
      { id: 'reports', label: 'Reports & Download', icon: <FileText size={15} /> },
      { id: 'stockanalysis', label: 'Stock Analysis', icon: <TrendingUp size={15} /> },
    ],
  },
  {
    title: 'System',
    items: [
      { id: 'database', label: 'Database (Crucial)', icon: <Database size={15} /> },
      { id: 'settings', label: 'Master Settings', icon: <Settings size={15} /> },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, activeTab, setActiveTab, toggleSidebar }) => {
  return (
    <aside style={{
      display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden',
      borderRight: '1px solid var(--border-dark)', background: 'var(--bg-toolbar)',
      width: isOpen ? '210px' : '44px', transition: 'width 0.15s ease',
    }}>
      {/* Logo */}
      <div style={{ height: 40, borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: isOpen ? 'space-between' : 'center', padding: isOpen ? '0 10px 0 12px' : '0', background: 'white', flexShrink: 0 }}>
        {isOpen && <span style={{ fontWeight: 800, fontSize: 13, color: 'var(--primary)', letterSpacing: '0.5px', whiteSpace: 'nowrap', overflow: 'hidden' }}>MASTER ASSIST</span>}
        <button className="btn-icon" onClick={toggleSidebar}>
          <Menu size={17} />
        </button>
      </div>

      {/* Nav */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: isOpen ? '6px 0' : '6px 0' }}>
        {menuSections.map(section => (
          <div key={section.title}>
            {isOpen && (
              <div style={{ padding: '8px 10px 2px', fontSize: 9, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                {section.title}
              </div>
            )}
            {section.items.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', justifyContent: isOpen ? 'space-between' : 'center',
                    padding: isOpen ? '6px 10px 6px 12px' : '7px 0',
                    borderLeft: `3px solid ${isActive ? 'var(--primary)' : 'transparent'}`,
                    background: isActive ? 'var(--primary-light)' : 'transparent',
                    color: isActive ? 'var(--primary)' : 'var(--text-main)',
                    border: 'none', cursor: 'pointer',
                    borderLeftWidth: 3, borderLeftStyle: 'solid',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'var(--bg-surface-hover)'; }}
                  onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                    <span style={{ color: isActive ? 'var(--primary)' : 'var(--text-muted)', flexShrink: 0 }}>{item.icon}</span>
                    {isOpen && <span style={{ fontSize: 12, fontWeight: isActive ? 700 : 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
                  </div>
                  {isOpen && !isActive && <ChevronRight size={12} style={{ color: 'var(--border-dark)', flexShrink: 0 }} />}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {isOpen && (
        <div style={{ padding: '6px 10px', borderTop: '1px solid var(--border)', background: 'white', fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', flexShrink: 0 }}>
          v3.0.1 (Enterprise)
        </div>
      )}
    </aside>
  );
};
