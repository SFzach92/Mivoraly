# Mivoraly

Mivoraly is a French-first workspace starter built with Next.js 14, React, TypeScript, Tailwind CSS and lucide-react.

## Available now

- Responsive French marketing website.
- Pricing presentation with monthly and annual amounts.
- A working writing workspace at `/workspace`.
- Create, edit, save and delete drafts in the current browser.
- Word and character counts, copy to clipboard and download as `.txt`.
- Local drafts persist in the browser's local storage.

## Important product status

The workspace currently stores drafts only in the browser where they were created. There is no user account, cloud sync, AI generation, subscription checkout, payment processing, or admin console yet. The interface deliberately says so rather than pretending those services are active.

## Run locally

1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` if you are configuring integrations.
4. Run `npm run dev`.
5. Open `http://localhost:3000`.

## Production work still required

1. Configure Supabase Auth and PostgreSQL, including Row Level Security and user-owned records.
2. Add authenticated, server-side AI routes with usage quotas, rate limits and cost controls.
3. Integrate a billing provider and verified webhooks for the five plans.
4. Build account settings, cloud document history and admin permissions.
5. Add reviewed legal pages, privacy/cookie controls, support and operational monitoring.
6. Configure production environment variables and deploy the repository to a hosting account such as Vercel.

Never commit secrets or expose privileged API keys to browser code. Do not accept payments until billing, legal information, cancellation flows and customer support have been verified.
