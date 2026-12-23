import React, { useState } from 'react';
import { Building2, CalendarCheck, ChartNoAxesColumn, ClipboardList, Cpu, LayoutDashboard, LogOut, Mail, Menu, ScanLine, Ticket, UserRound, Wrench, X } from 'lucide-react';
import { useLabPulse } from '../../context/LabPulseContext';

const navIcons: Record<string, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  labs: Building2,
  hardware: Cpu,
  'my-passes': Ticket,
  messages: Mail,
  telemetry: ChartNoAxesColumn,
  'officer-station': ScanLine,
  reports: ClipboardList,
  supervisor: CalendarCheck,
};

export const Navbar: React.FC = () => {
  const { 
    currentRole, 
    activeTab, 
    setActiveTab, 
    bookings, 
    loans, 
    unreadNotificationsCount,
    pendingReportsCount 
  } = useLabPulse();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingEndorsementsCount = bookings.filter((b) => b.status === 'Pending Endorsement').length;
  const pendingOfficerApprovalCount = bookings.filter((b) => b.status === 'Pending Approval').length + 
                                     loans.filter((l) => l.status === 'Pending Approval').length;

  const getNavLinks = () => {
    if (currentRole === 'admin') {
      return [
        { 
          id: 'messages', 
          label: 'Messages',
          badge: pendingOfficerApprovalCount > 0 ? pendingOfficerApprovalCount : undefined
        },
        { id: 'telemetry', label: 'Analytics' },
        { id: 'labs', label: 'Spaces' },
        { id: 'hardware', label: 'Hardware' },
        { 
          id: 'officer-station', 
          label: 'Scanner Station',
          badge: pendingOfficerApprovalCount > 0 ? pendingOfficerApprovalCount : undefined
        },
        { 
          id: 'reports', 
          label: 'Reports',
          badge: pendingReportsCount > 0 ? pendingReportsCount : undefined
        },
      ];
    }
    if (currentRole === 'lecturer') {
      return [
        { id: 'labs', label: 'Spaces' },
        { id: 'hardware', label: 'Hardware' },
        { id: 'my-passes', label: 'My Passes' },
        { 
          id: 'supervisor', 
          label: 'Endorsements',
          badge: pendingEndorsementsCount > 0 ? pendingEndorsementsCount : undefined
        },
        { 
          id: 'messages', 
          label: 'Messages',
          badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined
        },
      ];
    }
    // student role
    return [
      { id: 'labs', label: 'Spaces' },
      { id: 'hardware', label: 'Hardware' },
      { id: 'my-passes', label: 'My Passes' },
      { 
        id: 'messages', 
        label: 'Messages',
        badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined
      },
    ];
  };

  const visibleLinks = [{ id: 'dashboard', label: 'Dashboard', badge: undefined }, ...getNavLinks()];

  const { currentUser, openReportModal, logout } = useLabPulse();

  const goTo = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <aside className="pulse-sidebar">
      <div className="pulse-sidebar-top">
        <button type="button" className="workspace-brand" onClick={() => goTo('dashboard')}>
          <span aria-hidden="true">LP</span> LabPulse
        </button>
        <button
          type="button"
          className="pulse-menu-toggle"
          aria-controls="workspace-menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? <X className="pulse-icon" aria-hidden="true" /> : <Menu className="pulse-icon" aria-hidden="true" />}
          {mobileMenuOpen ? 'Close menu' : 'Menu'}
        </button>
      </div>

      <div id="workspace-menu" className="pulse-menu" data-open={mobileMenuOpen}>
        <nav aria-label="Workspace">
          {visibleLinks.map((link) => {
            const Icon = navIcons[link.id];
            return (
            <button
              key={link.id}
              type="button"
              aria-current={activeTab === link.id ? 'page' : undefined}
              onClick={() => goTo(link.id)}
            >
              <span className="pulse-icon-label"><Icon className="pulse-icon" aria-hidden="true" />{link.label}</span>
              {link.badge !== undefined && <span className="pulse-nav-count">{link.badge}</span>}
            </button>
            );
          })}
        </nav>

        <div className="pulse-sidebar-actions">
          {currentRole !== 'admin' && (
            <button type="button" onClick={() => {
              setMobileMenuOpen(false);
              openReportModal('SPACE');
            }}><span className="pulse-icon-label"><Wrench className="pulse-icon" aria-hidden="true" />Report defect</span></button>
          )}
          <button type="button" aria-current={activeTab === 'account' ? 'page' : undefined} onClick={() => goTo('account')}>
            <span className="pulse-icon-label"><UserRound className="pulse-icon" aria-hidden="true" />Account</span>
          </button>
          <div className="pulse-sidebar-user">{currentUser.name}</div>
          <button type="button" className="pulse-signout" onClick={logout}><span className="pulse-icon-label"><LogOut className="pulse-icon" aria-hidden="true" />Sign out</span></button>
        </div>
      </div>
    </aside>
  );
};
