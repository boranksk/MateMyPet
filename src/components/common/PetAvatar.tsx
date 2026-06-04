import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';

interface PetAvatarProps {
  uri: string | null;
  name: string;
  size?: number;
  showName?: boolean;
  isOnline?: boolean;
}

export const PetAvatar: React.FC<PetAvatarProps> = ({
  uri,
  name,
  size = 56,
  showName = false,
  isOnline = false,
}) => (
  <View style={styles.wrapper}>
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          contentFit="cover"
          accessibilityLabel={name}
        />
      ) : (
        <View style={[styles.placeholder, { width: size, height: size, borderRadius: size / 2 }]}>
          <Text style={[styles.initials, { fontSize: rs(size * 0.35) }]}>
            {name.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
    </View>
    {isOnline && (
      <View style={[styles.onlineDot, { width: size * 0.22, height: size * 0.22, borderRadius: size * 0.11, right: 0, bottom: showName ? 20 : 0 }]} />
    )}
    {showName && (
      <Text style={[styles.name, { fontSize: rs(11) }]} numberOfLines={1}>
        {name}
      </Text>
    )}
  </View>
);

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center' },
  container: { overflow: 'hidden', borderWidth: 2, borderColor: colors.border },
  placeholder: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { color: colors.white, fontWeight: '700' },
  onlineDot: {
    position: 'absolute',
    backgroundColor: colors.secondary,
    borderWidth: 2,
    borderColor: colors.white,
  },
  name: {
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
    maxWidth: 72,
  },
});
