import React, { useState, useEffect } from 'react';
import { useLabPulse } from '../../context/LabPulseContext';
import { QRCodeCard } from '../common/QRCodeCard';
import { 
  QrCode, 
  Clock, 
  Building2, 
  Cpu, 
  CheckCircle2, 
  Plus,
  X,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';

export const MyPassesModule: React.FC = () => {
  const { 
    currentUser, 
    bookings, 
    loans, 
    cancelBooking, 
    setActiveTab
  } = useLabPulse();

  // Filter state: 'all' | 'spaces' | 'devices'
  const [passFilter, setPassFilter] = useState<'all' | 'spaces' | 'devices'>('all');

  const myBookings = bookings.filter((b) => b.userId === currentUser.id);
  const myLoans = loans.filter((l) => l.userId === currentUser.id);

  // Active space booking (Approved awaiting check-in OR Active)
  const approvedBooking = myBookings.find((b) => b.status === 'Approved');
  const activeBooking = myBookings.find((b) => b.status === 'Active');
  const currentSpacePass = activeBooking || approvedBooking;

  // Helper to calculate end time of slot for space checkout
  const getSlotEndTime = (slotStr: string) => {
    if (slotStr.includes(' - ')) {
      return slotStr.split(' - ')[1].trim();
    }
    return '12:00 PM';
  };

  // Status Badge Fill Styling helper
  const getStatusFillClass = (statusStr: string) => {
    const s = statusStr.toLowerCase();
    if (s.includes('active')) {
      return 'bg-emerald-500 text-white font-bold shadow-sm';
    }
    if (s.includes('pending')) {
      return 'bg-[#FFEB3B] text-slate-950 font-bold shadow-sm';
    }
    if (s.includes('approved')) {
      return 'bg-blue-600 text-white font-bold shadow-sm';
    }
    if (s.includes('overdue') || s.includes('forfeit') || s.includes('reject') || s.includes('cancel')) {
      return 'bg-rose-500 text-white font-bold shadow-sm';
    }
    return 'bg-slate-100 text-slate-700 font-semibold';
  };


  // Filtered passes
  const showSpaces = passFilter === 'all' || passFilter === 'spaces';
  const showDevices = passFilter === 'all' || passFilter === 'devices';

  const visibleSpacePasses = showSpaces
    ? myBookings.filter((b) => b.status === 'Approved' || b.status === 'Active' || b.status === 'Pending Approval' || b.status === 'Pending Endorsement')
    : [];

  const visibleDevicePasses = showDevices
    ? myLoans.filter((l) => ['Active / Issued', 'Overdue', 'Pending Approval', 'Approved / Awaiting Pickup'].includes(l.status))
    : [];

  const totalVisibleCount = visibleSpacePasses.length + visibleDevicePasses.length;

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-12 animate-in fade-in duration-200">
      
      {/* Top Header */}
      <div className="pulse-page-heading flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">My passes</h1>

        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('labs')}
            className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Book Space</span>
          </button>
          
          <button
            onClick={() => setActiveTab('hardware')}
            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
          >
            <Cpu className="w-3.5 h-3.5 text-blue-600" />
            <span>Borrow device</span>
          </button>
        </div>
      </div>

      {/* FILTER TABS (All Passes, Spaces, Devices) */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setPassFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              passFilter === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            All passes ({myBookings.length + myLoans.length})
          </button>

          <button
            onClick={() => setPassFilter('spaces')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              passFilter === 'spaces'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-blue-500" />
            <span>Space passes ({myBookings.length})</span>
          </button>

          <button
            onClick={() => setPassFilter('devices')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              passFilter === 'devices'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-indigo-500" />
            <span>Device passes ({myLoans.length})</span>
          </button>
        </div>

        <span className="text-xs text-slate-400 hidden sm:inline font-mono">
          Showing {totalVisibleCount} active pass(es)
        </span>
      </div>

      {/* SPACE PASS STATUS */}
      {showSpaces && currentSpacePass && (
        <div className={`rounded-xl p-4 sm:p-5 border transition-colors ${
          currentSpacePass.status === 'Active'
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
            : 'bg-amber-50/80 border-amber-200 text-amber-950'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 shadow-xs ${
                currentSpacePass.status === 'Active'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-500 text-white'
              }`}>
                {currentSpacePass.status === 'Active' ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <Clock className="w-5 h-5" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-xs font-mono font-medium px-2 py-0.5 rounded-md ${
                    currentSpacePass.status === 'Active'
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-amber-200 text-amber-900'
                  }`}>
                    {currentSpacePass.status === 'Active'
                      ? 'Session active • Checked in'
                      : 'Ready for check-in'}
                  </span>
                  <span className="text-xs font-semibold text-slate-900">
                    {currentSpacePass.roomName} ({currentSpacePass.slot})
                  </span>
                </div>

                <div className="text-xs mt-1 text-slate-600">
                  {currentSpacePass.status === 'Active' ? (
                    <span>
                      Checked in at <strong className="font-mono">{currentSpacePass.checkInTime || '08:05 AM'}</strong> • Scheduled check-out: <strong className="font-mono">{getSlotEndTime(currentSpacePass.slot)}</strong>. Present checkout pass at exit turnstile upon departure.
                    </span>
                  ) : (
                    <span>
                      Present your check-in QR at the turnstile. It stays valid until scanned.
                    </span>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* PASS CARDS GRID */}
      {totalVisibleCount === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center border border-slate-200">
          <QrCode className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <h3 className="text-xs font-semibold text-slate-800">No active passes found</h3>

        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          
          {/* 1. SPACE PASSES */}
          {visibleSpacePasses.map((b) => {
            const isScanned = b.status === 'Active' || b.status === 'Completed';

            return (
              <div key={b.id} className="space-y-2">
                <QRCodeCard
                  tokenCode={b.tokenCode}
                  title={b.roomName}
                  subtitle={`Slot: ${b.slot}`}
                  status={b.status}
                  type="space"
                  isScanned={isScanned}
                  scannedInfo={{
                    checkInTimeDate: `${b.date} at ${b.checkInTime || '08:05 AM'}`,
                    supposedCheckOutTimeDate: `${b.date} at ${getSlotEndTime(b.slot)}`
                  }}
                  metaInfo={[
                    { label: 'Space Code', value: b.roomCode },
                    { label: 'Date', value: b.date },
                    { label: 'Booked By', value: b.userName },
                    { label: 'Matric / Staff ID', value: b.userMatric },
                  ]}
                />

                {b.status === 'Approved' && (
                  <button type="button" onClick={() => cancelBooking(b.id)}
                    className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700">
                    Cancel
                  </button>
                )}
              </div>
            );
          })}

          {/* 2. DEVICE / HARDWARE PASSES */}
          {visibleDevicePasses.map((l) => {
            const isScanned = l.status === 'Active / Issued' || l.status === 'Returned' || l.status === 'Overdue';

            return (
              <div key={l.id} className="space-y-2">
                <QRCodeCard
                  tokenCode={l.tokenCode}
                  title={l.hardwareName}
                  subtitle={`Serial: ${l.serialNumber}`}
                  status={l.status}
                  type="hardware"
                  isScanned={isScanned}
                  scannedInfo={{
                    checkInTimeDate: `${l.requestDate} (Issued)`,
                    supposedCheckOutTimeDate: `${l.dueDate} (Return Due)`
                  }}
                  metaInfo={[
                    { label: 'Asset Tag', value: l.hardwareTag },
                    { label: 'Borrower', value: l.userName },
                    { label: 'Issued Date', value: l.requestDate },
                    { label: 'Due Date', value: l.dueDate },
                  ]}
                />

                {/* Scan Action Pill for Hardware */}
              </div>
            );
          })}
        </div>
      )}

      {/* ALL HISTORY RECORDS TABLE */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs mt-6">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-semibold text-slate-900">Passes & verification registry</h3>
            <span className="text-xs text-slate-400 font-mono">
              ({passFilter})
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {myBookings.length + myLoans.length} total entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 bg-slate-50/50">
                <th className="p-3">Type & item</th>
                <th className="p-3">Token code</th>
                <th className="p-3">Check-in / start</th>
                <th className="p-3">Scheduled check-out / due</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Verification action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Space Records */}
              {showSpaces &&
                myBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3">
                      <div className="font-semibold text-slate-800">{b.roomName}</div>
                      <div className="text-xs font-mono text-slate-400">{b.roomCode}</div>
                    </td>
                    <td className="p-3 font-mono font-medium tabular-nums text-slate-700">{b.tokenCode}</td>
                    <td className="p-3 text-slate-600 font-mono">
                      {b.status === 'Active' || b.status === 'Completed'
                        ? `${b.date} • ${b.checkInTime || '08:05 AM'}`
                        : `${b.date} (${b.slot})`}
                    </td>
                    <td className="p-3 text-slate-600 font-mono font-medium">
                      {b.date} • {getSlotEndTime(b.slot)}
                    </td>
                    <td className="p-3">
                      <span className={`text-xs font-mono font-medium px-2 py-0.5 rounded-md ${getStatusFillClass(b.status)}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {b.status === 'Approved' ? 'Check-in pass ready' : b.status === 'Active' ? 'Checkout pass ready' : '—'}
                    </td>
                  </tr>
                ))}

              {/* Device Records */}
              {showDevices &&
                myLoans.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3">
                      <div className="font-semibold text-slate-800">{l.hardwareName}</div>
                      <div className="text-xs font-mono text-slate-400">{l.hardwareTag}</div>
                    </td>
                    <td className="p-3 font-mono font-medium tabular-nums text-slate-700">{l.tokenCode}</td>
                    <td className="p-3 text-slate-600 font-mono">{l.requestDate}</td>
                    <td className="p-3 text-slate-600 font-mono font-medium">{l.dueDate}</td>
                    <td className="p-3">
                      <span className={`text-xs font-mono font-medium px-2 py-0.5 rounded-md ${getStatusFillClass(l.status)}`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {l.status === 'Approved / Awaiting Pickup' ? 'Pickup pass ready' : ['Active / Issued', 'Overdue'].includes(l.status) ? 'Return pass ready' : '—'}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
