# Ard Bruin CRM — Netlify codebase

Een beveiligde webapp-versie van het CRM: React-frontend, Netlify Functions als
API, Netlify DB (Neon Postgres) als database en Netlify Identity als login.
De rechten uit het technische document zijn hierin afgedwongen op de server:

- **Beheerder** ziet en beheert alles.
- **Werknemer** ziet alleen **Werkbonnen** en **Metingen**, en alleen de eigen records.

## Wat zit erin

```
db/schema.sql              database-tabellen (draai eenmalig)
db/rls.sql                 optionele RLS-hardening (defense in depth)
netlify/functions/         de API (per onderdeel), met:
  _lib/auth.mjs            leest de ingelogde gebruiker uit Netlify Identity
  _lib/permissions.mjs     de rechtenmatrix (beheerder/werknemer)
  _lib/crud.mjs            generieke, rechten-bewuste CRUD
  werkbonnen/metingen/...  dunne endpoints per onderdeel
src/                       React-frontend (login-poort + rol-navigatie + schermen)
netlify.toml               build- en routeconfiguratie
```

## Rechten worden op 3 lagen bewaakt

1. **Interface** — de navigatie toont per rol alleen de toegestane schermen.
2. **API (functions)** — elke aanroep controleert de rol vóór elke actie
   (`_lib/crud.mjs` + `_lib/permissions.mjs`). Dit is de werkende beveiliging.
3. **Database (RLS)** — `db/rls.sql` als extra sluitende laag (zie daar).

> De rol komt uit de **database** (tabel `app_users`), niet uit de token, zodat
> niemand zichzelf tot beheerder kan maken.

## Eenmalige installatie

1. **Zet het project op Netlify** (via Git of `netlify init`).
2. **Database aanzetten:** in je Netlify-project → *Add database* → **Netlify DB (Neon)**.
   Hiermee wordt automatisch de omgevingsvariabele `NETLIFY_DATABASE_URL` gezet.
3. **Schema laden:** open de database (Neon-console of `psql`) en draai
   `db/schema.sql`. Optioneel daarna `db/rls.sql` (zie het bestand voor de voorwaarde).
4. **Login aanzetten:** in je Netlify-project → **Identity** → *Enable Identity*.
   Zet registratie op *Invite only* (dit is een intern systeem).
   Voeg jezelf toe via **Invite users**.
5. **Rollen (optioneel via token):** de eerste gebruiker die inlogt wordt
   automatisch **beheerder**; daarna kun je rollen beheren in het scherm *Gebruikers*.

## Lokaal draaien

```bash
npm install
netlify dev
```

`netlify dev` serveert de React-app én de functions, en regelt de Identity-context.
Zorg dat `NETLIFY_DATABASE_URL` beschikbaar is (uit je Netlify-project of `.env`).

## Deployen

```bash
git push        # als het project aan Git/Netlify hangt
# of:
netlify deploy --prod
```

## Nieuwe onderdelen toevoegen

Een nieuw onderdeel (bijv. de volledige pijplijn of offertes-UI) volgt hetzelfde
patroon: een dunne function met `makeCrud({ table, resource, columns })`, een
regel in de rechtenmatrix, en een scherm dat `api.list/create/update/remove`
gebruikt. De endpoints `deals`, `bedrijven` en `offertes` staan al klaar; de
bijbehorende schermen kun je één-op-één overnemen uit het bestaande prototype.

## Beveiliging & AVG (checklist)

- RLS aanzetten zodra Neon-JWT-autorisatie is ingericht (`db/rls.sql`).
- Geheimen alleen in Netlify-omgevingsvariabelen, nooit in de frontend.
- Identity op *Invite only*; sterk wachtwoordbeleid en 2FA aanraden.
- EU-regio voor database en opslag; verwerkersovereenkomsten; privacyverklaring.
- Automatische back-ups van de database; herstel testen.

## E-mail en ondertekenen

- **Offerte mailen:** stel `EMAIL_API_KEY` en `EMAIL_FROM` in (Resend of Postmark).
  Zonder sleutel wordt de offerte wel als "verstuurd" gemarkeerd, maar niet gemaild.
- **In de app ondertekenen:** knop "Laten ondertekenen" bij een offerte; de klant
  tekent op het scherm. De handtekening gaat naar **Netlify Blobs**, de offerte
  wordt "ondertekend" en de gekoppelde deal springt naar **Gewonnen**.
- **Op afstand ondertekenen:** de mail bevat een beveiligde link
  (`/onderteken?id=...&token=...`) naar een publieke pagina waar de klant tekent.
  Diezelfde flow zet de offerte op "ondertekend" en de deal op "Gewonnen".

## Beperkingen van deze scaffold

- Sublijsten (uren, ruimtes, offerteregels) staan als JSON in de rijen; voor
  zware rapportage kun je ze naar aparte tabellen halen.
- Werkbon-handtekeningen gebruiken nu nog tekstvelden; die kun je op dezelfde
  manier als de offerte naar Netlify Blobs verplaatsen.
