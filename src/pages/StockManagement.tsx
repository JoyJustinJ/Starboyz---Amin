import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, AlertTriangle, Package, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const StockManagement: React.FC = () => {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState('current');

  // Debit/Credit form state
  const [entryItem, setEntryItem] = useState('');
  const [entryType, setEntryType] = useState('Debit (Stock In / Purchase)');
  const [entryQty, setEntryQty] = useState('');
  const [entryReason, setEntryReason] = useState('');
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);

  // Modal form state
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState({
    code: '', name: '', category: 'General', unit: 'PCS', hsn: '0000', gst: 0, stock: 0, reorder: 5, mrp: 0, cost: 0, sellingPrice: 0
  });

  const handlePostEntry = () => {
    if (!entryItem || !entryQty) return alert('Select item and quantity');
    const item = state.items.find(i => i.code === entryItem);
    if (!item) return;

    dispatch({
      type: 'POST_STOCK_ENTRY',
      payload: {
        id: `STK-${Date.now()}`,
        itemCode: item.code,
        itemName: item.name,
        txType: entryType,
        qty: parseInt(entryQty, 10),
        reason: entryReason,
        date: entryDate
      }
    });

    setEntryQty('');
    setEntryQty('');
    setEntryReason('');
    alert('Stock updated successfully!');
  };

  const handleAddItem = () => {
    setEditingItem(null);
    setFormData({ code: `ITM${Date.now().toString().slice(-4)}`, name: '', category: 'General', unit: 'PCS', hsn: '0000', gst: 0, stock: 0, reorder: 5, mrp: 0, cost: 0, sellingPrice: 0 });
    setShowItemModal(true);
  };

  const handleEditItem = (item: any) => {
    setEditingItem(item);
    setFormData(item);
    setShowItemModal(true);
  };

  const handleSaveItem = () => {
    if (!formData.code || !formData.name) return alert('Code and Name are required');
    if (editingItem) {
      dispatch({ type: 'UPDATE_ITEM', payload: formData });
    } else {
      dispatch({ type: 'ADD_ITEM', payload: formData });
    }
    setShowItemModal(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').filter(r => r.trim());
      let added = 0;
      rows.forEach((row, i) => {
        if (i === 0 && row.toLowerCase().includes('name')) return;
        const cols = row.split(',').map(c => c.trim());
        if (cols.length >= 2) {
          dispatch({
            type: 'ADD_ITEM',
            payload: {
              code: cols[0] || `ITM${Date.now() + i}`,
              name: cols[1] || 'Unknown',
              category: cols[2] || 'General',
              unit: cols[3] || 'PCS',
              hsn: cols[4] || '0000',
              gst: parseFloat(cols[5]) || 0,
              stock: parseInt(cols[6]) || 0,
              reorder: parseInt(cols[7]) || 5,
              mrp: parseFloat(cols[8]) || 0,
              cost: parseFloat(cols[9]) || 0,
              sellingPrice: parseFloat(cols[10]) || parseFloat(cols[8]) || 0
            }
          });
          added++;
        }
      });
      alert(`Imported ${added} items from CSV.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>
      <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        <div className="system-header" style={{ justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: 0 }}>
            {[['current', 'Current Stock'], ['soldout', 'Sold Out / Low Stock'], ['debitcredit', 'Debit / Credit Stock'], ['barcode', 'Barcode Update']].map(([id, lbl]) => (
              <button key={id} onClick={() => setTab(id)} style={{ padding: '0 14px', height: 32, fontSize: 12, fontWeight: 600, border: 'none', borderBottom: tab === id ? '2px solid var(--primary)' : '2px solid transparent', background: 'transparent', color: tab === id ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer' }}>{lbl}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: 7, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={13} />
              <input type="text" placeholder="Search item..." className="input" style={{ paddingLeft: 26, width: 200 }} />
            </div>
            <label className="btn btn-primary" style={{ gap: 4, cursor: 'pointer', margin: 0 }}>
              <Upload size={13} /> Upload CSV
              <input type="file" accept=".csv" style={{ display: 'none' }} onChange={handleFileUpload} />
            </label>
            <button className="btn btn-primary" style={{ gap: 4 }} onClick={handleAddItem}><Plus size={13} /> Add Item</button>
          </div>
        </div>

        {/* Current Stock */}
        {tab === 'current' && (
          <div style={{ flex: 1, overflow: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 80 }}>Code</th>
                  <th>Item Name</th>
                  <th style={{ width: 80 }}>Category</th>
                  <th style={{ width: 50 }}>Unit</th>
                  <th style={{ width: 70 }}>HSN</th>
                  <th style={{ width: 50, textAlign: 'center' }}>GST%</th>
                  <th style={{ width: 70, textAlign: 'right' }}>Stock</th>
                  <th style={{ width: 80, textAlign: 'right' }}>Reorder Lvl</th>
                  <th style={{ width: 90, textAlign: 'right' }}>MRP (₹)</th>
                  <th style={{ width: 90, textAlign: 'right' }}>Cost (₹)</th>
                  <th style={{ width: 70, textAlign: 'center' }}>Status</th>
                  <th style={{ width: 70, textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {state.items.map(item => {
                  const low = item.stock <= item.reorder;
                  return (
                    <tr key={item.code} style={{ background: low ? '#fff8e1' : undefined }}>
                      <td style={{ color: 'var(--text-muted)', fontSize: 11 }}>{item.code}</td>
                      <td style={{ fontWeight: 600 }}>{item.name}</td>
                      <td>{item.category}</td>
                      <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{item.unit}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{item.hsn}</td>
                      <td style={{ textAlign: 'center' }}>{item.gst}%</td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: low ? 'var(--warning)' : 'var(--success)' }}>{item.stock}</td>
                      <td style={{ textAlign: 'right' }}>{item.reorder}</td>
                      <td style={{ textAlign: 'right' }}>{item.mrp.toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right' }}>{item.cost.toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'center' }}>
                        {low
                          ? <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'center' }}><AlertTriangle size={10} /> LOW</span>
                          : <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--success)' }}>OK</span>}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
                          <button className="btn-icon" style={{ color: 'var(--primary)' }} onClick={() => handleEditItem(item)}><Edit2 size={12} /></button>
                          <button className="btn-icon" onClick={() => dispatch({ type: 'DELETE_ITEM', payload: item.code })} style={{ color: 'var(--danger)' }}><Trash2 size={12} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Sold Out / Low Stock */}
        {tab === 'soldout' && (
          <div style={{ flex: 1, overflow: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th><th>Item Name</th><th style={{ textAlign: 'right' }}>Stock</th><th style={{ textAlign: 'right' }}>Reorder Lvl</th><th style={{ textAlign: 'center' }}>Alert</th><th>Supplier</th><th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {state.items.filter(i => i.stock <= i.reorder).map(item => (
                  <tr key={item.code} style={{ background: item.stock === 0 ? '#fce8e6' : '#fff8e1' }}>
                    <td style={{ color: 'var(--text-muted)', fontSize: 11 }}>{item.code}</td>
                    <td style={{ fontWeight: 600 }}>{item.name}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: item.stock === 0 ? 'var(--danger)' : 'var(--warning)' }}>{item.stock}</td>
                    <td style={{ textAlign: 'right' }}>{item.reorder}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: item.stock === 0 ? 'var(--danger)' : 'var(--warning)' }}>
                        {item.stock === 0 ? '⛔ SOLD OUT' : '⚠ LOW STOCK'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>Venkateshwara Silks</td>
                    <td style={{ textAlign: 'center' }}><button className="btn btn-primary" style={{ fontSize: 11, height: 24, padding: '0 8px' }} onClick={() => {
                      const qty = prompt(`How many units of ${item.name} to reorder?`, "10");
                      if (qty && parseInt(qty, 10)) {
                         dispatch({ type: 'POST_STOCK_ENTRY', payload: { id: `STK-${Date.now()}`, itemCode: item.code, itemName: item.name, txType: 'Debit (Stock In / Purchase)', qty: parseInt(qty, 10), reason: 'Reorder Fulfillment', date: new Date().toISOString().split('T')[0] }});
                      }
                    }}>Reorder</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Debit / Credit Stock */}
        {tab === 'debitcredit' && (
          <div style={{ flex: 1, overflow: 'auto', padding: 16, display: 'flex', gap: 16, flexDirection: 'column' }}>
            <div className="system-panel">
              <div className="system-header">Stock Debit / Credit Entry (Adjustments)</div>
              <div style={{ padding: 16, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Item</label>
                  <select className="input" value={entryItem} onChange={e => setEntryItem(e.target.value)}>
                    <option value="">Select Item...</option>
                    {state.items.map(i => <option key={i.code} value={i.code}>{i.name}</option>)}
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Transaction Type</label>
                  <select className="input" value={entryType} onChange={e => setEntryType(e.target.value)}>
                    <option>Debit (Stock In / Purchase)</option>
                    <option>Credit (Stock Out / Return)</option>
                    <option>Damage Write-Off</option>
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Quantity</label>
                  <input type="number" className="input" placeholder="Enter qty" value={entryQty} onChange={e => setEntryQty(e.target.value)} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Reason / Narration</label>
                  <input type="text" className="input" placeholder="e.g. Festival Stock Addition" value={entryReason} onChange={e => setEntryReason(e.target.value)} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Date</label>
                  <input type="date" className="input" value={entryDate} onChange={e => setEntryDate(e.target.value)} />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button className="btn btn-primary" style={{ width: '100%' }} onClick={handlePostEntry}>Post Stock Entry</button>
                </div>
              </div>
            </div>
            {state.stockEntries.length > 0 && (
              <div className="system-panel">
                <div className="system-header">Recent Stock Adjustments</div>
                <table className="data-table">
                  <thead>
                    <tr><th>Date</th><th>Item Code</th><th>Item Name</th><th>Type</th><th>Qty</th><th>Reason</th></tr>
                  </thead>
                  <tbody>
                    {state.stockEntries.slice().reverse().map(e => (
                      <tr key={e.id}>
                        <td>{e.date}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{e.itemCode}</td>
                        <td style={{ fontWeight: 600 }}>{e.itemName}</td>
                        <td>{e.txType}</td>
                        <td style={{ fontWeight: 700, color: e.txType.startsWith('Debit') ? 'var(--success)' : 'var(--danger)' }}>{e.txType.startsWith('Debit') ? '+' : '-'}{e.qty}</td>
                        <td>{e.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Barcode Update */}
        {tab === 'barcode' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '10px 16px', background: '#f0f4f8', borderBottom: '1px solid var(--border)', flexShrink: 0, display: 'flex', gap: 10, alignItems: 'center' }}>
              <Package size={15} style={{ color: 'var(--primary)' }} />
              <span style={{ fontSize: 12, fontWeight: 600 }}>Scan or enter barcode to update stock. Use a USB/Bluetooth barcode scanner for quick updates.</span>
              <input type="text" placeholder="Scan Barcode (F6)..." className="input" style={{ width: 240, marginLeft: 'auto' }} autoFocus />
              <button className="btn btn-primary" onClick={() => alert('Barcode scanner connected. Ready for input.')}>Lookup</button>
            </div>
            <div style={{ flex: 1, overflow: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr><th>Barcode</th><th>Item Name</th><th style={{ textAlign: 'right' }}>Current Stock</th><th style={{ textAlign: 'right' }}>Scan Count</th><th style={{ textAlign: 'center' }}>Action</th></tr>
                </thead>
                <tbody>
                  {state.items.slice(0, 4).map(item => (
                    <tr key={item.code}>
                      <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>8{item.code.replace('ITM', '9001')}</td>
                      <td style={{ fontWeight: 600 }}>{item.name}</td>
                      <td style={{ textAlign: 'right' }}>{item.stock}</td>
                      <td style={{ textAlign: 'right' }}><input id={`barcode-qty-${item.code}`} type="number" className="input" style={{ width: 80, textAlign: 'right', height: 24, fontSize: 12 }} defaultValue={0} /></td>
                      <td style={{ textAlign: 'center' }}><button className="btn btn-primary" style={{ fontSize: 11, height: 24, padding: '0 8px' }} onClick={() => {
                        const val = (document.getElementById(`barcode-qty-${item.code}`) as HTMLInputElement)?.value;
                        const qty = parseInt(val, 10);
                        if (qty) {
                          dispatch({ type: 'POST_STOCK_ENTRY', payload: { id: `STK-${Date.now()}`, itemCode: item.code, itemName: item.name, txType: 'Debit (Stock In / Purchase)', qty, reason: 'Barcode Scan Addition', date: new Date().toISOString().split('T')[0] }});
                        }
                      }}>Update</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showItemModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="system-panel" style={{ width: 400, background: 'white' }}>
            <div className="system-header" style={{ justifyContent: 'space-between' }}>
              <span>{editingItem ? 'Edit Item' : 'New Item'}</span>
              <button className="btn-icon" onClick={() => setShowItemModal(false)}><X size={14} /></button>
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Item Code</label>
                  <input className="input" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value })} disabled={!!editingItem} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Name</label>
                  <input className="input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} autoFocus />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Category</label>
                  <input className="input" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>MRP (₹)</label>
                  <input type="number" className="input" value={formData.mrp || ''} onChange={e => {
                    const mrp = parseFloat(e.target.value) || 0;
                    setFormData({ ...formData, mrp, sellingPrice: mrp, cost: mrp * 0.7 });
                  }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Unit</label>
                  <input className="input" value={formData.unit} onChange={e => setFormData({ ...formData, unit: e.target.value })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>HSN / SAC</label>
                  <input className="input" value={formData.hsn} onChange={e => setFormData({ ...formData, hsn: e.target.value })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>GST %</label>
                  <input type="number" className="input" value={formData.gst || ''} onChange={e => setFormData({ ...formData, gst: parseFloat(e.target.value) || 0 })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Reorder Level</label>
                  <input type="number" className="input" value={formData.reorder || ''} onChange={e => setFormData({ ...formData, reorder: parseInt(e.target.value) || 0 })} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button className="btn" onClick={() => setShowItemModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSaveItem}>Save Item</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
