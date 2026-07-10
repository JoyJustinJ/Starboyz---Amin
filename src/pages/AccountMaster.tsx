import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AccountMaster: React.FC = () => {
  const { state, dispatch, showToast } = useApp();
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal state
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<any>(null);
  const [formData, setFormData] = useState({
    code: '', name: '', type: 'Customer', gstin: '', city: '', phone: '', balance: 0, balType: 'Dr'
  });

  const handleNewAccount = () => {
    setEditingAccount(null);
    setFormData({ code: `ACC${Math.floor(100 + Math.random() * 900)}`, name: '', type: 'Customer', gstin: '', city: '', phone: '', balance: 0, balType: 'Dr' });
    setShowAccountModal(true);
  };

  const handleEditAccount = (acc: any) => {
    setEditingAccount(acc);
    setFormData(acc);
    setShowAccountModal(true);
  };

  const handleSaveAccount = () => {
    if (!formData.name) return showToast('Name is required.', 'error');
    if (editingAccount) {
      dispatch({ type: 'UPDATE_ACCOUNT', payload: formData as any });
      showToast('Account updated successfully.', 'success');
    } else {
      dispatch({ type: 'ADD_ACCOUNT', payload: formData as any });
      showToast(`Account "${formData.name}" added.`, 'success');
    }
    setShowAccountModal(false);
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
            type: 'ADD_ACCOUNT',
            payload: {
              code: cols[0] || `ACC${Date.now() + i}`,
              name: cols[1] || 'Unknown',
              type: (cols[2] || '').toLowerCase().startsWith('s') ? 'Supplier' : 'Customer',
              gstin: cols[3] || '',
              city: cols[4] || '',
              phone: cols[5] || '',
              balance: parseFloat(cols[6]) || 0,
              balType: cols[7] || ''
            }
          });
          added++;
        }
      });
      showToast(`Imported ${added} accounts from CSV.`, 'success');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filteredAccounts = state.accounts.filter(a => {
    if (filter !== 'All' && a.type !== filter) return false;
    if (searchTerm && !a.name.toLowerCase().includes(searchTerm.toLowerCase()) && !a.code.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>
      <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div className="system-header" style={{ justifyContent: 'space-between', flexShrink: 0 }}>
          <span>Account Master – Suppliers & Customers</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <label className="btn btn-primary" style={{ gap: 4, cursor: 'pointer', margin: 0 }}>
              <Upload size={13} /> Upload CSV
              <input type="file" accept=".csv" style={{ display: 'none' }} onChange={handleFileUpload} />
            </label>
            <button className="btn btn-primary" style={{ gap: 4 }} onClick={handleNewAccount}><Plus size={13} /> New Account</button>
          </div>
        </div>

        {/* Filters */}
        <div style={{ background: 'white', borderBottom: '1px solid var(--border-dark)', padding: '6px 10px', flexShrink: 0, display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search style={{ position: 'absolute', left: 7, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={13} />
            <input type="text" placeholder="Search account..." className="input" style={{ paddingLeft: 26, width: 220 }} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          {['All', 'Supplier', 'Customer'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className="btn" style={{ background: filter === f ? 'var(--primary)' : undefined, color: filter === f ? 'white' : undefined }}>
              {f}
            </button>
          ))}
          <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>Total Accounts: {filteredAccounts.length}</span>
        </div>

        <div style={{ flex: 1, overflow: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 80 }}>Code</th>
                <th>Account Name</th>
                <th style={{ width: 90, textAlign: 'center' }}>Type</th>
                <th style={{ width: 160 }}>GSTIN</th>
                <th style={{ width: 110 }}>City</th>
                <th style={{ width: 120, textAlign: 'right' }}>Outstanding (₹)</th>
                <th style={{ width: 80, textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAccounts.map(a => (
                <tr key={a.code}>
                  <td style={{ color: 'var(--text-muted)', fontSize: 11 }}>{a.code}</td>
                  <td style={{ fontWeight: 600, color: 'var(--primary)', cursor: 'pointer' }}>{a.name}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '1px 8px', borderRadius: 2, background: a.type === 'Supplier' ? '#e8f0fe' : '#e6f4ea', color: a.type === 'Supplier' ? 'var(--primary)' : 'var(--success)' }}>{a.type}</span>
                  </td>
                  <td style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.gstin}</td>
                  <td>{a.city}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: a.balance > 0 ? 'var(--danger)' : 'var(--success)' }}>
                    {a.balance > 0 ? `${a.balance.toLocaleString('en-IN')} ${a.balType}` : 'NIL'}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
                      <button className="btn-icon" style={{ color: 'var(--primary)' }} onClick={() => handleEditAccount(a)}><Edit2 size={12} /></button>
                      <button className="btn-icon" onClick={() => { dispatch({ type: 'DELETE_ACCOUNT', payload: a.code }); showToast(`Account "${a.name}" deleted.`, 'info'); }} style={{ color: 'var(--danger)' }}><Trash2 size={12} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAccountModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="system-panel" style={{ width: 400, background: 'white' }}>
            <div className="system-header" style={{ justifyContent: 'space-between' }}>
              <span>{editingAccount ? 'Edit Account' : 'New Account'}</span>
              <button className="btn-icon" onClick={() => setShowAccountModal(false)}><X size={14} /></button>
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Account Code</label>
                  <input className="input" value={formData.code} disabled />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Name</label>
                  <input className="input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} autoFocus />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Type</label>
                  <select className="input" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                    <option value="Customer">Customer</option>
                    <option value="Supplier">Supplier</option>
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>GSTIN</label>
                  <input className="input" value={formData.gstin} onChange={e => setFormData({ ...formData, gstin: e.target.value })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>City</label>
                  <input className="input" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Phone</label>
                  <input className="input" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Opening Balance</label>
                  <input type="number" className="input" value={formData.balance || ''} onChange={e => setFormData({ ...formData, balance: parseFloat(e.target.value) || 0 })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Balance Type</label>
                  <select className="input" value={formData.balType} onChange={e => setFormData({ ...formData, balType: e.target.value })}>
                    <option value="Dr">Dr (Receivable)</option>
                    <option value="Cr">Cr (Payable)</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button className="btn" onClick={() => setShowAccountModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSaveAccount}>Save Account</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
