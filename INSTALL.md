# Installatie — Ard Bruin CRM op Netlify (via GitHub, automatische deploys)

Deze handleiding zet het project volledig live: code op GitHub, automatische
deploys op Netlify, met database en login (Identity).

---

## Stap 1 — Zet het project op GitHub

**Zonder commando's (via de website):**
1. Ga naar github.com → **New repository** → naam `ardbruin-crm` → **Private** → **Create repository**.
2. Op de lege repo-pagina: klik **uploading an existing file**.
3. Sleep de **inhoud** van deze projectmap erin:
   `package.json`, `netlify.toml`, `vite.config.js`, `index.html`, `.gitignore`,
   en de mappen `src/`, `netlify/`, `db/`, `public/`.
   - **NIET** meenemen: `node_modules` en `dist` (worden op Netlify gebouwd).
4. Klik **Commit changes**.

**Met commando's (Git), vanuit de projectmap:**
```
git init
git add .
git commit -m "Ard Bruin CRM"
git branch -M main
git remote add origin https://github.com/JOUW-NAAM/ardbruin-crm.git
git push -u origin main
```

---

## Stap 2 — Nieuwe site op Netlify vanuit GitHub

1. Netlify → **Add new site** → **Import an existing project** → **Deploy with GitHub**.
2. Geef Netlify toegang en kies de repo `ardbruin-crm`.
3. Netlify leest `netlify.toml`, dus dit staat al goed:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`
4. Klik **Deploy**. Wacht tot de build klaar is.

> Controleer bij **Deploys → laatste deploy** dat er een **Functions**-sectie is
> met `me`, `werkbonnen`, `stats`, enz. Zo weet je dat de backend live is.

---

## Stap 3 — Database toevoegen aan deze nieuwe site

De database hoort bij de site, dus die zet je hier opnieuw op.

1. In de nieuwe site → **Database** (of via de agent) → maak een Netlify Database aan.
   Dit zet automatisch `NETLIFY_DATABASE_URL`.
2. Open de SQL-console van de database en draai **één keer**, in deze volgorde:
   - de inhoud van `db/schema.sql`
   - daarna de inhoud van `db/rls.sql`
3. Controleer met:
   ```
   select table_name from information_schema.tables where table_schema='public';
   ```
   Je moet o.a. `app_users`, `contacts`, `deals`, `quotes`, `measurements`,
   `werkbonnen` zien.

---

## Stap 4 — Login (Identity) op deze nieuwe site

1. In de site → **Identity** → **Enable Identity**.
2. **Registration** → zet op **Invite only**.
3. **Invite users** → nodig je eigen e-mailadres uit → stel via de mail een
   wachtwoord in. De eerste gebruiker die inlogt wordt automatisch **beheerder**.

---

## Stap 5 — (optioneel) Offertes mailen

Voeg onder **Site settings → Environment variables** toe:
- `EMAIL_API_KEY` — sleutel van Resend of Postmark
- `EMAIL_FROM` — bijv. `info@ardbruin.nl`

Trigger daarna een nieuwe deploy zodat de functies de variabelen oppikken.

---

## Vanaf nu

Elke wijziging die je naar GitHub pusht (of via de website commit), bouwt en
deployt Netlify automatisch — inclusief de functions. Handmatig slepen is
nooit meer nodig.

## Even controleren als er een serverfout is

1. **Deploys → laatste deploy → Functions**: staan de functies er? (zo niet:
   is `netlify.toml` mee-geüpload en staat de repo-root goed?)
2. **Site settings → Environment variables**: staat `NETLIFY_DATABASE_URL` er?
3. **Logs → Functions → me**: hier staat de precieze foutmelding.
   - "relation app_users does not exist" → `db/schema.sql` nog niet gedraaid.
