/**
 * Fonts the React Native CLI build bundles natively (android/app/src/main/
 * assets/fonts and react-native-vector-icons' fonts.gradle). Expo Go and the
 * browser cannot read those, so the Expo entry loads them at start-up.
 */
export const APP_FONTS = {
  Feather: require('react-native-vector-icons/Fonts/Feather.ttf'),
  'Inter-Regular': require('../../android/app/src/main/assets/fonts/Inter-Regular.ttf'),
  'Inter-Medium': require('../../android/app/src/main/assets/fonts/Inter-Medium.ttf'),
  'Inter-SemiBold': require('../../android/app/src/main/assets/fonts/Inter-SemiBold.ttf'),
  'Inter-Bold': require('../../android/app/src/main/assets/fonts/Inter-Bold.ttf'),
  'Inter-ExtraBold': require('../../android/app/src/main/assets/fonts/Inter-ExtraBold.ttf'),
} as const;
