import { ViewStyle } from 'react-native';

/** Soft, warm, wide shadows in the Apple style. Only floating elements use them. */
export const shadows = {
  soft: {
    shadowColor: '#2a2010',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  raised: {
    shadowColor: '#2a2010',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 5,
  },
} satisfies Record<string, ViewStyle>;
