import React, { useState } from 'react';
import { Save, Trash2, FileText, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PurchaseEntry: React.FC = () => {
  const { state, dispatch } = useApp();
  const [supplier, setSupplier] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [rows, setRows] = useState([{ itemCode: '', itemName: '', hsn: '', batch: '', qty: 0, rate: 0, disc: 0, gst: 0 }]);
  const [freight, setFreight] = useState(0);

  const handleAddRow = () => {
    setRows([...rows, { itemCode: '', itemName: '', hsn: '', batch: '', qty: 0, rate: 0, disc: 0, gst: 0 }]);
  };

  const handleRemoveRow = (index: number) => {
    setRows(rows.filter((_, i) => i !== index));
  };

  const updateRow = (index: number, field: string, value: any) => {
    const newRows = [...rows];
    newRows[index] = { ...newRows[index], [field]: value };
    
    // Auto-fill item details if itemCode is entered (simplified)
    if (field === 'itemCode') {
      const item = state.items.find(i => i.code === value);
      if (item) {
        newRows[index].itemName = item.name;
        newRows[index].hsn = item.hsn;
        newRows[index].gst = item.gst;
        newRows[index].rate = item.cost || item.sellingPrice || 0;
      }
    }
    setRows(newRows);
  };

  const calculateTotals = () => {
    let grossTotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;

    rows.forEach(r => {
      const rowGross = r.qty * r.rate;
      const rowDisc = rowGross * (r.disc / 100);
      const rowTaxable = rowGross - rowDisc;
      const rowTax = rowTaxable * (r.gst / 100);
      
      grossTotal += rowGross;
      totalDiscount += rowDisc;
      totalTax += rowTax;
    });

    return { grossTotal, totalDiscount, totalTax, netTotal: grossTotal - totalDiscount + totalTax + freight };
  };

  const totals = calculateTotals();

  const handleSave = () => {
    if (!supplier || !invoiceNo) return alert('Please enter Supplier and Invoice No.');
    if (rows.length === 0 || rows.every(r => r.qty === 0)) return alert('Please add at least one valid item with quantity.');

    // Save stock entries
    rows.forEach(row => {
      if (row.qty > 0 && row.itemCode) {
        dispatch({ 
          type: 'POST_STOCK_ENTRY', 
          payload: { 
            id: `STK-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`, 
            itemCode: row.itemCode, 
            itemName: row.itemName, 
            txType: 'Debit (Stock In / Purchase)', 
            qty: row.qty, 
            reason: `Purchase Invoice: ${invoiceNo}`, 
            date: invoiceDate 
          }
        });
        
        // Ensure item exists
        if (!state.items.find(i => i.code === row.itemCode)) {
           dispatch({
             type: 'ADD_ITEM',
             payload: {
               code: row.itemCode,
               name: row.itemName || `Item ${row.itemCode}`,
               category: 'General',
               unit: 'PCS',
               hsn: row.hsn,
               gst: row.gst,
               stock: 0, // Will be updated by POST_STOCK_ENTRY logic
               reorder: 5,
               mrp: row.rate * 1.5,
               cost: row.rate,
               sellingPrice: row.rate * 1.5
             }
           });
        }
      }
    });
    
    alert('Invoice saved successfully! Stock updated.');
    setInvoiceNo('');
    setRows([{ itemCode: '', itemName: '', hsn: '', batch: '', qty: 0, rate: 0, disc: 0, gst: 0 }]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>
      <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
        <div className="system-header bg-[#f0f4f8]">
          <div className="flex items-center gap-2">
            <FileText size={16} className="text-primary"/> 
            <span>Purchase Invoice Entry</span>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-primary" onClick={handleSave}><Save size={14}/> Save Invoice</button>
          </div>
        </div>

        {/* Top Header Form */}
        <div className="bg-white p-3 border-b border-border-dark grid grid-cols-4 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold">Supplier / Vendor <span className="text-danger">*</span></label>
            <select className="input font-semibold text-primary" value={supplier} onChange={e => setSupplier(e.target.value)}>
              <option value="">Select Supplier...</option>
              {state.accounts.filter(a => a.type === 'Supplier').map(sup => (
                <option key={sup.code} value={sup.code}>{sup.name}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold">Invoice No <span className="text-danger">*</span></label>
            <input type="text" className="input" placeholder="e.g. INV-2026-901" value={invoiceNo} onChange={e => setInvoiceNo(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold">Invoice Date <span className="text-danger">*</span></label>
            <div className="relative">
              <input type="date" className="input w-full" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold">GRN No.</label>
            <input type="text" className="input bg-bg-surface-hover" placeholder="Auto-generated" disabled />
          </div>
        </div>

        {/* Data Grid */}
        <div className="data-table-container flex-1 border-none relative">
          <table className="data-table relative">
            <thead>
              <tr>
                <th className="w-10 text-center">#</th>
                <th className="w-24">Item Code</th>
                <th className="w-48">Item Name</th>
                <th className="w-20">HSN</th>
                <th className="w-20 text-right">Batch</th>
                <th className="w-20 text-right">Qty</th>
                <th className="w-24 text-right">Pur. Rate</th>
                <th className="w-20 text-right">Disc %</th>
                <th className="w-20 text-right">GST %</th>
                <th className="w-32 text-right">Net Amount</th>
                <th className="w-10 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const rowNet = (row.qty * row.rate) * (1 - row.disc/100) * (1 + row.gst/100);
                return (
                  <tr key={index}>
                    <td className="text-center text-muted">{index + 1}</td>
                    <td>
                      <input type="text" className="input h-6 text-xs w-full" value={row.itemCode} onChange={e => updateRow(index, 'itemCode', e.target.value)} placeholder="Code" />
                    </td>
                    <td>
                      <input type="text" className="input h-6 text-xs w-full" value={row.itemName} onChange={e => updateRow(index, 'itemName', e.target.value)} placeholder="Name" />
                    </td>
                    <td><input type="text" className="input h-6 text-xs w-full" value={row.hsn} onChange={e => updateRow(index, 'hsn', e.target.value)} /></td>
                    <td><input type="text" className="input h-6 text-xs w-full text-right" value={row.batch} onChange={e => updateRow(index, 'batch', e.target.value)} /></td>
                    <td><input type="number" className="input h-6 text-xs w-full text-right" value={row.qty || ''} onChange={e => updateRow(index, 'qty', Number(e.target.value))} /></td>
                    <td><input type="number" className="input h-6 text-xs w-full text-right" value={row.rate || ''} onChange={e => updateRow(index, 'rate', Number(e.target.value))} /></td>
                    <td><input type="number" className="input h-6 text-xs w-full text-right" value={row.disc || ''} onChange={e => updateRow(index, 'disc', Number(e.target.value))} /></td>
                    <td>
                      <select className="input h-6 text-xs w-full text-right" value={row.gst} onChange={e => updateRow(index, 'gst', Number(e.target.value))}>
                        <option value={0}>0%</option>
                        <option value={5}>5%</option>
                        <option value={12}>12%</option>
                        <option value={18}>18%</option>
                        <option value={28}>28%</option>
                      </select>
                    </td>
                    <td className="text-right font-bold bg-bg-surface-hover">₹ {rowNet.toFixed(2)}</td>
                    <td className="text-center">
                      <button className="btn-icon text-danger mx-auto h-6 w-6" onClick={() => handleRemoveRow(index)}><Trash2 size={12}/></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <button className="btn mt-2 ml-2" onClick={handleAddRow}><Plus size={14} /> Add Row</button>
        </div>

        {/* Footer Totals */}
        <div className="bg-white p-3 border-t border-border-dark flex gap-4">
          <div className="flex-1 flex flex-col gap-2">
            <label className="text-xs font-semibold">Terms & Conditions</label>
            <textarea className="input h-20 resize-none text-xs" placeholder="Payment due in 30 days..."></textarea>
          </div>
          <div className="w-80 flex flex-col justify-end gap-1 text-sm border border-border rounded p-2 bg-[#f8f9fa]">
            <div className="flex justify-between"><span>Gross Total:</span> <span className="font-semibold">₹ {totals.grossTotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-danger"><span>Item Discount:</span> <span>- ₹ {totals.totalDiscount.toFixed(2)}</span></div>
            <div className="flex justify-between text-muted"><span>Tax (CGST + SGST):</span> <span>₹ {totals.totalTax.toFixed(2)}</span></div>
            <div className="flex justify-between items-center">
                <span>Freight / Other:</span> 
                <span><input type="number" className="input w-24 h-6 text-right text-xs" value={freight || ''} onChange={e => setFreight(Number(e.target.value))} /></span>
            </div>
            <div className="flex justify-between text-lg font-bold text-primary mt-1 pt-1 border-t border-border-dark">
              <span>Invoice Total:</span>
              <span>₹ {totals.netTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
