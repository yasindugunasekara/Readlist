import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { lockoutCleared, selectLockedUntil } from './authSlice';

/** Seconds left on the login lockout (0 when not locked). */
export function useLockoutCountdown(): number {
  const dispatch = useAppDispatch();
  const lockedUntil = useAppSelector(selectLockedUntil);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!lockedUntil) {
      return;
    }
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= lockedUntil) {
        dispatch(lockoutCleared());
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [lockedUntil, dispatch]);

  return lockedUntil ? Math.max(0, Math.ceil((lockedUntil - now) / 1000)) : 0;
}
