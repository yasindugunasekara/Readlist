import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  AppText,
  Avatar,
  Button,
  Icon,
  IconName,
  ScreenBackground,
  ScreenHeader,
} from '../../../components/ui';
import { ThemeMode, useTheme } from '../../../theme';
import { selectUser } from '../../auth/authSlice';
import { logout } from '../../auth/authThunks';
import { selectFavouriteCount } from '../../favourites/selectors';
import { selectThemeMode, themeModeChanged } from '../settingsSlice';

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: IconName }[] = [
  { value: 'system', label: 'System', icon: 'smartphone' },
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
];

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { colors, spacing, touch, layout } = useTheme();
  const user = useAppSelector(selectUser);
  const themeMode = useAppSelector(selectThemeMode);
  const favouriteCount = useAppSelector(selectFavouriteCount);
  const [signingOut, setSigningOut] = useState(false);
  const fullName = `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim();

  const onLogout = async () => {
    setSigningOut(true);
    await dispatch(logout());
  };

  const panel = [
    styles.panel,
    {
      backgroundColor: colors.card,
      borderColor: colors.line,
      padding: spacing.md,
    },
  ];

  return (
    <ScreenBackground>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: spacing.xl, maxWidth: layout.maxContentWidth },
        ]}
      >
        <ScreenHeader eyebrow="Profile" title="Your account" />
        <View style={{ paddingHorizontal: spacing.md, gap: spacing.md }}>
          <View style={[panel, styles.row, { gap: spacing.md }]}>
            <Avatar name={fullName || (user?.username ?? '')} size={56} />
            <View style={styles.flex}>
              <AppText variant="title" testID="profile-name">
                {fullName}
              </AppText>
              <AppText variant="small" tone="muted">
                @{user?.username}
              </AppText>
              <AppText variant="small" tone="muted">
                {user?.email}
              </AppText>
            </View>
          </View>

          <View style={[panel, styles.row, { gap: spacing.sm }]}>
            <Icon name="heart" size={18} color={colors.brandDark} />
            <AppText variant="bodyStrong" style={styles.flex}>
              Saved books
            </AppText>
            <AppText variant="title">{favouriteCount}</AppText>
          </View>

          <View style={[panel, { gap: spacing.sm }]}>
            <AppText variant="label" tone="muted">
              Appearance
            </AppText>
            <View
              style={[styles.row, { gap: spacing.sm }]}
              accessibilityRole="radiogroup"
            >
              {THEME_OPTIONS.map(o => {
                const selected = o.value === themeMode;
                return (
                  <Pressable
                    key={o.value}
                    testID={`theme-${o.value}`}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={`${o.label} theme`}
                    onPress={() => dispatch(themeModeChanged(o.value))}
                    style={[
                      styles.segment,
                      {
                        minHeight: touch.minSize,
                        borderColor: selected ? colors.inverse : colors.line,
                        backgroundColor: selected
                          ? colors.inverse
                          : colors.surface,
                      },
                    ]}
                  >
                    <Icon
                      name={selected ? 'check' : o.icon}
                      size={16}
                      color={selected ? colors.onInverse : colors.ink}
                    />
                    <AppText
                      variant="meta"
                      tone={selected ? 'onInverse' : 'ink'}
                    >
                      {o.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={[panel, styles.row, { gap: spacing.sm }]}>
            <Icon name="shield" size={18} color={colors.brandDark} />
            <AppText variant="small" tone="muted" style={styles.flex}>
              Your session is kept in the device's secure keystore and is
              removed when you sign out.
            </AppText>
          </View>

          <Button
            testID="logout"
            variant="dark"
            icon="log-out"
            title="Sign out"
            loading={signingOut}
            onPress={onLogout}
          />
        </View>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', alignSelf: 'center' },
  panel: { borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
  },
});
