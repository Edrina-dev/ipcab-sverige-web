/**
 * Cloudflare Pages Function: POST /api/contact
 *
 * Tar emot kontaktformuläret och skickar det som e-post via Resend (https://resend.com).
 *
 * Miljövariabler (Cloudflare Pages → Settings → Variables and Secrets):
 *   RESEND_API_KEY  (secret)  API-nyckel från Resend
 *   CONTACT_TO                Mottagare, t.ex. ipcab@ipcab.org
 *   CONTACT_FROM              Avsändare på en domän verifierad i Resend,
 *                             t.ex. "Ipcab webbformulär <webb@ipcabsverige.com>"
 */

const MAX = { name: 200, email: 200, phone: 50, message: 5000 };

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export async function onRequestPost({ request, env }) {
  const wantsJson = (request.headers.get("accept") || "").includes("application/json");
  const done = (ok, error, status) =>
    wantsJson
      ? json(ok ? { ok: true } : { ok: false, error }, status || (ok ? 200 : 400))
      : Response.redirect(new URL(ok ? "/?skickat=1#contact" : "/?fel=1#contact", request.url).toString(), 303);

  let form;
  try {
    form = await request.formData();
  } catch {
    return done(false, "Ogiltig förfrågan");
  }

  // Honeypot: bottar fyller i det dolda fältet. Låtsas att allt gick bra.
  if ((form.get("website") || "").toString().trim() !== "") return done(true);

  const field = (k) => (form.get(k) || "").toString().trim().slice(0, MAX[k]);
  const name = field("name");
  const email = field("email");
  const phone = field("phone");
  const message = field("message");

  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return done(false, "Fyll i namn, giltig e-post och meddelande");
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    console.error("Kontaktformulär: RESEND_API_KEY, CONTACT_TO eller CONTACT_FROM saknas");
    return done(false, "Formuläret är inte konfigurerat", 500);
  }

  const text = `Namn: ${name}\nE-post: ${email}\nTelefon: ${phone || "-"}\n\n${message}`;
  const html =
    `<p><strong>Namn:</strong> ${escapeHtml(name)}<br>` +
    `<strong>E-post:</strong> ${escapeHtml(email)}<br>` +
    `<strong>Telefon:</strong> ${escapeHtml(phone || "-")}</p>` +
    `<p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: env.CONTACT_TO.split(",").map((s) => s.trim()),
      reply_to: email,
      subject: `Kontaktförfrågan från ipcabsverige.com – ${name}`,
      text,
      html,
    }),
  });

  if (!res.ok) {
    console.error("Resend-fel", res.status, await res.text());
    return done(false, "Kunde inte skicka e-post", 502);
  }
  return done(true);
}

export function onRequest() {
  return json({ ok: false, error: "Method not allowed" }, 405);
}
