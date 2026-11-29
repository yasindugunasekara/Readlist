# AI usage

> **Before submitting:** read every section, and rewrite it in your own words where it doesn't match what you actually did. The assignment needs your own explanation, and you are responsible for every line.

## Tools used

- **Claude Code (Claude, Anthropic)**: planning, scaffolding, writing code and tests, and reviewing.

## What I used AI for

| Area | How AI helped | What I did myself |
|---|---|---|
| Planning | Drafted `PLAN.md` from the assignment PDF (domain and twist from my index 234071, folder structure, security plan) | Chose the design direction (a clean mint + ink look with square corners) and checked the plan against the marking scheme |
| Theme and UI kit | Generated the theme tokens and shared components | Reviewed colours, touch-target sizes and the dark palette |
| Auth and security | Wrote the Keychain wrapper, the re-auth base query and the thunks | Checked that tokens never reach AsyncStorage/Redux, and tested login on the emulator |
| Infinite scroll | Wrote the `infiniteQuery` endpoint, `useBookFeed` and the footer | Tested scrolling, pull-to-refresh and the end of the list |
| Tests | Wrote the Jest/RNTL tests and Maestro flows | Ran them and read each failing test until I understood the fix |
| Docs | Drafted the README and this file | Rewrote the Key decisions in my own words |

## Cases where the AI output was corrected or changed

1. **Tokens were left in the Redux store after login.**
   The first version of the `login` thunk called the RTK Query `login` mutation and used `.unwrap()`. RTK Query keeps mutation results in `state.authApi.mutations`, so the access and refresh tokens stayed in Redux memory (and would show up in Redux DevTools). That breaks the rule "tokens only in the Keychain". I changed the thunk to call `request.reset()` right after reading the result. I also added a test that serialises the **whole** Redux state after login and checks that it contains neither the password nor the tokens (`authThunks.test.ts`).

2. **Tests written for an older Testing Library API.**
   The generated component tests used synchronous `render`/`fireEvent`, but React Native Testing Library v14 made them async, so the tests failed with "render function has not been called". I updated the helpers and tests to `await` them. I also had to add `react-redux` to Jest's `transformIgnorePatterns`, because it ships ESM for React Native.

3. *(Add your own example here: something you changed after reading the code, e.g. a colour, a message or a rule.)*

## How I checked the AI's work

- `npx tsc --noEmit` and `npm run lint` (0 errors) before each feature commit, and `npm test` (81 tests) once the tests were added.
- *(Fill in after you test it yourself)* Ran the app on an Android emulator: login, scrolling, Details, favourites after a restart, dark mode after a restart, and logout.
- *(Fill in)* Read every file before committing it, and asked for an explanation of anything I didn't understand (for example, why the refresh uses a single shared promise).
