import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './presentation/providers/AppProvider';
import { ToastProvider } from './presentation/components/common';
import { Sidebar } from './presentation/components/layout/Sidebar';
import { BottomNav } from './presentation/components/layout/BottomNav';
import { PageLoading } from './presentation/components/common';
import { useApp } from './presentation/providers/AppProvider';
import { Dashboard } from './presentation/pages/Dashboard/Dashboard';
import { Accounts } from './presentation/pages/Accounts/Accounts';
import { Transactions } from './presentation/pages/Transactions/Transactions';
import { Statistics } from './presentation/pages/Statistics/Statistics';
import { Budget } from './presentation/pages/Budget/Budget';
import { Settings } from './presentation/pages/Settings/Settings';
import './index.css';

function AppContent() {
  const { isLoading } = useApp();

  if (isLoading) {
    return <PageLoading />;
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/transactions/new" element={<Transactions />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
