import React, { useState, useEffect, useRef, useCallback } from 'react';
import JsBarcode from 'jsbarcode';
import {
  Barcode, Printer, Package, AlertTriangle, CheckCircle,
  RefreshCw, Search, ChevronDown, FileDown, X, Info
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Item } from '../context/AppContext';

// ─── Single barcode label component ─────────────────────────────────────────
const BarcodeLabel: React.FC<{ item: Item; labelIndex: number }> = ({ item, labelIndex }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    try {
      JsBarcode(svgRef.current, item.code, {
        format: 'CODE128',
        width: 2,
        height: 50,
        displayValue: true,
        fontSize: 11,
        margin: 4,
        textMargin: 3,
        font: 'Inter, sans-serif',
      });
    } catch {
      // invalid code — silently ignore
    }
  }, [item.code]);

  return (
    <div
      className="barcode-label"
      style={{
        width: 200,
        border: '1px solid #333',
        borderRadius: 4,
        padding: '8px 8px 6px',
        background: 'white',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        pageBreakInside: 'avoid',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      }}
    >
      <div style={{ fontSize: 10, fontWeight: 700, color: '#000', textAlign: 'center', lineHeight: 1.2, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {item.name}
      </div>
      <svg ref={svgRef} style={{ maxWidth: '100%' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 9, color: '#555', marginTop: 2 }}>
        <span>MRP: <strong>₹{item.mrp.toLocaleString('en-IN')}</strong></span>
        <span style={{ color: '#888' }}>#{labelIndex + 1}</span>
      </div>
    </div>
  );
};

// ─── Main Page ───────────────────────────────────────────────────────────────
export const BarcodeGenerator: React.FC = () => {
  const { state, dispatch, showToast } = useApp();

  const [selectedCode, setSelectedCode] = useState('');
  const [labelQty, setLabelQty] = useState(1);
  const [generated, setGenerated] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [historyLog, setHistoryLog] = useState<Array<{
    id: string; itemCode: string; itemName: string; qty: number; date: string; printTime: string;
  }>>(() => {
    try { return JSON.parse(localStorage.getItem('barcode_history') || '[]'); } catch { return []; }
  });

  const selectedItem = state.items.find(i => i.code === selectedCode) ?? null;

  const filteredItems = state.items.filter(i =>
    !searchTerm ||
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleGenerate = () => {
    if (!selectedItem) return showToast('Please select an item first.', 'warning');
    if (labelQty < 1) return showToast('Quantity must be at least 1.', 'error');
    if (labelQty > selectedItem.stock) {
      return showToast(`Only ${selectedItem.stock} units in stock. Cannot generate more labels than available stock.`, 'error');
    }

    // Deduct stock via POST_STOCK_ENTRY (Credit = Stock Out)
    const entryId = `BAR-${Date.now()}`;
    dispatch({
      type: 'POST_STOCK_ENTRY',
      payload: {
        id: entryId,
        itemCode: selectedItem.code,
        itemName: selectedItem.name,
        txType: 'Credit (Stock Out / Return)',
        qty: labelQty,
        reason: `Barcode Label Generation – ${labelQty} label(s) printed`,
        date: new Date().toISOString().split('T')[0],
      },
    });

    // Log to history
    const logEntry = {
      id: entryId,
      itemCode: selectedItem.code,
      itemName: selectedItem.name,
      qty: labelQty,
      date: new Date().toISOString().split('T')[0],
      printTime: new Date().toLocaleTimeString('en-IN'),
    };
    const newHistory = [logEntry, ...historyLog].slice(0, 100);
    setHistoryLog(newHistory);
    localStorage.setItem('barcode_history', JSON.stringify(newHistory));

    setGenerated(true);
    showToast(`${labelQty} barcode label(s) generated. Stock reduced by ${labelQty} units.`, 'success');
  };

  const handlePrint = () => {
    window.print();
    showToast('Print dialog opened.', 'info');
  };

  const clearGenerated = () => {
    setGenerated(false);
  };

  const exportHistory = () => {
    const csv = 'Entry ID,Item Code,Item Name,Qty,Date,Time\n' +
      historyLog.map(h => `${h.id},${h.itemCode},${h.itemName},${h.qty},${h.date},${h.printTime}`).join('\n');
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    link.download = 'barcode_generation_log.csv';
    link.click();
    showToast('Barcode log exported.', 'success');
  };

  // Label array for rendering
  const labels = selectedItem ? Array.from({ length: labelQty }, (_, i) => i) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>

      {/* ── Print styles injected into head ────────────────────────────── */}
      <style>{`
        @media print {
          body > *:not(#barcode-print-root) { display: none !important; }
          #barcode-print-root { display: flex !important; }
          .no-print { display: none !important; }
          .barcode-label { break-inside: avoid; }
        }
      `}</style>

      <div style={{ display: 'flex', flex: 1, gap: '8px', overflow: 'hidden', minHeight: 0 }}>

        {/* ── Left: Controls ──────────────────────────────────────────── */}
        <div className="system-panel no-print" style={{ width: 280, flexShrink: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div className="system-header" style={{ gap: 6 }}>
            <Barcode size={14} style={{ color: 'var(--primary)' }} /> Barcode Generator
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>

            {/* Item Search & Select */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Search & Select Item <span style={{ color: 'var(--danger)' }}>*</span></label>
              <div style={{ position: 'relative' }}>
                <Search size={12} style={{ position: 'absolute', left: 7, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  className="input"
                  placeholder="Type name or code..."
                  style={{ paddingLeft: 24 }}
                  value={searchTerm}
                  onChange={e => { setSearchTerm(e.target.value); setGenerated(false); }}
                />
              </div>
              <select
                className="input"
                value={selectedCode}
                onChange={e => { setSelectedCode(e.target.value); setGenerated(false); setLabelQty(1); }}
                style={{ marginTop: 2 }}
              >
                <option value="">-- Select Item --</option>
                {filteredItems.map(i => (
                  <option key={i.code} value={i.code}>{i.name} ({i.code})</option>
                ))}
              </select>
            </div>

            {/* Selected Item Preview */}
            {selectedItem && (
              <div style={{ background: '#e8f0fe', border: '1px solid #c5d9f7', borderRadius: 4, padding: '10px 12px', fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 13 }}>{selectedItem.name}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, fontSize: 11, color: 'var(--text-muted)' }}>
                  <span>Code: <strong style={{ color: '#000' }}>{selectedItem.code}</strong></span>
                  <span>Category: <strong style={{ color: '#000' }}>{selectedItem.category}</strong></span>
                  <span>MRP: <strong style={{ color: '#000' }}>₹{selectedItem.mrp.toLocaleString('en-IN')}</strong></span>
                  <span>Stock: <strong style={{ color: selectedItem.stock > 0 ? 'var(--success)' : 'var(--danger)' }}>{selectedItem.stock} {selectedItem.unit}</strong></span>
                </div>
              </div>
            )}

            {/* Label Qty */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600 }}>Number of Labels to Generate <span style={{ color: 'var(--danger)' }}>*</span></label>
              <input
                type="number"
                className="input"
                min={1}
                max={selectedItem?.stock ?? 9999}
                value={labelQty}
                onChange={e => { setLabelQty(Math.max(1, parseInt(e.target.value) || 1)); setGenerated(false); }}
              />
              {selectedItem && labelQty > selectedItem.stock && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--danger)' }}>
                  <AlertTriangle size={11} /> Exceeds available stock ({selectedItem.stock})
                </div>
              )}
            </div>

            {/* Stock impact info */}
            {selectedItem && labelQty <= selectedItem.stock && (
              <div style={{ background: '#fff3cd', border: '1px solid #ffc107', borderRadius: 4, padding: '8px 10px', fontSize: 11, display: 'flex', gap: 6 }}>
                <Info size={13} style={{ color: '#856404', flexShrink: 0, marginTop: 1 }} />
                <span style={{ color: '#856404' }}>
                  Generating {labelQty} label(s) will <strong>deduct {labelQty} unit(s)</strong> from inventory.<br />
                  New stock: <strong>{selectedItem.stock - labelQty}</strong> {selectedItem.unit}
                </span>
              </div>
            )}

            {/* Generate Button */}
            {!generated ? (
              <button
                className="btn btn-primary"
                style={{ gap: 6, height: 36, fontSize: 13, fontWeight: 700, justifyContent: 'center' }}
                onClick={handleGenerate}
                disabled={!selectedItem || labelQty < 1 || labelQty > (selectedItem?.stock ?? 0)}
              >
                <Barcode size={15} /> Generate Barcodes & Deduct Stock
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>
                  <CheckCircle size={14} /> {labelQty} label(s) generated. Stock deducted.
                </div>
                <button className="btn btn-primary" style={{ gap: 6, justifyContent: 'center' }} onClick={handlePrint}>
                  <Printer size={14} /> Print All Labels
                </button>
                <button className="btn" style={{ gap: 6, justifyContent: 'center' }} onClick={clearGenerated}>
                  <RefreshCw size={14} /> Generate New
                </button>
              </div>
            )}

            {/* Divider */}
            <div style={{ borderTop: '1px solid var(--border)', marginTop: 4 }} />

            {/* Barcode format info */}
            <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 3 }}>
              <strong style={{ fontSize: 11, color: 'var(--text-main)' }}>Barcode Details</strong>
              <span>Format: <strong>CODE128</strong></span>
              <span>Value: <strong>Item Code</strong></span>
              <span>Label Size: <strong>200 × 90 px</strong></span>
              <span>Compatible with standard barcode scanners</span>
            </div>
          </div>
        </div>

        {/* ── Right: Preview + History ────────────────────────────────── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, overflow: 'hidden' }}>

          {/* Barcode preview area */}
          <div
            id="barcode-print-root"
            className="system-panel"
            style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}
          >
            <div className="system-header no-print" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Package size={14} /> Barcode Label Preview
                {generated && <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--success)' }}>({labelQty} label{labelQty > 1 ? 's' : ''} ready)</span>}
              </span>
              {generated && (
                <button className="btn btn-primary" style={{ gap: 4 }} onClick={handlePrint}>
                  <Printer size={13} /> Print Labels
                </button>
              )}
            </div>

            <div style={{ flex: 1, overflow: 'auto', padding: 16, background: '#e8eaed' }}>
              {!generated || !selectedItem ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 12, color: 'var(--text-muted)' }}>
                  <Barcode size={48} style={{ opacity: 0.2 }} />
                  <p style={{ fontSize: 13 }}>Select an item and click <strong>Generate Barcodes</strong> to preview labels here.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'flex-start', alignContent: 'flex-start' }}>
                  {labels.map(i => (
                    <BarcodeLabel key={i} item={selectedItem} labelIndex={i} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Generation History Log */}
          <div className="system-panel no-print" style={{ height: 200, display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0 }}>
            <div className="system-header" style={{ justifyContent: 'space-between' }}>
              <span>Generation History (Stock Deduction Log)</span>
              {historyLog.length > 0 && (
                <button className="btn" style={{ gap: 4, fontSize: 11, height: 24 }} onClick={exportHistory}>
                  <FileDown size={12} /> Export Log
                </button>
              )}
            </div>
            <div style={{ flex: 1, overflow: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 100 }}>Date</th>
                    <th style={{ width: 80 }}>Time</th>
                    <th style={{ width: 90 }}>Item Code</th>
                    <th>Item Name</th>
                    <th style={{ width: 80, textAlign: 'center' }}>Labels</th>
                    <th style={{ width: 100, textAlign: 'center' }}>Stock Deducted</th>
                    <th style={{ width: 110 }}>Entry ID</th>
                  </tr>
                </thead>
                <tbody>
                  {historyLog.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: 16, color: 'var(--text-muted)' }}>No barcodes generated yet.</td></tr>
                  ) : historyLog.map(h => (
                    <tr key={h.id}>
                      <td>{h.date}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{h.printTime}</td>
                      <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{h.itemCode}</td>
                      <td style={{ fontWeight: 600 }}>{h.itemName}</td>
                      <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--primary)' }}>{h.qty}</td>
                      <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--danger)' }}>-{h.qty} units</td>
                      <td style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{h.id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
