import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react-native';
import { User } from '../../types/database';
import { getAllUsers, banUser, unbanUser } from '../../api/auth';
import { PetAvatar } from '../../components/common/PetAvatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { BottomSheet } from '../../components/common/BottomSheet';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

export const AdminUsersScreen: React.FC = () => {
  const { t } = useTranslation();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [banningUser, setBanningUser] = useState<User | null>(null);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setUsers(await getAllUsers());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.email.toLowerCase().includes(q) || (u.display_name ?? '').toLowerCase().includes(q)
    );
  }, [users, query]);

  const handleUnban = async (user: User) => {
    setSubmitting(true);
    try {
      await unbanUser(user.id);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, is_banned: false, ban_reason: null } : u)));
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleBanConfirm = async () => {
    if (!banningUser || !reason.trim()) return;
    setSubmitting(true);
    try {
      await banUser(banningUser.id, reason.trim());
      setUsers((prev) =>
        prev.map((u) => (u.id === banningUser.id ? { ...u, is_banned: true, ban_reason: reason.trim() } : u))
      );
      setBanningUser(null);
      setReason('');
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullscreen />;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.searchRow}>
        <Search size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder={t('moderation.searchUsers')}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={t('moderation.searchUsers')}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <PetAvatar uri={item.avatar_url} name={item.display_name ?? item.email} size={48} />
              <View style={styles.info}>
                <Text style={styles.name}>{item.display_name ?? '-'}</Text>
                <Text style={styles.email}>{item.email}</Text>
                <View style={styles.badgeRow}>
                  {item.is_premium && <Badge label={item.premium_tier} variant="premium" />}
                  {item.is_admin && <Badge label={t('moderation.adminBadge')} variant="secondary" />}
                  {item.is_banned && <Badge label={t('moderation.bannedBadge')} variant="danger" />}
                </View>
                {item.is_banned && item.ban_reason && (
                  <Text style={styles.banReason}>{t('moderation.banReasonLabel')}: {item.ban_reason}</Text>
                )}
              </View>
            </View>
            {item.is_banned ? (
              <Button
                label={t('moderation.unban')}
                onPress={() => handleUnban(item)}
                disabled={submitting}
                style={styles.actionBtn}
              />
            ) : (
              <Button
                label={t('moderation.ban')}
                onPress={() => setBanningUser(item)}
                disabled={submitting}
                variant="danger"
                style={styles.actionBtn}
              />
            )}
          </View>
        )}
      />

      <BottomSheet visible={!!banningUser} onClose={() => setBanningUser(null)}>
        <Text style={styles.sheetTitle}>{t('moderation.banReasonTitle', { name: banningUser?.display_name ?? banningUser?.email ?? '' })}</Text>
        <TextInput
          style={styles.reasonInput}
          value={reason}
          onChangeText={setReason}
          placeholder={t('moderation.banReasonPlaceholder')}
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={300}
          accessibilityLabel={t('moderation.banReasonPlaceholder')}
        />
        <Button
          label={t('moderation.confirmBan')}
          onPress={handleBanConfirm}
          disabled={!reason.trim() || submitting}
          loading={submitting}
          variant="danger"
          style={styles.confirmBtn}
        />
      </BottomSheet>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    height: 48,
    margin: 20,
    marginBottom: 0,
  },
  searchInput: { flex: 1, fontSize: rs(15), color: colors.textPrimary },
  list: { padding: 20, gap: 12 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 14, gap: 12, ...shadow.soft },
  row: { flexDirection: 'row', gap: 12 },
  info: { flex: 1, gap: 2 },
  name: { fontSize: rs(15), fontWeight: '700', color: colors.textPrimary },
  email: { fontSize: rs(13), color: colors.textSecondary },
  badgeRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  banReason: { fontSize: rs(12), color: colors.danger, marginTop: 4 },
  actionBtn: {},
  sheetTitle: { fontSize: rs(17), fontWeight: '700', color: colors.textPrimary, marginBottom: 12 },
  reasonInput: {
    minHeight: 100,
    backgroundColor: colors.inputBg,
    borderRadius: radius.md,
    padding: 14,
    fontSize: rs(15),
    color: colors.textPrimary,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  confirmBtn: { marginBottom: 12 },
});
