<div align="center">

<img src="docs/logo.svg" width="72" height="72" alt="Quotely logo" />

# Quotely

**Quotations and GST invoices that look as good as your work.**

Set up your letterhead once, pick items from your own catalogue, and send a print-ready PDF or a link your client can accept from their phone.

![Next.js](https://img.shields.io/badge/Next.js-16-131B2E?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-2446D8?logo=react&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-1D8A58?logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-0F766E?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-95%20passing-1D8A58)

**[getquotely.vercel.app](https://getquotely.vercel.app)**

</div>

<br />

![Quotely landing page with a live, restylable quotation](docs/screenshots/hero.png)

## Why Quotely

Most small manufacturers and service firms still write quotations in Word: copy last month's file, fix the header, retype the items, export a PDF, email it, then send "updated quot" three more times. Quotely replaces that loop.

- **Letterhead, once.** Logo, address, GSTIN, signature and bank details live in one place and appear on every document.
- **Items, not typing.** Type two letters and pick from your saved items. Make, rate, unit and HSN fill in; totals, GST and the amount in words follow.
- **Revisions, not re-sends.** Change a sent quotation and it becomes revision 2. The old copy is kept, and the share link always shows the latest.
- **A link your client can act on.** They open a clean page on any phone, download the PDF and accept with their name. You see when it was opened.

## Free and Premium

Anyone can sign up and make unlimited quotations and invoices, with PDF download and no watermark. The free plan stores nothing: the letterhead, client and items are typed each time. Premium keeps all of it, adds numbering, revisions, share links and the documents list, and is switched on by an admin, either by invitation or from a request sent inside the app.

![Free and Premium plans](docs/screenshots/plans.png)

## Three layouts, one source of truth

Every document renders from a single React component, so the editor preview, the client's share page and the PDF are always identical. Pick a layout, a typeface and a brand colour per company or per document.

![Studio, Classic and Bold layouts side by side](docs/screenshots/layouts.png)

## Features

|                                 |                                                                                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Quotations and tax invoices** | Turn an accepted quotation into an invoice in one click, with invoice defaults (due date, bank details, no letter wording).                                              |
| **Three pricing modes**         | Price each line, quote one lump-sum total, or list items with no prices.                                                                                                 |
| **Indian GST**                  | CGST + SGST or IGST, or "GST extra" as a note. Lakh/crore grouping and amount in words.                                                                                  |
| **Your numbering**              | Patterns such as `QT/{SEQ}/{FY}` or `ACME/{SEQ}/{REV}/{FY}` with April–March financial years. Continue an existing series from any number.                               |
| **Bill of materials**           | Attach a component list with make and quantity as a separate annexure page.                                                                                              |
| **Letter wording**              | Salutation, subject, opening and closing lines saved per company, editable per document.                                                                                 |
| **Terms library**               | Payment, delivery, transport and warranty terms added with one tap and reordered by drag and drop.                                                                       |
| **Share links**                 | Unguessable links with view counts, client acceptance, a QR code on the PDF and rich WhatsApp previews. Turn a link off at any time.                                     |
| **Multiple companies**          | Separate letterheads, numbering, items and clients for each business under one login.                                                                                    |
| **Free and Premium**            | Anyone can sign up free: unlimited documents and PDFs, nothing stored. Premium (invited or approved from `/app/admin`) saves everything. Enforced by row-level security. |
| **Usage meters**                | The admin page shows database and storage use against the free plan, with warnings at 70% and 90%.                                                                       |
| **Autosave**                    | Every edit saves in the background, including the last keystrokes before you navigate away.                                                                              |

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/editor.png" alt="Document editor with live A4 preview" /></td>
    <td width="50%"><img src="docs/screenshots/documents.png" alt="Documents list with statuses and totals" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Editor with live A4 preview</sub></td>
    <td align="center"><sub>Documents at a glance</sub></td>
  </tr>
</table>

![Shared quotation on a phone](docs/screenshots/mobile.png)

## Tech stack

| Layer          | Choice                                                                         |
| -------------- | ------------------------------------------------------------------------------ |
| Framework      | Next.js 16 (App Router, Cache Components, `proxy.ts`), React 19, TypeScript    |
| Styling        | Tailwind CSS v4 for the app, a CSS module in print units (mm/pt) for documents |
| Data and auth  | Supabase Postgres with row-level security, Supabase Auth (Google and email)    |
| PDF            | Browser print of the document component with `@page` A4 rules, no PDF library  |
| Share previews | `next/og` Open Graph images generated per document                             |
| Drag and drop  | dnd-kit                                                                        |
| Tests          | Vitest, Testing Library, jsdom                                                 |

## How it works

```
Browser ──► Next.js app (client components, Supabase browser client)
              │        └─ RLS: users only ever read and write their own workspaces
              │
              ├─ /s/[slug]        server component, service-role read by unguessable slug,
              │                   view counting, acceptance via server action
              ├─ /auth/callback   OAuth / email-link code exchange
              └─ proxy.ts         session refresh, guards /app routes
```

- **Documents snapshot the letterhead** when created, so editing your header later never changes a quotation you already sent. "Use current" in the editor refreshes it on purpose.
- **Numbering is atomic.** A Postgres function hands out the next number per workspace and type, so two tabs can't create the same number.
- **Revisions are copies.** Starting a revision stores the previous version in `document_versions`.

## Getting started

### 1. Requirements

- Node.js 20 or newer
- A free [Supabase](https://supabase.com) project

### 2. Install

```bash
git clone <your-repository-url> quotely
cd quotely
npm install
cp .env.example .env.local
```

### 3. Configure Supabase

1. Open **SQL Editor** in your Supabase project and run [`supabase/schema.sql`](supabase/schema.sql), then each file in [`supabase/migrations`](supabase/migrations) in order. Edit the admin emails in `002_access_and_storage.sql` first.
2. Copy the project URL, publishable key and secret key from **Project Settings → API Keys** into `.env.local`:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   SUPABASE_SECRET_KEY=sb_secret_...
   CRON_SECRET=any-long-random-string
   GMAIL_APP_PASSWORD=optional, emails you when someone asks for Premium
   ```

3. Under **Authentication → URL Configuration**, set the Site URL to your app's address and add `<your-url>/auth/callback` as a redirect URL.
4. Optional: enable **Google** under **Authentication → Providers** with an OAuth client whose redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback`.

5. Optional: paste the branded emails from [`supabase/email-templates`](supabase/email-templates) into **Authentication → Emails → Templates** (Confirm sign up and Reset password).

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), create an account and set up your letterhead.

## Scripts

| Command              | What it does                        |
| -------------------- | ----------------------------------- |
| `npm run dev`        | Start the development server        |
| `npm run build`      | Production build with type checking |
| `npm run start`      | Serve the production build          |
| `npm test`           | Run the test suite once             |
| `npm run test:watch` | Run tests in watch mode             |
| `npm run lint`       | ESLint                              |
| `npm run typecheck`  | TypeScript without emitting         |
| `npm run format`     | Prettier                            |

## Testing

The suite covers the parts where a mistake costs money or trust: GST and totals, amount in words, financial-year numbering, item search, conversion from quotation to invoice, local-date handling, autosave, share-link validation, redirect safety and the rendered document itself.

```bash
npm test
```

## Deploying to Vercel

1. Import the repository in Vercel.
2. Add the environment variables from `.env.local`.
3. Add the Vercel domain to Supabase **Site URL** and **Redirect URLs**.
4. For email sign-up at scale, connect custom SMTP in Supabase. The built-in sender is rate-limited.

## Project structure

```
src/
├─ app/
│  ├─ page.tsx               landing page with the live demo
│  ├─ login/                 sign in and sign up
│  ├─ app/                   signed-in area: documents, items, clients, settings, editor
│  ├─ s/[slug]/              public share page, acceptance action, Open Graph image
│  └─ auth/callback/         auth code exchange
├─ components/
│  ├─ doc/                   Document renderer and print stylesheet
│  ├─ editor/                line items, terms, client fields, share and revision dialogs
│  └─ ui.tsx                 buttons, fields, dialogs and the confirm hook
├─ lib/                      money, numbering, defaults, data access, formatting (with tests)
└─ proxy.ts                  session refresh and route guard
supabase/schema.sql          tables, row-level security, functions
supabase/migrations/         access control, storage, free and Premium plans
```

## Roadmap

- Word (.docx) export
- Saved document templates
- Dashboard with monthly totals
- Email sending from the app
- Paid plans

## License

Copyright © 2026 Quotely. All rights reserved.
