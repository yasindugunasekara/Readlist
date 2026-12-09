/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * The React Native CLI build uses the standard config. Expo runs set
 * READLIST_EXPO=1 (scripts/expo.js) and use Expo's Metro config instead.
 */
if (process.env.READLIST_EXPO === '1') {
  const { getDefaultConfig } = require('expo/metro-config');
  module.exports = getDefaultConfig(__dirname);
} else {
  const {
    getDefaultConfig,
    mergeConfig,
  } = require('@react-native/metro-config');

  /** @type {import('@react-native/metro-config').MetroConfig} */
  const config = {};

  module.exports = mergeConfig(getDefaultConfig(__dirname), config);
}
