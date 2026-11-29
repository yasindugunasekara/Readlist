/** 8-point spacing scale. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

/** Square-cornered design: every surface uses radius 0. */
export const radius = {
  none: 0,
} as const;

/** Minimum touch target (Android 48 dp / iOS 44 pt). */
export const touch = {
  minSize: 48,
  buttonHeight: 52,
  inputHeight: 52,
} as const;

/** Breakpoints used to pick the number of grid columns. */
export const breakpoints = {
  tablet: 600,
  wide: 900,
} as const;

export const layout = {
  maxContentWidth: 1100,
} as const;
