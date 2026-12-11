import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  AppText,
  Avatar,
  Button,
  GradientFill,
  Icon,
  IconName,
  PressableScale,
  ScreenBackground,
} from '../../../components/ui';
import type { ProfileStackScreenProps } from '../../../navigation/types';
import { ThemeMode, useTheme } from '../../../theme';
import { logout } from '../../auth/authThunks';
import { selectFavouriteCount } from '../../favourites/selectors';
import { selectDisplayName, selectDisplayUser } from '../selectors';
import {
  eyeComfortChanged,
  selectEyeComfort,
  selectThemeMode,
  themeModeChanged,
} from '../settingsSlice';

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: IconName }[] = [
  { value: 'system', label: 'System', icon: 'smartphone' },
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
];

interface SettingsRowProps {
  icon: IconName;
  label: string;
  value?: string;
  onPress: () => void;
  testID: string;
  divider?: boolean;
}

/** One settings row: tinted icon tile, label, value and a chevron. */
function SettingsRow({
  icon,
  label,
  value,
  onPress,
  testID,
  divider,
}: SettingsRowProps) {
  const { colors, spacing, touch, radius } = useTheme();
  return (
    <PressableScale
      testID={testID}
      pressedScale={0.98}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          gap: spacing.md,
          minHeight: touch.minSize + 12,
          paddingHorizontal: spacing.md,
          backgroundColor: pressed ? colors.surface : 'transparent',
          borderTopWidth: divider ? StyleSheet.hairlineWidth : 0,
          borderTopColor: colors.line,
        },
      ]}
    >
      <View
        style={[
          styles.iconTile,
          { backgroundColor: colors.soft, borderRadius: radius.sm },
        ]}
      >
        <Icon name={icon} size={18} color={colors.brandDark} />
      </View>
      <View style={styles.flex}>
        <AppText variant="bodyStrong">{label}</AppText>
        {value ? (
          <AppText variant="small" tone="muted" numberOfLines={1}>
            {value}
          </AppText>
        ) : null}
      </View>
      <Icon name="chevron-right" size={18} color={colors.muted} />
    </PressableScale>
  );
}

