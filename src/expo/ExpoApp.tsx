import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import App from '../../App';
import { lightColors } from '../theme';
import { setupWeb } from '../web/setupWeb';
import { APP_FONTS } from './fonts';

if (Platform.OS === 'web') {
  setupWeb();
}

/**
 * Expo Go / browser wrapper around the real App: waits for the icon and
 * Inter fonts so the first frame never shows fallback glyphs.
 */
export function ExpoApp() {
  const [loaded, error] = useFonts(APP_FONTS);
  if (!loaded && !error) {
    return <View style={styles.blank} />;
  }
  return <App />;
}

const styles = StyleSheet.create({
  blank: { flex: 1, backgroundColor: lightColors.background },
});
