# enVision

A personal vision board. Pin a picture for each thing you're working toward this year, add notes, lists and checklists, and tick items off as you go.

- **Collage view**: a masonry board of your images; click one to open its details.
- **Cards view**: flip cards with your notes and checklists on the back, plus a "Flip all" toggle.
- **Editor** (`/edit`): set your board's title and theme, then add, reorder and remove cards.
- **A board for every year** (`/history`): each board has a last day to edit, any day up to 31 March of its year. After that it locks: you can still tick lists and add to its timeline. Once the next year's board locks too, it's view only.
- **Timeline**: short dated notes on what you did about a board. Add them from the board; the whole timeline, month by month, is in the journal.
- **Journal** (`/journal`): longer-range plans, plus features you can add, such as a gratitude log with reminders.
- **Fonts**: pick a heading font and a text font from the account menu.
- Illustrated themes (Wildflowers, Desert Mirage, Jungle Fever, Party Time, Club 2AM, Leg Day, Under the Sea, Arcade) alongside plain color palettes, each in light and dark.
- Sign-in with Google or email and password, and live sync through the Firebase Realtime Database.

Signed-out visitors see an example board. New accounts start from the same example until they save their own.

## Stack

Next.js 16 (App Router), React 19, Tailwind CSS 4, Firebase (Auth and Realtime Database), TypeScript.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase keys
npm run dev
```

The app runs without Firebase keys, but only the example board is available.

### Firebase setup

1. Create a project at <https://console.firebase.google.com/> and add a **Web app**. Copy its config values into `.env.local`.
2. **Authentication → Sign-in method**: enable the providers you want:
   - **Email/Password**
   - **Google**: enable it and pick a support email.
   - **Authentication → Settings → Authorized domains**: add your production domain (`localhost` is allowed by default).
3. **Realtime Database**: create a database. If it isn't in the default US region, also set `NEXT_PUBLIC_FIREBASE_DATABASE_URL`.
4. Deploy the security rules in [`database.rules.json`](database.rules.json) so each user can only read and write their own board:

   ```bash
   npx firebase login        # one time, opens the browser
   npm run deploy:rules
   ```

   The target project is set in `.firebaserc`. Change it if you use a different Firebase project.

Each board is stored as `{ title, theme, data: Card[], lockDate?, timeline? }`. An account's first board is directly on `users/{uid}`, with its `year`; other years are at `users/{uid}/boards/{year}`. The lock is applied by the app, not by the security rules.

### Reminders

Optional. Without these steps everything else works, and the gratitude log says reminders aren't set up.

1. Set the four server variables at the end of [`.env.example`](.env.example) on your host (on Vercel: **Project → Settings → Environment Variables**), then redeploy.
2. Something has to call `/api/reminders/send` every few minutes. [`.github/workflows/reminders.yml`](.github/workflows/reminders.yml) does this from GitHub Actions once it's on the default branch. In the repository, go to **Settings → Secrets and variables → Actions** and add:
   - a **variable** `SITE_URL`, e.g. `https://your-site.vercel.app` (no slash at the end)
   - a **secret** `CRON_SECRET`, the same value as on your host
3. Deploy the security rules again (`npm run deploy:rules`) to add the index reminders use.

GitHub can run scheduled jobs a few minutes late. For tighter timing, point any other scheduler at the same address with the header `Authorization: Bearer <CRON_SECRET>`.

On iPhone and iPad, notifications only work after adding the site to the Home Screen.

## Scripts

| Command         | What it does             |
| --------------- | ------------------------ |
| `npm run dev`   | Start the dev server     |
| `npm run build` | Production build         |
| `npm start`     | Serve the production build |
| `npm run lint`  | ESLint                   |
| `npm run deploy:rules` | Deploy Realtime Database security rules |

## Project layout

```
src/
  app/            routes: / (board), /history, /edit, /journal, /signin, /signup, /api
  components/     board views, editor, auth form, header
  context/        theme, toast, auth and board providers
  firebase/       lazy Firebase init, auth and database helpers
  lib/            types, board normalization, example board
  hooks/          localStorage-backed state
```
