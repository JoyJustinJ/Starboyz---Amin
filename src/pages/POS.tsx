import React, { useState } from 'react';
import { Search, Plus, Trash2, Printer, CheckCircle, X, CreditCard, Banknote, Percent, IndianRupee } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const POS: React.FC = () => {
  const { state, dispatch, activeScheme, subTotal, schemeDiscount, manualDiscountAmt, taxableAmt, totalTax, netPayable, showToast } = useApp();
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { items, cart, manualDiscount } = state;

  const filteredItems = items.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()) || i.code.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleManualDiscountChange = (val: string) => {
    dispatch({ type: 'SET_MANUAL_DISCOUNT', payload: { ...manualDiscount, value: parseFloat(val) || 0 } });
  };

  const handleManualDiscountMode = (mode: 'pct' | 'rs') => {
    dispatch({ type: 'SET_MANUAL_DISCOUNT', payload: { mode, value: 0 } });
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setShowPrintModal(true);
  };

  const handleCompleteSale = () => {
    dispatch({
      type: 'RECORD_SALE',
      payload: {
        id: `INV-26-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString(),
        customer: customerName,
        items: [...cart],
        grossTotal: subTotal,
        discount: schemeDiscount + manualDiscountAmt,
        tax: totalTax,
        netPayable
      }
    });
    setShowPrintModal(false);
    showToast('Bill Generated Successfully! Stock updated.', 'success');
  };

  const fmt = (n: number) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div style={{ display: 'flex', height: '100%', gap: '8px', padding: '8px', overflow: 'hidden', position: 'relative' }}>
      
      {/* ── Left: Item search & grid ─────────────────────────────────── */}
      <div className="system-panel" style={{ flex: 2, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div className="system-header" style={{ justifyContent: 'space-between', flexShrink: 0 }}>
          <span>Billing – Item Selection</span>
          <div style={{ position: 'relative' }}>
            <Search style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={13} />
            <input type="text" placeholder="F3 to Search Items..." className="input" style={{ paddingLeft: 28, width: 240, height: 26, fontSize: 12 }} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </div>

        <div style={{ flex: 1, overflow: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 64 }}>Code</th>
                <th>Item Name</th>
                <th style={{ width: 90 }}>Category</th>
                <th style={{ width: 60, textAlign: 'right' }}>Stock</th>
                <th style={{ width: 90, textAlign: 'right' }}>MRP (₹)</th>
                <th style={{ width: 80, textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map(r => (
                <tr key={r.code}>
                  <td style={{ color: 'var(--text-muted)', fontSize: 11 }}>{r.code}</td>
                  <td style={{ fontWeight: 500 }}>{r.name}</td>
                  <td>{r.category}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: r.stock > r.reorder ? 'var(--success)' : 'var(--warning)' }}>{r.stock}</td>
                  <td style={{ textAlign: 'right' }}>{r.sellingPrice.toLocaleString()}</td>
                  <td style={{ textAlign: 'center' }}>
                    <button className="btn btn-primary" style={{ height: 22, fontSize: 11, padding: '0 8px', margin: 'auto', display: 'flex', alignItems: 'center', gap: 3 }} onClick={() => dispatch({ type: 'ADD_TO_CART', payload: r })}>
                      <Plus size={11} /> Add
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Right: Bill Generator ─────────────────────────────────────── */}
      <div className="system-panel" style={{ flex: '0 0 360px', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg-toolbar)' }}>
        <div className="system-header" style={{ background: 'var(--bg-surface)', justifyContent: 'space-between', flexShrink: 0 }}>
          <span>Current Bill Generator</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>Bill #: INV-Draft</span>
        </div>

        <div style={{ padding: '6px 8px', borderBottom: '1px solid var(--border)', background: 'white', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <input type="text" placeholder="Customer Mobile (F4)" className="input" style={{ fontSize: 12 }} value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
          <input type="text" placeholder="Customer Name" className="input" style={{ fontSize: 12 }} value={customerName} onChange={e => setCustomerName(e.target.value)} />
        </div>

        <div style={{ flex: 1, overflow: 'auto', background: 'white', borderBottom: '1px solid var(--border)', minHeight: 0 }}>
          <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
            <thead style={{ background: 'var(--bg-toolbar)', position: 'sticky', top: 0 }}>
              <tr>
                <th style={{ padding: '4px 8px', textAlign: 'left', fontWeight: 600, borderBottom: '1px solid var(--border)' }}>Item</th>
                <th style={{ padding: '4px 4px', textAlign: 'center', fontWeight: 600, width: 60, borderBottom: '1px solid var(--border)' }}>Qty</th>
                <th style={{ padding: '4px 8px', textAlign: 'right', fontWeight: 600, width: 80, borderBottom: '1px solid var(--border)' }}>Amt</th>
                <th style={{ padding: '4px 4px', width: 24, borderBottom: '1px solid var(--border)' }}></th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item, i) => (
                <tr key={item.code} style={{ borderBottom: '1px solid var(--bg-surface-hover)' }}>
                  <td style={{ padding: '6px 8px' }}>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>HSN: {item.hsn} | GST: {item.gst}%</div>
                  </td>
                  <td style={{ padding: '6px 4px' }}>
                    <input type="number" className="input" style={{ textAlign: 'center', padding: '2px 4px', fontSize: 12, height: 26 }} value={item.qty} onChange={(e) => dispatch({ type: 'UPDATE_CART_QTY', payload: { code: item.code, qty: parseInt(e.target.value) || 1 } })} />
                  </td>
                  <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 600 }}>{fmt(item.qty * item.sellingPrice)}</td>
                  <td style={{ padding: '6px 4px', textAlign: 'center' }}>
                    <button style={{ color: 'var(--danger)', padding: 2, border: 'none', background: 'transparent', cursor: 'pointer' }} onClick={() => dispatch({ type: 'REMOVE_FROM_CART', payload: item.code })}>
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ background: '#fffde7', borderBottom: '1px solid #f0c040', borderTop: '1px solid #f0c040', padding: '8px 10px', flexShrink: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#7a5f00', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
            <span>✂ Manual Discount</span>
            <span style={{ fontSize: 9, fontWeight: 600, color: '#a07800', background: '#fff3b0', padding: '1px 6px', borderRadius: 10, border: '1px solid #e8c800' }}>Applied after Scheme Discount</span>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <div style={{ display: 'flex', border: '1px solid var(--border-dark)', borderRadius: 3, overflow: 'hidden', flexShrink: 0 }}>
              <button onClick={() => handleManualDiscountMode('pct')} style={{ padding: '0 10px', height: 28, fontSize: 12, fontWeight: 700, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3, background: manualDiscount.mode === 'pct' ? 'var(--primary)' : 'white', color: manualDiscount.mode === 'pct' ? 'white' : 'var(--text-muted)' }}><Percent size={12} /> %</button>
              <button onClick={() => handleManualDiscountMode('rs')} style={{ padding: '0 10px', height: 28, fontSize: 12, fontWeight: 700, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3, background: manualDiscount.mode === 'rs' ? 'var(--primary)' : 'white', color: manualDiscount.mode === 'rs' ? 'white' : 'var(--text-muted)', borderLeft: '1px solid var(--border-dark)' }}><IndianRupee size={12} /> ₹</button>
            </div>
            <div style={{ position: 'relative', flex: 1 }}>
              <span style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, pointerEvents: 'none' }}>{manualDiscount.mode === 'pct' ? '%' : '₹'}</span>
              <input type="number" min={0} max={manualDiscount.mode === 'pct' ? 100 : subTotal} step={manualDiscount.mode === 'pct' ? 0.5 : 1} value={manualDiscount.value || ''} onChange={e => handleManualDiscountChange(e.target.value)} placeholder={manualDiscount.mode === 'pct' ? 'e.g. 5' : 'e.g. 500'} className="input" style={{ paddingLeft: 24, height: 28, fontSize: 13, fontWeight: 700, width: '100%' }} />
            </div>
            {manualDiscountAmt > 0 && (
              <div style={{ flexShrink: 0, background: 'var(--danger)', color: 'white', fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 3, whiteSpace: 'nowrap' }}>- ₹{fmt(manualDiscountAmt)}</div>
            )}
            {manualDiscount.value > 0 && (
              <button onClick={() => handleManualDiscountChange('0')} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}><X size={13} /></button>
            )}
          </div>
          {manualDiscount.mode === 'pct' && manualDiscount.value > 10 && (
            <div style={{ marginTop: 5, fontSize: 10, color: 'var(--warning)', fontWeight: 600, display: 'flex', gap: 4, alignItems: 'center' }}>⚠ Discount &gt; 10% — Manager approval required per policy.</div>
          )}
        </div>

        <div style={{ padding: '8px 10px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Row label="Sub Total (Basic)" val={`₹ ${fmt(subTotal)}`} />
          <Row label="Scheme Discount (-)" val={`- ₹ ${fmt(schemeDiscount)}`} color="var(--danger)" badge={activeScheme ? activeScheme.name : undefined} />
          {manualDiscountAmt > 0 && (
             <Row label={`Manual Discount (-) [${manualDiscount.mode === 'pct' ? manualDiscount.value + '%' : '₹' + fmt(manualDiscount.value)}]`} val={`- ₹ ${fmt(manualDiscountAmt)}`} color="var(--danger)" badge="Manual" badgeColor="#d93025" />
          )}
          <Row label="Taxable Amount" val={`₹ ${fmt(taxableAmt)}`} sep />
          <Row label="CGST/SGST (+)" val={`+ ₹ ${fmt(totalTax)}`} muted />
        </div>

        <div style={{ padding: '8px 10px', background: 'white', flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Net Payable</span>
            <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--success)', fontVariantNumeric: 'tabular-nums' }}>₹ {netPayable.toLocaleString('en-IN')}.00</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 6 }}>
            <button className="btn" style={{ justifyContent: 'center', gap: 6, padding: '6px 0', color: 'var(--primary)', fontWeight: 700, background: 'var(--primary-light)', height: 'auto' }} onClick={handleCheckout} disabled={cart.length === 0}><Banknote size={15} /> Cash (F8)</button>
            <button className="btn" style={{ justifyContent: 'center', gap: 6, padding: '6px 0', fontWeight: 700, height: 'auto' }} onClick={handleCheckout} disabled={cart.length === 0}><CreditCard size={15} /> Card/UPI (F9)</button>
          </div>
          <button className="btn btn-primary" style={{ width: '100%', padding: '8px 0', height: 'auto', fontSize: 13, fontWeight: 700, justifyContent: 'center', gap: 6 }} onClick={handleCheckout} disabled={cart.length === 0}><CheckCircle size={15} /> Generate &amp; Print Bill (F10)</button>
        </div>
      </div>

      {showPrintModal && (
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ background: 'var(--bg-surface)', width: '100%', maxWidth: 640, height: '90%', borderRadius: 6, boxShadow: 'var(--shadow-md)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="system-header" style={{ background: '#f0f4f8', justifyContent: 'space-between', flexShrink: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Printer size={15} /> Print Preview – Tax Invoice</span>
              <button className="btn-icon" onClick={() => setShowPrintModal(false)}><X size={15} /></button>
            </div>
            <div style={{ flex: 1, overflow: 'auto', background: '#e8eaed', padding: 32, display: 'flex', justifyContent: 'center' }}>
               <div style={{ background: 'white', width: 500, minHeight: 700, boxShadow: 'var(--shadow-sm)', padding: 32, fontSize: 12, fontFamily: 'monospace', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ textAlign: 'center', borderBottom: '2px solid black', paddingBottom: 16, marginBottom: 16 }}>
                    <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>MASTER ASSIST RETAIL</div>
                    <div>123 Business Avenue, City Center – 400001</div>
                    <div>GSTIN: 27AAAAA0000A1Z5 | Ph: +91 80000 00000</div>
                    <div style={{ marginTop: 12, display: 'inline-block', border: '1px solid black', padding: '4px 20px', fontWeight: 700, fontSize: 15 }}>TAX INVOICE</div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                    <div><b>Bill No:</b> INV-26-0045<br /><b>Date:</b> {new Date().toLocaleString()}</div>
                    <div style={{ textAlign: 'right' }}><b>Customer:</b> {customerName}<br /><b>Mobile:</b> {customerPhone}</div>
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
                    <thead>
                      <tr style={{ borderTop: '2px solid black', borderBottom: '1px solid black' }}>
                        <td style={{ padding: '6px 0' }}><b>Description</b></td>
                        <td style={{ textAlign: 'center' }}><b>HSN</b></td>
                        <td style={{ textAlign: 'center' }}><b>Qty</b></td>
                        <td style={{ textAlign: 'right' }}><b>Rate</b></td>
                        <td style={{ textAlign: 'right' }}><b>Amount</b></td>
                      </tr>
                    </thead>
                    <tbody>
                      {cart.map((item, i) => (
                        <tr key={i}><td style={{ padding: '4px 0' }}>{item.name}</td><td style={{ textAlign: 'center', color: '#666' }}>{item.hsn}</td><td style={{ textAlign: 'center' }}>{item.qty}</td><td style={{ textAlign: 'right' }}>{fmt(item.sellingPrice)}</td><td style={{ textAlign: 'right' }}>{fmt(item.qty * item.sellingPrice)}</td></tr>
                      ))}
                    </tbody>
                  </table>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 260, alignSelf: 'flex-end', borderTop: '1px solid black', paddingTop: 8 }}>
                    {[
                      { l: 'Sub Total',              v: fmt(subTotal),              red: false },
                      { l: 'Scheme Discount',        v: `- ${fmt(schemeDiscount)}`, red: true  },
                      ...(manualDiscountAmt > 0 ? [{ l: 'Manual Discount', v: `- ${fmt(manualDiscountAmt)}`, red: true }] : []),
                      { l: 'Taxable Value',           v: fmt(taxableAmt),            red: false },
                      { l: 'Tax (GST)',               v: `+ ${fmt(totalTax)}`,       red: false },
                    ].map((r, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', color: r.red ? 'red' : 'inherit' }}>
                        <span>{r.l}</span><span>{r.v}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 14, borderTop: '2px solid black', paddingTop: 6, marginTop: 4 }}>
                      <span>NET AMOUNT:</span><span>₹ {netPayable.toLocaleString('en-IN')}.00</span>
                    </div>
                  </div>
                  <div style={{ marginTop: 'auto', paddingTop: 24, textAlign: 'center', color: '#666', fontSize: 10, borderTop: '1px solid #ccc' }}>
                    <div>Goods once sold will not be taken back. Subject to local jurisdiction.</div>
                    <div style={{ fontWeight: 700, marginTop: 4 }}>Thank you! | Powered by MASTER ASSIST</div>
                  </div>
               </div>
            </div>
            <div style={{ background: 'white', padding: '10px 16px', borderTop: '1px solid var(--border-dark)', display: 'flex', justifyContent: 'flex-end', gap: 8, flexShrink: 0 }}>
              <button className="btn" onClick={() => setShowPrintModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ gap: 6 }} onClick={handleCompleteSale}><Printer size={14} /> Confirm & Print</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Row: React.FC<{ label: string; val: string; color?: string; muted?: boolean; sep?: boolean; badge?: string; badgeColor?: string; }> = ({ label, val, color, muted, sep, badge, badgeColor }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, paddingTop: sep ? 6 : 0, borderTop: sep ? '1px dashed var(--border)' : 'none' }}>
    <span style={{ color: color ? color : muted ? 'var(--text-muted)' : 'var(--text-muted)', fontWeight: 500, display: 'flex', gap: 5, alignItems: 'center' }}>
      {label}
      {badge && <span style={{ fontSize: 9, fontWeight: 700, background: badgeColor ?? 'var(--primary)', color: 'white', padding: '1px 5px', borderRadius: 3 }}>{badge}</span>}
    </span>
    <span style={{ fontWeight: 600, color: color ?? (muted ? 'var(--text-muted)' : 'var(--text-main)') }}>{val}</span>
  </div>
);
