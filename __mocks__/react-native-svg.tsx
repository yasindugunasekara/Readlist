import React, { PropsWithChildren } from 'react';
import { View } from 'react-native';

const Passthrough = ({ children }: PropsWithChildren) => (
  <View>{children}</View>
);

export default Passthrough;
export const Defs = Passthrough;
export const RadialGradient = Passthrough;
export const Rect = Passthrough;
export const Stop = Passthrough;
export const Path = Passthrough;
export const LinearGradient = Passthrough;
