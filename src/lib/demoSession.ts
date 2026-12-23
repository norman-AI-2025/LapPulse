const requestedRole = new URLSearchParams(window.location.search).get('demo');

export const demoRole =
  requestedRole === 'student' || requestedRole === 'lecturer' || requestedRole === 'admin'
    ? requestedRole
    : null;
