import { useLabPulse } from '../../context/LabPulseContext';
import { getMalaysiaDate } from '../../utils/timeUtils';

export function Dashboard() {
  const { currentRole, currentUser, bookings, rooms, hardware, setActiveTab } = useLabPulse();
  const officer = currentRole === 'admin';
  const visibleBookings = officer ? bookings : bookings.filter((booking) => booking.userId === currentUser.id);
  const today = getMalaysiaDate();
  const scheduled = visibleBookings.filter((booking) => booking.status === 'Approved' || booking.status === 'Active');
  const todayBookings = scheduled.filter((booking) => booking.date === today);
  const recentBookings = [...visibleBookings].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today + 'T12:00:00Z');
    date.setUTCDate(date.getUTCDate() + index);
    return {
      date: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString('en', { weekday: 'short', timeZone: 'UTC' }),
    };
  }).map((day) => ({ ...day, count: scheduled.filter((booking) => booking.date === day.date).length }));
  const peak = Math.max(1, ...days.map((day) => day.count));
  const actions = [
    { tab: 'labs', label: 'Book a space' },
    { tab: 'hardware', label: 'Browse hardware' },
    { tab: officer ? 'officer-station' : 'my-passes', label: officer ? 'Scanner station' : 'My passes' },
  ];

  return (
    <div className="dashboard-grid">
      <div className="dashboard-stack">
        <section className="dashboard-hero">
          <h1>LabPulse dashboard</h1>
          <dl>
            <div><dt>Lab spaces</dt><dd>{rooms.length}</dd></div>
            <div><dt>Available equipment</dt><dd>{hardware.reduce((total, item) => total + item.availableUnits, 0)}</dd></div>
          </dl>
        </section>
        <section className="dashboard-panel">
          <h2>Quick actions</h2>
          <div className="dashboard-actions">
            {actions.map(({ tab, label }) => (
              <button key={tab} type="button" onClick={() => setActiveTab(tab)}>{label}</button>
            ))}
          </div>
        </section>
      </div>
      <div className="dashboard-stack">
        <section className="dashboard-panel">
          <h2>Bookings · Next 7 days</h2>
          <ul className="dashboard-chart">
            {days.map((day) => (
              <li key={day.date}>
                <span>{day.count}</span>
                <div className="dashboard-bar-track" aria-hidden="true">
                  <div className="dashboard-bar" style={{ height: day.count / peak * 100 + '%' }} />
                </div>
                <span>{day.label}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="dashboard-panel">
          <h2>{officer ? 'Recent bookings' : 'My bookings'}</h2>
          {recentBookings.length ? (
            <ul className="dashboard-list">
              {recentBookings.map((booking) => (
                <li key={booking.id}>
                  <div><strong>{booking.roomName}</strong><span>{booking.date} · {booking.slot}</span></div>
                  <span className="dashboard-status">{booking.status}</span>
                </li>
              ))}
            </ul>
          ) : <p>No bookings yet.</p>}
        </section>
      </div>
      <section className="dashboard-panel dashboard-today">
        <h2>Today’s schedule</h2>
        {todayBookings.length ? (
          <ul className="dashboard-list">
            {todayBookings.map((booking) => (
              <li key={booking.id}><div><strong>{booking.roomName}</strong><span>{booking.slot}</span></div></li>
            ))}
          </ul>
        ) : <p>No scheduled bookings today.</p>}
        <button className="dashboard-link" type="button" onClick={() => setActiveTab('labs')}>View lab spaces</button>
      </section>
    </div>
  );
}
