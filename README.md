# Vikura

A modern, mobile-friendly **multi-company finance tracker** (PWA). Record income and
expenses across several companies, see smart reports, and back up to your own Google Drive.
Built to run entirely on free tiers — **no credit card required**.

## Stack

- **Vite + React + TypeScript**
- **Tailwind CSS** (Slate & Sapphire theme, dark + light)
- **Firebase** — Auth (email/password) + Firestore (offline-capable)
- **PWA** — installable on phone & desktop
- **Google Drive** — optional backup of your own data (`drive.file` scope)
- Hosted free on **GitHub Pages** via GitHub Actions

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production bundle to dist/
```

## Configuration

Two public values must be filled in (both are safe to commit — security is enforced by
Firebase Auth + Firestore rules, not by hiding them):

- `src/lib/firebaseConfig.ts` → `firebaseConfig` — from Firebase console → Project settings → Web app.
- `src/lib/firebaseConfig.ts` → `googleClientId` — Google Cloud OAuth Web client ID (for Drive backup only).

Firestore security rules live in `firestore.rules`.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and deploys to
GitHub Pages. The production base path is `/Vikura/` (set in `vite.config.ts`).

## Data model (Firestore)

```
workspaces/{wsId}                       # shared workspace (members, invites)
  companies/{companyId}                 # name, currency, color
  categories/{categoryId}               # income/expense categories
  transactions/{txId}                   # type, amount, currency, date, note, detail…
  meta/settings                         # backup state, preferences
userWorkspaces/{uid}                    # maps a user to their workspace
```
