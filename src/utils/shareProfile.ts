import { RefObject } from 'react';
import { Share, View, Alert } from 'react-native';
import { Pet } from '../types/database';

// Capture the ShareableProfileCard view and share as PNG image.
// Requires: npx expo install react-native-view-shot expo-sharing
export const captureAndShareCard = async (
  ref: RefObject<View | null>,
  pet: Pet,
  t: (key: string) => string
): Promise<void> => {
  try {
    // Dynamic imports so the app gracefully degrades if packages aren't installed yet
    const ViewShot = await import('react-native-view-shot');
    const Sharing = await import('expo-sharing');

    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      // Fall back to text share on platforms that don't support file sharing
      await shareAsText(pet, t);
      return;
    }

    const uri = await ViewShot.captureRef(ref as RefObject<never>, {
      format: 'png',
      quality: 1,
    });

    await Sharing.shareAsync(uri, {
      mimeType: 'image/png',
      dialogTitle: t('share.shareVia'),
    });
  } catch (err) {
    // Package not installed — fall back to text share
    await shareAsText(pet, t);
  }
};

// Plain-text fallback (works without any extra packages)
export const shareAsText = async (
  pet: Pet,
  t: (key: string) => string
): Promise<void> => {
  const deepLink = `matemypet.app/p/${pet.id.slice(0, 8)}`;
  const lines = [
    `🐾 ${pet.name}`,
    pet.breed ? `🦮 ${pet.breed}` : null,
    pet.bio ? `"${pet.bio}"` : null,
    '',
    `📱 ${deepLink}`,
  ].filter(Boolean) as string[];

  await Share.share({
    message: lines.join('\n'),
    title: pet.name,
  });
};
