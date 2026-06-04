import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

interface ProgressBarProps {
  current: number;
  total: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ current, total }) => {
  const segments = Array.from({ length: total }, (_, i) => i + 1);
  return (
    <View style={styles.container}>
      {segments.map((step) => (
        <View
          key={step}
          style={[styles.segment, step <= current ? styles.active : styles.inactive]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', gap: 6, paddingHorizontal: 20 },
  segment: { flex: 1, height: 4, borderRadius: 2 },
  active: { backgroundColor: colors.primary },
  inactive: { backgroundColor: colors.border },
});
