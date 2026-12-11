import { NextRequest, NextResponse } from "next/server";
import { csp } from "./lib/security-headers";

export function proxy(request: NextRequest) {
  const policy = csp(Buffer.from(crypto.randomUUID()).toString("base64"));
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
export const config = { matcher: ["/painel/:path*", "/entrar"] };
