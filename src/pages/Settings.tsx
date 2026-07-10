import React, { useState } from 'react';
import { Save, Plus, Trash2, Edit2, AlertTriangle, X, User, Lock, Store, MapPin, Phone, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';

// ── tiny reusable field wrapper ──────────────────────────────────────────────
const Field: React.FC<{ label: string; required?: boolean; children: React.ReactNode }> = ({ label, required, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    <label style={{ fontSize: 11, fontWeight: 600 }}>{label}{required && <span style={{ color: 'var(--danger)' }}> *</span>}</label>
    {children}
  </div>
);

export const Settings: React.FC = () => {
  const { state, dispatch, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('discount');

  // ── User modal ─────────────────────────────────────────────────────────────
  const [showUserModal, setShowUserModal] = useState(false);
  const [userForm, setUserForm] = useState({ name: '', username: '', password: '', role: 'Sub Admin' });

  const openUserModal = () => { setUserForm({ name: '', username: '', password: '', role: 'Sub Admin' }); setShowUserModal(true); };
  const saveUser = () => {
    if (!userForm.name || !userForm.username || !userForm.password) return showToast('All fields are required.', 'error');
    if (state.users.find(u => u.username === userForm.username)) return showToast('Username already exists.', 'error');
    dispatch({ type: 'ADD_USER', payload: { id: `U${Date.now().toString().slice(-5)}`, ...userForm, role: userForm.role as any } });
    showToast(`User "${userForm.name}" added successfully.`, 'success');
    setShowUserModal(false);
  };

  // ── Scheme modal ───────────────────────────────────────────────────────────
  const [showSchemeModal, setShowSchemeModal] = useState(false);
  const [editScheme, setEditScheme] = useState<any>(null);
  const [schemeForm, setSchemeForm] = useState({ name: '', type: 'pct', value: '', appliesTo: 'All Items (Bill Level)' });

  const openAddScheme = () => { setEditScheme(null); setSchemeForm({ name: '', type: 'pct', value: '', appliesTo: 'All Items (Bill Level)' }); setShowSchemeModal(true); };
  const openEditScheme = (s: any) => { setEditScheme(s); setSchemeForm({ name: s.name, type: s.type, value: String(s.value), appliesTo: s.appliesTo }); setShowSchemeModal(true); };
  const saveScheme = () => {
    if (!schemeForm.name || !schemeForm.value) return showToast('Name and Value are required.', 'error');
    const val = parseFloat(schemeForm.value);
    if (isNaN(val) || val <= 0) return showToast('Enter a valid positive value.', 'error');
    if (editScheme) {
      dispatch({ type: 'UPDATE_SCHEME', payload: { ...editScheme, name: schemeForm.name, type: schemeForm.type as any, value: val, appliesTo: schemeForm.appliesTo } });
      showToast('Discount scheme updated.', 'success');
    } else {
      dispatch({ type: 'ADD_SCHEME', payload: { id: `D${Date.now().toString().slice(-5)}`, name: schemeForm.name, type: schemeForm.type as any, value: val, appliesTo: schemeForm.appliesTo, active: true } });
      showToast(`Scheme "${schemeForm.name}" added.`, 'success');
    }
    setShowSchemeModal(false);
  };

  // ── Store config state ─────────────────────────────────────────────────────
  const [storeConfig, setStoreConfig] = useState({
    name: 'Master Assist Retail', address: '123 Business Avenue, City Center', city: 'Mumbai', state: 'Maharashtra',
    pincode: '400001', phone: '+91 80000 00000', email: 'info@masterassist.in',
    gstin: '27AAAAA0000A1Z5', pan: 'AAAAA0000A',
  });
  const saveStore = () => showToast('Store configuration saved.', 'success');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>
      <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'row', minHeight: 0, overflow: 'hidden' }}>

        {/* Nav */}
        <nav style={{ width: 200, flexShrink: 0, background: 'var(--bg-toolbar)', borderRight: '1px solid var(--border-dark)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div className="system-header">Master Configurations</div>
          <ul style={{ flex: 1, overflowY: 'auto', listStyle: 'none' }}>
            {[
              { id: 'discount', label: 'Discount Master' },
              { id: 'calculation', label: 'Calculation Master' },
              { id: 'store', label: 'Store Configuration' },
              { id: 'grid', label: 'Grid View Settings' },
              { id: 'users', label: 'User Roles & Security' },
            ].map(tab => (
              <li key={tab.id}>
                <button onClick={() => setActiveTab(tab.id)} style={{ width: '100%', textAlign: 'left', padding: '8px 12px', fontSize: 12, fontWeight: 600, borderBottom: '1px solid var(--border)', cursor: 'pointer', border: 'none', background: activeTab === tab.id ? 'var(--primary)' : 'transparent', color: activeTab === tab.id ? 'white' : 'var(--text-main)' }}>
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'white', overflow: 'hidden' }}>
          <div className="system-header" style={{ background: '#f0f4f8', justifyContent: 'space-between', flexShrink: 0 }}>
            <span>
              {activeTab === 'store' && 'Store Location Management'}
              {activeTab === 'grid' && 'Master Purchase Setting - Grid Views'}
              {activeTab === 'discount' && 'Discount Master (Schemes & Offers)'}
              {activeTab === 'calculation' && 'Calculation Master (Taxes & Charges)'}
              {activeTab === 'users' && 'User Access Control'}
            </span>
            {activeTab === 'store' && (
              <button className="btn btn-primary" onClick={saveStore}><Save size={14} /> Save Changes</button>
            )}
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>

            {/* ── DISCOUNT ─────────────────────────────────────────────── */}
            {activeTab === 'discount' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 900 }}>
                <div className="system-panel">
                  <div className="system-header" style={{ justifyContent: 'space-between' }}>
                    Defined Discount Schemes
                    <button className="btn btn-primary" style={{ gap: 4 }} onClick={openAddScheme}><Plus size={13} /> Add New Discount</button>
                  </div>
                  <table className="data-table">
                    <thead><tr>
                      <th style={{ width: 70, textAlign: 'center' }}>ID</th>
                      <th>Scheme Name</th>
                      <th style={{ width: 130, textAlign: 'center' }}>Type</th>
                      <th style={{ width: 80, textAlign: 'right' }}>Value</th>
                      <th style={{ width: 170, textAlign: 'center' }}>Applicable On</th>
                      <th style={{ width: 100, textAlign: 'center' }}>Status</th>
                      <th style={{ width: 80, textAlign: 'center' }}>Actions</th>
                    </tr></thead>
                    <tbody>
                      {state.discountSchemes.map(s => (
                        <tr key={s.id}>
                          <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 11 }}>{s.id}</td>
                          <td style={{ fontWeight: 600 }}>{s.name}</td>
                          <td style={{ textAlign: 'center' }}>{s.type === 'pct' ? 'Percentage (%)' : 'Flat Amount (₹)'}</td>
                          <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--success)' }}>{s.type === 'flat' ? s.value.toLocaleString('en-IN') : `${s.value}%`}</td>
                          <td style={{ textAlign: 'center' }}>{s.appliesTo}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button onClick={() => dispatch({ type: 'TOGGLE_SCHEME', payload: s.id })} style={{ padding: '4px 8px', borderRadius: 4, border: 'none', background: s.active ? '#e6f4ea' : '#f1f3f4', color: s.active ? 'var(--success)' : 'var(--text-muted)', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>
                              {s.active ? 'Active' : 'Inactive'}
                            </button>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
                              <button className="btn-icon" style={{ color: 'var(--primary)' }} onClick={() => openEditScheme(s)}><Edit2 size={12} /></button>
                              <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => { dispatch({ type: 'DELETE_SCHEME', payload: s.id }); showToast('Scheme deleted.', 'info'); }}><Trash2 size={12} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {state.discountSchemes.length === 0 && (
                        <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>No discount schemes defined. Click "Add New Discount" to create one.</td></tr>
                      )}
                    </tbody>
                  </table>
                  <div style={{ padding: 10, background: '#fff3cd', color: '#856404', fontSize: 12, borderTop: '1px solid #ffeeba', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <AlertTriangle size={14} /> Toggle the status button to activate/deactivate a scheme. Active schemes are available in POS.
                  </div>
                </div>
                <div style={{ background: 'var(--bg-toolbar)', padding: 12, border: '1px solid var(--border-dark)', borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <h3 style={{ fontSize: 13, fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>Discount Application Rules</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {['Allow overlapping discounts (Scheme + Manual)', 'Apply discount before Tax (Pre-Tax)', 'Apply discount after Tax (Post-Tax)', 'Require Manager PIN for Manual Discount > 10%'].map((lbl, i) => (
                      <label key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, cursor: 'pointer' }}>
                        <input type="checkbox" defaultChecked={i !== 1} /> {lbl}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── CALCULATION ──────────────────────────────────────────── */}
            {activeTab === 'calculation' && (
              <div style={{ maxWidth: 900 }}>
                <div className="system-panel">
                  <div className="system-header" style={{ justifyContent: 'space-between' }}>
                    Calculation Rules (Taxes, Surcharges, Rounding)
                  </div>
                  <table className="data-table">
                    <thead><tr>
                      <th style={{ width: 40, textAlign: 'center' }}>Seq</th>
                      <th>Calculation Name</th>
                      <th style={{ width: 120, textAlign: 'center' }}>Type</th>
                      <th style={{ width: 120, textAlign: 'right' }}>Value/Rate</th>
                      <th style={{ width: 160, textAlign: 'center' }}>Method</th>
                      <th style={{ width: 100, textAlign: 'center' }}>Visible in Bill</th>
                    </tr></thead>
                    <tbody>
                      {[
                        ['1', 'Trade Discount', 'Deduction (-)', 'As per Master', 'On Basic Amount'],
                        ['2', 'SGST', 'Addition (+)', 'Item Tax / 2', 'On Taxable Amount'],
                        ['3', 'CGST', 'Addition (+)', 'Item Tax / 2', 'On Taxable Amount'],
                        ['4', 'Rounding Off', 'Auto (+/-)', 'Nearest ₹1.00', 'On Net Payable'],
                      ].map(([seq, name, type, val, method]) => (
                        <tr key={seq}>
                          <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{seq}</td>
                          <td style={{ fontWeight: 600 }}>{name}</td>
                          <td style={{ textAlign: 'center' }}>{type}</td>
                          <td style={{ textAlign: 'right', color: 'var(--primary)' }}>{val}</td>
                          <td style={{ textAlign: 'center' }}>{method}</td>
                          <td style={{ textAlign: 'center' }}><input type="checkbox" defaultChecked /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── STORE CONFIG ─────────────────────────────────────────── */}
            {activeTab === 'store' && (
              <div style={{ maxWidth: 700, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="system-panel">
                  <div className="system-header"><Store size={14} style={{ color: 'var(--primary)' }} /> Business Information</div>
                  <div style={{ padding: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <Field label="Business / Store Name" required><input className="input" value={storeConfig.name} onChange={e => setStoreConfig({ ...storeConfig, name: e.target.value })} /></Field>
                    <Field label="GSTIN" required><input className="input" value={storeConfig.gstin} onChange={e => setStoreConfig({ ...storeConfig, gstin: e.target.value.toUpperCase() })} style={{ fontFamily: 'monospace', letterSpacing: 1 }} /></Field>
                    <Field label="PAN Number"><input className="input" value={storeConfig.pan} onChange={e => setStoreConfig({ ...storeConfig, pan: e.target.value.toUpperCase() })} /></Field>
                    <Field label="Phone" required><input className="input" value={storeConfig.phone} onChange={e => setStoreConfig({ ...storeConfig, phone: e.target.value })} /></Field>
                    <Field label="Email"><input className="input" type="email" value={storeConfig.email} onChange={e => setStoreConfig({ ...storeConfig, email: e.target.value })} /></Field>
                  </div>
                </div>
                <div className="system-panel">
                  <div className="system-header"><MapPin size={14} style={{ color: 'var(--primary)' }} /> Address Details</div>
                  <div style={{ padding: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <Field label="Street Address" required><input className="input" value={storeConfig.address} onChange={e => setStoreConfig({ ...storeConfig, address: e.target.value })} /></Field>
                    <Field label="City" required><input className="input" value={storeConfig.city} onChange={e => setStoreConfig({ ...storeConfig, city: e.target.value })} /></Field>
                    <Field label="State"><input className="input" value={storeConfig.state} onChange={e => setStoreConfig({ ...storeConfig, state: e.target.value })} /></Field>
                    <Field label="PIN Code"><input className="input" value={storeConfig.pincode} onChange={e => setStoreConfig({ ...storeConfig, pincode: e.target.value })} /></Field>
                  </div>
                </div>
              </div>
            )}

            {/* ── GRID VIEW ────────────────────────────────────────────── */}
            {activeTab === 'grid' && (
              <div style={{ maxWidth: 600 }}>
                <div style={{ background: 'var(--bg-toolbar)', padding: 12, border: '1px solid var(--border-dark)', borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <h3 style={{ fontSize: 13, fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>Master Purchase Setting</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {['Enable Barcode Scanning', 'Show MRP Column', 'Auto-calculate Margin', 'Show HSN Code Column', 'Enable Batch Tracking', 'Show Expiry Date Column'].map((lbl, i) => (
                      <label key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, cursor: 'pointer' }}>
                        <input type="checkbox" defaultChecked={i < 3} /> {lbl}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── USERS ────────────────────────────────────────────────── */}
            {activeTab === 'users' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 900 }}>
                <div className="system-panel">
                  <div className="system-header" style={{ justifyContent: 'space-between' }}>
                    System Users & Access Control
                    <button className="btn btn-primary" style={{ gap: 4 }} onClick={openUserModal}><Plus size={13} /> Add New User</button>
                  </div>
                  <table className="data-table">
                    <thead><tr>
                      <th style={{ width: 60, textAlign: 'center' }}>User ID</th>
                      <th>Full Name</th>
                      <th>Login Username</th>
                      <th style={{ width: 130, textAlign: 'center' }}>Role</th>
                      <th style={{ width: 80, textAlign: 'center' }}>Actions</th>
                    </tr></thead>
                    <tbody>
                      {state.users.map(user => (
                        <tr key={user.id}>
                          <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{user.id}</td>
                          <td style={{ fontWeight: 600 }}>{user.name}</td>
                          <td>{user.username}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span style={{ padding: '2px 6px', borderRadius: 4, fontSize: 11, fontWeight: 600, background: user.role === 'Super Admin' ? '#e1bee7' : '#bbdefb', color: user.role === 'Super Admin' ? '#4a148c' : '#0d47a1' }}>
                              {user.role}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {state.currentUser?.id !== user.id && (
                              <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => {
                                if (window.confirm(`Delete user "${user.name}"?`)) {
                                  dispatch({ type: 'DELETE_USER', payload: user.id });
                                  showToast(`User "${user.name}" deleted.`, 'info');
                                }
                              }}><Trash2 size={12} /></button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* ── Add User Modal ─────────────────────────────────────────────────── */}
      {showUserModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="system-panel" style={{ width: 380, background: 'white' }}>
            <div className="system-header" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><User size={14} /> Add New User</span>
              <button className="btn-icon" onClick={() => setShowUserModal(false)}><X size={14} /></button>
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Field label="Full Name" required><input className="input" autoFocus value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} placeholder="e.g. Shop 1 Manager" /></Field>
              <Field label="Login Username" required><input className="input" value={userForm.username} onChange={e => setUserForm({ ...userForm, username: e.target.value })} placeholder="e.g. manager1" /></Field>
              <Field label="Password" required>
                <div style={{ position: 'relative' }}>
                  <Lock size={13} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="input" type="password" style={{ paddingLeft: 26 }} value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} placeholder="Enter password" />
                </div>
              </Field>
              <Field label="Role">
                <select className="input" value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })}>
                  <option value="Sub Admin">Sub Admin</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </Field>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button className="btn" onClick={() => setShowUserModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={saveUser}><Save size={13} /> Create User</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Add/Edit Scheme Modal ──────────────────────────────────────────── */}
      {showSchemeModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="system-panel" style={{ width: 400, background: 'white' }}>
            <div className="system-header" style={{ justifyContent: 'space-between' }}>
              <span>{editScheme ? 'Edit Discount Scheme' : 'New Discount Scheme'}</span>
              <button className="btn-icon" onClick={() => setShowSchemeModal(false)}><X size={14} /></button>
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Field label="Scheme Name" required><input className="input" autoFocus value={schemeForm.name} onChange={e => setSchemeForm({ ...schemeForm, name: e.target.value })} placeholder="e.g. Summer Sale 10%" /></Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Discount Type">
                  <select className="input" value={schemeForm.type} onChange={e => setSchemeForm({ ...schemeForm, type: e.target.value })}>
                    <option value="pct">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </Field>
                <Field label={schemeForm.type === 'pct' ? 'Discount %' : 'Flat Amount (₹)'} required>
                  <input className="input" type="number" min={0} value={schemeForm.value} onChange={e => setSchemeForm({ ...schemeForm, value: e.target.value })} placeholder={schemeForm.type === 'pct' ? 'e.g. 10' : 'e.g. 500'} />
                </Field>
              </div>
              <Field label="Applicable On">
                <select className="input" value={schemeForm.appliesTo} onChange={e => setSchemeForm({ ...schemeForm, appliesTo: e.target.value })}>
                  <option>All Items (Bill Level)</option>
                  <option>Selected Categories Only</option>
                  <option>Minimum Purchase ₹1000</option>
                  <option>Minimum Purchase ₹5000</option>
                </select>
              </Field>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button className="btn" onClick={() => setShowSchemeModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={saveScheme}><Save size={13} /> {editScheme ? 'Update' : 'Add Scheme'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
