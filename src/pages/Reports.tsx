import React, { useState } from 'react';
import { FileDown, BarChart2, FileText, Filter } from 'lucide-react';
import { useApp } from '../context/AppContext';

const reports = [
  { id: 'salessum',   label: 'Sales Summary Report',       desc: 'Daily / Monthly / Yearly sales totals with GST breakup', type: 'Sales'    },
  { id: 'itemwise',   label: 'Item-wise Sales Report',      desc: 'Sales quantity and revenue per item',                     type: 'Sales'    },
  { id: 'partywise',  label: 'Party-wise Ledger Report',    desc: 'Debit/Credit/Balance for all accounts',                   type: 'Accounts' },
  { id: 'gstsum',     label: 'GST Summary (GSTR-1/3B)',     desc: 'Tax collected breakup for GST filing',                    type: 'Tax'      },
  { id: 'stockval',   label: 'Stock Valuation Report',      desc: 'Current stock with cost and MRP value',                   type: 'Stock'    },
  { id: 'profitloss', label: 'Profit & Loss Statement',     desc: 'Gross profit and net profit report',                      type: 'Accounts' },
  { id: 'purchase',   label: 'Purchase Register',           desc: 'All purchase invoices with supplier details',             type: 'Purchase' },
  { id: 'outstanding',label: 'Outstanding Dues Report',     desc: 'Pending receivables and payables',                        type: 'Accounts' },
  { id: 'daybook',    label: 'Day Book / Cash Book',        desc: 'All transactions for a given date range',                 type: 'Accounts' },
  { id: 'topitem',    label: 'Top Selling Items',           desc: 'Best performing items by qty and revenue',                type: 'Sales'    },
  { id: 'slowmove',   label: 'Slow Moving / Dead Stock',    desc: 'Items with low sales velocity',                           type: 'Stock'    },
  { id: 'discount',   label: 'Discount Report',             desc: 'All discounts given across bills',                        type: 'Sales'    },
];

const typeColors: Record<string, string> = {
  Sales: 'var(--primary)', Accounts: 'var(--success)', Tax: 'var(--warning)', Stock: '#7b61ff', Purchase: 'var(--danger)',
};

/** Build CSV content from real AppState for a given report id */
function buildCSV(id: string, state: any, from: string, to: string, partyFilter: string, catFilter: string): string {
  const salesInRange = state.sales.filter((s: any) => s.date.slice(0, 10) >= from && s.date.slice(0, 10) <= to);

  switch (id) {
    case 'salessum': {
      const header = 'Bill No,Date,Customer,Gross Total,Discount,Tax,Net Payable\n';
      const rows = salesInRange.map((s: any) =>
        `${s.id},${s.date.slice(0, 10)},${s.customer},${s.grossTotal.toFixed(2)},${s.discount.toFixed(2)},${s.tax.toFixed(2)},${s.netPayable.toFixed(2)}`
      ).join('\n');
      return header + rows;
    }
    case 'itemwise': {
      const map = new Map<string, { name: string; qty: number; revenue: number }>();
      salesInRange.forEach((s: any) => s.items.forEach((it: any) => {
        const ex = map.get(it.code) || { name: it.name, qty: 0, revenue: 0 };
        map.set(it.code, { name: ex.name, qty: ex.qty + it.qty, revenue: ex.revenue + it.qty * it.sellingPrice });
      }));
      const header = 'Item Code,Item Name,Qty Sold,Revenue\n';
      const rows = Array.from(map.entries()).map(([code, v]) => `${code},${v.name},${v.qty},${v.revenue.toFixed(2)}`).join('\n');
      return header + rows;
    }
    case 'partywise': {
      const accounts = partyFilter ? state.accounts.filter((a: any) => a.code === partyFilter) : state.accounts;
      const header = 'Code,Name,Type,GSTIN,City,Balance,BalType\n';
      const rows = accounts.map((a: any) => `${a.code},${a.name},${a.type},${a.gstin},${a.city},${a.balance},${a.balType}`).join('\n');
      return header + rows;
    }
    case 'stockval': {
      const items = catFilter ? state.items.filter((i: any) => i.category === catFilter) : state.items;
      const header = 'Code,Name,Category,Stock,Cost Price,MRP,Stock Value (Cost)\n';
      const rows = items.map((i: any) => `${i.code},${i.name},${i.category},${i.stock},${i.cost},${i.mrp},${(i.stock * i.cost).toFixed(2)}`).join('\n');
      return header + rows;
    }
    case 'topitem': {
      const map = new Map<string, { name: string; qty: number; revenue: number }>();
      salesInRange.forEach((s: any) => s.items.forEach((it: any) => {
        const ex = map.get(it.code) || { name: it.name, qty: 0, revenue: 0 };
        map.set(it.code, { name: ex.name, qty: ex.qty + it.qty, revenue: ex.revenue + it.qty * it.sellingPrice });
      }));
      const sorted = Array.from(map.entries()).sort((a, b) => b[1].qty - a[1].qty);
      const header = 'Rank,Item Code,Item Name,Qty Sold,Revenue\n';
      const rows = sorted.map(([code, v], i) => `${i + 1},${code},${v.name},${v.qty},${v.revenue.toFixed(2)}`).join('\n');
      return header + rows;
    }
    case 'outstanding': {
      const header = 'Code,Name,Type,Balance,BalType\n';
      const rows = state.accounts.filter((a: any) => a.balance > 0)
        .map((a: any) => `${a.code},${a.name},${a.type},${a.balance},${a.balType}`).join('\n');
      return header + rows;
    }
    default: {
      const r = reports.find(rp => rp.id === id);
      return `Report Name,Description,Type\n${r?.label},${r?.desc},${r?.type}`;
    }
  }
}

