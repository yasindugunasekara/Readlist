import React from 'react';
import { ScrollView } from 'react-native';
import { Chip } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { SUBJECTS, type Subject } from '../subjects';

interface Props {
  value: Subject;
  onChange: (subject: Subject) => void;
}

export function SubjectChips({ value, onChange }: Props) {
  const { spacing } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: spacing.md }}
    >
      {SUBJECTS.map(s => (
        <Chip
          key={s.value}
          testID={`subject-${s.value}`}
          label={s.label}
          selected={s.value === value}
          onPress={() => onChange(s.value)}
        />
      ))}
    </ScrollView>
  );
}
