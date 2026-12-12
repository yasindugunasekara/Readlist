# ReadList

**Demo video:** https://dms.uom.lk/s/Kn4scGf9RqcoCWc

ReadList is a simple book app I made for the IN3210 Mobile Applications Development module (Assignment 2). My index number is 234071, so my domain is Books & Reading and my twist is infinite scroll.

You can log in, browse books by subject, open a book to see more details and save the books you like to a favourites list. The book data comes from the Open Library API and login uses DummyJSON. The app is built with React Native CLI.

---

## Features

- Login and register using DummyJSON. The forms check your input before sending it.
- Your login token is saved safely in the phone's Keychain/Keystore, so you stay logged in after closing the app.
- Home screen shows books by subject. You can switch subjects with the chips at the top and search for a book.
- Infinite scroll (my twist). More books load automatically when you reach the bottom, and you can pull down to refresh.
- Details screen shows the cover, author, description and other info about a book.
- You can add or remove favourites from the list or from the details screen. Favourites are saved on the phone, so they are still there after a restart.
- Profile screen where you can change your name, email and password, and log out.
- Dark mode and an eye protection mode, which are also remembered after a restart.
- Loading, error and empty states on every screen.

---

## Technologies and Libraries

- Language: TypeScript
- Framework: React Native 0.88 (CLI)
- Navigation: React Navigation 7 (native stack and bottom tabs)
- State management: Redux Toolkit
- API calls and infinite scroll: RTK Query
- Saving favourites and settings: redux-persist with AsyncStorage
- Storing the login token safely: react-native-keychain (expo-secure-store in Expo Go)
- Forms and validation: react-hook-form and Zod
- Icons: react-native-vector-icons (Feather)
- Background graphics: react-native-svg
- Testing: Jest and React Native Testing Library
- Book data: Open Library API
- Login: DummyJSON API

---

## Installation and Setup

### Step 1: Install the tools

Install these on your computer first:

- Node.js 22 or newer (https://nodejs.org)
- JDK 17
- Android Studio (https://developer.android.com/studio)

### Step 2: Set up an Android emulator

1. Open Android Studio.
2. Go to Device Manager and create a new virtual device (for example, a Pixel phone).
3. Start the emulator and wait until the phone home screen shows.

You can also use a real Android phone. Turn on USB debugging in the phone's developer options and connect it to your computer with a USB cable.

### Step 3: Download the project

```bash
git clone https://github.com/yasindugunasekara/Readlist.git
cd Readlist
```

### Step 4: Install the packages

```bash
npm install
```

This can take a few minutes the first time.

### Step 5: Start Metro

Open a terminal in the project folder and run:

```bash
npm start
```

Keep this terminal open while you use the app.

### Step 6: Run the app

Open a second terminal in the project folder and run:

```bash
npm run android
```

The first build takes some time. When it finishes, the app opens on the emulator or phone.

### Step 7: Log in

When the app has loaded and you see the login screen, log in with this demo account:

- Username: `emilys`
- Password: `emilyspass`

After logging in you will see the home screen with the book list.

### Running the tests

```bash
npm test
```

---

## Screenshots

| Login | Home | Details |
|---|---|---|
| ![Login](docs/screenshots/login.jpg) | ![Home](docs/screenshots/home.jpg) | ![Details](docs/screenshots/details.jpg) |

| Favourites | Infinite Scroll | Profile |
|---|---|---|
| ![Favourites](docs/screenshots/favourites.jpg) | ![Infinite Scroll](docs/screenshots/loading-more.jpg) | ![Profile](docs/screenshots/profile.jpg) |

The Infinite Scroll screenshot shows the "Loading more books..." message at the bottom of the list while the next page loads.

---

## Architecture

I grouped the code by feature. Each feature has its own folder with its screens, API calls, Redux slice and tests, so everything for one part of the app is in one place.

```
src/
  app/          Redux store setup
  navigation/   Login flow, bottom tabs and screen stacks
  features/
    auth/       Login, register and session handling
    books/      Book list, infinite scroll and details screen
    favourites/ Saving and showing favourite books
    profile/    Profile, settings, dark mode and eye protection mode
  components/   Shared UI parts like buttons, inputs and cards
  services/     API settings and secure token storage
  theme/        Colours, spacing and fonts
  utils/        Small helper functions
```

The app works in layers. Screens use hooks to get data. The hooks use Redux slices and RTK Query. RTK Query and the services talk to the APIs. A screen never calls an API directly, which keeps the screens simple and makes the logic easier to test.

---

## Why I Chose Redux Toolkit for State Management

I used Redux Toolkit and RTK Query to manage the app's data. I chose them for these reasons:

- Less code to write. RTK Query shows loading and error states and saves API results for me. I did not have to build this myself.
- Easy infinite scroll. RTK Query can load a list page by page. It remembers the pages already loaded and knows when the list ends. This was perfect for my twist.
- Good for login and logout. Logging in has a few steps: call the API, save the token and update the app. Redux Toolkit lets me run these steps one after another in the right order.
- Saves only what I need. I save favourites and settings on the phone so they stay after a restart. The login token is not saved here, because it is kept in the Keychain instead.

---

## Key Decisions

1. Folders by feature. I put each feature (auth, books, favourites, profile) in its own folder with its screens, API code and tests. This made it easy to work on one part of the app without searching through the whole project.

2. Login token only in the Keychain. The token is like a password, so it should not be saved in normal storage like AsyncStorage. I saved it only in the phone's Keychain/Keystore, which is encrypted. Only favourites and settings are saved in AsyncStorage.

3. Removing duplicate books in infinite scroll. Open Library sometimes sends the same book on two pages. To stop the same book showing twice, I check each book's ID and remove repeats before showing the list.

4. One place for colours and styles. All colours, spacing and font sizes are in the theme folder. Because of this, dark mode and eye protection mode only need to switch the colours, and every screen changes together.
