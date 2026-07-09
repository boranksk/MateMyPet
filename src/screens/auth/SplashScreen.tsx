import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { PawPrint } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const SplashScreen: React.FC = () => (
  <LinearGradient colors={colors.primaryGradient} style={styles.gradient}>
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoCircle}>
          <PawPrint size={rs(48)} color={colors.white} strokeWidth={2} />
        </View>
        <Text style={styles.title}>MateMyPet</Text>
        <LoadingSpinner color={colors.white} />
      </View>
    </SafeAreaView>
  </LinearGradient>
);

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  logoCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: rs(34), fontWeight: '800', color: colors.white, letterSpacing: -0.5 },
});
