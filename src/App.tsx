import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { PurchaseEntry } from './pages/PurchaseEntry';
import { PartyLedger } from './pages/PartyLedger';
import { Settings } from './pages/Settings';
import { AccountMaster } from './pages/AccountMaster';
import { StockManagement } from './pages/StockManagement';
import { RateMaster } from './pages/RateMaster';
import { Reports } from './pages/Reports';
import { DatabaseManagement } from './pages/DatabaseManagement';
import { BarcodeGenerator } from './pages/BarcodeGenerator';
import { Login } from './components/Login';
import { useApp } from './context/AppContext';
import './index.css';

function App() {
  const { state } = useApp();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':     return <Dashboard />;
      case 'pos':           return <POS />;
      case 'purchase':      return <PurchaseEntry />;
      case 'ledger':        return <PartyLedger />;
      case 'settings':      return <Settings />;
      case 'accounts':      return <AccountMaster />;
      case 'stock':         return <StockManagement />;
      case 'ratemaster':    return <RateMaster />;
      case 'stockanalysis': return <RateMaster />;   // re-uses RateMaster's "Stock Analysis" tab
      case 'reports':       return <Reports />;
      case 'database':      return <DatabaseManagement />;
      case 'barcodegen':    return <BarcodeGenerator />;
      default:
        return (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Module Unavailable</h2>
            <p style={{ fontSize: 12 }}>The <strong>{activeTab}</strong> module is currently under development.</p>
          </div>
        );
    }
  };

  if (!state.currentUser) {
    return <Login />;
  }

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', fontSize: 13 }} className="bg-bg-main">
      <Sidebar isOpen={isSidebarOpen} activeTab={activeTab} setActiveTab={setActiveTab} toggleSidebar={toggleSidebar} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        <Header toggleSidebar={toggleSidebar} setActiveTab={setActiveTab} />

        <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
