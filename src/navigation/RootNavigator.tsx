import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { selectAuthStatus } from '../features/auth/authSlice';
import { bootstrapSession } from '../features/auth/authThunks';
import { SplashScreen } from '../features/auth/screens/SplashScreen';
import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Root = createNativeStackNavigator<RootStackParamList>();

/**
 * Separate auth flow: while the saved session is checked we show a splash,
 * then either the Auth stack or the main tabs. Signing out swaps the stack,
 * so the back button can never return to signed-in screens.
 */
export function RootNavigator() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);

  useEffect(() => {
    dispatch(bootstrapSession());
  }, [dispatch]);

  return (
    <Root.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      {status === 'bootstrapping' ? (
        <Root.Screen name="Splash" component={SplashScreen} />
      ) : status === 'signedIn' ? (
        <Root.Screen name="Main" component={MainTabs} />
      ) : (
        <Root.Screen name="Auth" component={AuthStack} />
      )}
    </Root.Navigator>
  );
}
