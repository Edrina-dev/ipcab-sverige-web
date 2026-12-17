/**
 * Cloudflare Worker för ipcabsverige.com.
 *
 * Statiska filer i ./public serveras direkt av Cloudflare (se [assets] i wrangler.toml),
 * inklusive _redirects och _headers. Workern körs bara för adresser som inte är en fil,
 * dvs. kontaktformulärets API.
 */
import { handleContact } from "./contact.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") {
        return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
          status: 405,
          headers: { "content-type": "application/json; charset=utf-8", allow: "POST" },
        });
      }
      return handleContact(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
