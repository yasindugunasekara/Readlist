# ReadList: Books & Reading discovery app (IN3210 Assignment 2, index 234071)

## Context
Index 234071 → last digit **1 = Books & Reading** (Open Library API), second-last **7 = Infinite scroll** twist.
Deadline 13 Dec 2026. The user wants:
- the **Rooma (roomalk.com) mobile UI look**: square corners, mint buttons, ink text, green-tinted neutrals, Inter font, glow background, clean minimal cards;
- a correct feature-based file structure;
- carefully written **security test cases**;
- first a full `PLAN.md` in the project (colours, structure, folders, security, everything), **then** build the whole app so every requirement in the PDF passes.

The project folder currently holds only the PDF. Tooling found: Node 24, npm 11, JDK 17 + 21 + 24, Android SDK at `%LOCALAPPDATA%\Android\Sdk` (adb is not on PATH), git 2.51.

Only Rooma's **design language** is used. The Rooma logo and name are **not** used: the app is branded **ReadList**. Icons are **Feather** (the PDF requires it), not Lucide.

---

## Step 0: write `PLAN.md` in the project root
This is a copy of the sections below (design system, structure, stack, security, tests, commit plan), so it can be submitted and referenced.

## 1. Tech stack
| Concern | Choice |
|---|---|
| Framework | React Native CLI (latest, TypeScript template), project at `.\ReadList` |
| Navigation | `@react-navigation/native` + native-stack + bottom-tabs, typed `ParamList`s |
| State / API | Redux Toolkit + **RTK Query** (`infiniteQuery` endpoint for paging) |
| Persistence | `redux-persist` + `@react-native-async-storage/async-storage`, **whitelist: favourites, settings only** |
| Secure token | `react-native-keychain` (Keystore-backed) |
| Forms | `react-hook-form` + `zod` + `@hookform/resolvers` |
| Icons | `react-native-vector-icons/Feather` |
| Visuals | `react-native-svg` (the glow background), Inter font (Regular/Medium/SemiBold/Bold/ExtraBold TTFs linked via `react-native.config.js` assets) |
| Network status | `@react-native-community/netinfo` (only to show a friendly error; not required) |
| Tests | Jest + `@testing-library/react-native` (+ a Maestro login flow yaml) |
| Bonus | **Dark mode toggle, persisted** (plus RNTL component tests as extra) |

APIs:
- Auth: DummyJSON `POST /auth/login` (`expiresInMins: 60`), `GET /auth/me`, `POST /auth/refresh`, `POST /users/add` (simulated register → redirect to Login).
- Books: Open Library `GET /search.json?q=<q>&page=<n>&limit=20&fields=key,title,author_name,cover_i,first_publish_year,edition_count`; details `GET /works/{OLxxxxW}.json` (+ `/authors/{id}.json` for the author name); covers `https://covers.openlibrary.org/b/id/{cover_i}-M.jpg`.

## 2. Design system (Rooma look → `src/theme/`)
**Light tokens** (`colors.ts`):
brand `#88e788` · brandPressed `#7ad97a` · brandDark `#3d7f45` (green text/icons) · brandInk `#2c6e38` · ink `#18221a` · ink2 `#2e3b30` · muted `#667067` · line `#e2e9e2` · surface `#f8fbf8` · soft `#eefaee` · background `#f5faf4` · card `#ffffff` · danger `#a12f2f` on `#fdecec` · warn `#8a5a00` on `#fff6e0` · info `#1f4e8c` on `#e8f0fb`.

**Dark tokens** (same keys): background `#121a14`, card `#1b241d`, surface `#18221a`, ink(text) `#eef5ee`, ink2 `#c9d6ca`, muted `#9aa79b`, line `#2e3b30`, brand `#88e788` (still ink text on mint), brandDark `#88e788`.

Rules: mint fills always carry **ink text** (never white); green text = brandDark; no pure black or grey; state is never shown by colour alone.

