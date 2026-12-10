# CampusFlow

CampusFlow is Team C's student planner for an Agile Project Management university course. The Expo app and responsive PWA include email/password authentication and user-owned task storage through Supabase. Notifications, sharing, and offline synchronization remain out of scope.

## Technology

- Expo SDK 58, React Native, TypeScript, and Expo Router
- NativeWind 4 with Tailwind CSS 3
- Supabase PostgreSQL and Auth client
- TanStack React Query for Supabase server state and Zustand for UI preferences
- React Hook Form, Zod, and `@hookform/resolvers`
- Expo SQLite dependency for future offline synchronization
- Lucide React Native icons
- ESLint, Prettier, Jest, and React Native Testing Library

The project uses Expo SDK 58. Android testers can install an SDK 58-compatible Expo Go build. Physical iPhone testing has additional Apple signing restrictions described below. NativeWind remains pinned to the stable 4.2.7 configuration, which is verified by type checking and production bundle validation.

## Requirements

- Node.js LTS and npm
- Expo Go on a device, or Android Studio for an Android emulator
- macOS with Xcode for an iOS Simulator
- A Supabase project for authentication and task storage

## Setup

```bash
cd campusflow
npm install
copy .env.example .env
npm start
```

On macOS/Linux, replace `copy` with `cp`. Missing Supabase credentials produce a clear setup message on the authentication screen.

## Environment variables

Set these client-safe values in `.env`:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Get both values from the Supabase Dashboard **Connect** panel. Never add a service-role key or other secret key to this mobile app. `.env` files are ignored; `.env.example` contains placeholders only.

## Run the app

```bash
npm start          # Expo development server and QR code
npm run android    # Open Android emulator/device
npm run ios        # Open iOS Simulator (macOS only)
npm run web        # Open the web build
```

From `npm start`, press `a` for Android, `i` for iOS on macOS, or `w` for web. No emulator or physical-device run is implied by the automated validation scripts.

## Progressive web app

The standalone responsive PWA lives in `webapp/`. It mirrors mobile authentication, dashboard, task list, task details, editing, deletion, search, filters, and the custom deadline picker. Tasks are stored in Supabase and scoped to the signed-in user by Row Level Security.

Run it from the repository root:

```bash
npm install --prefix webapp
copy webapp\.env.example webapp\.env
npm run webapp:dev
```

Vite prints the local URL, normally `http://localhost:5173`. Open it on the computer, or start Vite with `npm --prefix webapp run dev -- --host` and open the printed network URL on a phone connected to the same Wi-Fi.

The localhost development URL includes the PWA manifest and development service worker, so supported desktop browsers can test installation directly. A phone opened through a plain `http://192.168.x.x` network URL can test the responsive UI, but browser installation and offline caching require a secure context; deploy the production build over HTTPS for real phone installation.

Create and inspect the installable production version:

```bash
npm run webapp:build
npm run webapp:preview
```

The production output is written to `webapp/dist/`. On supported desktop and Android browsers, use the in-app **Install app** action or the browser install menu. On iPhone/iPad, open the deployed HTTPS site in Safari and choose **Share → Add to Home Screen**. The app shell can load offline after the first visit, but task operations require a network connection until offline synchronization is implemented.

On the first mobile visit, CampusFlow shows a one-time install guide. Android exposes the browser's native install action when it is available. iPhone displays the required Safari Share and Add to Home Screen steps because iOS does not allow websites to open a native installation prompt programmatically.

## Test on phones

Expo Go loads the app from a development computer, so the computer must keep the Expo development server running. A preview APK or simulator build is standalone and does not need the development server.

### Android phone with Expo Go