export const Reports: React.FC = () => {
  const { state, showToast } = useApp();
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<string | null>(null);
  const [fromDate, setFromDate] = useState('2026-01-01');
  const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);
  const [partyFilter, setPartyFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');

  const types = ['All', ...Array.from(new Set(reports.map(r => r.type)))];

  const downloadCSV = (id: string) => {
    const csv = buildCSV(id, state, fromDate, toDate, partyFilter, catFilter);
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    link.download = `${id}_report_${fromDate}_to_${toDate}.csv`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    showToast('CSV report downloaded.', 'success');
  };

  const printReport = (id: string) => {
    const csv = buildCSV(id, state, fromDate, toDate, partyFilter, catFilter);
    const lines = csv.split('\n');
    const html = `<html><head><title>Report</title><style>table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:4px 8px;text-align:left}th{background:#f0f0f0}@media print{button{display:none}}</style></head><body>
      <h3>${reports.find(r => r.id === id)?.label} (${fromDate} to ${toDate})</h3>
      <table>${lines.map((l, i) => `<tr>${l.split(',').map(c => i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`).join('')}</tr>`).join('')}</table>
      <button onclick="window.print()">Print</button></body></html>`;
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); }
    showToast('Print preview opened.', 'info');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>
      <div style={{ display: 'flex', flex: 1, gap: '8px', overflow: 'hidden', minHeight: 0 }}>

        {/* Report List */}
        <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div className="system-header" style={{ justifyContent: 'space-between', flexShrink: 0 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><BarChart2 size={15} /> Downloadable Reports Center</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {types.map(t => (
                <button key={t} onClick={() => setFilter(t)} className="btn" style={{ fontSize: 11, height: 24, padding: '0 8px', background: filter === t ? 'var(--primary)' : undefined, color: filter === t ? 'white' : undefined }}>{t}</button>
              ))}
            </div>
          </div>
          <div style={{ flex: 1, overflow: 'auto' }}>
            <table className="data-table">
              <thead><tr>
                <th>Report Name</th>
                <th>Description</th>
                <th style={{ width: 90, textAlign: 'center' }}>Category</th>
                <th style={{ width: 140, textAlign: 'center' }}>Actions</th>
              </tr></thead>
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
                        <button className="btn" style={{ fontSize: 11, height: 22, padding: '0 8px', gap: 3 }} onClick={e => { e.stopPropagation(); downloadCSV(r.id); }}>
                          <FileDown size={11} /> CSV
                        </button>
                        <button className="btn btn-primary" style={{ fontSize: 11, height: 22, padding: '0 8px', gap: 3 }} onClick={e => { e.stopPropagation(); printReport(r.id); }}>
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

        {/* Filter Pane */}
        <div className="system-panel" style={{ width: 260, display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0 }}>
          <div className="system-header"><Filter size={14} /> Report Filters</div>
          <div style={{ flex: 1, overflow: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>From Date</label>
              <input type="date" className="input" value={fromDate} onChange={e => setFromDate(e.target.value)} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>To Date</label>
              <input type="date" className="input" value={toDate} onChange={e => setToDate(e.target.value)} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Party / Account</label>
              <select className="input" value={partyFilter} onChange={e => setPartyFilter(e.target.value)}>
                <option value="">All Parties</option>
                {state.accounts.map(a => <option key={a.code} value={a.code}>{a.name}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Category</label>
              <select className="input" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
                <option value="">All Categories</option>
                {state.categories.map(c => <option key={c} value={c}>{c}</option>)}
                {Array.from(new Set(state.items.map(i => i.category))).filter(c => !state.categories.includes(c)).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Format</label>
              <select className="input"><option>Summary</option><option>Detailed</option><option>Tax-wise</option></select>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 8, gap: 6 }} onClick={() => {
              if (selected) printReport(selected);
              else showToast('Click a report row first, then Generate.', 'warning');
            }}>
              <FileDown size={14} /> Generate Report
            </button>
            <button className="btn" style={{ width: '100%', gap: 6 }} onClick={() => {
              if (selected) downloadCSV(selected);
              else showToast('Click a report row first, then Download.', 'warning');
            }}>
              <FileDown size={14} /> Download CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