`spacing.ts`: an 8-pt scale `xs 4, sm 8, md 16, lg 24, xl 32, xxl 48`; `radius = 0` everywhere (square corners); `hitSlop`/min touch target 48.
`typography.ts`: Inter. eyebrow 12/700 uppercase +1.7 letter-spacing brandDark · h1 30/800 −0.8 · h2 22/700 · title 16/700 · body 15/400 lh 22 · label 11/700 uppercase muted · price-like meta 14/600 · button 16/700.
`shadows.ts`: soft green-tinted only (`shadowColor #18221a`, opacity .10, elevation 3) for floating elements.
`ThemeProvider` + `useTheme()` picks light/dark from `settingsSlice.themeMode` ('system' | 'light' | 'dark').

**Components** (`src/components/ui/`):
- `Button`: variants `primary` (mint, ink 700, height 52, trailing Feather `arrow-right`), `dark` (ink fill, white), `ghost`; `loading` and `disabled` states; square.
- `TextField`: label (uppercase small), 52-high square input, 1px line border; focus = brandDark border; error text in danger + Feather `alert-circle`; password eye toggle (48×48).
- `IconButton`: 48×48 square white with a soft shadow (heart).
- `Chip`: soft background, brandDark text (e.g. subject/genre quick filters, year).
- `ScreenBackground`: SVG radial "signature glow" (mint top-left, deep green bottom-right) on background `#f5faf4`; plain in dark mode.
- `StateViews`: `LoadingView` (skeleton cards), `ErrorView` (message + "Try again" button), `EmptyState` (Feather icon + line + action).
- `BookCard`: square cover (2:3 aspect in the grid, no radius), heart IconButton top-right, below it: LABEL (FIRST PUBLISHED 1954) · title (2 lines) · author muted · Feather `book-open` + "12 editions".
- Header: eyebrow "READLIST" + "Hi, {firstName}" + avatar square.

Responsive: `useWindowDimensions` → 1 column under 600 dp, 2 columns under 900, 3 above; spacing scales; text uses `allowFontScaling` with a max multiplier.

## 3. Folder structure (feature-based)
```
ReadList/
├── App.tsx                       # Providers: Redux, PersistGate, Theme, SafeArea, Navigation
├── PLAN.md  README.md  AI_USAGE.md
├── .maestro/login-flow.yaml
├── __mocks__/                    # react-native-keychain, vector-icons, async-storage
└── src/
    ├── app/        store.ts, rootReducer.ts, persistConfig.ts, hooks.ts
    ├── navigation/ RootNavigator.tsx, AuthStack.tsx, MainTabs.tsx, HomeStack.tsx, types.ts, linkingless typed hooks
    ├── theme/      colors.ts, spacing.ts, typography.ts, shadows.ts, ThemeProvider.tsx, index.ts
    ├── services/   http/baseQuery.ts (DummyJSON + re-auth), openLibraryApi.ts (createApi), dummyJsonApi.ts,
    │               secure/tokenStorage.ts (keychain wrapper), config.ts (base URLs, timeouts)
    ├── features/
    │   ├── auth/       screens/LoginScreen.tsx, RegisterScreen.tsx · authSlice.ts · authApi.ts ·
    │   │               validation.ts (zod) · useBootstrapSession.ts · __tests__/
    │   ├── books/      screens/HomeScreen.tsx, DetailsScreen.tsx · components/BookCard.tsx, BookList.tsx,
    │   │               SubjectChips.tsx, ListFooter.tsx · booksApi.ts (infinite query) · mappers.ts · types.ts · __tests__/
    │   ├── favourites/ screens/FavouritesScreen.tsx · favouritesSlice.ts · selectors.ts · __tests__/
    │   └── profile/    screens/ProfileScreen.tsx (name, theme toggle, logout) · settingsSlice.ts · __tests__/
    ├── components/ui/  Button, TextField, IconButton, Chip, ScreenBackground, StateViews, Header
    └── utils/      dedupeByKey.ts, formatters.ts, extractWorkId.ts, logger.ts (redacts secrets)
```
Layering: screens → hooks/selectors → slices / RTK Query endpoints → services. Screens never call `fetch` directly.

## 4. Navigation
- `RootNavigator`: `isBootstrapping` → Splash; `user` null → `AuthStack` (Login, Register); else `MainTabs`.
- `MainTabs`: Home (a `HomeStack`: BookList → BookDetails `{ workId: string }`), Favourites (its own stack also → BookDetails), Profile. Feather icons `home`, `heart`, `user`.
- `types.ts`: `AuthStackParamList`, `HomeStackParamList`, `MainTabParamList`, `RootStackParamList` + `CompositeScreenProps` helpers; `declare global { namespace ReactNavigation { interface RootParamList … } }`.

