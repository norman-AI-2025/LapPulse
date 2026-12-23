import { Component, type ReactNode } from 'react';

type Status = 'loading' | 'error' | 'maintenance';

const content = {
  loading: { title: 'Loading LabPulse', message: '' },
  error: { title: 'Something went wrong', message: 'LabPulse couldn’t open this page.' },
  maintenance: { title: 'Under maintenance', message: 'LabPulse is temporarily unavailable. Please try again later.' },
};

export function StatusPage({ status }: { status: Status }) {
  const { title, message } = content[status];
  return (
    <main className="workspace-auth pulse-status">
      <section className="dashboard-panel pulse-status-card" aria-labelledby="status-title">
        <span className="pulse-auth-mark" aria-hidden="true">LP</span>
        <div role={status === 'error' ? 'alert' : 'status'}>
          <h1 id="status-title">{title}</h1>
          {message && <p>{message}</p>}
        </div>
        {status === 'loading' ? (
          <div className="pulse-loading-track" aria-hidden="true"><span /></div>
        ) : (
          <button type="button" onClick={() => window.location.reload()}>Try again</button>
        )}
      </section>
    </main>
  );
}

export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <StatusPage status="error" /> : this.props.children;
  }
}
