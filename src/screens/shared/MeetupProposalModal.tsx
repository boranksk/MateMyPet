import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { X } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { proposeMeetup, sendMeetupMessage } from '../../api/messages';
import { useAuthStore } from '../../store/authStore';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';
import { Button } from '../../components/common/Button';

type RouteType = RouteProp<RootStackParamList, 'MeetupProposal'>;

export const MeetupProposalModal: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteType>();
  const { supabaseUser } = useAuthStore();
  const { matchId } = route.params;
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePropose = async () => {
    if (!date.trim() || !location.trim() || !supabaseUser) return;
    setLoading(true);
    try {
      const meetup = await proposeMeetup(matchId, supabaseUser.id, date, location);
      await sendMeetupMessage(matchId, supabaseUser.id, meetup.id, date, location);
      navigation.goBack();
    } catch {
      Alert.alert(t('common.error'), t('errors.saveFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('meetup.title')}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn} accessibilityLabel={t('common.cancel')}>
          <X size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>{t('meetup.date')}</Text>
          <TextInput
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="2024-12-25 14:00"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t('meetup.date')}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>{t('meetup.location')}</Text>
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            placeholder={t('meetup.locationPlaceholder')}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t('meetup.location')}
          />
        </View>
      </View>

      <View style={styles.footer}>
        <Button label={t('common.cancel')} onPress={() => navigation.goBack()} variant="outline" style={styles.btn} />
        <Button label={t('meetup.propose')} onPress={handlePropose} loading={loading} disabled={!date.trim() || !location.trim()} style={styles.btn} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  title: { fontSize: rs(20), fontWeight: '800', color: colors.textPrimary },
  closeBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  form: { padding: 20, gap: 16, flex: 1 },
  field: { gap: 8 },
  label: { fontSize: rs(14), fontWeight: '600', color: colors.textPrimary },
  input: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 16,
    fontSize: rs(15),
    color: colors.textPrimary,
    backgroundColor: colors.white,
  },
  footer: { flexDirection: 'row', gap: 12, padding: 20 },
  btn: { flex: 1 },
});
