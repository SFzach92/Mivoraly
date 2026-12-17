# Mivoraly

French-first AI-assisted workspace SaaS foundation.

## Stack
Next.js 14 App Router, React, TypeScript, Tailwind CSS, lucide-react.

## Run locally
1. Install Node.js 20+.
2. Run npm install.
3. Copy .env.example to .env.local.
4. Run npm run dev.

## Current status
The initial repository foundation and marketing experience are being built. Authentication, AI processing, database, billing, dashboards, email delivery, and legal pages are not yet connected. Do not present them as live features until implemented and tested.

## Production roadmap
- Supabase Auth + PostgreSQL with Row Level Security.
- Server-only AI routes, quotas, rate limits, and cost controls.
- Billing integration with verified webhooks, invoices, cancellations, and subscription lifecycle.
- Customer workspace, history, favorites, and account settings.
- Admin roles, audit logs, monitoring, backups, privacy controls, and support workflows.
- Reviewed privacy policy, terms, cookie policy, and company details before accepting customers.

Never commit secrets or expose privileged API keys to browser code.