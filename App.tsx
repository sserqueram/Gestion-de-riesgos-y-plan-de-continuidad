import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { RiskProvider } from './hooks/useRisks';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Login from './components/auth/Login';
import Dashboard from './components/pages/Dashboard';
import RiskDashboard from './components/pages/RiskDashboard';
import RiskBoard from './components/pages/RiskBoard';
import IdentifyRisk from './components/pages/IdentifyRisk';
import UserManagement from './components/pages/UserManagement';
import BCP from './components/pages/BCP';
import ActionPlans from './components/pages/ActionPlans';
import { Role } from './types';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <RiskProvider>
        <MainApp />
      </RiskProvider>
    </AuthProvider>
  );
};

const MainApp: React.FC = () => {
  const { user } = useAuth();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  if (!user) {
    return <Login />;
  }

  return (
    <HashRouter>
      <div className="flex h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 dark:bg-slate-900 p-4 sm:p-6 md:p-8">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/risk-dashboard" element={<RiskDashboard />} />
              <Route path="/risk-board" element={<RiskBoard />} />
              <Route path="/identify-risk" element={<IdentifyRisk />} />
              <Route path="/action-plans" element={<ActionPlans />} />
              <Route path="/bcp" element={<BCP />} />
              {user.role === Role.Admin && <Route path="/users" element={<UserManagement />} />}
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
          </main>
        </div>
      </div>
    </HashRouter>
  );
};

export default App;
