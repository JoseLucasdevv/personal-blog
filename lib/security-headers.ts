import { createHash } from "node:crypto";
import { themeScript } from "./theme-preference";

const themeHash = createHash("sha256").update(themeScript).digest("base64");

export function csp(nonce?: string) {
  const dev = process.env.NODE_ENV === "development";
  const scripts = nonce
    ? `'nonce-${nonce}' 'strict-dynamic' 'sha256-${themeHash}'`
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
