# ReadList: discover books and build your reading list

IN3210 Mobile Applications Development, Assignment 2, by Yasindu (index **234071**).

| Index digit | Value | Meaning |
|---|---|---|
| Last digit | **1** | Domain: **Books & Reading** (Open Library API) |
| Second-last digit | **7** | Twist: **Infinite scroll** |

ReadList is a React Native (CLI) app. You sign in, browse books by subject in an endless list, open a book's details and save favourites that stay after a restart.

---

## Screenshots

| Login | Home (infinite scroll) | Details | Favourites | Profile |
|---|---|---|---|---|
| ![Login](docs/screenshots/login.jpg) | ![Home](docs/screenshots/home.jpg) | ![Details](docs/screenshots/details.jpg) | ![Favourites](docs/screenshots/favourites.jpg) | ![Profile](docs/screenshots/profile.jpg) |

Twist: ![Loading more](docs/screenshots/loading-more.jpg)

---

## Features

- **Authentication** with DummyJSON: login and simulated registration (`POST /users/add`), validated with react-hook-form + Zod. The user's first name is shown in the Home header and on Profile.
- **Secure session**: access and refresh tokens are stored **only** in the Keychain/Keystore (`react-native-keychain`). The session is restored on launch, refreshed on 401, and wiped on logout.
- **Navigation**: separate auth flow, bottom tabs (Home, Favourites, Profile), Home → Details and Favourites → Details stacks, all with typed params.
- **Home**: book cards (cover, title, author, first-published year, editions) with skeleton loading, error with retry, and empty states, plus subject filter chips.
- **Details**: receives only the `workId`, loads its own data from Open Library and has a favourite toggle.
- **Favourites**: add/remove from the list or Details, a Favourites tab with a count badge, persisted with redux-persist + AsyncStorage.
- **Twist, infinite scroll**: pages of 20 load as you scroll, with a "Loading more books…" footer, pull-to-refresh and no duplicate items.
- **Profile editing**: change your name (validated with Zod, sent to DummyJSON `PUT /users/:id`, and kept on the device per user because DummyJSON does not save edits), email and password.
- **Modern UI**: gold gradient pill buttons, filled rounded inputs, floating cards and a gradient profile card, all from theme tokens.
- **Eye protection mode** (Profile → Appearance): pure black background (saves battery on OLED screens), soft warm-grey text and dimmed gold, remembered after restart.
- **Full story on Details**: the whole description in paragraphs, plus Characters, Places and Time tags (square) from Open Library; an excerpt is shown when there is no description.
- **Smooth UI**: native-driver animations (spring on press, heart "pop" when saved, staggered card fade-in, tab and stack transitions) that respect the OS "Reduce motion" setting.
- **Bonus**: a dark mode toggle (System / Light / Dark) that is remembered after restart, plus React Native Testing Library component tests.

---

## Setup

Requirements: Node 22+, JDK 17, Android Studio with an emulator (or a device), and an Android SDK.

```bash
git clone <your-repo-url> ReadList
cd ReadList
npm install

# Terminal 1: start Metro
npm start

# Terminal 2: build and run on Android
npm run android
```

Demo login (DummyJSON): **`emilys` / `emilyspass`**.

### Live preview on a phone (Expo Go)

To try the app on a real phone without building an APK:

1. Install **Expo Go** (SDK 58) from the Play Store / App Store.
2. Connect the phone and the computer to the **same Wi-Fi**.
3. Run:

```bash
npm run phone          # Expo dev server on your LAN, prints a QR code
npm run phone:tunnel   # use this if the Wi-Fi blocks device-to-device traffic
```

4. Scan the QR code with Expo Go (Android) or the Camera app (iOS). Saving a file reloads the app on the phone.

Expo runs start from `index.expo.js` (set as `main` in `package.json`), which loads the Feather and Inter fonts with `expo-font`. The React Native CLI build still starts from `index.js`. Expo Go cannot load `react-native-keychain`, so in Expo Go the tokens go to `expo-secure-store`, which also uses the Keychain/Keystore (`src/services/secure/secureBackend.ts`).

> Windows tip: if the phone cannot reach the dev server, allow Node.js through Windows Firewall on **Private** networks, or use `npm run phone:tunnel`.

