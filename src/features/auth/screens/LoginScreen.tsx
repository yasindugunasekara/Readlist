import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '../../../app/hooks';
import {
  AppText,
  Button,
  Notice,
  TextField,
  Wordmark,
} from '../../../components/ui';
import type { AuthScreenProps } from '../../../navigation/types';
import { useTheme } from '../../../theme';
import { login } from '../authThunks';
import { AuthLayout } from '../components/AuthLayout';
import { useLockoutCountdown } from '../useLockoutCountdown';
import {
  loginSchema,
  type LoginForm,
  type LoginFormInput,
} from '../validation';

export function LoginScreen({ navigation, route }: AuthScreenProps<'Login'>) {
  const dispatch = useAppDispatch();
  const { colors, spacing, shadows } = useTheme();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const lockSeconds = useLockoutCountdown();
  const registeredUsername = route.params?.registeredUsername;

  const { control, handleSubmit, formState } = useForm<
    LoginFormInput,
    unknown,
    LoginForm
  >({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async values => {
    setServerError(null);
    setSubmitting(true);
    const result = await dispatch(login(values));
    setSubmitting(false);
    if (login.rejected.match(result)) {
      setServerError(result.payload ?? 'Sign in failed. Try again.');
    }
  });

  return (
    <AuthLayout>
      <Wordmark />
      <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
        <AppText variant="eyebrow" tone="brandDark">
          Books worth your time
        </AppText>
        <AppText variant="h1" accessibilityRole="header">
          Find your next{' '}
          <AppText variant="h1" tone="brandDark">
            book.
          </AppText>
        </AppText>
        <AppText tone="muted">
          Sign in to browse thousands of books and keep your reading list.
        </AppText>
      </View>

      <View
        style={[
          styles.card,
          shadows.raised,
          {
            backgroundColor: colors.card,
            borderColor: colors.line,
            padding: spacing.lg,
            marginTop: spacing.lg,
            gap: spacing.md,
          },
        ]}
      >
        {registeredUsername ? (
          <Notice
            tone="success"
            message={`Account created for ${registeredUsername}. DummyJSON only simulates sign-up, so sign in with a demo account below.`}
          />
        ) : null}
        {serverError ? (
          <Notice tone="danger" message={serverError} testID="login-error" />
        ) : null}
        {lockSeconds > 0 ? (
          <Notice
            tone="warn"
            message={`Too many attempts. Try again in ${lockSeconds}s.`}
          />
        ) : null}

        <Controller
          control={control}
          name="username"
          render={({ field, fieldState }) => (
            <TextField
              testID="login-username"
              label="Username"
              icon="user"
              placeholder="e.g. emilys"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              returnKeyType="next"
              maxLength={30}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <TextField
              testID="login-password"
              label="Password"
              icon="lock"
              secret
              placeholder="Your password"
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              maxLength={64}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              onSubmitEditing={() => onSubmit()}
              error={fieldState.error?.message}
            />
          )}
        />

        <Button
          testID="login-submit"
          title="Sign in"
          onPress={onSubmit}
          loading={submitting || formState.isSubmitting}
          disabled={lockSeconds > 0}
        />

        <View
          style={[
            styles.hint,
            {
              backgroundColor: colors.surface,
              borderColor: colors.line,
              padding: spacing.sm,
            },
          ]}
        >
          <AppText variant="small" tone="muted">
            Demo account: <AppText variant="meta">emilys</AppText> /{' '}
            <AppText variant="meta">emilyspass</AppText>
          </AppText>
        </View>
      </View>

      <View style={[styles.footer, { marginTop: spacing.lg }]}>
        <AppText tone="muted">New to ReadList?</AppText>
        <Button
          variant="ghost"
          title="Create an account"
          onPress={() => navigation.navigate('Register')}
          testID="go-register"
        />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 24 },
  hint: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12 },
  footer: { alignItems: 'center', gap: 8 },
});
