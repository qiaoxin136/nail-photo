# Nail Check: React + TypeScript + AWS Amplify Gen 2

Users drop in a nail photo, and the app sends it to your existing prediction API
(API Gateway → Lambda → SageMaker endpoint) and shows the result with advice.

```
Browser (React, Amplify Hosting)  ──POST {image}──>  API Gateway  ──>  Lambda  ──>  SageMaker endpoint
```

## Project layout

| Path | What it is |
|---|---|
| `amplify/backend.ts` | Amplify Gen 2 backend. Publishes the API URL into `amplify_outputs.json`. |
| `src/App.tsx` | Page logic: upload → preview → analyse → result |
| `src/components/DropZone.tsx` | Drag-and-drop / tap-to-choose / camera upload |
| `src/components/ResultCard.tsx` | Result, advice, colour by urgency, score bars |
| `src/lib/image.ts` | Shrinks photos to 1024 px JPEG in the browser |
| `src/lib/predict.ts` | Calls the API (retries once on cold start) |
| `src/config.ts` | Reads the API URL from `amplify_outputs.json` or `.env.local` |
| `amplify.yml` | Build steps for Amplify Hosting (backend + frontend) |

## 1. Prerequisites (once)

- **Node.js 20 or newer**: https://nodejs.org (LTS). Check with `node -v`.
- **Git** and a **GitHub** account (Amplify deploys from a Git repository).
- **AWS credentials on your computer** (only for the local sandbox in step 3):
  install the AWS CLI and run `aws configure`, or `aws configure sso`.

## 2. Install and run the UI locally (fastest)

```bash
cd "D:\Lawrence Study\machine learning\app"
npm install
copy .env.example .env.local        # macOS/Linux: cp .env.example .env.local
npm run dev
```

Open http://localhost:5173 and drop in a photo.

**CORS:** the browser will block the call unless the API allows this address.
In API Gateway → your API → **CORS** → Configure: set Allow-Origin to `*`
(or list `http://localhost:5173` and your Amplify domain), Allow-Methods `POST, OPTIONS`,
Allow-Headers `content-type`, then Save.

## 3. Run with the Amplify backend (sandbox)

```bash
del .env.local                      # so the URL comes from Amplify instead
npx ampx sandbox
```

This deploys a personal cloud sandbox and writes `amplify_outputs.json`. Leave it running and,
in a second terminal, run `npm run dev`. Stop the sandbox with Ctrl+C; delete it with
`npx ampx sandbox delete`.

## 4. Deploy to Amplify Hosting

1. Create an empty GitHub repository, then in this folder:
   ```bash
   git init
   git add .
   git commit -m "Nail Check app"
   git branch -M main
   git remote add origin https://github.com/YOUR_NAME/nail-check.git
   git push -u origin main
   ```
   Make sure `package-lock.json` is committed (it's created by `npm install`); the build uses `npm ci`.
2. AWS console → **Amplify** → **Create new app** → **GitHub** → authorise → choose the repo and `main` branch.
3. Amplify detects `amplify.yml`. Click **Next** → **Save and deploy**.
4. When the build finishes, open the `https://main.xxxxx.amplifyapp.com` link.
5. Add that domain to the API's CORS settings if you didn't use `*`.

Every `git push` redeploys automatically.

## Changing the API URL

Set the environment variable `NAIL_API_URL` in Amplify (App settings → Environment variables)
and redeploy. Locally, set `VITE_NAIL_API_URL` in `.env.local`.

## Notes

- Photos are shrunk to max 1024 px in the browser before upload; the endpoint accepts max 4 MB.
- The first request after a quiet period can take ~30 s (serverless cold start); the UI explains this.
- The API is open to anyone with the URL. Before sharing widely, add API Gateway throttling
  or Amplify sign-in (`amplify/auth/resource.ts` + Authenticator UI).
- This is not a medical device. Keep the disclaimer visible.