### Browser preview (Expo web)

```bash
npm run web          # opens http://localhost:8081 in your browser
```

On the web the session tokens are kept in `sessionStorage` (`tokenStorage.web.ts`), because browsers have no Keychain/Keystore.

Quality checks:

```bash
npm run lint         # ESLint (0 errors)
npx tsc --noEmit     # TypeScript
npm test             # 129 Jest tests
maestro test .maestro/login-flow.yaml   # optional E2E (needs Maestro)
```

> Windows note: if the Android build fails because of the long path or the spaces in the folder name, move the project to a short path such as `D:\dev\ReadList`.

---

## Architecture

```
App.tsx                      Providers: Redux, PersistGate, Theme, SafeArea, Navigation
src/
├── app/                     store, rootReducer, persistConfig (whitelist), typed hooks
├── navigation/              RootNavigator (auth flow), AuthStack, MainTabs, types.ts
├── theme/                   colours (light/dark), spacing, typography, shadows, ThemeProvider
├── services/
│   ├── config.ts            HTTPS base URLs, timeouts, page size
│   ├── http/baseQuery.ts    DummyJSON base query with token refresh
│   └── secure/              tokenStorage (the only place tokens live) + secureBackend (Keychain / SecureStore)
├── features/
│   ├── auth/                authApi, authSlice, authThunks, validation, screens, tests
│   ├── books/               booksApi (infinite query), mappers, useBookFeed, components, screens, tests
│   ├── favourites/          favouritesSlice, selectors, useFavouriteToggle, screen, tests
│   └── profile/             settingsSlice (theme, eye protection), profileThunks, Profile + change name/email/password screens
├── components/ui/           Button, TextField, Chip, IconButton, BookCover, StateViews, motion (press/fade/pop)…
├── expo/                    Expo Go / web entry wrapper and font map
├── web/                     web-only setup (Expo web preview)
├── utils/                   dedupeByKey, extractWorkId, formatters, logger (redaction)
└── test-utils/              renderWithProviders, test store, fixtures
```

The layers flow in one direction: **screens → hooks/selectors → slices and RTK Query endpoints → services**. Screens never call `fetch` directly, and the API code never imports UI.

### Libraries and where they are used

| Concern | Library | Where |
|---|---|---|
| Navigation | React Navigation 7 (native-stack, bottom-tabs) | `src/navigation/` |
| State | Redux Toolkit | `src/app/store.ts`, `features/*/…Slice.ts` |
| API / async | RTK Query (`createApi`, `infiniteQuery`) + thunks | `features/books/booksApi.ts`, `features/auth/authApi.ts`, `authThunks.ts` |
| Persistence | redux-persist + AsyncStorage | `src/app/persistConfig.ts` |
| Secure storage | react-native-keychain (expo-secure-store in Expo Go) | `src/services/secure/tokenStorage.ts`, `secureBackend.ts` |
| Forms | react-hook-form + Zod | `features/auth/validation.ts`, Login/Register screens |
| Icons | react-native-vector-icons (Feather only) | `src/components/ui/Icon.tsx` |
| Visuals | react-native-svg (glow background), Inter font | `ScreenBackground.tsx`, `theme/typography.ts` |
| Tests | Jest, React Native Testing Library, Maestro | `**/__tests__/`, `.maestro/` |

### State management choice

I used **Redux Toolkit with RTK Query** for server data and **createAsyncThunk** for the auth flow:

- RTK Query handles caching, loading and error flags, and refetching for me. Its `infiniteQuery` endpoint is built for my twist: it keeps every loaded page, knows whether a next page exists (`getNextPageParam`), and can refetch from page 1 for pull-to-refresh.
- Login, session restore and logout are **thunks** because they do more than one request: call the API, write to the Keychain, update the auth slice and clear caches, in a fixed order.
- Plain slices hold app state: `auth` (public profile, lockout), `favourites` and `settings`.

---

## How the twist (infinite scroll) works

