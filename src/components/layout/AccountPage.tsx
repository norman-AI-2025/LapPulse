import { useLabPulse } from '../../context/LabPulseContext';

export function AccountPage() {
  const { currentUser, logout } = useLabPulse();
  const role = { student: 'Student', lecturer: 'Academic staff', admin: 'Technical officer' };

  return (
    <section className="dashboard-panel pulse-account" aria-labelledby="account-title">
      <h1 id="account-title">Account</h1>
      <div className="pulse-account-profile">
        {currentUser.avatar && <img src={currentUser.avatar} alt="" />}
        <div><strong>{currentUser.name}</strong><span>{role[currentUser.role]}</span></div>
      </div>
      <dl>
        <div><dt>ID</dt><dd>{currentUser.matricOrStaffId}</dd></div>
        <div><dt>Email</dt><dd>{currentUser.email}</dd></div>
        <div><dt>Department</dt><dd>{currentUser.department}</dd></div>
      </dl>
      <div className="pulse-account-actions">
        <button type="button" onClick={logout}>Sign out</button>
      </div>
    </section>
  );
}
