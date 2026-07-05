import React, { useState } from 'react';
import { FileDown, BarChart2, FileText, Filter } from 'lucide-react';

const reports = [
  { id: 'salessum', label: 'Sales Summary Report', desc: 'Daily / Monthly / Yearly sales totals with GST breakup', type: 'Sales' },
  { id: 'itemwise', label: 'Item-wise Sales Report', desc: 'Sales quantity and revenue per item', type: 'Sales' },
  { id: 'partywise', label: 'Party-wise Ledger Report', desc: 'Debit/Credit/Balance for all accounts', type: 'Accounts' },
  { id: 'gstsum', label: 'GST Summary (GSTR-1/3B)', desc: 'Tax collected breakup for GST filing', type: 'Tax' },
  { id: 'stockval', label: 'Stock Valuation Report', desc: 'Current stock with cost and MRP value', type: 'Stock' },
  { id: 'profitloss', label: 'Profit & Loss Statement', desc: 'Gross profit and net profit report', type: 'Accounts' },
  { id: 'purchase', label: 'Purchase Register', desc: 'All purchase invoices with supplier details', type: 'Purchase' },
  { id: 'outstanding', label: 'Outstanding Dues Report', desc: 'Pending receivables and payables', type: 'Accounts' },
  { id: 'daybook', label: 'Day Book / Cash Book', desc: 'All transactions for a given date range', type: 'Accounts' },
  { id: 'topitem', label: 'Top Selling Items', desc: 'Best performing items by qty and revenue', type: 'Sales' },
  { id: 'slowmove', label: 'Slow Moving / Dead Stock', desc: 'Items with low sales velocity', type: 'Stock' },
  { id: 'discount', label: 'Discount Report', desc: 'All discounts given across bills', type: 'Sales' },
];

const typeColors: Record<string, string> = {
  Sales: 'var(--primary)', Accounts: 'var(--success)', Tax: 'var(--warning)', Stock: '#7b61ff', Purchase: 'var(--danger)',
};

export const Reports: React.FC = () => {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<string | null>(null);
  const types = ['All', ...Array.from(new Set(reports.map(r => r.type)))];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>
      <div style={{ display: 'flex', flex: 1, gap: '8px', overflow: 'hidden', minHeight: 0 }}>

        {/* Report List */}
        <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div className="system-header" style={{ justifyContent: 'space-between', flexShrink: 0 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><BarChart2 size={15} /> Downloadable Reports Center</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {types.map(t => (
                <button key={t} onClick={() => setFilter(t)} className="btn" style={{ fontSize: 11, height: 24, padding: '0 8px', background: filter === t ? 'var(--primary)' : undefined, color: filter === t ? 'white' : undefined }}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div style={{ flex: 1, overflow: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report Name</th>
                  <th>Description</th>
                  <th style={{ width: 90, textAlign: 'center' }}>Category</th>
                  <th style={{ width: 130, textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.filter(r => filter === 'All' || r.type === filter).map(r => (
                  <tr key={r.id} style={{ cursor: 'pointer', background: selected === r.id ? 'var(--primary-light)' : undefined }} onClick={() => setSelected(r.id)}>
                    <td style={{ fontWeight: 600 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FileText size={13} style={{ color: typeColors[r.type] }} />{r.label}</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{r.desc}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 2, background: `${typeColors[r.type]}22`, color: typeColors[r.type] }}>{r.type}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                        <button className="btn" style={{ fontSize: 11, height: 22, padding: '0 8px', gap: 3 }} onClick={e => { 
                          e.stopPropagation(); 
                          const csv = `Report Name,Description,Type\n${r.label},${r.desc},${r.type}`;
                          const link = document.createElement("a");
                          link.href = "data:text/csv;charset=utf-8," + encodeURI(csv);
                          link.download = `${r.id}_report.csv`;
                          document.body.appendChild(link);
                          link.click();
                        }}>
                          <FileDown size={11} /> Excel
                        </button>
                        <button className="btn btn-primary" style={{ fontSize: 11, height: 22, padding: '0 8px', gap: 3 }} onClick={e => { 
                          e.stopPropagation(); 
                          window.print();
                        }}>
                          <FileDown size={11} /> PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Report Filter Pane */}
        <div className="system-panel" style={{ width: 260, display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0 }}>
          <div className="system-header">
            <Filter size={14} /> Report Filters
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>From Date</label>
              <input type="date" className="input" defaultValue="2026-06-01" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>To Date</label>
              <input type="date" className="input" defaultValue="2026-06-30" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Party / Account</label>
              <select className="input"><option>All Parties</option><option>Aarav Textiles</option><option>Venkateshwara Silks</option></select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Category</label>
              <select className="input"><option>All Categories</option><option>Saree</option><option>Bridal</option><option>Casual</option><option>Men</option></select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Format</label>
              <select className="input"><option>Summary</option><option>Detailed</option><option>Tax-wise</option></select>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 8, gap: 6 }} onClick={() => window.print()}>
              <FileDown size={14} /> Generate Report
            </button>
            <button className="btn" style={{ width: '100%', gap: 6 }} onClick={() => {
               const csv = "data:text/csv;charset=utf-8,Report List\n" + reports.map(r => `${r.label},${r.type}`).join('\n');
               const link = document.createElement("a");
               link.href = encodeURI(csv);
               link.download = "filtered_reports.csv";
               document.body.appendChild(link);
               link.click();
            }}>
              <FileDown size={14} /> Download Excel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