1. `booksApi.getBooks` is an RTK Query **infinite query** keyed by subject and search text. Each page calls `GET /search.json?subject=<s>&page=<n>&limit=20`, or `q=<text>` instead of `subject` while the user is searching.
2. `getNextPageParam` (in `features/books/mappers.ts`) returns the next page number while `page × 20 < numFound`. It returns `undefined` at the end, or when a page comes back empty, so the app never requests pages forever.
3. `useBookFeed` (in `features/books/useBookFeed.ts`) merges all loaded pages and runs `dedupeByKey(…, 'workId')`. Open Library can move a book from one page to the next, so this guarantees **no duplicate items**, and `keyExtractor` uses the unique `workId`.
4. `FlatList.onEndReached` (threshold 0.5) calls `loadMore`, which only fetches when `hasNextPage` is true and nothing is already loading. This avoids double requests.
5. While the next page loads, `ListFooter` shows **"Loading more books…"**. If a page fails it shows a retry button, and at the end it shows "You've reached the end".
6. **Pull-to-refresh** calls `refetch({ refetchCachedPages: false })`, which reloads from page 1 instead of refetching every page.

---

## Security

| Risk | What the app does | Test |
|---|---|---|
| Tokens stolen from storage | Kept only in the Keychain/Keystore with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`, never in AsyncStorage or Redux | `tokenStorage.test.ts`, `persistence.test.ts`, `authThunks.test.ts` |
| Tokens left in memory or state | The login mutation is reset right after use; the `auth` slice holds only the public profile | `authThunks.test.ts` ("whole Redux state holds neither…") |
| Expired session | One refresh on 401 with a single in-flight lock; if that fails, the Keychain is wiped and the user is signed out | `baseQuery.test.ts` |
| Logout leaves data behind | Logout clears the Keychain, the user and every API cache | `authThunks.test.ts` |
| Brute-force guessing | 5 failed logins lock the button for 30 s; errors are generic and don't say whether a username exists | `authThunks.test.ts`, `authSlice.test.ts` |
| Malicious input | Zod rules with length limits and allow-listed characters; injection-style strings are rejected | `validation.test.ts` |
| Path injection in URLs | `workId`/author ids are validated (`/^OL\d+W$/`) before building URLs; query values are URL-encoded | `security-utils.test.ts`, `paging.test.ts` |
| Secrets in logs | `logger` redacts token/password fields, Bearer headers and JWTs, and is silent in release | `security-utils.test.ts` |
| Network sniffing | All APIs are HTTPS; release builds disable cleartext traffic | `config.ts`, manifest |
| Backup extraction | `android:allowBackup="false"`; R8 minification in release | `AndroidManifest.xml`, `build.gradle` |

---

## Key decisions

1. **RTK Query instead of hand-written thunks for the book list.** Writing paging, caching and loading flags by hand would be a lot of code and easy to get wrong. RTK Query's `infiniteQuery` already keeps pages together and tells me if there is a next page, so my own code only has to decide the paging rule and remove duplicates. I still used thunks for login and logout because they mix several steps (API, Keychain, state, cache) that must happen in order.
2. **Feature-based folders.** Each feature (`auth`, `books`, `favourites`, `profile`) keeps its API, slice, screens, components and tests together, so I can work on one feature without jumping around the project. Shared pieces live in `components/ui`, `theme`, `services` and `utils`. API code never imports UI code, so the logic can be tested without rendering screens.
3. **Tokens only in the Keychain, and only favourites/settings persisted.** The assignment says AsyncStorage is not acceptable for tokens, so I made `tokenStorage.ts` the single place that touches tokens, and I whitelisted only `favourites` and `settings` in redux-persist. Tests check that the token string never appears in AsyncStorage or in the Redux state.
4. **Deduping by `workId` in a hook (`useBookFeed`).** I kept the infinite-scroll logic out of the screen so it is easy to read and test. The screen only renders what the hook returns.
5. **One design system in `src/theme`.** Colours, spacing, typography and shadows are tokens in one place. Components use rounded corners, a gold gradient pill button with dark ink text, filled inputs and Feather icons, and every touch target is at least 48 dp. Dark mode and eye protection mode just switch the colour tokens.

---

## Git history

The app was committed feature by feature (theme, books API, auth, store, auth screens, books UI, favourites, profile, navigation, tests, Android hardening, docs). Run `git log --oneline` to see it.

See [`AI_USAGE.md`](AI_USAGE.md) for how AI tools were used.