1. Install the Expo Go version compatible with SDK 58. Use [Expo's SDK-specific download page](https://expo.dev/go) if the Google Play version reports that the project is incompatible.
2. On the development computer, run:

   ```bash
   cd campusflow
   npm install
   npm start
   ```

3. Keep the Android phone and computer on the same Wi-Fi network.
4. Open Expo Go and scan the QR code shown in the terminal.
5. If the network blocks the connection, stop the server and use:

   ```bash
   npx expo start --tunnel
   ```

For standalone Android testing, run `npm run build:android:test`, open the resulting EAS build link on the phone, download the APK, and allow installation from that source when Android asks.

### Physical iPhone

An SDK 58 project cannot currently run in the App Store version of Expo Go on a physical iPhone. Building and distributing a compatible Expo Go version requires an active Apple Developer Program membership and TestFlight. Without that membership, there is no supported native installation workaround for a physical iPhone.

The available iOS option without an Apple Developer account is an iOS Simulator build:

```bash
npm run build:ios:simulator
```

Download the resulting archive and install it in Xcode's iOS Simulator on a Mac. This simulator archive cannot be installed on a physical iPhone. If the team later obtains Apple Developer membership, use `npm run build:ios:test` for an internally distributed physical-device build and register each test device with EAS.

## Quality scripts

```bash
npm run lint
npm run typecheck
npm test
npm run format:check
npx expo-doctor
npx expo install --check
```

## Project structure

```text
src/
  app/                    Expo Router routes and layouts
    (auth)/               Email/password authentication
    (tabs)/               Dashboard and Tasks
  components/
    ui/                   Small reusable UI primitives
    common/               Cross-feature components and providers
    features/             Shared feature composites
  features/               Feature-owned logic, hooks, and components
    auth/ tasks/ calendar/ reminders/ sharing/
  types/                  All shared domain and database types
  services/               Cross-feature service adapters
  hooks/                  Shared hooks
  store/                  React Query-backed tasks and UI preferences
  lib/                    Supabase client and preference storage adapter
  constants/              Theme and app-wide constants
  utils/                  Pure utility functions
  assets/                 Feature-consumed assets
supabase/migrations/      Reviewed SQL migrations (not run automatically)
webapp/                   Standalone Vite/React progressive web app
  src/components/         Reusable web UI and PWA controls
  src/pages/              Authentication, Dashboard, Tasks, and editor views
  src/store/              React Query-backed Supabase task access
  public/                 PWA icon and static assets
```

Native app icons remain in the root `assets/` directory because `app.json` resolves them from there.

## Architecture guidelines

- Use `kebab-case` filenames, `PascalCase` components/types, and `camelCase` functions and variables.
- Keep route files thin. Put feature behavior in `src/features/<feature>/` and reusable primitives in `src/components/`.
- Put every shared domain interface, type alias, enum-like union, and generated database type in `src/types/`; export it from `src/types/index.ts`.
- Use `import type` when an import is erased at runtime. Avoid `any` and unchecked assertions.
- Tasks are server state and remain in React Query/Supabase rather than Zustand. Device storage is used only for the authentication session and small UI preferences.
- Offline task synchronization is not implemented. Do not introduce a second local task source of truth without a conflict strategy.
- Access Supabase through `src/lib/supabase.ts`. Never instantiate feature-specific clients.
- Add schema changes as new timestamped migrations. Do not edit a migration already applied by teammates.
- Keep feature branches focused so auth, tasks, calendar, reminders, and sharing can progress independently.

## Supabase manual setup

No cloud project was created and no remote migration was executed.

1. Create or select a Supabase project.
2. Copy `.env.example` to `.env` and add the project URL and publishable key.
3. Review both SQL files in `supabase/migrations/`.
4. Apply them in timestamp order with your team's approved Supabase CLI or Dashboard workflow.
5. Verify that RLS is enabled for `profiles`, `tasks`, and `reminders`, and test with two separate users.
6. After applying the schema, regenerate `src/types/database.types.ts` from Supabase so it remains the database source of truth.
7. In **Authentication → URL Configuration**, add password-recovery redirects for `campusflow://reset-password`, `http://localhost:5173/**`, and your deployed PWA URL. For Expo Go testing, also add the exact `exp://.../--/reset-password` URL produced by your current development server.

The initial policies allow authenticated users to access only their own records. Collaboration permissions are deliberately absent until the sharing sprint.

## Suggested Sprint 2 backlog

1. Add auth-guard and task-mutation integration tests against a Supabase test project.
2. Add user-facing retry states for temporary network failures.
3. Add password reset and account deletion flows.
4. Design offline synchronization and conflict handling before caching mutations locally.
5. Agree on reminder behavior and permissions before notifications are introduced.

Offline synchronization and task sharing should remain separate later-sprint epics.
