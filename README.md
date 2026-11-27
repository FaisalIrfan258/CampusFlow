# CampusFlow

CampusFlow is Team C's student planner for an Agile Project Management university course. The current app provides a dashboard, local task creation and completion, reusable UI components, and typed Supabase foundations for later backend work. Authentication, notifications, sharing, and cloud synchronization are intentionally out of scope.

## Technology

- Expo SDK 58, React Native, TypeScript, and Expo Router
- NativeWind 4 with Tailwind CSS 3
- Supabase PostgreSQL and Auth client
- TanStack React Query for future server state and Zustand for local task state
- React Hook Form, Zod, and `@hookform/resolvers`
- Expo SQLite-backed device persistence for tasks and preferences
- Lucide React Native icons
- ESLint, Prettier, Jest, and React Native Testing Library

The project uses Expo SDK 58. Android testers can install an SDK 58-compatible Expo Go build. Physical iPhone testing has additional Apple signing restrictions described below. NativeWind remains pinned to the stable 4.2.7 configuration, which is verified by type checking and production bundle validation.

## Requirements

- Node.js LTS and npm
- Expo Go on a device, or Android Studio for an Android emulator
- macOS with Xcode for an iOS Simulator
- A Supabase project when backend work begins

## Setup

```bash
cd campusflow
npm install
copy .env.example .env
npm start
```

On macOS/Linux, replace `copy` with `cp`. The app starts without Supabase credentials; backend calls should check the exported `supabase` client before use.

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

The standalone responsive PWA lives in `webapp/`. It mirrors the current CampusFlow foundation: welcome, dashboard, task list, task completion, search and category filters, task creation, and the custom date/time deadline picker. Task data is stored only in that browser through `localStorage`; the existing Supabase setup is preserved for a later database migration.

Run it from the repository root:

```bash
npm install --prefix webapp
npm run webapp:dev
```

Vite prints the local URL, normally `http://localhost:5173`. Open it on the computer, or start Vite with `npm --prefix webapp run dev -- --host` and open the printed network URL on a phone connected to the same Wi-Fi.

The localhost development URL includes the PWA manifest and development service worker, so supported desktop browsers can test installation directly. A phone opened through a plain `http://192.168.x.x` network URL can test the responsive UI, but browser installation and offline caching require a secure context; deploy the production build over HTTPS for real phone installation.

Create and inspect the installable production version:

```bash
npm run webapp:build
npm run webapp:preview
```

The production output is written to `webapp/dist/`. On supported desktop and Android browsers, use the in-app **Install app** action or the browser install menu. On iPhone/iPad, open the deployed HTTPS site in Safari and choose **Share → Add to Home Screen**. Offline app-shell loading becomes available after the production PWA has been opened once; task data remains local to each browser/device.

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
    (auth)/               Future authentication flow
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
  store/                  Persistent Zustand task and preference state
  lib/                    Supabase client and local-storage adapter
  constants/              Theme and app-wide constants
  utils/                  Pure utility functions
  assets/                 Feature-consumed assets
supabase/migrations/      Reviewed SQL migrations (not run automatically)
webapp/                   Standalone Vite/React progressive web app
  src/components/         Reusable web UI and PWA controls
  src/pages/              Welcome, Dashboard, Tasks, and Add Task views
  src/store/              Browser-local Zustand task persistence
  public/                 PWA icon and static assets
```

Native app icons remain in the root `assets/` directory because `app.json` resolves them from there.

## Architecture guidelines

- Use `kebab-case` filenames, `PascalCase` components/types, and `camelCase` functions and variables.
- Keep route files thin. Put feature behavior in `src/features/<feature>/` and reusable primitives in `src/components/`.
- Put every shared domain interface, type alias, enum-like union, and generated database type in `src/types/`; export it from `src/types/index.ts`.
- Use `import type` when an import is erased at runtime. Avoid `any` and unchecked assertions.
- Tasks and preferences currently persist locally through Zustand and `expo-sqlite/kv-store`. Keep remote server state in React Query when cloud sync is introduced.
- Keep persistence access behind `src/lib/local-storage.ts` so the storage implementation can evolve without coupling route components to SQLite.
- Access Supabase through `src/lib/supabase.ts`. Never instantiate feature-specific clients.
- Add schema changes as new timestamped migrations. Do not edit a migration already applied by teammates.
- Keep feature branches focused so auth, tasks, calendar, reminders, and sharing can progress independently.

## Supabase manual setup

No cloud project was created and no remote migration was executed.

1. Create or select a Supabase project.
2. Copy `.env.example` to `.env` and add the project URL and publishable key.
3. Review `supabase/migrations/202611120001_initial_schema.sql`.
4. Apply it with your team's approved Supabase CLI or Dashboard workflow.
5. Verify that RLS is enabled for `profiles`, `tasks`, and `reminders`, and test with two separate users.
6. After applying the schema, regenerate `src/types/database.types.ts` from Supabase so it remains the database source of truth.

The initial policies allow authenticated users to access only their own records. Collaboration permissions are deliberately absent until the sharing sprint.

## Suggested Sprint 2 backlog

1. Implement Supabase email/password authentication and session-aware routing.
2. Create profile bootstrap logic after sign-up.
3. Add task editing and deletion with confirmation and validation.
4. Design the later local-to-Supabase synchronization and conflict strategy before connecting task mutations.
5. Add unit and integration tests for auth guards and task forms.
6. Agree on calendar event mapping and reminder behavior before notifications are introduced.

Offline synchronization and task sharing should remain separate later-sprint epics.
