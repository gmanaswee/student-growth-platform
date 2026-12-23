# Student Growth

A student planning application for managing academic responsibilities alongside personal development goals.

## Run locally

Requires Node.js 20 or newer.

```bash
npm ci
cp .env.example .env.local
```

Add your Supabase Project URL and anon/publishable key to `.env.local`, then run:

```bash
npm run dev
```

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/migrations/001_init.sql` once in the Supabase SQL Editor.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`.
4. Under Authentication > URL Configuration, set the local development URL and later your deployed site URL.

Use only the anon/publishable key in the browser. Never expose the service-role key.

## Checks

```bash
npm test
npm run build
```

## Deployment

Push the project to GitHub and import the repository into Vercel using the Vite preset. Add the two `VITE_` environment variables in Vercel, deploy, and add the deployed URL to Supabase's allowed redirect/site URL configuration.

## Account data

The Account page exports the currently loaded application records as JSON. Account deletion calls the `delete_account` database function, which deletes the authenticated user and relies on the configured cascading foreign keys to remove their records. Test this in a disposable account before using the application with real student data.
