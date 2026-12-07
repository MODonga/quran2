import { NextResponse, type NextRequest } from "next/server";

/**
 * One nonce per request. Next.js picks the nonce out of this header and stamps it
 * on the scripts it renders, and the layout reads it for the inline theme script.
 */
function createNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}

function apiOrigin(): string {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:8000/api";
  try {
    return new URL(apiUrl).origin;
  } catch {
    return "";
  }
}

function buildCsp(nonce: string): string {
  const origin = apiOrigin();
  return [
    "default-src 'self'",
    // No 'unsafe-inline': only scripts carrying this request's nonce may run.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    // Inline style attributes cannot carry a nonce, so styles keep 'unsafe-inline'.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "media-src 'self' blob:",
    `connect-src 'self'${origin ? ` ${origin}` : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

export function middleware(request: NextRequest) {
  const nonce = createNonce();
  const csp = buildCsp(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
