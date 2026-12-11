import { createSelector } from '@reduxjs/toolkit';
import { selectUser } from '../auth/authSlice';
import type { User } from '../auth/types';
import { selectSavedNames } from './settingsSlice';

/**
 * The signed-in user as the UI should show them: the server profile with the
 * name the user chose on this device, if any. Screens use this instead of
 * reading `auth.user` directly.
 */
export const selectDisplayUser = createSelector(
  [selectUser, selectSavedNames],
  (user, savedNames): User | null => {
    const saved = user ? savedNames?.[String(user.id)] : undefined;
    return user && saved ? { ...user, ...saved } : user;
  },
);

/** "First Last", or the username when the profile has no name. */
export const selectDisplayName = createSelector([selectDisplayUser], user =>
  user ? `${user.firstName} ${user.lastName}`.trim() || user.username : '',
);
