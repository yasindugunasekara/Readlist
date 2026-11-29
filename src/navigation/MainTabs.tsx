import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../components/ui';
import { DetailsScreen } from '../features/books/screens/DetailsScreen';
import { HomeScreen } from '../features/books/screens/HomeScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { useAppSelector } from '../app/hooks';
import { selectFavouriteCount } from '../features/favourites/selectors';
import { useTheme } from '../theme';
import { stackScreenOptions } from './navigationTheme';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
} from './types';

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();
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

export function MainTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const favouriteCount = useAppSelector(selectFavouriteCount);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.ink,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarLabelStyle: { fontFamily: theme.fonts.semibold, fontSize: 12 },
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.line,
          borderTopWidth: 1,
          height: 60 + insets.bottom,
          paddingTop: 6,
        },
        tabBarIcon: ({ color, focused }) => (
          <Icon
            name={TAB_ICONS[route.name]}
            size={22}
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
            fontSize: 11,
          },
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
