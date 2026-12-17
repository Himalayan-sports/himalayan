// Google sign-in, login page only. The Google ID token is sent to Apps Script (action "login")
// and never stored. Only the short-lived session token Apps Script returns goes in sessionStorage.
const box = document.querySelector('[data-login]');

if (box) {
  const clientId = box.dataset.clientId || '';
  const scriptUrl = box.dataset.appsScriptUrl || '';
  const membersUrl = box.dataset.membersUrl || '/';
  const errorEl = box.querySelector('[data-message="error"]');
  const showError = (on) => errorEl && (errorEl.hidden = !on);

  const onCredential = async (response) => {
    showError(false);
    try {
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'login', idToken: response.credential }),
      });
      const result = await res.json();
      if (!res.ok || !result.ok || !result.sessionToken) throw new Error('login failed');
      try {
        sessionStorage.setItem('hscSession', result.sessionToken);
      } catch {
        // Storage can be blocked (private mode). Sign-in then cannot continue.
        throw new Error('storage unavailable');
      }
      location.assign(membersUrl);
    } catch {
      showError(true);
    }
  };

  if (clientId && scriptUrl) {
    // Google Identity Services is the only external script on the whole site, and only loads here.
    const gsi = document.createElement('script');
    gsi.src = 'https://accounts.google.com/gsi/client';
    gsi.async = true;
    gsi.onload = () => {
      window.google.accounts.id.initialize({ client_id: clientId, callback: onCredential });
      window.google.accounts.id.renderButton(box.querySelector('[data-google-signin]'), {
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'pill',
      });
    };
    gsi.onerror = () => showError(true);
    document.head.appendChild(gsi);
  }
}
