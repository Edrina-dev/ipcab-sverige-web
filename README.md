# ipcabsverige.com – statisk sida för Cloudflare Workers

Ersätter den gamla IIS/ASP.NET-versionen (en sparad kopia av en Webbess-sida) med en
ren statisk sida som körs som en Cloudflare Worker med statiska filer (static assets).
Workern hanterar bara kontaktformuläret; allt annat serveras direkt från `public/`.

```
public/                 Allt som publiceras (HTML, CSS, JS, bilder)
  index.html
  css/style.css
  js/main.js            Mobilmeny, aktiv menypunkt, formulärhantering
  img/                  Optimerade bilder (cover, welding, logga, ikon)
  _redirects            301 från gamla .aspx-adresser till /
  _headers              Säkerhets- och cache-headers
  robots.txt, sitemap.xml
src/index.js            Worker: skickar /api/contact till formulärhanteraren, resten till public/
src/contact.js          POST /api/contact – skickar formuläret som e-post via Resend
wrangler.toml
```

## Köra lokalt

```bash
npx wrangler dev
```

Öppna http://localhost:8787. Lägg nycklar för lokal test i `.dev.vars` (ignoreras av git):

```
RESEND_API_KEY=re_xxx
```

## Publicera på Cloudflare (Workers & Pages → Create → Import a repository)

1. Välj repot `Edrina-dev/ipcab-sverige-web`.
2. Fyll i:
   - **Project name:** `ipcab-sverige-web` (måste vara samma som `name` i `wrangler.toml`)
   - **Build command:** *(tomt)*
   - **Deploy command:** `npx wrangler deploy`
   - **Preview command:** `npx wrangler versions upload`
3. Under **Settings → Build → Branch control** ska produktionsgrenen vara `main`
   (pull requesten måste vara sammanfogad till `main` först).
4. **Settings → Variables and Secrets**: lägg till `RESEND_API_KEY` som typ *Secret*.
   `CONTACT_TO` och `CONTACT_FROM` kommer från `wrangler.toml` och kan ändras där.
5. **Settings → Domains & Routes → Add → Custom domain**: lägg till
   `www.ipcabsverige.com` och `ipcabsverige.com`. Domänens DNS måste ligga hos Cloudflare.
6. Skapa en **Redirect Rule** (domänen → Rules → Redirect Rules) som skickar
   `ipcabsverige.com/*` till `https://www.ipcabsverige.com/${1}` (301).

Alternativt direkt från terminalen:

```bash
npx wrangler deploy
```

```bash
npx wrangler secret put RESEND_API_KEY
```

## Kontaktformuläret (Resend)

1. Skapa konto på https://resend.com (gratisnivån räcker: 3 000 mejl/månad).
2. **Domains → Add domain** `ipcabsverige.com` och lägg in de DNS-poster Resend visar
   (SPF/DKIM) i Cloudflare DNS.
3. Skapa en API-nyckel och lägg den som `RESEND_API_KEY` enligt ovan.

Formuläret har ett dolt "honeypot"-fält mot spambottar. Om utskicket misslyckas visas
e-postadress och telefonnummer för besökaren i stället.
