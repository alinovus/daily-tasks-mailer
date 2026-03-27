# Daily Tasks Mailer

## What this does
Daily Tasks Mailer is a stateless web app that collects a user's email address and today's task list, then sends a clean HTML summary email with a `daily-tasks.ics` attachment that can be imported into calendar apps such as Google Calendar, Apple Calendar, and Outlook.

## Project structure
```text
daily-tasks-mailer/
|-- api/
|   `-- send.js
|-- index.html
|-- style.css
|-- main.js
|-- vercel.json
|-- connect-vercel.sh
`-- README.md
```

## Local development
Run the project locally with the Vercel CLI so the frontend and `api/send.js` behave the same way they will on Vercel.

```bash
npm install -g vercel
vercel login
vercel link
vercel env add RESEND_API_KEY development
vercel env pull .env.local
vercel dev
```

Open the local URL printed by `vercel dev`, usually `http://localhost:3000`.

## Get a Resend API key
Create an account or sign in at [resend.com](https://resend.com). In the Resend dashboard, open **API Keys**, create a new key, and copy it when it is shown. Use that value for `RESEND_API_KEY`.

## Push to GitHub
If the repository is not connected yet, use these commands from the project folder:

```bash
git init
git branch -M main
git remote add origin https://github.com/alinovus/daily-tasks-mailer.git
git add .
git commit -m "Fix project structure, API path, docs, and Vercel readiness"
git push -u origin main
```

If `origin` already exists, update it instead of adding it again:

```bash
git remote set-url origin https://github.com/alinovus/daily-tasks-mailer.git
git push -u origin main
```

## Deploy to Vercel
1. Make sure the latest code is already pushed to GitHub.
2. Open a bash-compatible terminal in the project folder, such as Git Bash, WSL, macOS Terminal, or Linux Terminal.
3. Run:

```bash
bash connect-vercel.sh
```

4. A browser window will open. Log in to Vercel with your GitHub account.
5. Let Vercel finish linking and deploying the local project.
6. Open `vercel.com` and open your project.
7. Go to **Settings**.
8. Open **Environment Variables**.
9. Add `RESEND_API_KEY` with your key from `resend.com`.
10. Go to **Deployments**.
11. Open the three dots menu on the latest deployment.
12. Click **Redeploy**.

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
- `api/send.js` is the backend entry point used by the frontend request to `/api/send`.
- The `.ics` file is generated manually in RFC 5545 format without any external calendar library.
- Calendar events are exported as floating local times so imported times stay aligned with the task times the user entered.
- Resend's free tier can only send from `onboarding@resend.dev`.
- To use your own sender address, verify a domain inside Resend first and then update the `from` address in `api/send.js`.
- The app is fully stateless and does not require a database or authentication.
