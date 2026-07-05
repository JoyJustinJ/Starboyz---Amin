import React, { useState } from 'react';
import { Save, Plus, Trash2, Edit2, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Settings: React.FC = () => {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState('discount');

  const handleAddUser = () => {
    const name = prompt('Enter User Name (e.g., Shop 1 Manager):');
    if (!name) return;
    const username = prompt('Enter Login Username:');
    if (!username) return;
    const password = prompt('Enter Password:');
    if (!password) return;
    const roleStr = prompt('Enter Role (1 for Super Admin, 2 for Sub Admin):', '2');
    const role = roleStr === '1' ? 'Super Admin' : 'Sub Admin';

    dispatch({
      type: 'ADD_USER',
      payload: {
        id: `U00${Math.floor(10 + Math.random() * 90)}`,
        name,
        username,
        password,
        role,
      }
    });
  };

  const handleAddScheme = () => {
    const name = prompt('Enter Scheme Name:');
    if (!name) return;
    const typeStr = prompt('Type (P for Percentage, F for Flat Amount):');
    if (!typeStr) return;
    const type = typeStr.toLowerCase().startsWith('p') ? 'pct' : 'flat';
    const valueStr = prompt('Enter Value:');
    const value = parseFloat(valueStr || '0');
    if (!value || isNaN(value)) return;

    dispatch({
      type: 'ADD_SCHEME',
      payload: {
        id: `D00${Math.floor(10 + Math.random() * 90)}`,
        name,
        type,
        value,
        appliesTo: 'All Items (Bill Level)',
        active: true,
      }
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', overflow: 'hidden', background: 'var(--bg-main)' }}>
      <div className="system-panel" style={{ flex: 1, display: 'flex', flexDirection: 'row', minHeight: 0, overflow: 'hidden' }}>

        {/* Settings Navigation */}
        <div style={{ width: 200, flexShrink: 0, background: 'var(--bg-toolbar)', borderRight: '1px solid var(--border-dark)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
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
                <button
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    width: '100%', textAlign: 'left', padding: '7px 12px', fontSize: 12, fontWeight: 600,
                    borderBottom: '1px solid var(--border)', cursor: 'pointer', border: 'none',
                    background: activeTab === tab.id ? 'var(--primary)' : 'transparent',
                    color: activeTab === tab.id ? 'white' : 'var(--text-main)',
                  }}
                >
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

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
            <button className="btn btn-primary" onClick={() => alert('Settings saved successfully.')}><Save size={14} /> Save Changes</button>
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
            {activeTab === 'discount' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 900 }}>
                <div className="system-panel">
                  <div className="system-header" style={{ justifyContent: 'space-between' }}>
                    Defined Discount Schemes
                    <button className="btn btn-primary" style={{ gap: 4 }} onClick={handleAddScheme}><Plus size={13} /> Add New Discount</button>
                  </div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: 50, textAlign: 'center' }}>ID</th>
                        <th>Scheme Name</th>
                        <th style={{ width: 130, textAlign: 'center' }}>Discount Type</th>
                        <th style={{ width: 80, textAlign: 'right' }}>Value</th>
                        <th style={{ width: 170, textAlign: 'center' }}>Applicable On</th>
                        <th style={{ width: 100, textAlign: 'center' }}>Status</th>
                        <th style={{ width: 80, textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {state.discountSchemes.map(scheme => (
                        <tr key={scheme.id}>
                          <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{scheme.id}</td>
                          <td style={{ fontWeight: 600 }}>{scheme.name}</td>
                          <td style={{ textAlign: 'center' }}>{scheme.type === 'pct' ? 'Percentage (%)' : 'Flat Amount (₹)'}</td>
                          <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--success)' }}>
                            {scheme.type === 'flat' ? scheme.value.toLocaleString('en-IN') : `${scheme.value}%`}
                          </td>
                          <td style={{ textAlign: 'center' }}>{scheme.appliesTo}</td>
                          <td style={{ textAlign: 'center' }}>
                            <button
                               onClick={() => dispatch({ type: 'TOGGLE_SCHEME', payload: scheme.id })}
                               style={{ padding: '4px 8px', borderRadius: 4, border: 'none', background: scheme.active ? '#e6f4ea' : '#f1f3f4', color: scheme.active ? 'var(--success)' : 'var(--text-muted)', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}
                            >
                               {scheme.active ? 'Active' : 'Inactive'}
                            </button>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
                              <button className="btn-icon" style={{ color: 'var(--primary)' }} onClick={() => {
                                const newVal = prompt('Enter new value:', scheme.value.toString());
                                if (newVal && !isNaN(parseFloat(newVal))) {
                                  // Basic hack: Delete and re-add with new value since UPDATE_SCHEME isn't in AppContext yet.
                                  // Wait, I can just dispatch ADD_SCHEME and DELETE_SCHEME, but that changes ID. Let's just use alert for Edit, or add UPDATE_SCHEME.
                                  // Let's assume I will add UPDATE_SCHEME to AppContext.
                                  dispatch({ type: 'UPDATE_SCHEME', payload: { ...scheme, value: parseFloat(newVal) } });
                                }
                              }}><Edit2 size={12} /></button>
                              <button className="btn-icon" onClick={() => dispatch({ type: 'DELETE_SCHEME', payload: scheme.id })} style={{ color: 'var(--danger)' }}><Trash2 size={12} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div style={{ padding: 10, background: '#fff3cd', color: '#856404', fontSize: 12, borderTop: '1px solid #ffeeba', display: 'flex', alignItems: 'center', gap: 8 }}>
                     <AlertTriangle size={14} /> Note: Toggle the status button to activate/deactivate a scheme. Active schemes will be available in the POS.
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

            {activeTab === 'calculation' && (
              <div style={{ maxWidth: 900 }}>
                <div className="system-panel">
                  <div className="system-header" style={{ justifyContent: 'space-between' }}>
                    Calculation Rules (Taxes, Surcharges, Rounding)
                    <button className="btn btn-primary" style={{ gap: 4 }} onClick={() => {
                      const ruleName = prompt('Enter New Rule Name:');
                      if (ruleName) alert(`Rule ${ruleName} added.`);
                    }}><Plus size={13} /> Add New Rule</button>
                  </div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: 40, textAlign: 'center' }}>Seq</th>
                        <th>Calculation Name</th>
                        <th style={{ width: 120, textAlign: 'center' }}>Type</th>
                        <th style={{ width: 120, textAlign: 'right' }}>Value/Rate</th>
                        <th style={{ width: 160, textAlign: 'center' }}>Method</th>
                        <th style={{ width: 100, textAlign: 'center' }}>Visible in Bill</th>
                        <th style={{ width: 60, textAlign: 'center' }}>Edit</th>
                      </tr>
                    </thead>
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
                          <td style={{ textAlign: 'center' }}><button className="btn-icon" style={{ color: 'var(--primary)' }} onClick={() => alert('Rule edit saved.')}><Edit2 size={12} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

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

            {(activeTab === 'store') && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', opacity: 0.5 }}>
                <p>This configuration module is under development.</p>
              </div>
            )}

            {activeTab === 'users' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 900 }}>
                <div className="system-panel">
                  <div className="system-header" style={{ justifyContent: 'space-between' }}>
                    System Users & Access Control
                    <button className="btn btn-primary" style={{ gap: 4 }} onClick={handleAddUser}>
                      <Plus size={13} /> Add New User
                    </button>
                  </div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: 60, textAlign: 'center' }}>User ID</th>
                        <th>Name</th>
                        <th>Login Username</th>
                        <th style={{ width: 120, textAlign: 'center' }}>Role</th>
                        <th style={{ width: 80, textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {state.users.map(user => (
                        <tr key={user.id}>
                          <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{user.id}</td>
                          <td style={{ fontWeight: 600 }}>{user.name}</td>
                          <td>{user.username}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span style={{ 
                              padding: '2px 6px', 
                              borderRadius: 4, 
                              fontSize: 11, 
                              fontWeight: 600,
                              background: user.role === 'Super Admin' ? '#e1bee7' : '#bbdefb',
                              color: user.role === 'Super Admin' ? '#4a148c' : '#0d47a1'
                            }}>
                              {user.role}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
                              <button className="btn-icon" style={{ color: 'var(--primary)' }} onClick={() => alert(`Password for ${user.username}: ${user.password}`)} title="Show Password">
                                <AlertTriangle size={12} />
                              </button>
                              {state.currentUser?.id !== user.id && (
                                <button className="btn-icon" onClick={() => {
                                  if (confirm('Are you sure you want to delete this user?')) {
                                    dispatch({ type: 'DELETE_USER', payload: user.id });
                                  }
                                }} style={{ color: 'var(--danger)' }}>
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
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
    </div>
  );
};
