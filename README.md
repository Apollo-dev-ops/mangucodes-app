# ManguCodes

Mobile-first coding community app. It uses Expo (React Native) for the app and an
Express + tRPC server for the API.

## What is in this package

- `app/`, `components/`, `hooks/`, `lib/`, `constants/`, `shared/`: app source
- `server/`: API, database schema and seed data
- `drizzle/`: SQL migrations
- `assets/`: icons, images and fonts
- `tests/`: test files
- `scripts/`: helper scripts
- `docs/`: project notes

Private files are not included: `.env`, `_.env`, `node_modules/`, build output and
the APK.

## Setup

1. Install Node.js 22 and pnpm 9.
2. Copy `.env.example` to `.env` and fill in your own values.
3. Install packages:

   ```sh
   npx -y pnpm@9.12.0 install
   ```

4. Push the database schema:

   ```sh
   npx -y pnpm@9.12.0 db:push
   ```

5. Start the API and the app:

   ```sh
   npx -y pnpm@9.12.0 dev
   ```

The server runs on port 3000. The app opens in the browser on port 8081.

## Checks

```sh
npx -y pnpm@9.12.0 check   # type check
npx -y pnpm@9.12.0 test    # tests
```
