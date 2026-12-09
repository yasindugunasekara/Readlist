/**
 * Expo is used only for the live preview (Expo Go / web, see scripts/expo.js).
 * The React Native CLI build does not use Expo modules, so keep them out of
 * native autolinking.
 */
module.exports = {
  dependencies: {
    expo: { platforms: { android: null, ios: null } },
  },
};
