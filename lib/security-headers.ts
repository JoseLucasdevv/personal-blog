export function csp(nonce?: string) {
  const dev = process.env.NODE_ENV === "development";
  const scripts = nonce
    ? "'nonce-" + nonce + "' 'strict-dynamic'"
    : "'self' 'unsafe-inline'";
  return [
    "default-src 'self'",
    "script-src " + scripts + (dev ? " 'unsafe-eval'" : ""),
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https://res.cloudinary.com data: blob:",
    "font-src 'self'",
    "connect-src 'self'" + (dev ? " ws: wss:" : ""),
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join("; ");
}
