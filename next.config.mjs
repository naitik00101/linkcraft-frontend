/**
 * Next.js config: API proxy, standalone build output and security headers.
 *
 * Flow: browser → Next (this app, port 3000) → /api/* is rewritten to the NestJS API (API_ORIGIN).
 * The browser only ever talks to one origin, so cookies and CSP can stay strict ('self').
 * Changes here need a dev server restart; Next reads this file only at startup.
 */

// Where /api/* is proxied to. Rewrites are written into the build output,
// so a Docker image must get this value at build time too (see Dockerfile).
const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:4000"

// Dev mode needs eval (React Refresh / HMR) and a websocket for hot reload; production needs neither.
const isDev = process.env.NODE_ENV !== "production"

/**
 * Builds the Content-Security-Policy value.
 * WHY each source is allowed:
 * - script 'unsafe-inline': Next injects small inline scripts (RSC payload) and we do not use nonces yet.
 * - style 'unsafe-inline': React `style={...}` attributes and Next's injected styles.
 * - fonts.googleapis.com / fonts.gstatic.com: app/layout.tsx loads Geist and Instrument Sans from Google Fonts.
 * - img https: images can come from any https host (avatars, logos); http and other schemes stay blocked.
 * - connect cdn.jsdelivr.net: LocationSelect fetches country/state/city JSON from there (countries-browser).
 * - frame-ancestors 'self': only this origin can embed the app in an iframe (matches X-Frame-Options: SAMEORIGIN).
 * @returns {string} the header value, one directive per `;`.
 */
function contentSecurityPolicy() {
  const directives = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "img-src": ["'self'", "data:", "blob:", "https:"],
    "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
    "connect-src": ["'self'", "https://cdn.jsdelivr.net", ...(isDev ? ["ws:"] : [])],
    "media-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'self'"],
  }
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ")
}

// Sent on every response. X-Frame-Options is the old-browser twin of CSP frame-ancestors.
const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy() },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Hides "X-Powered-By: Next.js" so the response does not advertise the framework.
  poweredByHeader: false,
  // Emits .next/standalone (server.js + only the node_modules it needs) for a small Docker image.
  output: "standalone",
  /**
   * Proxies /api/* to the backend so the browser sees one origin.
   * @returns {Promise<import('next/dist/lib/load-custom-routes').Rewrite[]>}
   */
  async rewrites() {
    // console.debug("[next.config] proxy /api →", apiOrigin)
    return [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }]
  },
  /**
   * Adds the security headers to every route.
   * @returns {Promise<import('next/dist/lib/load-custom-routes').Header[]>}
   */
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
}

export default nextConfig
