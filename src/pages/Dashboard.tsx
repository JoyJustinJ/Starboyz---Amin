import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';
import { useApp } from '../context/AppContext';

export const Dashboard: React.FC = () => {
  const { state, showToast } = useApp();
  const today = new Date().toISOString().split('T')[0];
  const monthStart = today.slice(0, 7) + '-01';
  const [fromInput, setFromInput] = useState(monthStart);
  const [toInput, setToInput]   = useState(today);
  const [from, setFrom] = useState(monthStart);
  const [to, setTo]     = useState(today);

  // Dynamic calculations — filtered by date range
  const filteredSales = state.sales.filter(s => s.date.slice(0, 10) >= from && s.date.slice(0, 10) <= to);
  const totalGrossSales = filteredSales.reduce((sum, s) => sum + s.grossTotal, 0);
  const totalNetSales   = filteredSales.reduce((sum, s) => sum + s.netPayable, 0);
  const creditDues      = state.accounts.filter(a => a.type === 'Customer').reduce((sum, a) => sum + a.balance, 0);

  const salesData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(to);
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const daySales = filteredSales.filter(s => s.date.startsWith(dateStr)).reduce((sum, s) => sum + s.netPayable, 0);
    const dayPurchases = state.stockEntries.filter(s => s.date.startsWith(dateStr) && s.txType.includes('Purchase')).reduce((sum, s) => {
      const item = state.items.find(i => i.code === s.itemCode);
      return sum + (s.qty * (item?.cost || 0));
    }, 0);
    return {
      name: d.toLocaleDateString('en-US', { weekday: 'short' }),
      sales: daySales,
      purchase: dayPurchases,
    };
  });
  
  // Top selling items — filtered by date range
  const itemSales = new Map<string, { qty: number, revenue: number }>();
  filteredSales.forEach(sale => {
    sale.items.forEach(item => {
      const existing = itemSales.get(item.code) || { qty: 0, revenue: 0 };
      itemSales.set(item.code, {
        qty: existing.qty + item.qty,
        revenue: existing.revenue + (item.qty * item.sellingPrice)
      });
    });
  });

  const topSelling = state.items.map(i => {
    const s = itemSales.get(i.code);
    return { id: i.code, name: i.name, category: i.category, qty: s ? s.qty : 0, revenue: s ? s.revenue : 0 };
  }).filter(i => i.qty > 0).sort((a, b) => b.qty - a.qty).slice(0, 6);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', padding: '8px', gap: '8px' }}>

      {/* Top filter bar */}
      <div className="system-panel" style={{ flexShrink: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px' }}>
        <h1 style={{ fontSize: '13px', fontWeight: 700 }}>System Dashboard</h1>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <input type="date" className="input" style={{ width: 130 }} value={fromInput} onChange={e => setFromInput(e.target.value)} />
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>to</span>
          <input type="date" className="input" style={{ width: 130 }} value={toInput}   onChange={e => setToInput(e.target.value)} />
          <button className="btn btn-primary" onClick={() => { setFrom(fromInput); setTo(toInput); showToast(`Dashboard loaded: ${fromInput} → ${toInput}`, 'success'); }}>Load</button>
        </div>
      </div>

      {/* KPI cards – single horizontal row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', flexShrink: 0 }}>
        {[
          { title: 'Gross Sales',       val: `₹ ${totalGrossSales.toLocaleString('en-IN')}.00`,   sub: 'Total Value',  alert: false },
          { title: 'Net Sales',         val: `₹ ${totalNetSales.toLocaleString('en-IN')}.00`,     sub: 'After Discount & Tax',   alert: false },
          { title: 'Total Collections', val: `₹ 0.00`,   sub: 'Cash / UPI / Bank', alert: false },
          { title: 'Credit Dues',       val: `₹ ${creditDues.toLocaleString('en-IN')}.00`, sub: 'Customer Balances', alert: creditDues > 0  },
        ].map((c, i) => (
          <div key={i} className="system-panel" style={{ padding: '10px 12px', gap: '4px' }}>
            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{c.title}</span>
            <span style={{ fontSize: '18px', fontWeight: 700, lineHeight: 1.2, color: c.alert ? 'var(--danger)' : 'var(--primary)' }}>{c.val}</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{c.sub}</span>
          </div>
        ))}
      </div>

      {/* Chart + Table – fills all remaining height */}
      <div style={{ display: 'flex', flex: 1, gap: '8px', minHeight: 0 }}>

        {/* Bar chart */}
        <div className="system-panel" style={{ flex: 2, minWidth: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div className="system-header">Weekly Performance (Sales vs Purchase)</div>
          <div style={{ flex: 1, padding: '8px', minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData} margin={{ top: 5, right: 8, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#5f6368', fontSize: 11 }} dy={5} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#5f6368', fontSize: 11 }} />
                <RechartsTooltip cursor={{ fill: '#f1f3f4' }} contentStyle={{ fontSize: '12px' }} />
                <Bar dataKey="sales"    name="Sales"     fill="#1a73e8" maxBarSize={30} />
                <Bar dataKey="purchase" name="Purchases" fill="#5f6368" maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top selling table */}
        <div className="system-panel" style={{ flex: 1, minWidth: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div className="system-header">Top Selling Items (Qty)</div>
          <div style={{ flex: 1, overflow: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item Code</th>
                  <th>Item Name</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Value (₹)</th>
                </tr>
              </thead>
              <tbody>
                {topSelling.map(item => (
                  <tr key={item.id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{item.id}</td>
                    <td style={{ fontWeight: 500 }}>{item.name}</td>
                    <td className="text-right">{item.qty}</td>
                    <td className="text-right" style={{ fontWeight: 600 }}>{item.revenue.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};
