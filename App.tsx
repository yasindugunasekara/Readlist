import React, { PropsWithChildren, useMemo } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { useAppSelector } from './src/app/hooks';
import { persistor, store } from './src/app/store';
import { SplashScreen } from './src/features/auth/screens/SplashScreen';
import {
  selectEyeComfort,
  selectThemeMode,
} from './src/features/profile/settingsSlice';
import { toNavigationTheme } from './src/navigation/navigationTheme';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ThemeProvider, useTheme } from './src/theme';

function ThemedNavigation() {
  const theme = useTheme();
  const navTheme = useMemo(() => toNavigationTheme(theme), [theme]);
  return (
    <>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      <NavigationContainer theme={navTheme}>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
}

function AppTheme({ children }: PropsWithChildren) {
  const mode = useAppSelector(selectThemeMode);
  const eyeComfort = useAppSelector(selectEyeComfort);
  return (
    <ThemeProvider mode={mode} eyeComfort={eyeComfort}>
      {children}
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <PersistGate loading={<SplashScreen />} persistor={persistor}>
          <AppTheme>
            <ThemedNavigation />
          </AppTheme>
        </PersistGate>
      </SafeAreaProvider>
    </Provider>
  );
}
