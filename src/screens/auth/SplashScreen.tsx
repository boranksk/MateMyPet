import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const SplashScreen: React.FC = () => (
  <SafeAreaView style={styles.container}>
    <View style={styles.content}>
      <Text style={styles.logo}>🐾</Text>
      <Text style={styles.title}>MateMyPet</Text>
      <LoadingSpinner color={colors.white} />
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primary },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  logo: { fontSize: rs(64) },
  title: { fontSize: rs(34), fontWeight: '800', color: colors.white, letterSpacing: -0.5 },
});
