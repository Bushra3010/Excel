# Excel Admission

College admissions website with an admin panel (Next.js 16, App Router).

- **Live site:** https://excelcounsul.vercel.app — admin at `/admin`
- **Hosting:** Vercel project `excle/excelcounsul`, deployed automatically on every push to `main`
- **Data:** Supabase — tables `colleges`, `pages`, `settings`, `enquiries`, and a private `uploads` bucket for images

## Environment variables

Set these in `.env.local` for local work and in the Vercel project settings (never commit them):

| Name | What it is |
| --- | --- |
| `ADMIN_PASSWORD` | Password for the admin panel |
| `ADMIN_SECRET` | Long random string used to sign admin sessions |
| `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `SUPABASE_SECRET_KEY` | Supabase secret (service role) key — server only |

## Local development

```bash
npm install
npm run dev
```

## Setting up a new Supabase project

1. Run `supabase/schema.sql` in the Supabase SQL editor.
2. Copy the starter content from `content/` into the database:

```bash
node --env-file=.env.local scripts/seed-supabase.mjs
```

Add `--force` to overwrite rows that already exist.
