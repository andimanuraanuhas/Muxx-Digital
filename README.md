# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Vercel deployment

The Vercel project builds this Vite app with `npm run build` and publishes `dist`. Keep the SPA rewrite in `vercel.json` so direct dashboard links continue to work. Add the required `VITE_` variables from `.env.example` in the Vercel project's Environment Variables; never commit `.env`.

## Android app (Capacitor)

The Android app packages the same built web app used by Vercel. Install Android Studio with an Android SDK and emulator, then run:

```sh
npm install
npm run android:sync
npm run android:open
```

In Android Studio, select an emulator and press **Run** to preview the app. To create a debug APK, use **Build → Build Bundle(s) / APK(s) → Build APK(s)**. Android Studio writes it to `android/app/build/outputs/apk/debug/app-debug.apk`.

Build the web assets with the required `.env` values before syncing. For a release APK, use **Build → Generate Signed Bundle / APK** and keep the signing key private and backed up; do not commit it. The Android app uses the same Supabase backend, so production authentication redirect URLs must also allow the Capacitor app origin.

The Android launcher and splash artwork is generated from `assets/logo.png`; after changing it, run `npm run android:assets` and then `npm run android:sync`.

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
