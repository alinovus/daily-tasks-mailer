#!/bin/bash

set -e

# Install Vercel CLI
npm install -g vercel

# Login to Vercel (opens browser)
vercel login

# Deploy to Vercel and link the local project
vercel --prod

echo "Done! Your app is live on Vercel."
echo "Go to vercel.com > Your Project > Settings > Environment Variables"
echo "Add: RESEND_API_KEY = your_key_here"
echo "Then redeploy."
