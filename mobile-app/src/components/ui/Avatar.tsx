import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { Text } from './Text';

// Círculo con iniciales, como el avatar del carnet en los mockups.
export function Avatar({ initials, size = 44 }: { initials: string; size?: number }) {
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text variant="title" color={colors.gold} style={{ fontSize: size * 0.4, letterSpacing: 1 }}>
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: colors.avatar,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
