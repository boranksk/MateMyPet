import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { MapPin, X } from 'lucide-react-native';
import { useLocation } from '../../hooks/useLocation';
import { updateProfile } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/common/Button';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';

export const ChangeLocationScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { profile, setProfile } = useAuthStore();
  const { geocodeCity, requestLocationWithCity } = useLocation();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim() || !profile) return;
    setLoading(true);
    try {
      const coords = await geocodeCity(query.trim());
      if (!coords) {
        Alert.alert(t('common.error'), t('location.notFound'));
        return;
      }
      const updated = await updateProfile(profile.id, {
        lat: coords.lat,
        lng: coords.lng,
        city: query.trim(),
        is_location_override: true,
      });
      setProfile(updated);
      navigation.goBack();
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setLoading(false);
    }
  };

  const handleUseRealLocation = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const result = await requestLocationWithCity();
      if (!result) {
        Alert.alert(t('common.error'), t('location.permissionDenied'));
        return;
      }
      const updated = await updateProfile(profile.id, {
        lat: result.lat,
        lng: result.lng,
        city: result.city ?? profile.city,
        is_location_override: false,
      });
      setProfile(updated);
      navigation.goBack();
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('location.changeTitle')}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} accessibilityLabel={t('common.cancel')}>
          <X size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      <Text style={styles.hint}>{t('location.changeHint')}</Text>

      <View style={styles.inputRow}>
        <MapPin size={18} color={colors.textMuted} />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder={t('location.searchPlaceholder')}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={t('location.searchPlaceholder')}
        />
      </View>

      <Button
        label={t('location.setLocation')}
        onPress={handleSearch}
        disabled={!query.trim() || loading}
        loading={loading}
        style={styles.setBtn}
      />

      {profile?.is_location_override && (
        <Button
          label={t('location.useRealLocation')}
          onPress={handleUseRealLocation}
          variant="outline"
          disabled={loading}
          style={styles.realBtn}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: rs(20), fontWeight: '800', color: colors.textPrimary },
  hint: { fontSize: rs(14), color: colors.textSecondary, marginBottom: 20, lineHeight: rs(20) },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    height: 52,
  },
  input: { flex: 1, fontSize: rs(15), color: colors.textPrimary },
  setBtn: { marginTop: 16 },
  realBtn: { marginTop: 12 },
});
