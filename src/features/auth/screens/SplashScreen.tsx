import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { ScreenBackground, Wordmark } from '../../../components/ui';
import { useTheme } from '../../../theme';

/** Shown while the saved session is checked on launch. */
export function SplashScreen() {
  const { colors, spacing } = useTheme();
  return (
    <ScreenBackground>
      <View style={[styles.center, { gap: spacing.lg }]}>
        <Wordmark size="lg" />
        <ActivityIndicator
          color={colors.brandDark}
          accessibilityLabel="Checking your session"
        />
      </View>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
