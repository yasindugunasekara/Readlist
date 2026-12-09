import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useAppDispatch } from '../../../app/hooks';
import { Button, Notice, TextField } from '../../../components/ui';
import type { ProfileStackScreenProps } from '../../../navigation/types';
import { changePassword } from '../../auth/authThunks';
import {
  changePasswordSchema,
  type ChangePasswordForm,
} from '../../auth/validation';
import { FormScreen } from '../components/FormScreen';

const FIELDS: {
  name: keyof ChangePasswordForm;
  label: string;
  autoComplete: 'current-password' | 'new-password';
}[] = [
  {
    name: 'currentPassword',
    label: 'Current password',
    autoComplete: 'current-password',
  },
  { name: 'newPassword', label: 'New password', autoComplete: 'new-password' },
  {
    name: 'confirmPassword',
    label: 'Confirm new password',
    autoComplete: 'new-password',
  },
];

export function ChangePasswordScreen({
  navigation,
}: ProfileStackScreenProps<'ChangePassword'>) {
  const dispatch = useAppDispatch();
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async ({ currentPassword, newPassword }) => {
    setServerError(null);
    const result = await dispatch(
      changePassword({ currentPassword, newPassword }),
    );
    if (changePassword.rejected.match(result)) {
      setServerError(result.payload ?? 'Could not save the change.');
      return;
    }
    navigation.goBack();
  });

  return (
    <FormScreen
      title="Change password"
      subtitle="Use at least 8 characters with a letter and a number."
    >
      {serverError ? <Notice tone="danger" message={serverError} /> : null}
      {FIELDS.map(f => (
        <Controller
          key={f.name}
          control={control}
          name={f.name}
          render={({ field, fieldState }) => (
            <TextField
              testID={`change-${f.name}`}
              label={f.label}
              icon="lock"
              secret
              autoComplete={f.autoComplete}
              maxLength={64}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
      ))}
      <Button
        testID="change-password-submit"
        title="Update password"
        onPress={onSubmit}
        loading={formState.isSubmitting}
      />
    </FormScreen>
  );
}
