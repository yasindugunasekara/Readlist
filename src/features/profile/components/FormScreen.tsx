import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppText, Icon, ScreenBackground } from '../../../components/ui';
import { useTheme } from '../../../theme';

interface Props {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/** Shared layout for the profile edit screens: heading + one rounded card. */
export function FormScreen({ title, subtitle, children }: Props) {
  const { colors, spacing, shadows, layout } = useTheme();
  return (
    <ScreenBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.content,
            {
              padding: spacing.md,
              gap: spacing.lg,
              maxWidth: layout.maxContentWidth,
            },
          ]}
        >
          <View style={{ gap: spacing.xs }}>
            <AppText variant="h2" accessibilityRole="header">
              {title}
            </AppText>
            <AppText tone="muted">{subtitle}</AppText>
          </View>
          <View
            style={[
              styles.card,
              shadows.soft,
              {
                backgroundColor: colors.card,
                borderColor: colors.line,
                padding: spacing.lg,
                gap: spacing.md,
              },
            ]}
          >
            {children}
          </View>
          <View style={[styles.note, { gap: spacing.sm }]}>
            <Icon name="info" size={16} color={colors.muted} />
            <AppText variant="small" tone="muted" style={styles.flex}>
              DummyJSON is a demo server: it accepts the change but does not
              save it, so your next sign-in uses the original details.
            </AppText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center' },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 18 },
  note: { flexDirection: 'row', alignItems: 'flex-start' },
});