export function ProfileScreen({
  navigation,
}: ProfileStackScreenProps<'ProfileHome'>) {
  const dispatch = useAppDispatch();
  const { colors, spacing, touch, layout, radius, shadows } = useTheme();
  const eyeComfort = useAppSelector(selectEyeComfort);
  const insets = useSafeAreaInsets();
  const user = useAppSelector(selectDisplayUser);
  const fullName = useAppSelector(selectDisplayName);
  const themeMode = useAppSelector(selectThemeMode);
  const favouriteCount = useAppSelector(selectFavouriteCount);
  const [signingOut, setSigningOut] = useState(false);

  const onLogout = async () => {
    setSigningOut(true);
    await dispatch(logout());
  };

  const card = [
    styles.card,
    shadows.soft,
    {
      backgroundColor: colors.card,
      borderColor: colors.line,
      borderRadius: radius.lg,
    },
  ];

  return (
    <ScreenBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + spacing.md,
            paddingHorizontal: spacing.md,
            paddingBottom: spacing.xl,
            gap: spacing.md,
            maxWidth: layout.maxContentWidth,
          },
        ]}
      >
        <AppText variant="h1" accessibilityRole="header">
          Profile
        </AppText>

        {/* Hero: gradient card with avatar, name and an edit shortcut. */}
        <View
          style={[
            styles.hero,
            shadows.brand,
            {
              borderRadius: radius.xl,
              padding: spacing.lg,
              gap: spacing.md,
              backgroundColor: colors.brand,
            },
          ]}
        >
          <GradientFill radius={radius.xl} />
          <View style={[styles.row, { gap: spacing.md }]}>
            <Avatar name={fullName} size={64} ring />
            <View style={styles.flex}>
              <AppText
                variant="h2"
                tone="onBrand"
                numberOfLines={2}
                testID="profile-name"
              >
                {fullName}
              </AppText>
              <AppText variant="small" tone="onBrand" style={styles.dim}>
                @{user?.username}
              </AppText>
            </View>
            <PressableScale
              testID="profile-edit-name"
              pressedScale={0.9}
              accessibilityRole="button"
              accessibilityLabel="Edit your name"
              hitSlop={4}
              onPress={() => navigation.navigate('ChangeName')}
              style={[
                styles.editButton,
                {
                  width: touch.minSize,
                  height: touch.minSize,
                  backgroundColor: colors.onBrandGlass,
                },
              ]}
            >
              <Icon name="edit-2" size={18} color={colors.onBrand} />
            </PressableScale>
          </View>
          <View
            style={[
              styles.stats,
              { borderRadius: radius.md, backgroundColor: colors.onBrandGlass },
            ]}
          >
            <View style={styles.stat}>
              <AppText variant="h2" tone="onBrand">
                {favouriteCount}
              </AppText>
              <AppText variant="small" tone="onBrand" style={styles.dim}>
                Saved books
              </AppText>
            </View>
            <View
              style={[
                styles.statDivider,
                { backgroundColor: colors.onBrandLine },
              ]}
            />
            <View style={styles.stat}>
              <AppText variant="h2" tone="onBrand">
                {eyeComfort
                  ? 'Eye care'
                  : THEME_OPTIONS.find(o => o.value === themeMode)?.label}
              </AppText>
              <AppText variant="small" tone="onBrand" style={styles.dim}>
                Theme
              </AppText>
            </View>
          </View>
        </View>

        <AppText variant="label" tone="muted" style={styles.sectionLabel}>
          Account
        </AppText>
        <View style={card}>
          <SettingsRow
            testID="profile-change-name"
            icon="user"
            label="Name"
            value={fullName}
            onPress={() => navigation.navigate('ChangeName')}
          />
          <SettingsRow
            testID="profile-change-email"
            icon="mail"
            label="Email"
            value={user?.email}
            divider
            onPress={() => navigation.navigate('ChangeEmail')}
          />
          <SettingsRow
            testID="profile-change-password"
            icon="key"
            label="Password"
            value="••••••••"
            divider
            onPress={() => navigation.navigate('ChangePassword')}
          />
        </View>

        <AppText variant="label" tone="muted" style={styles.sectionLabel}>
          Appearance
        </AppText>
        <View style={[card, { padding: spacing.xs }]}>
          <View
            style={[styles.row, { gap: spacing.xs }]}
            accessibilityRole="radiogroup"
          >
            {THEME_OPTIONS.map(o => {
              const selected = o.value === themeMode;
              return (
                <PressableScale
                  key={o.value}
                  containerStyle={styles.flex}
                  testID={`theme-${o.value}`}
                  pressedScale={0.95}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={`${o.label} theme`}
                  onPress={() => dispatch(themeModeChanged(o.value))}
                  style={[
                    styles.segment,
                    {
                      minHeight: touch.minSize,
                      borderRadius: radius.md,
                      backgroundColor: selected ? colors.brand : colors.card,
                    },
                  ]}
                >
                  {selected ? <GradientFill radius={radius.md} /> : null}
                  <Icon
                    name={o.icon}
                    size={16}
                    color={selected ? colors.onBrand : colors.muted}
                  />
                  <AppText variant="meta" tone={selected ? 'onBrand' : 'ink2'}>
                    {o.label}
                  </AppText>
                </PressableScale>
              );
            })}
          </View>
        </View>

        <View
          style={[card, styles.row, { gap: spacing.md, padding: spacing.md }]}
        >
          <View
            style={[
              styles.iconTile,
              { backgroundColor: colors.soft, borderRadius: radius.sm },
            ]}
          >
            <Icon name="eye" size={18} color={colors.brandDark} />
          </View>
          <View style={styles.flex}>
            <AppText variant="bodyStrong">Eye protection</AppText>
            <AppText variant="small" tone="muted">
              Pure black background and softer colours. Easier on your eyes at
              night and saves battery on OLED screens.
            </AppText>
          </View>
          <Switch
            testID="eye-comfort-switch"
            accessibilityLabel="Eye protection mode"
            value={eyeComfort}
            onValueChange={on => {
              dispatch(eyeComfortChanged(on));
            }}
            trackColor={{ false: colors.line, true: colors.brand }}
            thumbColor={colors.card}
            ios_backgroundColor={colors.line}
          />
        </View>

        <View
          style={[
            styles.row,
            {
              gap: spacing.sm,
              padding: spacing.md,
              borderRadius: radius.lg,
              backgroundColor: colors.soft,
            },
          ]}
        >
          <Icon name="shield" size={18} color={colors.brandDark} />
          <AppText variant="small" tone="ink2" style={styles.flex}>
            Your session is kept in the device's secure keystore and is removed
            when you sign out.
          </AppText>
        </View>

        <Button
          testID="logout"
          variant="ghost"
          icon="log-out"
          title="Sign out"
          loading={signingOut}
          onPress={onLogout}
        />
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', alignSelf: 'center' },
  card: { borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  hero: { overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  dim: { opacity: 0.8 },
  sectionLabel: { marginTop: 4, marginLeft: 4 },
  iconTile: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButton: {
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
  },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    overflow: 'hidden',
  },
});