## 5. Features
- **Login**: username + password (zod: username 3–30 `[a-zA-Z0-9._-]`, password 6–64). Shows API errors ("Invalid username or password"). Demo hint `emilys / emilyspass`. Success → save tokens in Keychain, put `{id, firstName, lastName, username, image}` in Redux → Home header "Hi, Emily".
- **Register**: firstName, lastName, username, email, password + confirm (zod: email format, password ≥8 with a letter and a digit, passwords match). `POST /users/add` → success notice → Login.
- **Session restore**: on launch read Keychain → `GET /auth/me`; 401 → `POST /auth/refresh` once → else clear and show Login.
- **Home (twist)**: subject chips (Fiction, Science, History, Fantasy, Romance, Biography) choose the query; RTK Query `infiniteQuery` with `getNextPageParam` (stops when `page*20 >= numFound`); `FlatList` `onEndReached` (threshold 0.5) → `fetchNextPage` guarded by `hasNextPage && !isFetchingNextPage`; footer "Loading more books…" spinner; `RefreshControl` → `refetch()` (resets to page 1); `dedupeByKey(pages.flat(), 'key')` → no duplicates; `keyExtractor = key`. Loading (skeletons), error (+ retry) and empty states. The end of the list shows "You've reached the end".
- **Details**: receives `workId` only, queries `/works/{id}.json` itself; cover, title, author, first publish date, subjects as chips, description (handles string or `{value}`); heart toggle; loading/error/retry.
- **Favourites**: slice storing a minimal snapshot `{workId, title, author, coverId, year}` keyed by id; toggle from the card and from Details; tab list with an empty state ("No saved books yet. Browse books"); persisted.
- **Profile**: name/avatar, Theme (System/Light/Dark segmented), Logout (clears Keychain + auth state + RTK Query cache; favourites are kept per device).

## 6. Security design
1. Tokens **only** in Keychain via `tokenStorage.ts`: `setGenericPassword('session', JSON.stringify({accessToken, refreshToken}), { service: 'com.readlist.auth', accessible: WHEN_UNLOCKED_THIS_DEVICE_ONLY, securityLevel: ANY })`.
2. `auth` slice holds **no token** and is **not** in the persist whitelist; the access token is read from an in-memory cache filled from Keychain.
3. Logout/401-after-refresh → `resetGenericPassword({service})`, `authSlice.logout`, `api.util.resetApiState()`.
4. Re-auth base query: on 401 try refresh **once** with a mutex (no refresh storms), never infinite loops.
5. HTTPS only: base URLs are https; Android `usesCleartextTraffic="false"`; `android:allowBackup="false"` so app data isn't cloud-backed up.
6. Input: zod validates + trims all inputs; max lengths; search/subject values go through `encodeURIComponent` (URLSearchParams); `workId` is checked against `/^OL\d+W$/` before building a URL (no path injection).
7. No secrets in logs: `logger.ts` redacts `accessToken|refreshToken|password` and is silent in production.
8. Password fields: `secureTextEntry`, `autoCorrect=false`, `autoCapitalize="none"`, `textContentType="password"`; the password is never stored.
9. Client-side login throttling: after 5 failed attempts, the button is locked for 30 s with a message.
10. Generic auth errors (do not reveal whether the username exists); timeouts (15 s) on requests.
11. `npm audit` checked; release build has `minifyEnabled true` (R8).

