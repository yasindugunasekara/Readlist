import { ViewStyle } from 'react-native';

/**
 * Soft, warm, wide shadows (modern "floating" cards). `brand` is for gold
 * gradient buttons: a warm gold glow under the fill.
 */
export const shadows = {
  soft: {
    shadowColor: '#2a2010',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  raised: {
    shadowColor: '#2a2010',
    shadowOpacity: 0.12,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 14 },
    elevation: 6,
  },
  brand: {
    shadowColor: '#b8892b',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
} satisfies Record<string, ViewStyle>;
