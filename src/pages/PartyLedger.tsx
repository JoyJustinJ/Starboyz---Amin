import React, { useState, useMemo } from 'react';
import { Search, Printer, FileDown, Filter } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PartyLedger: React.FC = () => {
  const { state, showToast } = useApp();
  const [selectedAccount, setSelectedAccount] = useState('');
  const [fromDate, setFromDate] = useState('2026-01-01');
  const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);
  const [applied, setApplied] = useState(false);

  const account = state.accounts.find(a => a.code === selectedAccount);

  // Build ledger rows from real sales data for this account
  const ledgerRows = useMemo(() => {
    if (!account) return [];
    const rows: Array<{ date: string; type: string; vchNo: string; debit: number; credit: number }> = [];

    if (account.balance > 0) {
      rows.push({ date: fromDate, type: 'Opening Balance', vchNo: '-', debit: account.balType === 'Dr' ? account.balance : 0, credit: account.balType === 'Cr' ? account.balance : 0 });
    }

    state.sales
      .filter(s => s.customer === account.name && s.date >= fromDate && s.date <= toDate + 'T23:59:59')
      .forEach(s => {
        rows.push({ date: s.date.slice(0, 10), type: 'Sales Invoice', vchNo: s.id, debit: s.netPayable, credit: 0 });
      });

    return rows;
  }, [account, state.sales, fromDate, toDate]);

  let running = account?.balType === 'Dr' ? (account?.balance ?? 0) : -(account?.balance ?? 0);
  const totalDebit = ledgerRows.reduce((s, r) => s + r.debit, 0);
  const totalCredit = ledgerRows.reduce((s, r) => s + r.credit, 0);

  const handleExport = () => {
    if (!account) return showToast('Please select an account first.', 'warning');
    const csv = 'Date,Particulars,Vch No,Debit,Credit\n' +
      ledgerRows.map(r => `${r.date},${r.type},${r.vchNo},${r.debit},${r.credit}`).join('\n');
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    link.download = `ledger_${account.name.replace(/\s+/g, '_')}.csv`;
    link.click();
    showToast('Ledger exported as CSV.', 'success');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>
      <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>

        <div className="system-header" style={{ background: '#f0f4f8', justifyContent: 'space-between', flexShrink: 0 }}>
          <span>Party Ledger Statement</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn" onClick={() => window.print()}><Printer size={13} /> Print</button>
            <button className="btn" onClick={handleExport}><FileDown size={13} /> Export CSV</button>
          </div>
        </div>

        {/* Filters */}
        <div style={{ background: 'white', borderBottom: '1px solid var(--border-dark)', padding: '8px 12px', flexShrink: 0, display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 240 }}>
            <label style={{ fontSize: 11, fontWeight: 600 }}>Select Account / Party Name</label>
            <select className="input" value={selectedAccount} onChange={e => { setSelectedAccount(e.target.value); setApplied(false); }}>
              <option value="">-- Select Account --</option>
              {state.accounts.map(a => <option key={a.code} value={a.code}>{a.name} ({a.type})</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <label style={{ fontSize: 11, fontWeight: 600 }}>From Date</label>
            <input type="date" className="input" style={{ width: 136 }} value={fromDate} onChange={e => setFromDate(e.target.value)} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <label style={{ fontSize: 11, fontWeight: 600 }}>To Date</label>
            <input type="date" className="input" style={{ width: 136 }} value={toDate} onChange={e => setToDate(e.target.value)} />
          </div>
          <button className="btn btn-primary" style={{ gap: 4 }} onClick={() => {
            if (!selectedAccount) return showToast('Please select an account.', 'warning');
            setApplied(true);
            showToast(`Ledger loaded for "${account?.name}".`, 'success');
          }}><Filter size={13} /> View Ledger</button>
        </div>

        {/* Account info bar */}
        {account && applied && (
          <div style={{ background: 'var(--bg-toolbar)', borderBottom: '1px solid var(--border)', padding: '5px 12px', flexShrink: 0, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', gap: 20 }}>
              <span><strong>GSTIN:</strong> {account.gstin || 'N/A'}</span>
              <span><strong>Phone:</strong> {account.phone || 'N/A'}</span>
              <span><strong>City:</strong> {account.city || 'N/A'}</span>
              <span><strong>Type:</strong> {account.type}</span>
            </div>
            <span><strong>Balance:</strong> <span style={{ fontWeight: 700, color: account.balance > 0 ? 'var(--danger)' : 'var(--success)' }}>{account.balance > 0 ? `₹ ${account.balance.toLocaleString('en-IN')} ${account.balType}` : 'NIL'}</span></span>
          </div>
        )}

        <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
          {!applied ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', flexDirection: 'column', gap: 8 }}>
              <Search size={32} style={{ opacity: 0.3 }} />
              <p style={{ fontSize: 13 }}>Select an account and click <strong>View Ledger</strong> to load transactions.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead><tr>
                <th style={{ width: 100 }}>Date</th>
                <th>Particulars / Voucher Type</th>
                <th style={{ width: 130 }}>Vch No.</th>
                <th style={{ width: 130, textAlign: 'right' }}>Debit (₹)</th>
                <th style={{ width: 130, textAlign: 'right' }}>Credit (₹)</th>
                <th style={{ width: 130, textAlign: 'right' }}>Balance (₹)</th>
              </tr></thead>
              <tbody>
                {ledgerRows.map((row, idx) => {
                  running += row.debit - row.credit;
                  return (
                    <tr key={idx}>
                      <td>{row.date}</td>
                      <td style={{ fontWeight: 500, color: 'var(--primary)' }}>{row.type}</td>
                      <td>{row.vchNo}</td>
                      <td style={{ textAlign: 'right' }}>{row.debit > 0 ? row.debit.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''}</td>
                      <td style={{ textAlign: 'right' }}>{row.credit > 0 ? row.credit.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600, color: running >= 0 ? 'var(--danger)' : 'var(--success)' }}>{running.toLocaleString('en-IN', { minimumFractionDigits: 2 })} {running >= 0 ? 'Dr' : 'Cr'}</td>
                    </tr>
                  );
                })}
                {ledgerRows.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>No transactions found for the selected date range.</td></tr>
                )}
                <tr style={{ background: 'var(--bg-toolbar)', fontWeight: 700, borderTop: '2px solid var(--border-dark)' }}>
                  <td colSpan={3} style={{ textAlign: 'right' }}>Total:</td>
                  <td style={{ textAlign: 'right' }}>{totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td style={{ textAlign: 'right' }}>{totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
