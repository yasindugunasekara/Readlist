import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { Icon, IconName } from '../components/ui';
import { DetailsScreen } from '../features/books/screens/DetailsScreen';
import { HomeScreen } from '../features/books/screens/HomeScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { ChangeEmailScreen } from '../features/profile/screens/ChangeEmailScreen';
import { ChangeNameScreen } from '../features/profile/screens/ChangeNameScreen';
import { ChangePasswordScreen } from '../features/profile/screens/ChangePasswordScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { useAppSelector } from '../app/hooks';
import { selectFavouriteCount } from '../features/favourites/selectors';
import { useTheme } from '../theme';
import { stackScreenOptions } from './navigationTheme';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
  ProfileStackParamList,
} from './types';

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function HomeStackNavigator() {
  const theme = useTheme();
  return (
    <HomeStack.Navigator screenOptions={stackScreenOptions(theme)}>
      <HomeStack.Screen
        name="BookList"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name="BookDetails"
        component={DetailsScreen}
        options={{ title: 'Book details' }}
      />
    </HomeStack.Navigator>
  );
}

function ProfileStackNavigator() {
  const theme = useTheme();
  return (
    <ProfileStack.Navigator screenOptions={stackScreenOptions(theme)}>
      <ProfileStack.Screen
        name="ProfileHome"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <ProfileStack.Screen
        name="ChangeName"
        component={ChangeNameScreen}
        options={{ title: 'Name' }}
      />
      <ProfileStack.Screen
        name="ChangeEmail"
        component={ChangeEmailScreen}
        options={{ title: 'Email' }}
      />
      <ProfileStack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{ title: 'Password' }}
      />
    </ProfileStack.Navigator>
  );
}

function FavouritesStackNavigator() {
  const theme = useTheme();
  return (
    <FavouritesStack.Navigator screenOptions={stackScreenOptions(theme)}>
      <FavouritesStack.Screen
        name="FavouriteList"
        component={FavouritesScreen}
        options={{ headerShown: false }}
      />
      <FavouritesStack.Screen
        name="BookDetails"
        component={DetailsScreen}
        options={{ title: 'Book details' }}
      />
    </FavouritesStack.Navigator>
  );
}

const TAB_ICONS: Record<keyof MainTabParamList, IconName> = {
  HomeTab: 'home',
  FavouritesTab: 'heart',
  ProfileTab: 'user',
};

/** Tab bar height above the safe-area inset: a 48 dp target plus label room. */
const TAB_BAR_HEIGHT = 60;

export function MainTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const favouriteCount = useAppSelector(selectFavouriteCount);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        // Cross-fade + slight slide between tabs instead of a hard cut.
        animation: 'shift',
        tabBarActiveTintColor: theme.colors.ink,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarLabelStyle: {
          fontFamily: theme.fonts.semibold,
          fontSize: theme.typography.eyebrow.fontSize,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.line,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingTop: theme.spacing.xs,
        },
        tabBarIcon: ({ color, focused }) => (
          <Icon
            name={TAB_ICONS[route.name]}
            size={24}
            filled={focused}
            color={focused ? theme.colors.brandDark : color}
          />
        ),
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStackNavigator}
        options={{
          title: 'Favourites',
          tabBarBadge: favouriteCount > 0 ? favouriteCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.brand,
            color: theme.colors.onBrand,
            fontFamily: theme.fonts.bold,
            fontSize: theme.typography.label.fontSize,
          },
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStackNavigator}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