## 7. Tests (Jest + RNTL; goal ≥ 25 tests, all passing)
- `auth/validation.test.ts`: valid login passes; short/blank/whitespace-only username fails; illegal chars (`' OR 1=1 --`, `<script>`) are rejected; password too short/long; register email format, weak password, confirm mismatch; inputs are trimmed.
- **Security** `auth/tokenStorage.test.ts`: saves with `WHEN_UNLOCKED_THIS_DEVICE_ONLY` and the service name; read returns null when empty/corrupt JSON; clear calls `resetGenericPassword`.
- **Security** `app/persistConfig.test.ts`: the whitelist excludes `auth` and the API cache; after a login dispatch, nothing written to the mocked AsyncStorage contains the token string.
- **Security** `services/baseQuery.test.ts`: attaches `Bearer` from Keychain; 401 → refresh → retry succeeds; refresh fails → keychain cleared + logout dispatched; concurrent 401s trigger only **one** refresh.
- **Security** `auth/logout.test.ts`: logout clears keychain, user state and the API cache.
- **Security** `utils/logger.test.ts`: tokens/passwords are redacted.
- **Security** `utils/extractWorkId.test.ts`: accepts `OL45804W` and `/works/OL45804W`; rejects `../../etc`, empty, `OL1A`.
- `auth/authSlice.test.ts`: login success/failure, failed-attempt counter + lockout.
- `favourites/favouritesSlice.test.ts`: add, remove, toggle, no duplicates, selector `isFavourite`.
- `books/dedupeByKey.test.ts` + `books/booksApi.test.ts`: `getNextPageParam` stops at the end; page merge without duplicates; mappers handle missing cover/author.
- RNTL: `BookCard` renders title/author and fires `onToggleFavourite`; `LoginScreen` shows validation messages and does not call the API when invalid; `EmptyState`/`ErrorView` retry fires.
- `.maestro/login-flow.yaml`: launch → login emilys → Home is visible → open a book → favourite.

## 8. Implementation order = git commits (feature-based)
`git init` in `ReadList/`, one commit per step (the user pushes to their own GitHub):
1. chore: init RN TypeScript project, ESLint/Prettier, PLAN.md
2. feat(theme): tokens, Inter fonts, ThemeProvider, UI kit
3. feat(nav): typed navigators + placeholder screens
4. feat(store): Redux store, persist config
5. feat(auth): keychain token storage, re-auth base query, login/register with zod, session restore, logout
6. feat(books): Open Library API, Home with cards + states
7. feat(books): infinite scroll + pull-to-refresh + dedupe (twist)
8. feat(details): Details by workId + favourite toggle
9. feat(favourites): slice, tab, persistence
10. feat(profile): profile, dark mode toggle (bonus)
11. test: unit, security and component tests + Maestro flow
12. docs: README (setup, architecture, state choice, Key decisions, screenshot placeholders), AI_USAGE.md
13. chore(android): cleartext off, allowBackup false, release minify

## 9. Verification
- `npx tsc --noEmit` → 0 errors; `npx eslint . ` → 0 errors; `npx jest` → all pass (output shown).
- `npx react-native run-android` on the emulator (set `ANDROID_HOME`, JAVA_HOME = JDK 17): log in with `emilys/emilyspass` → the name in the header → scroll the list (pages load, footer shows, no duplicate keys warning) → pull to refresh → Details → favourite → kill and reopen the app → the favourite is still there and the session restores → toggle dark mode → restart, it's remembered → logout → Login.
- If the Gradle/CMake build fails because the path contains spaces or is too long, move the project to `D:\dev\ReadList` and rebuild (report it).
- Left for the user: create the GitHub repo + push, take the screenshots, record the demo video, fill in the AI_USAGE "my own corrections" with their own words.

---

## Implementation notes (what changed from the plan while building)
- The RTK Query APIs live inside their features instead of `services/`: `features/auth/authApi.ts` (DummyJSON) and `features/books/booksApi.ts` (Open Library). `services/` keeps the shared pieces: `config.ts`, `http/baseQuery.ts` and `secure/tokenStorage.ts`.
- Infinite-scroll logic is in a hook, `features/books/useBookFeed.ts`, so the screen only renders.
- Extra shared components: `AppText`, `Avatar`, `BookCover`, `Notice`, `ScreenHeader`, `Wordmark`; `src/test-utils/` holds the test store and render helper.
- The login thunk resets the RTK Query login mutation right after reading it, so tokens never stay in Redux (there is a test for this).
- `@react-native-community/netinfo` was not needed and was left out; network errors are detected from RTK Query (`FETCH_ERROR`/`TIMEOUT_ERROR`).
- React Native Testing Library v14 is async: tests `await render(...)` and `await fireEvent...`.
- The tests ended at 81 (12 suites), above the goal of 25.
