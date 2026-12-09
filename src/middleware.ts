import { defineMiddleware } from "astro:middleware";
import { acceptsMarkdown, appendVary, markdownPathFor } from "@/lib/markdown-negotiation";
import { visaCutoverCacheControl } from "@/lib/visa-policy-clock";

export const onRequest = defineMiddleware(async (context, next) => {
  const startedAt = Date.now();
  if (context.url.hostname === "www.multipassrank.com") {
    const canonical = new URL(context.url);
    canonical.hostname = "multipassrank.com";
    return Response.redirect(canonical, 308);
  }

  const negotiableMethod = ["GET", "HEAD"].includes(context.request.method);
  const markdownPath = negotiableMethod
    ? markdownPathFor(context.url.pathname)
    : undefined;
  const serveMarkdown = Boolean(markdownPath && acceptsMarkdown(context.request.headers.get("Accept")));
  const response = serveMarkdown
    ? await next(new URL(`${markdownPath}${context.url.search}`, context.url))
    : await next();
  const headers = new Headers(response.headers);
  if (markdownPath) headers.set("Vary", appendVary(headers.get("Vary"), "Accept"));
  const originalCacheControl = headers.get("Cache-Control");
  const cacheControl = originalCacheControl && visaCutoverCacheControl(originalCacheControl, startedAt);
  if (cacheControl && cacheControl !== originalCacheControl) {
    headers.set("Cache-Control", cacheControl);
    headers.delete("Cloudflare-CDN-Cache-Control");
  }
  if (cacheControl?.includes("public") && !headers.has("Cloudflare-CDN-Cache-Control")) {
    const edgeTtl = cacheControl.match(/s-maxage=(\d+)/)?.[1] ?? cacheControl.match(/max-age=(\d+)/)?.[1] ?? "300";
    const staleTtl = cacheControl.match(/stale-while-revalidate=(\d+)/)?.[1] ?? "86400";
    headers.set("Cloudflare-CDN-Cache-Control", `public, max-age=${edgeTtl}, stale-while-revalidate=${staleTtl}`);
    headers.set("Cache-Tag", "multipass-public");
  }
  headers.set("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; script-src 'self' 'unsafe-inline' https://plausible.io; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' https://plausible.io; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});
