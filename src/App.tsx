import { demoRole } from './lib/demoSession';
import React, { lazy, Suspense } from 'react';
import { LabPulseProvider, useLabPulse } from './context/LabPulseContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/common/ToastContainer';
import { ReportDefectModal } from './components/maintenance/ReportDefectModal';

import { AppErrorBoundary, StatusPage } from './components/layout/StatusPage';

const Dashboard = lazy(() => import('./components/layout/Dashboard').then((module) => ({ default: module.Dashboard })));
const LabSpaceModule = lazy(() => import('./components/labs/LabSpaceModule').then((module) => ({ default: module.LabSpaceModule })));
const HardwareLendingModule = lazy(() => import('./components/hardware/HardwareLendingModule').then((module) => ({ default: module.HardwareLendingModule })));
const MyPassesModule = lazy(() => import('./components/student/MyPassesModule').then((module) => ({ default: module.MyPassesModule })));
const SupervisorModule = lazy(() => import('./components/supervisor/SupervisorModule').then((module) => ({ default: module.SupervisorModule })));
const OfficerScanStation = lazy(() => import('./components/admin/OfficerScanStation').then((module) => ({ default: module.OfficerScanStation })));
const SmartWaitlistModule = lazy(() => import('./components/waitlist/SmartWaitlistModule').then((module) => ({ default: module.SmartWaitlistModule })));
const TelemetryModule = lazy(() => import('./components/telemetry/TelemetryModule').then((module) => ({ default: module.TelemetryModule })));
const AuditTrailModule = lazy(() => import('./components/audit/AuditTrailModule').then((module) => ({ default: module.AuditTrailModule })));
const MessagesModule = lazy(() => import('./components/notifications/MessagesModule').then((module) => ({ default: module.MessagesModule })));
const ReportsManagementModule = lazy(() => import('./components/admin/ReportsManagementModule').then((module) => ({ default: module.ReportsManagementModule })));
const AccountPage = lazy(() => import('./components/layout/AccountPage').then((module) => ({ default: module.AccountPage })));
const AuthPage = lazy(() => import('./components/auth/AuthPage').then((module) => ({ default: module.AuthPage })));

const MainContent: React.FC = () => {
  const { activeTab } = useLabPulse();

  return (
    <main className="workspace-main">
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'account' && <AccountPage />}
      {activeTab === 'labs' && <LabSpaceModule />}
      {activeTab === 'hardware' && <HardwareLendingModule />}
      {activeTab === 'my-passes' && <MyPassesModule />}
      {activeTab === 'messages' && <MessagesModule />}
      {activeTab === 'supervisor' && <SupervisorModule />}
      {activeTab === 'officer-station' && <OfficerScanStation />}
      {activeTab === 'reports' && <ReportsManagementModule />}
      {activeTab === 'waitlist' && <SmartWaitlistModule />}
      {activeTab === 'telemetry' && <TelemetryModule />}
      {activeTab === 'audit' && <AuditTrailModule />}
    </main>
  );
};

const AppContainer: React.FC = () => {
  const { isAuthenticated } = useLabPulse();

  if (!isAuthenticated) {
    return (
      <div className="workspace-auth min-h-screen flex flex-col">
        <AuthPage />
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="workspace-shell">
      {/* Floating Apple-Style Dynamic Navbar */}
      <Navbar />
      <div className="pulse-workspace">
      {demoRole && <p className="mt-3 text-center text-xs font-medium text-slate-600">Demo mode · Sample data only</p>}

      {/* Dynamic Main Workspace Module */}
      <MainContent />

      {/* Defect Reporting Modal (Triggered by [REPORT DEFECT] button) */}
      <ReportDefectModal />

      {/* Global Toast Alerts */}
      <ToastContainer />

      {/* Institutional Footer */}
      <Footer />
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  if (import.meta.env.VITE_MAINTENANCE_MODE === 'true') {
    return <StatusPage status="maintenance" />;
  }

  return (
    <AppErrorBoundary>
      <LabPulseProvider>
        <Suspense fallback={<StatusPage status="loading" />}>
          <AppContainer />
        </Suspense>
      </LabPulseProvider>
    </AppErrorBoundary>
  );
};

export default App;

