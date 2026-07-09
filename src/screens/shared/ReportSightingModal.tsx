import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Modal, TouchableOpacity, TextInput,
  Alert, ActivityIndicator, Share,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { X, Siren } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { getLostPetById } from '../../api/lostPets';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

type RouteType = RouteProp<RootStackParamList, 'ReportSighting'>;

export const ReportSightingModal: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<RouteType>();
  const { lostPetId } = route.params;

  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!location.trim()) {
      Alert.alert(t('common.error'), t('lostPet.locationRequired'));
      return;
    }
    setSubmitting(true);
    try {
      const pet = await getLostPetById(lostPetId);
      if (!pet) throw new Error('Pet not found');

      await Share.share({
        message: `📍 ${t('lostPet.sawIt')}: ${pet.pet_name}\n${t('lostPet.location')}: ${location.trim()}\n${notes.trim() ? t('lostPet.notes') + ': ' + notes.trim() : ''}\n\n${t('lostPet.contactOwner')}: ${pet.contact_phone}`,
        title: t('lostPet.sightingReport'),
      });

      navigation.goBack();
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()} accessibilityLabel={t('common.cancel')}>
          <X size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={styles.titleRow}>
          <Siren size={rs(20)} color={colors.lostPet} strokeWidth={2.25} />
          <Text style={styles.title}>{t('lostPet.sawIt')}</Text>
        </View>
        <Text style={styles.subtitle}>{t('lostPet.sightingHelp')}</Text>

        <Text style={styles.label}>{t('lostPet.yourLocation')} *</Text>
        <TextInput
          style={styles.input}
          value={location}
          onChangeText={setLocation}
          placeholder={t('lostPet.locationHint')}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={t('lostPet.yourLocation')}
        />

        <Text style={styles.label}>{t('lostPet.notes')}</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={notes}
          onChangeText={setNotes}
          placeholder={t('lostPet.notesHint')}
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          accessibilityLabel={t('lostPet.notes')}
        />

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSubmit}
          disabled={submitting}
          accessibilityLabel={t('lostPet.sendSighting')}
          accessibilityRole="button"
        >
          {submitting
            ? <ActivityIndicator color={colors.white} />
            : <Text style={styles.submitBtnText}>{t('lostPet.sendSighting')}</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelBtn} accessibilityRole="button">
          <Text style={styles.cancelText}>{t('common.cancel')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  card: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: 24,
    gap: 12,
  },
  closeBtn: { position: 'absolute', top: 16, right: 20, padding: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  title: { fontSize: rs(20), fontWeight: '800', color: colors.textPrimary },
  subtitle: { fontSize: rs(13), color: colors.textSecondary },
  label: { fontSize: rs(13), fontWeight: '600', color: colors.textPrimary },
  input: {
    backgroundColor: colors.inputBg,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: rs(15),
    color: colors.textPrimary,
  },
  textArea: { height: 80 },
  submitBtn: { backgroundColor: '#E53935', borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center' },
  submitBtnText: { fontSize: rs(16), fontWeight: '700', color: colors.white },
  cancelBtn: { alignItems: 'center', paddingVertical: 4 },
  cancelText: { fontSize: rs(14), color: colors.textMuted },
});
