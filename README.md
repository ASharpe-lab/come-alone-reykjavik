This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Authentication work in progress

The header's **Log in** button opens a dialog with a visitor sign-up form.
The same form is also available at `/signup`. It uses Supabase Auth and
requires the profile migration in `supabase/migrations/` to be applied to the
selected Supabase project. Visitors can log in and reach `/account/visitor`,
where the server verifies the user and profile role. The header displays
**Log out** while signed in; logging out returns the user to the home page.
Organizer sign-up and organizer account pages are not implemented yet.

Copy `.env.example` to `.env.local` and provide the selected project's URL and
publishable key. Never commit `.env.local` or a Supabase secret/service-role
key. `npm run dev` uses `.env.local`; it does not automatically use
`.env.test.local`. Check which Supabase project is configured before creating
test accounts.

When email confirmation is enabled, sign-up may require confirmation before
sign-in. Email delivery and the confirmation flow still need to be configured
and tested for the shared project.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
