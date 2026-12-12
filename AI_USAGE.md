# AI usage

I used Claude Code (by Anthropic) while building this app. I did not give the whole project to AI. I used it only when I needed help, and I made the main decisions myself.

## What I used AI for

- Turning the assignment PDF into a plan, so I knew what to build first.
- Writing setup code that repeats a lot, like the theme tokens and the shared buttons and inputs.
- Helping with the harder parts: saving the login token in the Keychain, refreshing the token, and the infinite scroll.
- Writing the first versions of the tests.
- Explaining errors I did not understand.
- Writing a first draft of the README, which I then changed.

I chose the features, the folder structure and the look of the app (gold and dark colours, rounded cards). I tested everything myself on my phone using Expo Go.

## Times I changed what the AI gave me

1. **The login token stayed in Redux.**
   After login, the token was still kept in the Redux store, and the assignment says tokens must only be in the Keychain. I changed the login code so it clears that data right after saving the token. I also added a test that checks the token is not in Redux after login.

2. **Some tests did not work.**
   The AI wrote some tests in an old style, and they failed with the new version of React Native Testing Library. I changed them to the new style (using `await`) so they pass now.

3. **The screenshots.**
   The AI tried to take the README screenshots automatically from the web version. They came out in dark mode, and clicking the heart and the book cards did not work. So I stopped that and took the screenshots myself on my phone. They show the real app the way a user would see it.

## How I checked the work

- I ran TypeScript, ESLint and the tests (129 tests) before committing.
- I used the app on my phone: login, scrolling, book details, favourites after closing the app, dark mode and logout.
- I read the code before committing it, and asked for an explanation when something was not clear to me.
