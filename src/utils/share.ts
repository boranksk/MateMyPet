import { Share } from 'react-native';
import { PersonalityType } from '../types/database';
import { PERSONALITY_TYPE_INFO } from './personality';

// Share personality result as formatted text via the native share sheet.
// For full image card sharing, react-native-view-shot + expo-sharing would be
// needed to capture the rendered ShareableCard view as a PNG file.
export const sharePersonalityResult = async (
  petName: string,
  personalityType: PersonalityType,
  t: (key: string) => string
): Promise<void> => {
  const info = PERSONALITY_TYPE_INFO[personalityType];
  const typeName = t(info.nameKey);
  const desc = t(info.descKey);
  const traits = t(info.traitsKey).split('|').map((s) => `• ${s}`).join('\n');

  const message = [
    `🐾 ${petName} — ${typeName}`,
    `"${desc}"`,
    '',
    traits,
    '',
    '📱 matemypet.app',
  ].join('\n');

  await Share.share({ message, title: petName });
};

// Share puppy preview analysis as formatted text
export const sharePuppyPreview = async (
  pet1Name: string,
  pet2Name: string,
  description: string,
  t: (key: string) => string
): Promise<void> => {
  const message = [
    `🧬 ${pet1Name} × ${pet2Name} — ${t('puppyPreview.result')}`,
    '',
    description,
    '',
    '📱 matemypet.app',
  ].join('\n');

  await Share.share({ message, title: `${pet1Name} × ${pet2Name}` });
};
