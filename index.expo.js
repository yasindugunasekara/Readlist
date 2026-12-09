/**
 * Entry point for Expo runs only (npm run phone / npm run web), set by
 * "main" in package.json. The React Native CLI build uses index.js.
 */
import { registerRootComponent } from 'expo';
import { ExpoApp } from './src/expo/ExpoApp';

registerRootComponent(ExpoApp);
