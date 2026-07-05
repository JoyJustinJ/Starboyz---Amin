import React from 'react';
import { Search, Printer, FileDown, Filter } from 'lucide-react';

const mockLedger = [
  { date: '01-06-2026', type: 'Opening Balance', vchNo: '-',       debit: 50000, credit: 0,     balance: '50000 Dr', isDebit: true },
  { date: '05-06-2026', type: 'Sales Invoice',   vchNo: 'INV-101', debit: 25000, credit: 0,     balance: '75000 Dr', isDebit: true },
  { date: '10-06-2026', type: 'Receipt',          vchNo: 'RCP-045', debit: 0,     credit: 40000, balance: '35000 Dr', isDebit: true },
  { date: '15-06-2026', type: 'Sales Return',     vchNo: 'SR-012',  debit: 0,     credit: 5000,  balance: '30000 Dr', isDebit: true },
  { date: '20-06-2026', type: 'Sales Invoice',   vchNo: 'INV-109', debit: 12500, credit: 0,     balance: '42500 Dr', isDebit: true },
  { date: '30-06-2026', type: 'Receipt',          vchNo: 'RCP-089', debit: 0,     credit: 42500, balance: '0',        isDebit: false },
];

export const PartyLedger: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>
      <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>

        {/* Header */}
        <div className="system-header" style={{ background: '#f0f4f8', justifyContent: 'space-between', flexShrink: 0 }}>
          <span>Party Ledger Statement</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn" onClick={() => window.print()}><Printer size={13} /> Print</button>
            <button className="btn" onClick={() => {
              const csvContent = "data:text/csv;charset=utf-8,Date,Particulars,Vch No,Debit,Credit,Balance\n" + 
                mockLedger.map(e => `${e.date},${e.type},${e.vchNo},${e.debit},${e.credit},${e.balance}`).join("\n");
              const link = document.createElement("a");
              link.setAttribute("href", encodeURI(csvContent));
              link.setAttribute("download", "party_ledger.csv");
              document.body.appendChild(link);
              link.click();
            }}><FileDown size={13} /> Export</button>
          </div>
        </div>

        {/* Filters */}
        <div style={{ background: 'white', borderBottom: '1px solid var(--border-dark)', padding: '8px 12px', flexShrink: 0, display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 220 }}>
            <label style={{ fontSize: 11, fontWeight: 600 }}>Select Account / Party Name</label>
            <div style={{ position: 'relative' }}>
              <input type="text" className="input" style={{ paddingRight: 28 }} defaultValue="Aarav Textiles Pvt Ltd" />
              <Search style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={13} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <label style={{ fontSize: 11, fontWeight: 600 }}>From Date</label>
            <input type="date" className="input" style={{ width: 136 }} defaultValue="2026-06-01" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <label style={{ fontSize: 11, fontWeight: 600 }}>To Date</label>
            <input type="date" className="input" style={{ width: 136 }} defaultValue="2026-06-30" />
          </div>
          <button className="btn btn-primary" style={{ gap: 4 }} onClick={() => alert('Ledger fetched for selected dates.')}><Filter size={13} /> View Ledger</button>
        </div>

        {/* Account info bar */}
        <div style={{ background: 'var(--bg-toolbar)', borderBottom: '1px solid var(--border)', padding: '5px 12px', flexShrink: 0, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', gap: 20 }}>
            <span><strong>GSTIN:</strong> 33AABCU9603R1ZM</span>
            <span><strong>Phone:</strong> +91-9876543210</span>
            <span><strong>Credit Limit:</strong> ₹ 1,00,000</span>
          </div>
          <span><strong>Closing Balance:</strong> <span style={{ fontWeight: 700, color: 'var(--success)' }}>0</span></span>
        </div>

        {/* Ledger grid — fills remaining height */}
        <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 100 }}>Date</th>
                <th>Particulars / Voucher Type</th>
                <th style={{ width: 110 }}>Vch No.</th>
                <th style={{ width: 120, textAlign: 'right' }}>Debit (₹)</th>
                <th style={{ width: 120, textAlign: 'right' }}>Credit (₹)</th>
                <th style={{ width: 120, textAlign: 'right' }}>Balance (₹)</th>
              </tr>
            </thead>
            <tbody>
              {mockLedger.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.date}</td>
                  <td style={{ fontWeight: 500, color: 'var(--primary)', cursor: 'pointer' }}
                    onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                    onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}
                  >{row.type}</td>
                  <td>{row.vchNo}</td>
                  <td style={{ textAlign: 'right' }}>{row.debit > 0 ? row.debit.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''}</td>
                  <td style={{ textAlign: 'right' }}>{row.credit > 0 ? row.credit.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600, color: row.balance === '0' ? 'var(--success)' : 'var(--danger)' }}>{row.balance}</td>
                </tr>
              ))}
              {/* Totals row */}
              <tr style={{ background: 'var(--bg-toolbar)', fontWeight: 700, borderTop: '2px solid var(--border-dark)' }}>
                <td colSpan={3} style={{ textAlign: 'right' }}>Total:</td>
                <td style={{ textAlign: 'right' }}>87,500.00</td>
                <td style={{ textAlign: 'right' }}>87,500.00</td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};
