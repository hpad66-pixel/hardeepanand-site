// The one place that talks to the mail service (Resend today).
// To use another mail provider, replace the body of sendMail and the two
// settings mailReady looks for. Nothing else in the site needs to change.
//
// Settings: RESEND_API_KEY (secret) and SIGNIN_FROM_EMAIL, the address the
// sign-in codes come from. It must be on a domain verified in Resend.
const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const TIMEOUT_MS = 8000;

// A sender is one address, optionally with a name: "Name <address>". Line
// breaks are refused so a setting can never add a header.
const senderOk = value => typeof value === 'string' && value.length <= 200 && /^[^\r\n]*[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>?$/.test(value.trim());

export const mailReady = env => Boolean(env?.RESEND_API_KEY && senderOk(env?.SIGNIN_FROM_EMAIL));

// Sends one message. Returns true when the mail service accepted it.
// Never throws, and never returns the service's own error text.
export async function sendMail(env, { to, subject, text, html }, fetcher = fetch) {
  try {
    const response = await fetcher(RESEND_ENDPOINT, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.SIGNIN_FROM_EMAIL.trim(), to: [to], subject, text, html }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}
