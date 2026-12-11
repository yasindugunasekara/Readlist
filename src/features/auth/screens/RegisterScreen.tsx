import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppText, Button, Notice, TextField } from '../../../components/ui';
import type { IconName } from '../../../components/ui';
import type { AuthScreenProps } from '../../../navigation/types';
import { useTheme } from '../../../theme';
import { useRegisterMutation } from '../authApi';
import { AuthLayout } from '../components/AuthLayout';
import {
  registerSchema,
  type RegisterForm,
  type RegisterFormInput,
} from '../validation';

type FieldName = keyof RegisterFormInput;

const FIELDS: {
  name: FieldName;
  label: string;
  icon: IconName;
  secret?: boolean;
  /** Same limit as the Zod rule, so typing stops where validation would fail. */
  maxLength: number;
  keyboard?: 'email-address';
  autoComplete?:
    | 'given-name'
    | 'family-name'
    | 'username-new'
    | 'email'
    | 'new-password';
}[] = [
  {
    name: 'firstName',
    label: 'First name',
    icon: 'user',
    maxLength: 40,
    autoComplete: 'given-name',
  },
  {
    name: 'lastName',
    label: 'Last name',
    icon: 'user',
    maxLength: 40,
    autoComplete: 'family-name',
  },
  {
    name: 'username',
    label: 'Username',
    icon: 'at-sign',
    maxLength: 30,
    autoComplete: 'username-new',
  },
  {
    name: 'email',
    label: 'Email',
    icon: 'mail',
    maxLength: 254,
    keyboard: 'email-address',
    autoComplete: 'email',
  },
  {
    name: 'password',
    label: 'Password',
    icon: 'lock',
    secret: true,
    maxLength: 64,
    autoComplete: 'new-password',
  },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    icon: 'lock',
    secret: true,
    maxLength: 64,
    autoComplete: 'new-password',
  },
];

export function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const { colors, spacing, shadows } = useTheme();
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<
    RegisterFormInput,
    unknown,
    RegisterForm
  >({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(
    async ({ confirmPassword: _confirm, ...user }) => {
      setServerError(null);
      try {
        const created = await registerUser(user).unwrap();
        navigation.navigate('Login', { registeredUsername: created.username });
      } catch {
        setServerError(
          'Could not create the account. Check your connection and try again.',
        );
      }
    },
  );

  return (
    <AuthLayout>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="eyebrow" tone="brandDark">
          Join ReadList
        </AppText>
        <AppText variant="h1" accessibilityRole="header">
          Start your{' '}
          <AppText variant="h1" tone="brandDark">
            list.
          </AppText>
        </AppText>
        <AppText tone="muted">
          Create an account to save the books you want to read.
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
        {serverError ? <Notice tone="danger" message={serverError} /> : null}
        {FIELDS.map(f => (
          <Controller
            key={f.name}
            control={control}
            name={f.name}
            render={({ field, fieldState }) => (
              <TextField
                testID={`register-${f.name}`}
                label={f.label}
                icon={f.icon}
                secret={f.secret}
                keyboardType={f.keyboard}
                autoComplete={f.autoComplete}
                autoCapitalize={f.name.endsWith('Name') ? 'words' : 'none'}
                autoCorrect={false}
                maxLength={f.maxLength}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
              />
            )}
          />
        ))}
        <Button
          testID="register-submit"
          title="Create account"
          onPress={onSubmit}
          loading={isLoading}
        />
      </View>
      <View style={[styles.footer, { marginTop: spacing.lg }]}>
        <AppText tone="muted">Already have an account?</AppText>
        <Button
          variant="ghost"
          title="Sign in"
          onPress={() => navigation.goBack()}
        />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 24 },
  footer: { alignItems: 'center', gap: 8 },
});
