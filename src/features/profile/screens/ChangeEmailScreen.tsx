import React, { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { Button, Notice, TextField } from '../../../components/ui';
import type { ProfileStackScreenProps } from '../../../navigation/types';
import { selectUser } from '../../auth/authSlice';
import { changeEmail } from '../../auth/authThunks';
import { changeEmailSchema, type ChangeEmailForm } from '../../auth/validation';
import { FormScreen } from '../components/FormScreen';

export function ChangeEmailScreen({
  navigation,
}: ProfileStackScreenProps<'ChangeEmail'>) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const currentEmail = user?.email ?? '';
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => changeEmailSchema(currentEmail), [currentEmail]);

  const { control, handleSubmit, formState } = useForm<ChangeEmailForm>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    setServerError(null);
    const result = await dispatch(changeEmail(email));
    if (changeEmail.rejected.match(result)) {
      setServerError(result.payload ?? 'Could not save the change.');
      return;
    }
    navigation.goBack();
  });

  return (
    <FormScreen
      title="Change email"
      subtitle={`Your email is ${currentEmail || 'not set'}.`}
    >
      {serverError ? <Notice tone="danger" message={serverError} /> : null}
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            testID="change-email-input"
            label="New email"
            icon="mail"
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={254}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            onSubmitEditing={() => onSubmit()}
            returnKeyType="done"
          />
        )}
      />
      <Button
        testID="change-email-submit"
        title="Save email"
        onPress={onSubmit}
        loading={formState.isSubmitting}
      />
    </FormScreen>
  );
}
