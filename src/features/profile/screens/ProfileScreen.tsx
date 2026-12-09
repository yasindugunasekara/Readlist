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
import type { ProfileStackScreenProps } from '../../../navigation/types';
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

interface AccountRowProps {
  icon: IconName;
  label: string;
  value?: string;
  onPress: () => void;
  testID: string;
  divider?: boolean;
}

/** One Settings-style row: icon tile, label, value and a chevron. */
function AccountRow({
  icon,
  label,
  value,
  onPress,
  testID,
  divider,
}: AccountRowProps) {
  const { colors, spacing, touch } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          gap: spacing.sm,
          minHeight: touch.minSize + 4,
          paddingVertical: spacing.xs,
          opacity: pressed ? 0.6 : 1,
          borderTopWidth: divider ? StyleSheet.hairlineWidth : 0,
          borderTopColor: colors.line,
        },
      ]}
    >
      <View style={[styles.iconTile, { backgroundColor: colors.soft }]}>
        <Icon name={icon} size={17} color={colors.brandDark} />
      </View>
      <AppText variant="bodyStrong" style={styles.flex}>
        {label}
      </AppText>
      {value ? (
        <AppText
          variant="small"
          tone="muted"
          numberOfLines={1}
          style={styles.value}
        >
          {value}
        </AppText>
      ) : null}
      <Icon name="chevron-right" size={18} color={colors.muted} />
    </Pressable>
  );
}

export function ProfileScreen({
  navigation,
}: ProfileStackScreenProps<'ProfileHome'>) {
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
        showsVerticalScrollIndicator={false}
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

          <View style={[panel, { paddingVertical: spacing.xs }]}>
            <AppText
              variant="label"
              tone="muted"
              style={{ paddingTop: spacing.sm, paddingBottom: spacing.xs }}
            >
              Account
            </AppText>
            <AccountRow
              testID="profile-change-email"
              icon="mail"
              label="Email"
              value={user?.email}
              onPress={() => navigation.navigate('ChangeEmail')}
            />
            <AccountRow
              testID="profile-change-password"
              icon="key"
              label="Password"
              value="••••••••"
              divider
              onPress={() => navigation.navigate('ChangePassword')}
            />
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
  panel: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 18 },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  value: { maxWidth: '45%' },
  iconTile: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
  },
});
