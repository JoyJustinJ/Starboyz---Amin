import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, TrendingUp, TrendingDown, BarChart2, Package, X, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';

// Static unit master managed locally
const defaultUnits = [
  { code: 'U001', name: 'PCS', full: 'Pieces',   type: 'Count',  active: true },
  { code: 'U002', name: 'SET', full: 'Set',       type: 'Count',  active: true },
  { code: 'U003', name: 'MTR', full: 'Metres',    type: 'Length', active: true },
  { code: 'U004', name: 'KGS', full: 'Kilograms', type: 'Weight', active: false },
  { code: 'U005', name: 'BOX', full: 'Box',       type: 'Count',  active: true },
];

export const RateMaster: React.FC = () => {
  const { state, dispatch, showToast } = useApp();
  const [tab, setTab] = useState('rate');
  const [searchTerm, setSearchTerm] = useState('');
  const [units, setUnits] = useState(defaultUnits);

  // Add item modal (Rate Master tab)
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ code: '', name: '', category: 'General', unit: 'PCS', hsn: '0000', gst: 0, stock: 0, reorder: 5, mrp: 0, cost: 0, sellingPrice: 0 });

  // Unit edit modal
  const [showUnitModal, setShowUnitModal] = useState(false);
  const [editUnit, setEditUnit] = useState<any>(null);
  const [unitForm, setUnitForm] = useState({ name: '', full: '', type: 'Count', active: true });

  const filteredItems = state.items.filter(i =>
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePriceChange = (code: string, newPrice: number) => {
    const item = state.items.find(i => i.code === code);
    if (!item) return;
    dispatch({ type: 'UPDATE_ITEM', payload: { ...item, sellingPrice: newPrice } });
  };

  const saveNewItem = () => {
    if (!addForm.code || !addForm.name) return showToast('Code and Name are required.', 'error');
    if (state.items.find(i => i.code === addForm.code)) return showToast('Item code already exists.', 'error');
    dispatch({ type: 'ADD_ITEM', payload: addForm });
    if (addForm.category && !state.categories.includes(addForm.category)) {
      dispatch({ type: 'ADD_CATEGORY', payload: addForm.category });
    }
    showToast(`Item "${addForm.name}" added to Rate Master.`, 'success');
    setShowAddModal(false);
  };

  const openEditUnit = (u: any) => {
    setEditUnit(u);
    setUnitForm({ name: u.name, full: u.full, type: u.type, active: u.active });
    setShowUnitModal(true);
  };
  const openAddUnit = () => {
    setEditUnit(null);
    setUnitForm({ name: '', full: '', type: 'Count', active: true });
    setShowUnitModal(true);
  };
  const saveUnit = () => {
    if (!unitForm.name || !unitForm.full) return showToast('Short name and full name are required.', 'error');
    if (editUnit) {
      setUnits(prev => prev.map(u => u.code === editUnit.code ? { ...u, ...unitForm } : u));
      showToast('Unit updated.', 'success');
    } else {
      setUnits(prev => [...prev, { code: `U${Date.now().toString().slice(-3)}`, ...unitForm }]);
      showToast('Unit added.', 'success');
    }
    setShowUnitModal(false);
  };
  const deleteUnit = (code: string) => {
    setUnits(prev => prev.filter(u => u.code !== code));
    showToast('Unit deleted.', 'info');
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
            {tab !== 'analysis' && (
              <div style={{ position: 'relative' }}>
                <Search style={{ position: 'absolute', left: 7, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={13} />
                <input type="text" placeholder="Search..." className="input" style={{ paddingLeft: 26, width: 180 }} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>
            )}
            {tab === 'rate' && (
              <button className="btn btn-primary" style={{ gap: 4 }} onClick={() => {
                setAddForm({ code: `ITM${Date.now().toString().slice(-4)}`, name: '', category: 'General', unit: 'PCS', hsn: '0000', gst: 0, stock: 0, reorder: 5, mrp: 0, cost: 0, sellingPrice: 0 });
                setShowAddModal(true);
              }}><Plus size={13} /> Add Item</button>
            )}
            {tab === 'unit' && (
              <button className="btn btn-primary" style={{ gap: 4 }} onClick={openAddUnit}><Plus size={13} /> Add Unit</button>
            )}
          </div>
        </div>

        {/* Rate Master */}
        {tab === 'rate' && (
          <div style={{ flex: 1, overflow: 'auto' }}>
            <table className="data-table">
              <thead><tr>
                <th style={{ width: 80 }}>Code</th>
                <th>Item Name</th>
                <th style={{ width: 80 }}>Category</th>
                <th style={{ width: 50 }}>Unit</th>
                <th style={{ width: 100, textAlign: 'right' }}>Cost Price (₹)</th>
                <th style={{ width: 100, textAlign: 'right' }}>MRP (₹)</th>
                <th style={{ width: 120, textAlign: 'right' }}>Selling Price (₹)</th>
                <th style={{ width: 90, textAlign: 'right' }}>Margin %</th>
                <th style={{ width: 70, textAlign: 'center' }}>Edit</th>
              </tr></thead>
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
                        <input type="number" className="input" style={{ width: 90, textAlign: 'right', height: 24, fontSize: 12 }}
                          value={item.sellingPrice || ''}
                          onChange={e => handlePriceChange(item.code, parseFloat(e.target.value) || 0)}
                          onBlur={() => showToast(`Price updated for ${item.name}.`, 'success')}
                        />
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: margin > 35 ? 'var(--success)' : 'var(--warning)' }}>{margin.toFixed(1)}%</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => {
                          if (window.confirm(`Delete item "${item.name}"?`)) {
                            dispatch({ type: 'DELETE_ITEM', payload: item.code });
                            showToast(`Item "${item.name}" deleted.`, 'info');
                          }
                        }}><Trash2 size={12} /></button>
                      </td>
                    </tr>
                  );
                })}
                {filteredItems.length === 0 && (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>No items found. Add items via Stock Management or click "Add Item".</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Unit Master */}
        {tab === 'unit' && (
          <div style={{ flex: 1, overflow: 'auto' }}>
            <table className="data-table">
              <thead><tr>
                <th style={{ width: 80 }}>Code</th>
                <th style={{ width: 80 }}>Short Name</th>
                <th>Full Name</th>
                <th style={{ width: 100, textAlign: 'center' }}>Type</th>
                <th style={{ width: 80, textAlign: 'center' }}>Active</th>
                <th style={{ width: 80, textAlign: 'center' }}>Actions</th>
              </tr></thead>
              <tbody>
                {units.map(u => (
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
                        <button className="btn-icon" style={{ color: 'var(--primary)' }} onClick={() => openEditUnit(u)}><Edit2 size={12} /></button>
                        <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => deleteUnit(u.code)}><Trash2 size={12} /></button>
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, flexShrink: 0 }}>
              {[
                { icon: <BarChart2 size={18} />, label: 'Total SKUs',         val: state.items.length,                                  color: 'var(--primary)' },
                { icon: <TrendingUp size={18} />,  label: 'Fast Moving (qty>20)', val: state.items.filter(i => { const sold = state.sales.reduce((s, sale) => { const ci = sale.items.find(c => c.code === i.code); return s + (ci ? ci.qty : 0); }, 0); return sold > 20; }).length, color: 'var(--success)' },
                { icon: <TrendingDown size={18} />, label: 'Slow Moving (qty<5)',  val: state.items.filter(i => { const sold = state.sales.reduce((s, sale) => { const ci = sale.items.find(c => c.code === i.code); return s + (ci ? ci.qty : 0); }, 0); return sold > 0 && sold < 5; }).length, color: 'var(--warning)' },
                { icon: <Package size={18} />,      label: 'Dead Stock (no sales)', val: state.items.filter(i => !state.sales.some(s => s.items.some(c => c.code === i.code))).length, color: 'var(--danger)' },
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
            <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div className="system-header">Item-wise Movement Analysis</div>
              <div style={{ flex: 1, overflow: 'auto' }}>
                <table className="data-table">
                  <thead><tr>
                    <th>Item Name</th>
                    <th style={{ width: 90, textAlign: 'center' }}>Category</th>
                    <th style={{ width: 80, textAlign: 'right' }}>Stock</th>
                    <th style={{ width: 80, textAlign: 'right' }}>Sold (Total)</th>
                    <th style={{ width: 100, textAlign: 'right' }}>Revenue (₹)</th>
                    <th style={{ width: 100, textAlign: 'center' }}>Movement</th>
                  </tr></thead>
                  <tbody>
                    {state.items.map((item, i) => {
                      const soldCount = state.sales.reduce((sum, s) => { const ci = s.items.find(c => c.code === item.code); return sum + (ci ? ci.qty : 0); }, 0);
                      const revenue = soldCount * item.sellingPrice;
                      const move = soldCount > 20 ? 'Fast' : soldCount < 5 ? 'Slow' : 'Normal';
                      return (
                        <tr key={i}>
                          <td style={{ fontWeight: 600 }}>{item.name}</td>
                          <td style={{ textAlign: 'center' }}>{item.category}</td>
                          <td style={{ textAlign: 'right' }}>{item.stock}</td>
                          <td style={{ textAlign: 'right', fontWeight: 600 }}>{soldCount}</td>
                          <td style={{ textAlign: 'right', fontWeight: 600 }}>{revenue.toLocaleString('en-IN')}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: move === 'Fast' ? 'var(--success)' : move === 'Slow' ? 'var(--danger)' : 'var(--warning)' }}>{move}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Item Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="system-panel" style={{ width: 420, background: 'white' }}>
            <div className="system-header" style={{ justifyContent: 'space-between' }}>
              <span>Add New Item to Rate Master</span>
              <button className="btn-icon" onClick={() => setShowAddModal(false)}><X size={14} /></button>
            </div>
            <div style={{ padding: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { label: 'Item Code *', key: 'code', type: 'text' },
                { label: 'Item Name *', key: 'name', type: 'text' },
                { label: 'Category', key: 'category', type: 'text' },
                { label: 'Unit', key: 'unit', type: 'text' },
                { label: 'HSN / SAC', key: 'hsn', type: 'text' },
                { label: 'GST %', key: 'gst', type: 'number' },
                { label: 'Cost Price (₹)', key: 'cost', type: 'number' },
                { label: 'MRP (₹)', key: 'mrp', type: 'number' },
                { label: 'Selling Price (₹)', key: 'sellingPrice', type: 'number' },
                { label: 'Opening Stock', key: 'stock', type: 'number' },
              ].map(f => (
                <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>{f.label}</label>
                  <input className="input" type={f.type} value={(addForm as any)[f.key] || ''} onChange={e => setAddForm({ ...addForm, [f.key]: f.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value })} />
                </div>
              ))}
            </div>
            <div style={{ padding: '0 16px 16px', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveNewItem}><Save size={13} /> Add Item</button>
            </div>
          </div>
        </div>
      )}

      {/* Unit Modal */}
      {showUnitModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="system-panel" style={{ width: 340, background: 'white' }}>
            <div className="system-header" style={{ justifyContent: 'space-between' }}>
              <span>{editUnit ? 'Edit Unit' : 'Add New Unit'}</span>
              <button className="btn-icon" onClick={() => setShowUnitModal(false)}><X size={14} /></button>
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Short Name (e.g. PCS)</label>
                <input className="input" autoFocus value={unitForm.name} onChange={e => setUnitForm({ ...unitForm, name: e.target.value.toUpperCase() })} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Full Name (e.g. Pieces)</label>
                <input className="input" value={unitForm.full} onChange={e => setUnitForm({ ...unitForm, full: e.target.value })} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Type</label>
                <select className="input" value={unitForm.type} onChange={e => setUnitForm({ ...unitForm, type: e.target.value })}>
                  <option>Count</option><option>Length</option><option>Weight</option><option>Volume</option>
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <input type="checkbox" checked={unitForm.active} onChange={e => setUnitForm({ ...unitForm, active: e.target.checked })} /> Active
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button className="btn" onClick={() => setShowUnitModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={saveUnit}><Save size={13} /> {editUnit ? 'Update' : 'Add Unit'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
