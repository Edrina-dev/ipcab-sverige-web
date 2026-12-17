# ipcabsverige.com – statisk sida för Cloudflare Pages

Ersätter den gamla IIS/ASP.NET-versionen (en sparad kopia av en Webbess-sida) med en
ren statisk sida plus en Cloudflare Pages Function för kontaktformuläret.

```
public/                 Allt som publiceras (HTML, CSS, JS, bilder)
  index.html
  css/style.css
  js/main.js            Mobilmeny, aktiv menypunkt, formulärhantering
  img/                  Optimerade bilder (cover, welding, logga, ikon)
  _redirects            301 från gamla .aspx-adresser till /
  _headers              Säkerhets- och cache-headers
  robots.txt, sitemap.xml
functions/api/contact.js  POST /api/contact – skickar formuläret som e-post via Resend
wrangler.toml
```

## Köra lokalt

```bash
npx wrangler pages dev public
```

Öppna http://localhost:8788. Lägg nycklar för lokal test i `.dev.vars` (ignoreras av git):

```
RESEND_API_KEY=re_xxx
CONTACT_TO=ipcab@ipcab.org
CONTACT_FROM=Ipcab webbformulär <webb@ipcabsverige.com>
```

## Publicera på Cloudflare Pages

1. Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git** och välj detta repo.
2. Build command: *(tomt)* · Build output directory: `public`.
3. **Settings → Variables and Secrets** (Production):
   - `RESEND_API_KEY` (typ *Secret*)
   - `CONTACT_TO` = `ipcab@ipcab.org`
   - `CONTACT_FROM` = t.ex. `Ipcab webbformulär <webb@ipcabsverige.com>`
4. **Custom domains**: lägg till `www.ipcabsverige.com` och `ipcabsverige.com`.
   Om domänens DNS ligger hos Cloudflare skapas posterna automatiskt; annars flytta
   namnservrarna till Cloudflare eller peka en CNAME mot `<projekt>.pages.dev`.
5. Skapa en **Redirect Rule** (Rules → Redirect Rules) som skickar `ipcabsverige.com/*`
   till `https://www.ipcabsverige.com/$1` (301), så att allt hamnar på en adress.

Alternativt direkt från terminalen:

```bash
npx wrangler pages deploy public --project-name ipcab-sverige-web
```

```bash
npx wrangler pages secret put RESEND_API_KEY --project-name ipcab-sverige-web
```

## Kontaktformuläret (Resend)

1. Skapa konto på https://resend.com (gratisnivån räcker: 3 000 mejl/månad).
2. **Domains → Add domain** `ipcabsverige.com` och lägg in de DNS-poster Resend visar
   (SPF/DKIM) i Cloudflare DNS.
3. Skapa en API-nyckel och lägg den som `RESEND_API_KEY` enligt ovan.

Formuläret har ett dolt "honeypot"-fält mot spambottar. Om utskicket misslyckas visas
e-postadress och telefonnummer för besökaren i stället.
