import { ViewStyle } from 'react-native';

/** Soft, green-tinted shadows. Only floating elements use them. */
export const shadows = {
  soft: {
    shadowColor: '#18221a',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  raised: {
    shadowColor: '#18221a',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 4,
  },
} satisfies Record<string, ViewStyle>;
