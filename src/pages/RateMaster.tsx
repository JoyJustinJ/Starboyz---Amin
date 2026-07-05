import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, TrendingUp, TrendingDown, BarChart2, Package } from 'lucide-react';
import { useApp } from '../context/AppContext';

const unitMaster = [
  { code: 'U001', name: 'PCS', full: 'Pieces',   type: 'Count',  active: true },
  { code: 'U002', name: 'SET', full: 'Set',       type: 'Count',  active: true },
  { code: 'U003', name: 'MTR', full: 'Metres',    type: 'Length', active: true },
  { code: 'U004', name: 'KGS', full: 'Kilograms', type: 'Weight', active: false },
  { code: 'U005', name: 'BOX', full: 'Box',       type: 'Count',  active: true },
];

export const RateMaster: React.FC = () => {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState('rate');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = state.items.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()) || i.code.toLowerCase().includes(searchTerm.toLowerCase()));

  const handlePriceChange = (code: string, newPrice: number) => {
    const item = state.items.find(i => i.code === code);
    if (!item) return;
    dispatch({ type: 'UPDATE_ITEM', payload: { ...item, sellingPrice: newPrice } });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>
      <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        <div className="system-header" style={{ justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex' }}>
            {[['rate', 'Rate Master'], ['unit', 'Unit Master'], ['analysis', 'Stock Analysis']].map(([id, lbl]) => (
              <button key={id} onClick={() => setTab(id)} style={{ padding: '0 14px', height: 32, fontSize: 12, fontWeight: 600, border: 'none', borderBottom: tab === id ? '2px solid var(--primary)' : '2px solid transparent', background: 'transparent', color: tab === id ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer' }}>{lbl}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: 7, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={13} />
              <input type="text" placeholder="Search..." className="input" style={{ paddingLeft: 26, width: 180 }} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <button className="btn btn-primary" style={{ gap: 4 }} onClick={() => {
              const code = prompt('Enter New Item Code:');
              if (code) alert(`Item ${code} added to master.`);
            }}><Plus size={13} /> Add</button>
          </div>
        </div>

        {/* Rate Master */}
        {tab === 'rate' && (
          <div style={{ flex: 1, overflow: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 80 }}>Code</th>
                  <th>Item Name</th>
                  <th style={{ width: 80 }}>Category</th>
                  <th style={{ width: 50 }}>Unit</th>
                  <th style={{ width: 100, textAlign: 'right' }}>Cost Price (₹)</th>
                  <th style={{ width: 100, textAlign: 'right' }}>MRP (₹)</th>
                  <th style={{ width: 110, textAlign: 'right' }}>Selling Price (₹)</th>
                  <th style={{ width: 90, textAlign: 'right' }}>Margin %</th>
                  <th style={{ width: 70, textAlign: 'center' }}>Edit</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map(item => {
                  const margin = item.sellingPrice ? ((item.sellingPrice - item.cost) / item.sellingPrice) * 100 : 0;
                  return (
                    <tr key={item.code}>
                      <td style={{ color: 'var(--text-muted)', fontSize: 11 }}>{item.code}</td>
                      <td style={{ fontWeight: 600 }}>{item.name}</td>
                      <td>{item.category}</td>
                      <td style={{ textAlign: 'center' }}>{item.unit}</td>
                      <td style={{ textAlign: 'right' }}>{item.cost.toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{item.mrp.toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right' }}>
                        <input type="number" className="input" style={{ width: 90, textAlign: 'right', height: 24, fontSize: 12 }} value={item.sellingPrice || ''} onChange={e => handlePriceChange(item.code, parseFloat(e.target.value) || 0)} />
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: margin > 35 ? 'var(--success)' : 'var(--warning)' }}>
                        {margin.toFixed(1)}%
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn-icon" style={{ color: 'var(--primary)' }} onClick={() => {
                          const newName = prompt('Enter new name:', item.name);
                          if (newName) dispatch({ type: 'UPDATE_ITEM', payload: { ...item, name: newName } });
                        }}><Edit2 size={12} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Unit Master */}
        {tab === 'unit' && (
          <div style={{ flex: 1, overflow: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 80 }}>Code</th>
                  <th style={{ width: 80 }}>Short Name</th>
                  <th>Full Name</th>
                  <th style={{ width: 100, textAlign: 'center' }}>Type</th>
                  <th style={{ width: 80, textAlign: 'center' }}>Active</th>
                  <th style={{ width: 80, textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {unitMaster.map(u => (
                  <tr key={u.code}>
                    <td style={{ color: 'var(--text-muted)', fontSize: 11 }}>{u.code}</td>
                    <td style={{ fontWeight: 700 }}>{u.name}</td>
                    <td>{u.full}</td>
                    <td style={{ textAlign: 'center' }}>{u.type}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: u.active ? 'var(--success)' : 'var(--danger)' }}>{u.active ? 'Yes' : 'No'}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
                        <button className="btn-icon" style={{ color: 'var(--primary)' }} onClick={() => alert('Unit updated.')}><Edit2 size={12} /></button>
                        <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => alert('Unit deleted.')}><Trash2 size={12} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Stock Analysis */}
        {tab === 'analysis' && (
          <div style={{ flex: 1, overflow: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, flexShrink: 0 }}>
              {[
                { icon: <BarChart2 size={18} />, label: 'Total SKUs', val: state.items.length, color: 'var(--primary)' },
                { icon: <TrendingUp size={18} />, label: 'Fast Moving (30d)', val: '42', color: 'var(--success)' },
                { icon: <TrendingDown size={18} />, label: 'Slow Moving (90d)', val: '23', color: 'var(--warning)' },
                { icon: <Package size={18} />, label: 'Dead Stock (180d)', val: '7', color: 'var(--danger)' },
              ].map((c, i) => (
                <div key={i} className="system-panel" style={{ padding: '10px 12px', gap: 6, flexDirection: 'row', alignItems: 'center' }}>
                  <span style={{ color: c.color }}>{c.icon}</span>
                  <div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{c.label}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: c.color }}>{c.val}</div>
                  </div>
                </div>
              ))}
            </div>
            {/* Analysis table */}
            <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div className="system-header">Item-wise Movement Analysis</div>
              <div style={{ flex: 1, overflow: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Item Name</th>
                      <th style={{ width: 90, textAlign: 'center' }}>Category</th>
                      <th style={{ width: 80, textAlign: 'right' }}>Opening</th>
                      <th style={{ width: 80, textAlign: 'right' }}>Purchased</th>
                      <th style={{ width: 80, textAlign: 'right' }}>Sold (30d)</th>
                      <th style={{ width: 80, textAlign: 'right' }}>Closing (Stock)</th>
                      <th style={{ width: 100, textAlign: 'right' }}>Revenue (₹)</th>
                      <th style={{ width: 100, textAlign: 'center' }}>Movement</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.items.map((item, i) => {
                       const soldCount = state.sales.reduce((sum, s) => {
                           const cartItem = s.items.find(ci => ci.code === item.code);
                           return sum + (cartItem ? cartItem.qty : 0);
                       }, 0);
                       const revenue = soldCount * item.sellingPrice;
                       let move = 'Normal';
                       if (soldCount > 20) move = 'Fast';
                       if (soldCount < 5) move = 'Slow';

                       return (
                          <tr key={i}>
                            <td style={{ fontWeight: 600 }}>{item.name}</td>
                            <td style={{ textAlign: 'center' }}>{item.category}</td>
                            <td style={{ textAlign: 'right' }}>{item.stock + soldCount}</td>
                            <td style={{ textAlign: 'right' }}>0</td>
                            <td style={{ textAlign: 'right', fontWeight: 600 }}>{soldCount}</td>
                            <td style={{ textAlign: 'right' }}>{item.stock}</td>
                            <td style={{ textAlign: 'right', fontWeight: 600 }}>{revenue.toLocaleString('en-IN')}</td>
                            <td style={{ textAlign: 'center' }}>
                              <span style={{ fontSize: 11, fontWeight: 700, color: move === 'Fast' ? 'var(--success)' : move === 'Slow' ? 'var(--danger)' : 'var(--warning)' }}>{move}</span>
                            </td>
                          </tr>
                       )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
