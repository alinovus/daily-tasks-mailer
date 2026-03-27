# Daily Tasks Mailer

## What this does
Daily Tasks Mailer is a small stateless web app that lets a user enter their email address and a list of tasks for today, then sends a polished summary email with a `.ics` calendar attachment that can be imported into Apple Calendar, Google Calendar, Outlook, and other calendar apps.

## Local development
Run the project locally with the Vercel CLI so the `api/send.js` serverless function behaves the same way it will in production.

```bash
npm install -g vercel
vercel login
vercel link
vercel env add RESEND_API_KEY development
vercel env pull .env.local
vercel dev
```

Open the local URL printed by `vercel dev` in your browser, usually `http://localhost:3000`.

## Get a Resend API key
Create an account or sign in at [resend.com](https://resend.com). In the Resend dashboard, open **API Keys**, create a new key, and copy it when it is shown. You will use that value for the `RESEND_API_KEY` environment variable.

## Deploy to Vercel
1. Make sure `setup.sh` already ran successfully and your code is on GitHub.
2. Open Terminal in the project folder.
3. Run:

```bash
bash connect-vercel.sh
```

4. A browser window will open. Log in to Vercel with your GitHub account.
5. Go to `vercel.com` and open your project.
6. Open **Settings**.
7. Open **Environment Variables**.
8. Add `RESEND_API_KEY` with your key from `resend.com`.
9. Go to **Deployments**.
10. Click the three dots menu on the latest deployment.
11. Click **Redeploy**.

Your app is live after the redeploy finishes.

## Set environment variable
You can add `RESEND_API_KEY` in the Vercel dashboard or from the CLI.

Dashboard steps:
1. Open your project in the Vercel dashboard.
2. Go to **Settings**.
3. Open **Environment Variables**.
4. Add `RESEND_API_KEY` and paste your Resend API key.
5. Save it for the environments you need, then redeploy if prompted.

CLI commands:

```bash
vercel env add RESEND_API_KEY development
vercel env add RESEND_API_KEY preview
vercel env add RESEND_API_KEY production
vercel env pull .env.local
```

The CLI will prompt you to paste the key value after each `vercel env add` command.

## Important notes
- Resend's free tier can only send from `onboarding@resend.dev`.
- To use your own sender address, verify a domain inside Resend first and then update the `from` address in `api/send.js`.
- The app is fully stateless and does not require a database or any extra Vercel configuration beyond the environment variable.
