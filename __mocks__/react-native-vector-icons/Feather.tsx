import React from 'react';
import { Text } from 'react-native';

/** Renders the icon name as text so tests can assert on it. */
export default function Feather({
  name,
  testID,
}: {
  name: string;
  testID?: string;
}) {
  return <Text testID={testID ?? `icon-${name}`}>{name}</Text>;
}
