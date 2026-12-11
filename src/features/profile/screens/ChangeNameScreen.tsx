import React, { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { Button, Notice, TextField } from '../../../components/ui';
import type { ProfileStackScreenProps } from '../../../navigation/types';
import { changeNameSchema, type ChangeNameForm } from '../../auth/validation';
import { FormScreen } from '../components/FormScreen';
import { changeName } from '../profileThunks';
import { selectDisplayUser } from '../selectors';

export function ChangeNameScreen({
  navigation,
}: ProfileStackScreenProps<'ChangeName'>) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectDisplayUser);
  const current = useMemo(
    () => ({
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
    }),
    [user?.firstName, user?.lastName],
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => changeNameSchema(current), [current]);

  const { control, handleSubmit, formState } = useForm<ChangeNameForm>({
    resolver: zodResolver(schema),
    defaultValues: current,
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async values => {
    setServerError(null);
    const result = await dispatch(changeName(values));
    if (changeName.rejected.match(result)) {
      setServerError(result.payload ?? 'Could not save the change.');
      return;
    }
    navigation.goBack();
  });

  return (
    <FormScreen
      title="Change name"
      subtitle="This is the name shown on Home and in your profile."
    >
      {serverError ? <Notice tone="danger" message={serverError} /> : null}
      <Controller
        control={control}
        name="firstName"
        render={({ field, fieldState }) => (
          <TextField
            testID="change-name-first"
            label="First name"
            icon="user"
            autoComplete="given-name"
            autoCapitalize="words"
            maxLength={40}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            returnKeyType="next"
          />
        )}
      />
      <Controller
        control={control}
        name="lastName"
        render={({ field, fieldState }) => (
          <TextField
            testID="change-name-last"
            label="Last name"
            icon="user"
            autoComplete="family-name"
            autoCapitalize="words"
            maxLength={40}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            returnKeyType="done"
            onSubmitEditing={() => onSubmit()}
          />
        )}
      />
      <Button
        testID="change-name-submit"
        title="Save name"
        onPress={onSubmit}
        loading={formState.isSubmitting}
      />
    </FormScreen>
  );
}
