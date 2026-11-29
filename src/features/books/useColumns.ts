import { useWindowDimensions } from 'react-native';
import { breakpoints } from '../../theme';

/** 1 column on phones, 2 on small tablets / landscape, 3 on wide screens. */
export function columnsForWidth(width: number): number {
  if (width >= breakpoints.wide) {
    return 3;
  }
  if (width >= breakpoints.tablet) {
    return 2;
  }
  return 1;
}

export function useColumns(): number {
  const { width } = useWindowDimensions();
  return columnsForWidth(width);
}
