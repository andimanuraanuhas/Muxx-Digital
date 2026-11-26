# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Supabase backend

The app uses Supabase Authentication, Postgres with Row Level Security, Realtime, and private Storage. Signup uses Supabase email confirmation; order uploads, profile photos, admin deliverables, inquiries, chats, packages, reviews, projects, brands, clients, and tasks are stored in Supabase.

### Set up a free Supabase project

1. Create a Supabase project on the Free plan.
2. In **Project Settings → API**, copy the project URL and the publishable/anon key into a local `.env` file using `.env.example`. Never put a `service_role` or secret key in frontend variables.
3. Open the Supabase **SQL Editor**, paste and run `supabase/migrations/202611260001_initial_schema.sql`. This creates the tables, RLS policies, chat/order RPCs, private upload bucket, and Realtime publication.
4. In **Authentication → URL Configuration**, set the site URL and add your local and production app URLs to the redirect allow list. Enable email confirmation. For Google sign-in, configure the Google provider and its OAuth redirect URL in Supabase.
5. Start the website with `npm run dev`.

The migration starts with an empty backend; sample/local browser data and Firebase users are not copied over. New customers register and confirm their email again.

To grant admin access, first create and confirm the account, then run this in the SQL Editor with the admin's email:

```sql
update public.profiles
set role = 'admin'
where email = lower('admin@example.com');
```

Only the database owner should change profile roles. Customer updates cannot change the role field. Supabase Free has usage limits and may pause inactive projects; check the current Supabase pricing and project status before production use.

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
