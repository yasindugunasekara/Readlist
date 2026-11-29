import React from 'react';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../../theme';

export type IconName = React.ComponentProps<typeof Feather>['name'];

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  testID?: string;
}

/** The only icon component in the app: Feather icons, ink by default. */
export function Icon({ name, size = 20, color, testID }: Props) {
  const { colors } = useTheme();
  return (
    <Feather
      name={name}
      size={size}
      color={color ?? colors.ink}
      testID={testID}
    />
  );
}
