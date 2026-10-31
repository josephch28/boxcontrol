import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './Text';

interface ScreenHeaderProps {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
}

export function ScreenHeader({ title, eyebrow, action }: ScreenHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.titleBlock}>
        {eyebrow ? <Text variant="label">{eyebrow}</Text> : null}
        <Text variant="title" style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 20 },
  titleBlock: { gap: 4, flexShrink: 1 },
  title: { fontSize: 26 },
});
