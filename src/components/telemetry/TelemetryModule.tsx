import React, { useState, useMemo } from 'react';
import { useLabPulse } from '../../context/LabPulseContext';
import { RadialGauge } from '../common/RadialGauge';
import { 
  BarChart3, 
  Building2, 
  Cpu, 
  AlertTriangle, 
  Clock, 
  ChevronRight, 
  ArrowUpRight
} from 'lucide-react';

interface HeatmapCell {
  hour: string;
  loadPct: number;
  activeCount: number;
}

export const TelemetryModule: React.FC = () => {
  const { 
    bookings, 
    loans, 
    navigateToRoomSchedule,
    hardware, 
    setActiveTab 
  } = useLabPulse();

  // State
  const [timeScope, setTimeScope] = useState<'TODAY' | 'WEEK' | 'SEMESTER' | 'YEAR'>('SEMESTER');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{
    day: string;
    hour: string;
    pct: number;
    activeCount: number;
  } | null>(null);

  // Dynamic calculations based on scope
  const totalLabs = 25;
  const activeSessions = useMemo(() => {
    const live = bookings.filter((b) => b.status === 'Active' || b.status === 'Approved').length;
    if (timeScope === 'TODAY') return Math.max(14, live + 8);
    if (timeScope === 'WEEK') return Math.max(18, live + 14);
    return Math.max(20, live + 16);
  }, [bookings, timeScope]);

  const occupancyPct = Math.round((activeSessions / totalLabs) * 100);

  const activeLoansCount = useMemo(() => {
    const live = loans.filter((l) => l.status === 'Active / Issued' || l.status === 'Overdue').length;
    if (timeScope === 'TODAY') return Math.max(38, live + 30);
    return Math.max(46, live + 40);
  }, [loans, timeScope]);

  const overdueCount = useMemo(() => {
    const live = loans.filter((l) => l.status === 'Overdue').length;
    return Math.max(5, live + 3);
  }, [loans]);

  const pendingCount = useMemo(() => {
    const pendingBookings = bookings.filter((b) => b.status === 'Pending Approval' || b.status === 'Pending Endorsement').length;
    const pendingLoans = loans.filter((l) => l.status === 'Pending Approval').length;
    return Math.max(8, pendingBookings + pendingLoans);
  }, [bookings, loans]);

  const inRepairCount = useMemo(() => {
    const defectsCount = hardware.filter((h) => h.status === 'Under Maintenance').length;
    return Math.max(3, defectsCount + 1);
  }, [hardware]);

  // Heatmap hourly blocks (08:00 - 19:00)
  const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const heatmapData: Record<string, HeatmapCell[]> = {
    Monday: [
      { hour: '08:00', loadPct: 24, activeCount: 6 },
      { hour: '09:00', loadPct: 62, activeCount: 15 },
      { hour: '10:00', loadPct: 92, activeCount: 23 },
      { hour: '11:00', loadPct: 88, activeCount: 22 },
      { hour: '12:00', loadPct: 32, activeCount: 8 },
      { hour: '13:00', loadPct: 28, activeCount: 7 },
      { hour: '14:00', loadPct: 84, activeCount: 21 },
      { hour: '15:00', loadPct: 96, activeCount: 24 },
      { hour: '16:00', loadPct: 76, activeCount: 19 },
      { hour: '17:00', loadPct: 48, activeCount: 12 },
      { hour: '18:00', loadPct: 20, activeCount: 5 }
    ],
    Tuesday: [
      { hour: '08:00', loadPct: 36, activeCount: 9 },
      { hour: '09:00', loadPct: 72, activeCount: 18 },
      { hour: '10:00', loadPct: 88, activeCount: 22 },
      { hour: '11:00', loadPct: 96, activeCount: 24 },
      { hour: '12:00', loadPct: 40, activeCount: 10 },
      { hour: '13:00', loadPct: 32, activeCount: 8 },
      { hour: '14:00', loadPct: 88, activeCount: 22 },
      { hour: '15:00', loadPct: 92, activeCount: 23 },
      { hour: '16:00', loadPct: 84, activeCount: 21 },
      { hour: '17:00', loadPct: 60, activeCount: 15 },
      { hour: '18:00', loadPct: 28, activeCount: 7 }
    ],
    Wednesday: [
      { hour: '08:00', loadPct: 28, activeCount: 7 },
      { hour: '09:00', loadPct: 64, activeCount: 16 },
      { hour: '10:00', loadPct: 80, activeCount: 20 },
      { hour: '11:00', loadPct: 84, activeCount: 21 },
      { hour: '12:00', loadPct: 36, activeCount: 9 },
      { hour: '13:00', loadPct: 24, activeCount: 6 },
      { hour: '14:00', loadPct: 76, activeCount: 19 },
      { hour: '15:00', loadPct: 88, activeCount: 22 },
      { hour: '16:00', loadPct: 80, activeCount: 20 },
      { hour: '17:00', loadPct: 44, activeCount: 11 },
      { hour: '18:00', loadPct: 16, activeCount: 4 }
    ],
    Thursday: [
      { hour: '08:00', loadPct: 44, activeCount: 11 },
      { hour: '09:00', loadPct: 80, activeCount: 20 },
      { hour: '10:00', loadPct: 96, activeCount: 24 },
      { hour: '11:00', loadPct: 92, activeCount: 23 },
      { hour: '12:00', loadPct: 48, activeCount: 12 },
      { hour: '13:00', loadPct: 36, activeCount: 9 },
      { hour: '14:00', loadPct: 92, activeCount: 23 },
      { hour: '15:00', loadPct: 88, activeCount: 22 },
      { hour: '16:00', loadPct: 72, activeCount: 18 },
      { hour: '17:00', loadPct: 52, activeCount: 13 },
      { hour: '18:00', loadPct: 24, activeCount: 6 }
    ],
    Friday: [
      { hour: '08:00', loadPct: 32, activeCount: 8 },
      { hour: '09:00', loadPct: 68, activeCount: 17 },
      { hour: '10:00', loadPct: 84, activeCount: 21 },
      { hour: '11:00', loadPct: 76, activeCount: 19 },
      { hour: '12:00', loadPct: 20, activeCount: 5 },
      { hour: '13:00', loadPct: 16, activeCount: 4 },
      { hour: '14:00', loadPct: 60, activeCount: 15 },
      { hour: '15:00', loadPct: 72, activeCount: 18 },
      { hour: '16:00', loadPct: 56, activeCount: 14 },
      { hour: '17:00', loadPct: 32, activeCount: 8 },
      { hour: '18:00', loadPct: 12, activeCount: 3 }
    ]
  };


  const scrollToQueue = () => setActiveTab("messages");

  const daySummary = [
    { day: 'Mon', avg: 76, peak: '15:00' },
    { day: 'Tue', avg: 88, peak: '11:00' },
    { day: 'Wed', avg: 68, peak: '15:00' },
    { day: 'Thu', avg: 82, peak: '10:00' },
    { day: 'Fri', avg: 58, peak: '10:00' },
  ];
  const recentBookings = [...bookings].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const toggleDay = (day: string) => setSelectedDay((current) => current === day ? null : day);

  return (
    <div className="telemetry-reference">

      {/* HEADER & SCOPE SELECTOR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div className="telemetry-title"><h1>Analytics</h1><span>Original estimates</span></div>

        {/* Interactive Scope Filters */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200/80 self-start sm:self-auto shadow-xs">
          {(['TODAY', 'WEEK', 'SEMESTER', 'YEAR'] as const).map((s) => (
            <button
              key={s}
              aria-pressed={timeScope === s}
              onClick={() => setTimeScope(s)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                timeScope === s
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              {s === 'TODAY' && 'Today'}
              {s === 'WEEK' && 'Week'}
              {s === 'SEMESTER' && 'Semester 1'}
              {s === 'YEAR' && 'Annual'}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION A: 4-COLUMN SUMMARY CARDS */}
      <div className="telemetry-summary grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {/* Metric 1: Facility Occupancy */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-colors flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Facility occupancy</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building2 className="pulse-icon" aria-hidden="true" />
            </div>
          </div>
          <div className="my-3">
            <div className="text-2xl font-semibold text-slate-900 font-mono tabular-nums tracking-tight">
              {occupancyPct}%
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">In session</span>
            <span className="font-mono font-medium text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md tabular-nums">
              {activeSessions} / {totalLabs} labs
            </span>
          </div>
        </div>

        {/* Metric 2: Hardware in Circulation */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-colors flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Hardware circulation</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Cpu className="pulse-icon" aria-hidden="true" />
            </div>
          </div>
          <div className="my-3">
            <div className="text-2xl font-semibold text-slate-900 font-mono tabular-nums tracking-tight">
              {activeLoansCount} <span className="text-xs font-normal text-slate-400 font-sans">units</span>
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Locker pool</span>
            <span className="font-mono font-medium text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md tabular-nums">
              82% active
            </span>
          </div>
        </div>

        {/* Metric 3: Overdue Returns */}
        <button type="button"
          onClick={scrollToQueue}
          className="bg-white rounded-xl p-5 border border-rose-200 shadow-xs hover:border-rose-300 transition-colors flex flex-col justify-between cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-rose-800">Overdue returns</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="pulse-icon" aria-hidden="true" />
            </div>
          </div>
          <div className="my-3 flex items-baseline justify-between">
            <div className="text-2xl font-semibold text-rose-900 font-mono tabular-nums tracking-tight">
              {overdueCount} <span className="text-xs font-normal text-rose-600 font-sans">units</span>
            </div>
            <ArrowUpRight className="w-4 h-4 text-rose-400 group-hover:text-rose-700 transition-colors" />
          </div>
          <div className="pt-2 border-t border-rose-100 flex items-center justify-between text-xs">
            <span className="text-rose-700 font-medium">Notice required</span>
            <span className="font-mono font-medium text-xs bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-md">
              Action
            </span>
          </div>
        </button>

        {/* Metric 4: Pending Sign-Off & Repair */}
        <button type="button"
          onClick={scrollToQueue}
          className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-colors flex flex-col justify-between cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Pending & repair</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="pulse-icon" aria-hidden="true" />
            </div>
          </div>
          <div className="my-3 flex items-baseline justify-between">
            <div className="text-xl font-semibold text-slate-900 font-mono tabular-nums tracking-tight">
              {pendingCount} <span className="text-xs font-normal text-slate-400 font-sans">review</span> • {inRepairCount} <span className="text-xs font-normal text-slate-400 font-sans">repair</span>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-slate-800 transition-colors" />
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Queue status</span>
            <span className="font-mono font-medium text-xs text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
              Sign-off needed
            </span>
          </div>
        </button>

      </div>

      <div className="telemetry-overview">
        <section className="dashboard-panel">
          <h2>Booking overview</h2>
          <div className="telemetry-chart-summary">
            <div><span>In session</span><strong>{activeSessions}</strong></div>
            <div><span>Pending review</span><strong>{pendingCount}</strong></div>
          </div>
          <ul className="telemetry-bars" aria-label="Average occupancy by weekday">
            {daySummary.map(({ day, avg }) => (
              <li key={day}>
                <button type="button" aria-label={`${day}: ${avg}% average occupancy`}
                  aria-pressed={selectedDay === day}
                  onClick={() => toggleDay(day)}>
                  <strong>{avg}%</strong>
                  <span className="telemetry-bar-track" aria-hidden="true">
                    <span style={{ height: avg + '%' }} />
                  </span>
                  <span>{day}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="dashboard-panel telemetry-capacity">
          <h2>Facility capacity</h2>
          <RadialGauge value={occupancyPct} size={174} strokeWidth={18} color="#793cf4" trackColor="#f0ecfa" />
          <p>{activeSessions} in session · {totalLabs} labs</p>
        </section>
      </div>

      <section className="dashboard-panel">
        <h2>Recent bookings</h2>
        {recentBookings.length ? (
          <div className="analytics-table-scroll">
            <table className="analytics-table">
              <thead><tr><th scope="col">Booked by</th><th scope="col">Booking ID</th><th scope="col">Space</th><th scope="col">Date</th><th scope="col">Status</th></tr></thead>
              <tbody>{recentBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.userName}</td>
                  <td>{booking.tokenCode}</td>
                  <td><button type="button" onClick={() => navigateToRoomSchedule(booking.roomId)}>{booking.roomName}</button></td>
                  <td>{booking.date}</td>
                  <td><span className="dashboard-status">{booking.status}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p>No bookings yet.</p>}
      </section>

      {/* SECTION B: MATRIX & DEMAND (2-COLUMN BENTO) */}
      <div className="telemetry-detail-grid telemetry-detail-grid--occupancy">

        {/* 1. Peak Utilization Heatmap Matrix (7 cols) */}
        <section className="dashboard-panel telemetry-detail">
          <div>
            <div className="telemetry-detail-heading">
              <h2>Occupancy matrix <span>08:00–19:00</span></h2>

              <div className="telemetry-legend">
                <span className="flex items-center gap-1.5">
                  <span className="telemetry-swatch telemetry-load--low" />
                  <span>0–30%</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="telemetry-swatch telemetry-load--mid" />
                  <span>31–70%</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="telemetry-swatch telemetry-load--high" />
                  <span>71–100%</span>
                </span>
              </div>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto">
              <table className="telemetry-matrix" aria-label="Hourly occupancy by weekday">
                <thead>
                  <tr>
                    <th scope="col">
                      Day
                    </th>
                    {HOURS.map((h) => (
                      <th key={h} scope="col">
                        {h.slice(0, 2)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DAYS.map((day) => {
                    const shortDay = day.slice(0, 3);
                    const isSelected = selectedDay === shortDay;

                    return (
                      <tr key={day} data-selected={isSelected}>
                        <th scope="row">
                          <button type="button" aria-pressed={isSelected} onClick={() => toggleDay(shortDay)}>
                            {shortDay}
                          </button>
                        </th>
                        {heatmapData[day].map((cell) => {
                          const band = cell.loadPct <= 30 ? 'low' : cell.loadPct <= 70 ? 'mid' : 'high';
                          const inspectCell = () => setHoveredCell({ day, hour: cell.hour, pct: cell.loadPct, activeCount: cell.activeCount });

                          return (
                            <td key={cell.hour}>
                              <button
                                type="button"
                                aria-label={`${day} ${cell.hour}: ${cell.loadPct}% load (${cell.activeCount}/25 labs)`}
                                onMouseEnter={inspectCell}
                                onMouseLeave={() => setHoveredCell(null)}
                                onFocus={inspectCell}
                                onBlur={() => setHoveredCell(null)}
                                onClick={() => toggleDay(shortDay)}
                                className={`telemetry-cell telemetry-load--${band}`}
                              >
                                {cell.loadPct}%
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Daily Average Strip */}
            <div className="telemetry-days">
              {daySummary.map((d) => (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => toggleDay(d.day)}
                  aria-pressed={selectedDay === d.day}
                >
                  <span>{d.day}</span>
                  <strong>{d.avg}%</strong>
                  <small>Peak {d.peak}</small>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Inspection Bar */}
          <div className="telemetry-detail-footer">
            {hoveredCell ? (
              <span className="font-medium text-slate-900">
                {hoveredCell.day} {hoveredCell.hour} — <strong>{hoveredCell.pct}% load</strong> ({hoveredCell.activeCount}/25 labs)
              </span>
            ) : selectedDay ? (
              <span className="font-medium text-slate-800">
                Selected day: <strong>{selectedDay}</strong>
              </span>
            ) : (
              <span>Hourly occupancy</span>
            )}
            <span className="telemetry-pill telemetry-pill--purple">
              Peak: Tue 11:00 (96%)
            </span>
          </div>
        </section>

        {/* 2. Laboratory Demand Ranking (5 cols) */}
        <section className="dashboard-panel telemetry-detail">
          <div>
            <div className="telemetry-detail-heading">
              <h2>Laboratory demand ranking</h2>
              <span className="telemetry-pill">Top 4</span>
            </div>

            {/* Laboratory Demand Radial Gauges */}
            <div className="telemetry-metric-grid">
              {[
                { 
                  name: 'Micro Lab [MM1]', 
                  pct: 88, 
                  status: '88% peak', 
                  sub: '47 PCs • Block A',
                  gaugeColor: '#793cf4',
                  badgeClass: 'telemetry-pill--purple'
                },
                { 
                  name: 'CCNA Lab', 
                  pct: 74, 
                  status: '74% load', 
                  sub: '41 PCs • Block B',
                  gaugeColor: '#f3953e',
                  badgeClass: 'telemetry-pill--orange'
                },
                { 
                  name: 'Robotic Teaching Lab', 
                  pct: 65, 
                  status: '65% active', 
                  sub: '25 Pax • Block B',
                  gaugeColor: '#9b68fa',
                  badgeClass: 'telemetry-pill--purple'
                },
                { 
                  name: 'Lecture Room 2 [BK2]', 
                  pct: 48, 
                  status: '48% moderate', 
                  sub: '36 Pax • Block B',
                  gaugeColor: '#f7ae68',
                  badgeClass: 'telemetry-pill--orange'
                }
              ].map((lab) => (
                <div 
                  key={lab.name} 
                  className="telemetry-metric"
                >
                  <RadialGauge
                    value={lab.pct}
                    size={68}
                    strokeWidth={8}
                    color={lab.gaugeColor}
                    trackColor="#eeeaf4"
                  />
                  <div className="telemetry-metric-label">
                    {lab.name}
                  </div>
                  <div className="telemetry-secondary">
                    {lab.sub}
                  </div>
                  <span className={`telemetry-pill ${lab.badgeClass}`}>
                    {lab.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Purpose Split Badge Row */}
          <div className="telemetry-detail-footer">
            <span>Coursework: 55%</span>
            <span>FYP: 35%</span>
            <span>Events: 10%</span>
          </div>
        </section>

      </div>

      {/* SECTION C: HARDWARE TURNOVER & DEFECT AUDIT (2-COLUMN BENTO) */}
      <div className="telemetry-detail-grid telemetry-detail-grid--inventory">

        {/* 1. Hardware Inventory Turnover (6 cols) */}
        <section className="dashboard-panel telemetry-detail">
          <div>
            <div className="telemetry-detail-heading">
              <h2>Hardware inventory turnover</h2>
              <span className="telemetry-pill">3.4 days avg</span>
            </div>

            <ul className="telemetry-detail-list">
              {[
                { 
                  name: 'NVIDIA Jetson Orin Nano (8GB)', 
                  active: 12, 
                  total: 12, 
                  pct: 100, 
                  tag: '100% critical', 
                  tagColor: 'telemetry-pill--orange'
                },
                { 
                  name: 'Raspberry Pi 4 Model B Kits', 
                  active: 18, 
                  total: 25, 
                  pct: 72, 
                  tag: '72% active', 
                  tagColor: 'telemetry-pill--purple'
                },
                { 
                  name: 'Rigol Digital Oscilloscopes', 
                  active: 8, 
                  total: 15, 
                  pct: 53, 
                  tag: '53% in use', 
                  tagColor: 'telemetry-pill--purple'
                },
                { 
                  name: 'Arduino Mega 2560 Pro Kits', 
                  active: 8, 
                  total: 20, 
                  pct: 40, 
                  tag: '40% in use', 
                  tagColor: 'telemetry-pill--purple'
                }
              ].map((item) => (
                <li key={item.name} className="telemetry-inventory-row">
                  <div>
                    <div className="telemetry-metric-label">
                      {item.name}
                    </div>
                    <div className="telemetry-secondary">
                      {item.active} / {item.total} units in circulation
                    </div>
                  </div>
                  <span className={`telemetry-pill ${item.tagColor}`}>
                    {item.tag}
                  </span>
                  <div className="telemetry-inventory-track" aria-hidden="true">
                    <span data-critical={item.pct === 100} style={{ width: item.pct + '%' }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="telemetry-detail-footer">
            <span>Circulation pool</span>
            <strong>46 units active</strong>
          </div>
        </section>

        {/* 2. Condition Breakdown & QA Desk (6 cols) */}
        <section className="dashboard-panel telemetry-detail">
          <div>
            <div className="telemetry-detail-heading">
              <h2>Defect audit breakdown</h2>
              <span className="telemetry-pill telemetry-pill--orange">3 flagged assets</span>
            </div>

            {/* Defect Categories with Radial Gauges */}
            <div className="telemetry-metric-grid telemetry-metric-grid--defects">
              {[
                { 
                  label: 'Missing cables & adapters', 
                  pct: 52, 
                  color: '#793cf4',
                  badge: '52% loss',
                  badgeClass: 'telemetry-pill--purple'
                },
                { 
                  label: 'Chassis & port damage', 
                  pct: 31, 
                  color: '#f3953e',
                  badge: '31% wear',
                  badgeClass: 'telemetry-pill--orange'
                },
                { 
                  label: 'Power & boot failures', 
                  pct: 17, 
                  color: '#a687dc',
                  badge: '17% fault',
                  badgeClass: 'telemetry-pill--purple'
                }
              ].map((def) => (
                <div 
                  key={def.label} 
                  className="telemetry-metric"
                >
                  <RadialGauge
                    value={def.pct}
                    size={62}
                    strokeWidth={7.5}
                    color={def.color}
                    trackColor="#eeeaf4"
                  />
                  <span className="telemetry-metric-label">
                    {def.label}
                  </span>
                  <span className={`telemetry-pill ${def.badgeClass}`}>
                    {def.badge}
                  </span>
                </div>
              ))}
            </div>

            {/* Active Defect Asset Records */}
            <div className="telemetry-records">
              <h3>Active QA quarantine records</h3>
              {[
                {
                  id: 'hw-jetson-orin-01',
                  tag: 'FCSIT-HW-JET-01',
                  name: 'NVIDIA Jetson Orin Nano',
                  issue: 'Missing 19V DC power barrel adapter & HDMI cable',
                  status: 'Investigating',
                  statusClass: 'telemetry-pill--purple'
                },
                {
                  id: 'hw-esp32-node-06',
                  tag: 'FCSIT-HW-ESP-12',
                  name: 'ESP32 IoT Sensor Node',
                  issue: 'OLED display flickering; pin header solder loose',
                  status: 'Pending parts',
                  statusClass: 'telemetry-pill--orange'
                },
                {
                  id: 'hw-rigol-osc-03',
                  tag: 'FCSIT-HW-OSC-02',
                  name: 'Rigol Digital Oscilloscope',
                  issue: 'Ch 2 BNC ground alligator lead broken clip',
                  status: 'In repair',
                  statusClass: ''
                }
              ].map((flag) => (
                <button
                  key={flag.id}
                  type="button"
                  onClick={() => setActiveTab('hardware')}
                  className="telemetry-record"
                >
                  <span>
                    <strong className="telemetry-metric-label">{flag.name}</strong>
                    <span className="telemetry-secondary">{flag.tag} · {flag.issue}</span>
                  </span>
                  <span className={`telemetry-pill ${flag.statusClass}`}>
                    {flag.status}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Action Trigger */}
          <div className="telemetry-detail-footer">
            <span>Maintenance desk</span>
            <button
              type="button"
              onClick={() => setActiveTab('hardware')}
              className="telemetry-pill telemetry-pill--purple telemetry-passports"
            >
              <span>Inspect passports</span>
              <ChevronRight aria-hidden="true" className="pulse-icon w-3.5 h-3.5" />
            </button>
          </div>
        </section>

      </div>


    </div>
  );
};
