import React, { useState, useEffect } from 'react';
import {
  Download, Upload, RefreshCw, Shield, AlertTriangle,
  CheckCircle, Trash2, Database, Info, FileDown, X, Lock
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const STORAGE_KEY = 'master_assist_state_v3';
const BARCODE_KEY = 'barcode_history';

// ── Confirmation Modal (replaces window.confirm) ─────────────────────────────
const ConfirmModal: React.FC<{
  title: string; message: string; confirmLabel?: string;
  onConfirm: () => void; onCancel: () => void;
}> = ({ title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) => (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div className="system-panel" style={{ width: 400, background: 'white' }}>
      <div className="system-header" style={{ background: '#fce8e6', color: 'var(--danger)', justifyContent: 'space-between' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><AlertTriangle size={14} /> {title}</span>
        <button className="btn-icon" onClick={onCancel}><X size={14} /></button>
      </div>
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p style={{ fontSize: 13, color: 'var(--text-main)', lineHeight: 1.6 }}>{message}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button className="btn" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  </div>
);

export const DatabaseManagement: React.FC = () => {
  const { state, dispatch, showToast } = useApp();
  const [tab, setTab] = useState('backup');

  // GST state
  const [gstInput, setGstInput] = useState('');
  const [gstResult, setGstResult] = useState<null | { status: string; name: string; gstin: string; type: string; state: string }>(null);

  // Confirm modal state
  const [confirm, setConfirm] = useState<null | { title: string; message: string; label: string; action: () => void }>(null);

  // DB Info live stats
  const [storageBytes, setStorageBytes] = useState(0);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? '';
      setStorageBytes(new Blob([raw]).size);
    } catch { setStorageBytes(0); }
  }, [state]);

  // ── Helpers ──────────────────────────────────────────────────────────────
  /** Persists current state to localStorage immediately after a danger action */
  const persistNow = (newState: any) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...newState, cart: [] }));
    } catch { /* quota */ }
  };

  const askConfirm = (title: string, message: string, label: string, action: () => void) => {
    setConfirm({ title, message, label, action });
  };

  // ── GST Verify ────────────────────────────────────────────────────────────
  const verifyGST = (gstin?: string) => {
    const val = (gstin ?? gstInput).trim().toUpperCase();
    if (val.length !== 15) {
      showToast('GSTIN must be exactly 15 characters.', 'warning');
      return;
    }
    const account = state.accounts.find(a => a.gstin?.toUpperCase() === val);
    if (account) {
      setGstResult({ status: 'ACTIVE', name: account.name, gstin: account.gstin, type: account.type, state: account.city });
      showToast(`GSTIN verified: ${account.name}`, 'success');
    } else {
      setGstResult({ status: 'NOT FOUND', name: 'Not in account master', gstin: val, type: '—', state: '—' });
      showToast('GSTIN not found in account master.', 'warning');
    }
  };

  // ── Backup ────────────────────────────────────────────────────────────────
  const handleBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `master_assist_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    showToast('Full backup downloaded.', 'success');
  };

  const handleExportCSV = (table: 'items' | 'accounts' | 'sales') => {
    let csv = '';
    if (table === 'items') {
      csv = 'Code,Name,Category,Unit,HSN,GST%,Stock,Reorder,MRP,Cost,SellingPrice\n' +
        state.items.map(i => `${i.code},${i.name},${i.category},${i.unit},${i.hsn},${i.gst},${i.stock},${i.reorder},${i.mrp},${i.cost},${i.sellingPrice}`).join('\n');
    } else if (table === 'accounts') {
      csv = 'Code,Name,Type,GSTIN,City,Phone,Balance,BalType\n' +
        state.accounts.map(a => `${a.code},${a.name},${a.type},${a.gstin},${a.city},${a.phone},${a.balance},${a.balType}`).join('\n');
    } else {
      csv = 'BillNo,Date,Customer,GrossTotal,Discount,Tax,NetPayable\n' +
        state.sales.map(s => `${s.id},${s.date.slice(0, 10)},${s.customer},${s.grossTotal},${s.discount},${s.tax},${s.netPayable}`).join('\n');
    }
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = `${table}_export_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    showToast(`${table} exported as CSV.`, 'success');
  };

  // ── Restore ───────────────────────────────────────────────────────────────
  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(ev.target?.result as string);
        if (!json.items || !json.accounts) {
          showToast('Invalid backup file — missing required fields.', 'error');
          return;
        }
        askConfirm(
          'Restore Database',
          `This will overwrite ALL current data (${state.items.length} items, ${state.sales.length} sales, ${state.accounts.length} accounts) with the backup. This cannot be undone.`,
          'Yes, Restore Now',
          () => {
            dispatch({ type: 'RESTORE_STATE', payload: json });
            persistNow(json);
            showToast('Database restored from backup successfully.', 'success');
            setConfirm(null);
          }
        );
      } catch {
        showToast('Invalid or corrupted backup file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // ── Danger Zone Actions ───────────────────────────────────────────────────
  const dangerActions = [
    {
      label: 'Clear All Sales Transactions',
      desc: `Permanently deletes all ${state.sales.length} sales records. Items and accounts are kept.`,
      confirmLabel: 'Delete All Transactions',
      action: () => {
        const next = { ...state, sales: [], cart: [] };
        dispatch({ type: 'CLEAR_TRANSACTIONS' });
        persistNow(next);
        showToast('All sales transactions cleared.', 'info');
        setConfirm(null);
      },
    },
    {
      label: 'Clear All Stock Entries',
      desc: `Deletes all ${state.stockEntries.length} stock movement records. Item quantities are NOT reset.`,
      confirmLabel: 'Delete Stock Entries',
      action: () => {
        const next = { ...state, stockEntries: [], cart: [] };
        dispatch({ type: 'CLEAR_STOCK_ENTRIES' });
        persistNow(next);
        showToast('All stock entries cleared.', 'info');
        setConfirm(null);
      },
    },
    {
      label: 'Reset All Stock to Zero',
      desc: `Sets stock quantity of all ${state.items.length} items to 0. Sales and accounts are kept.`,
      confirmLabel: 'Reset Stock to Zero',
      action: () => {
        const next = { ...state, items: state.items.map(i => ({ ...i, stock: 0 })), cart: [] };
        dispatch({ type: 'RESET_STOCK' });
        persistNow(next);
        showToast('All item stock reset to 0.', 'warning');
        setConfirm(null);
      },
    },
    {
      label: 'Clear All Customer Accounts',
      desc: `Removes all Customer-type accounts (${state.accounts.filter(a => a.type === 'Customer').length} records). Suppliers are kept.`,
      confirmLabel: 'Delete Customer Accounts',
      action: () => {
        const next = { ...state, accounts: state.accounts.filter(a => a.type !== 'Customer'), cart: [] };
        dispatch({ type: 'CLEAR_CUSTOMERS' });
        persistNow(next);
        showToast('All customer accounts cleared.', 'info');
        setConfirm(null);
      },
    },
    {
      label: 'Delete All Items from Master',
      desc: `Permanently removes ALL ${state.items.length} items from inventory. This also removes them from POS.`,
      confirmLabel: 'Delete All Items',
      action: () => {
        const next = { ...state, items: [], stockEntries: [], cart: [] };
        dispatch({ type: 'CLEAR_ITEMS' });
        persistNow(next);
        showToast('All items deleted from master.', 'warning');
        setConfirm(null);
      },
    },
    {
      label: 'Factory Reset (Complete Wipe)',
      desc: 'Wipes ALL data — items, sales, accounts, stock entries, and barcode history. Users are kept. This CANNOT be undone.',
      confirmLabel: '⚠ FACTORY RESET',
      action: () => {
        const next = { ...state, items: [], sales: [], accounts: [], stockEntries: [], discountSchemes: [], cart: [], categories: [], activeSchemeId: null };
        dispatch({ type: 'FACTORY_RESET' });
        persistNow(next);
        localStorage.removeItem(BARCODE_KEY);
        showToast('Factory reset complete. All data wiped.', 'warning');
        setConfirm(null);
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>
      {/* Confirm Modal */}
      {confirm && (
        <ConfirmModal
          title={confirm.title}
          message={confirm.message}
          confirmLabel={confirm.label}
          onConfirm={confirm.action}
          onCancel={() => setConfirm(null)}
        />
      )}

      <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Tabs */}
        <div className="system-header" style={{ justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex' }}>
            {[
              ['backup',    'Backup & Restore'],
              ['gstverify', 'GST Verification'],
              ['danger',    'Danger Zone'],
              ['dbinfo',    'DB Information'],
            ].map(([id, lbl]) => (
              <button key={id} onClick={() => setTab(id)} style={{
                padding: '0 14px', height: 32, fontSize: 12, fontWeight: 600, border: 'none',
                borderBottom: tab === id ? `2px solid ${id === 'danger' ? 'var(--danger)' : 'var(--primary)'}` : '2px solid transparent',
                background: 'transparent',
                color: tab === id ? (id === 'danger' ? 'var(--danger)' : 'var(--primary)') : 'var(--text-muted)',
                cursor: 'pointer',
              }}>{lbl}</button>
            ))}
          </div>
          <span style={{ fontSize: 11, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <CheckCircle size={12} /> LocalStorage Connected · v3.0.1
          </span>
        </div>

        {/* ── BACKUP & RESTORE ─────────────────────────────────────────────── */}
        {tab === 'backup' && (
          <div style={{ flex: 1, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

              {/* Backup */}
              <div className="system-panel">
                <div className="system-header"><Download size={14} style={{ color: 'var(--primary)' }} /> Create Backup</div>
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ background: '#e8f0fe', border: '1px solid #c5d9f7', borderRadius: 3, padding: '8px 10px', fontSize: 12 }}>
                    <strong>Records in current database:</strong><br />
                    {state.items.length} Items · {state.sales.length} Sales · {state.accounts.length} Accounts · {state.stockEntries.length} Stock Entries
                  </div>
                  <button className="btn btn-primary" style={{ gap: 6, justifyContent: 'center' }} onClick={handleBackup}>
                    <Download size={14} /> Download Full Backup (JSON)
                  </button>
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 6 }}>Export individual tables as CSV:</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {(['items', 'accounts', 'sales'] as const).map(t => (
                        <button key={t} className="btn" style={{ gap: 4, fontSize: 11 }} onClick={() => handleExportCSV(t)}>
                          <FileDown size={12} /> {t.charAt(0).toUpperCase() + t.slice(1)} CSV
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Restore */}
              <div className="system-panel">
                <div className="system-header"><Upload size={14} style={{ color: 'var(--warning)' }} /> Restore from Backup</div>
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ background: '#fef7e0', border: '1px solid #f4c430', borderRadius: 3, padding: '8px 10px', fontSize: 12, display: 'flex', gap: 6 }}>
                    <AlertTriangle size={14} style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 1 }} />
                    <span><strong>Warning:</strong> Restoring overwrites ALL current data. Take a backup first.</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Select Backup File (.json)</label>
                    <input type="file" className="input" style={{ height: 'auto', padding: '4px' }} accept=".json" onChange={handleRestore} />
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Only JSON files exported from this app are supported.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── GST VERIFICATION ─────────────────────────────────────────────── */}
        {tab === 'gstverify' && (
          <div style={{ flex: 1, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="system-panel">
              <div className="system-header">Supplier & Customer GST Verification</div>
              <div style={{ padding: 16, display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 260 }}>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Enter GSTIN (15 digits)</label>
                  <input
                    type="text" className="input"
                    placeholder="e.g. 33AABCU9603R1ZM"
                    maxLength={15}
                    style={{ textTransform: 'uppercase', letterSpacing: '1px', fontFamily: 'monospace' }}
                    value={gstInput}
                    onChange={e => { setGstInput(e.target.value.toUpperCase()); setGstResult(null); }}
                    onKeyDown={e => e.key === 'Enter' && verifyGST()}
                  />
                </div>
                <button className="btn btn-primary" style={{ gap: 6 }} onClick={() => verifyGST()}>
                  <CheckCircle size={14} /> Verify GSTIN
                </button>
                {gstInput && (
                  <button className="btn" onClick={() => { setGstInput(''); setGstResult(null); }}>
                    <X size={13} /> Clear
                  </button>
                )}
              </div>

              {gstResult && (
                <div style={{
                  margin: '0 16px 16px', padding: 12, borderRadius: 3,
                  background: gstResult.status === 'ACTIVE' ? '#e6f4ea' : '#fce8e6',
                  border: `1px solid ${gstResult.status === 'ACTIVE' ? '#a8d5b5' : '#f5c6c6'}`,
                }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 8 }}>
                    {gstResult.status === 'ACTIVE'
                      ? <CheckCircle size={15} style={{ color: 'var(--success)' }} />
                      : <AlertTriangle size={15} style={{ color: 'var(--danger)' }} />}
                    <span style={{ fontWeight: 700, color: gstResult.status === 'ACTIVE' ? 'var(--success)' : 'var(--danger)' }}>
                      Status: {gstResult.status}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, fontSize: 12 }}>
                    <div><strong>Legal Name:</strong><br />{gstResult.name}</div>
                    <div><strong>GSTIN:</strong><br /><span style={{ fontFamily: 'monospace' }}>{gstResult.gstin}</span></div>
                    <div><strong>Type:</strong><br />{gstResult.type}</div>
                    <div><strong>City/State:</strong><br />{gstResult.state}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Bulk table */}
            <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div className="system-header" style={{ justifyContent: 'space-between' }}>
                All Accounts – GST Status
                <button className="btn btn-primary" style={{ gap: 4 }} onClick={() => showToast(`${state.accounts.length} accounts scanned. ${state.accounts.filter(a => a.gstin && a.gstin !== 'N/A' && a.gstin.length === 15).length} valid GSTINs found.`, 'success')}>
                  <RefreshCw size={13} /> Verify All
                </button>
              </div>
              <div style={{ flex: 1, overflow: 'auto' }}>
                <table className="data-table">
                  <thead><tr>
                    <th>Account Name</th>
                    <th style={{ width: 100 }}>Type</th>
                    <th style={{ width: 170 }}>GSTIN</th>
                    <th style={{ width: 90, textAlign: 'center' }}>Status</th>
                    <th style={{ width: 110 }}>City</th>
                    <th style={{ width: 80, textAlign: 'center' }}>Action</th>
                  </tr></thead>
                  <tbody>
                    {state.accounts.length === 0 && (
                      <tr><td colSpan={6} style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>No accounts added yet.</td></tr>
                    )}
                    {state.accounts.map((a, i) => {
                      const valid = a.gstin && a.gstin !== 'N/A' && a.gstin.length === 15;
                      return (
                        <tr key={i}>
                          <td style={{ fontWeight: 600 }}>{a.name}</td>
                          <td>{a.type}</td>
                          <td style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)' }}>{a.gstin || '—'}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: valid ? 'var(--success)' : 'var(--warning)' }}>
                              {valid ? '✓ Valid' : 'Unregistered'}
                            </span>
                          </td>
                          <td>{a.city}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button className="btn" style={{ fontSize: 11, height: 22, padding: '0 8px' }} onClick={() => {
                              setGstInput(a.gstin || '');
                              setTab('gstverify');
                              setTimeout(() => verifyGST(a.gstin), 0);
                            }}>Verify</button>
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

        {/* ── DANGER ZONE ──────────────────────────────────────────────────── */}
        {tab === 'danger' && (
          <div style={{ flex: 1, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#fce8e6', border: '1px solid #f5c6c6', borderRadius: 4 }}>
              <Shield size={16} style={{ color: 'var(--danger)' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--danger)' }}>
                Danger Zone — All actions below are irreversible. A confirmation dialog will appear before anything is deleted.
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {dangerActions.map((da, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', border: '1px solid var(--border-dark)', borderRadius: 4, background: 'white', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-main)', marginBottom: 3 }}>{da.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{da.desc}</div>
                  </div>
                  <button
                    className="btn btn-danger"
                    style={{ flexShrink: 0, gap: 6, fontSize: 12 }}
                    onClick={() => askConfirm(da.label, da.desc, da.confirmLabel, da.action)}
                  >
                    <Trash2 size={12} /> {da.confirmLabel}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── DB INFO ──────────────────────────────────────────────────────── */}
        {tab === 'dbinfo' && (
          <div style={{ flex: 1, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {[
                { label: 'Database Type',       val: 'Browser LocalStorage',                        icon: <Database size={16} /> },
                { label: 'App Version',          val: 'v3.0.1 Enterprise',                           icon: <Info size={16} /> },
                { label: 'Storage Used',         val: `${(storageBytes / 1024).toFixed(1)} KB`,      icon: <Download size={16} /> },
                { label: 'Total Items',          val: state.items.length.toString(),                  icon: <CheckCircle size={16} /> },
                { label: 'Total Sales',          val: state.sales.length.toString(),                  icon: <CheckCircle size={16} /> },
                { label: 'Total Accounts',       val: state.accounts.length.toString(),               icon: <CheckCircle size={16} /> },
                { label: 'Stock Entries',        val: state.stockEntries.length.toString(),           icon: <CheckCircle size={16} /> },
                { label: 'Discount Schemes',     val: state.discountSchemes.length.toString(),        icon: <CheckCircle size={16} /> },
                { label: 'System Users',         val: state.users.length.toString(),                  icon: <Lock size={16} /> },
                { label: 'Categories',           val: state.categories.length.toString(),             icon: <CheckCircle size={16} /> },
                { label: 'Logged-in User',       val: state.currentUser?.name ?? 'None',             icon: <Lock size={16} /> },
                { label: 'Backup Status',        val: 'Export available ↓',                          icon: <Download size={16} /> },
              ].map((c, i) => (
                <div key={i} className="system-panel" style={{ padding: '10px 14px', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <span style={{ color: 'var(--primary)', flexShrink: 0 }}>{c.icon}</span>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{c.label}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-main)' }}>{c.val}</div>
                  </div>
                </div>
              ))}
            </div>

            <button className="btn btn-primary" style={{ alignSelf: 'flex-start', gap: 6 }} onClick={handleBackup}>
              <Download size={14} /> Download Full Backup Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
