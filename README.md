# Feed Price Calculator

React + Firebase app for tracking feed ingredient prices/nutrients and building 1000 kg formulations with a live cost + nutrient calculator.

## 1. Create a Firebase project

1. Go to the [Firebase console](https://console.firebase.google.com/) and create a new project.
2. **Build > Firestore Database** → Create database (start in production mode; the rules below lock it down).
3. **Build > Authentication** → Sign-in method → enable **Anonymous**. (Used only to enforce the password gate server-side — see "How the password gate works" below.)
4. **Project settings > General** → under "Your apps", add a Web app. Copy the config values shown (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
5. Deploy `firestore.rules` from this repo to your project (Firestore console → Rules tab → paste the contents of `firestore.rules` → Publish).

## 2. Configure environment variables

Copy `.env.example` to `.env` and fill in:

- The six `VITE_FIREBASE_*` values from step 1.4.
- `VITE_APP_PASSWORD` — the shared password used to unlock the app.

## 3. Run locally

```bash
npm install
npm run dev
```

## 4. Deploy to Vercel

1. Push this repo to GitHub (or run `vercel` from the CLI directly).
2. Import the project in Vercel.
3. Add the same environment variables from `.env` in the Vercel project settings (Settings → Environment Variables).
4. Deploy. `vercel.json` already points Vercel at `npm run build` / `dist`.

## How the password gate works

The password check itself happens in the browser (`VITE_APP_PASSWORD` is baked into the JS bundle at build time), so it should be treated as a **deterrent, not a secret** — anyone who inspects the bundle can read it. To add a real enforcement layer on top of that, entering the correct password signs the browser in to Firebase **anonymous auth**, and `firestore.rules` only allows reads/writes when `request.auth != null`. That stops casual/automated access to your data even if someone finds the app URL without the password.

If you ever need stronger protection (e.g. this becomes multi-user or public), swap this for real Firebase Authentication (email/password or SSO) instead of the shared-password + anonymous-auth pattern.

## Data model

- `ingredients` collection: `{ name, pricePerKg, protein, fat, fiber }`
- `formulations` collection: `{ name, items: [{ ingredientId, kg }], createdAt, updatedAt }`

Formulation costs and nutrient totals are always computed from the **current** ingredient data (live pricing), not a snapshot from when the formulation was saved.

## Known trade-off: `xlsx` package

The Excel export uses the `xlsx` (SheetJS) npm package, which has an unpatched prototype-pollution/ReDoS advisory. It only affects code that *parses* untrusted spreadsheet files — this app only *writes* files from its own data, so the advisory doesn't apply to how it's used here.
