import { supabase } from './supabase';
import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';

export const uploadPetPhoto = async (
  petId: string,
  localUri: string,
  index: number
): Promise<string> => {
  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const ext = localUri.split('.').pop()?.toLowerCase() ?? 'jpg';
  const path = `pets/${petId}/${index}.${ext}`;

  const { error } = await supabase.storage
    .from('pet-photos')
    .upload(path, decode(base64), { contentType: `image/${ext}`, upsert: true });

  if (error) throw error;

  const { data } = supabase.storage.from('pet-photos').getPublicUrl(path);
  return data.publicUrl;
};

export const uploadOwnerAvatar = async (
  userId: string,
  localUri: string
): Promise<string> => {
  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const ext = localUri.split('.').pop()?.toLowerCase() ?? 'jpg';
  const path = `avatars/${userId}/avatar.${ext}`;

  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, decode(base64), { contentType: `image/${ext}`, upsert: true });

  if (error) throw error;

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  return data.publicUrl;
};

export const uploadChatImage = async (
  matchId: string,
  localUri: string
): Promise<string> => {
  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const ext = localUri.split('.').pop()?.toLowerCase() ?? 'jpg';
  const path = `chat/${matchId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from('chat-images')
    .upload(path, decode(base64), { contentType: `image/${ext}` });

  if (error) throw error;

  const { data } = supabase.storage.from('chat-images').getPublicUrl(path);
  return data.publicUrl;
};

export const uploadVetCertificate = async (
  petId: string,
  localUri: string
): Promise<string> => {
  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const ext = localUri.split('.').pop()?.toLowerCase() ?? 'pdf';
  const path = `vet-certificates/${petId}/certificate.${ext}`;

  const { error } = await supabase.storage
    .from('vet-certificates')
    .upload(path, decode(base64), { contentType: `application/${ext}`, upsert: true });

  if (error) throw error;

  const { data } = supabase.storage.from('vet-certificates').getPublicUrl(path);
  return data.publicUrl;
};

export const uploadPetStoryMedia = async (
  ownerId: string,
  localUri: string,
  mediaType: 'image' | 'video'
): Promise<string> => {
  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const ext = localUri.split('.').pop()?.toLowerCase() ?? (mediaType === 'video' ? 'mp4' : 'jpg');
  const path = `${ownerId}/${Date.now()}.${ext}`;
  const contentType = mediaType === 'video' ? `video/${ext}` : `image/${ext}`;

  const { error } = await supabase.storage
    .from('pet-stories')
    .upload(path, decode(base64), { contentType });

  if (error) throw error;

  const { data } = supabase.storage.from('pet-stories').getPublicUrl(path);
  return data.publicUrl;
};
