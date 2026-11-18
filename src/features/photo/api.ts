import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { supabase } from '@/lib/supabase';

/*
 * Real profile photo. Private bucket `profile-photos`, path `{userId}/photo-<ts>.jpg`
 * (Storage policies only allow your own folder). Shown ONLY on the profile screen, via a
 * short-lived signed URL — never on the map (hard rule 6). delete-account removes the folder.
 */
const BUCKET = 'profile-photos';
/** Square, small enough to load fast, big enough for a profile header. */
const PHOTO_SIZE = 640;
const JPEG_QUALITY = 0.8;
const SIGNED_URL_SECONDS = 60 * 60;

/** Opens the photo library (square crop). Returns a local file URI, or null if cancelled. */
export async function pickPhoto(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });
  if (result.canceled) return null;
  return result.assets[0]?.uri ?? null;
}

/** Shrinks to PHOTO_SIZE wide and re-encodes as JPEG (also strips most metadata, e.g. GPS). */
async function prepare(uri: string): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  context.resize({ width: PHOTO_SIZE });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: JPEG_QUALITY });
  return saved.uri;
}

export async function fetchMyPhotoPath(userId: string): Promise<string | null> {
  const { data, error } = await supabase.from('profiles').select('photo_path').eq('id', userId).single();
  if (error) throw error;
  return data.photo_path;
}

/** Uploads a new photo, points the profile at it, then deletes the old file. Returns the new path. */
export async function setProfilePhoto(userId: string, localUri: string, oldPath: string | null): Promise<string> {
  const jpegUri = await prepare(localUri);
  const bytes = await new File(jpegUri).arrayBuffer();
  const path = `${userId}/photo-${Date.now()}.jpg`;

  const upload = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: 'image/jpeg' });
  if (upload.error) throw upload.error;

  const { error } = await supabase.from('profiles').update({ photo_path: path }).eq('id', userId);
  if (error) {
    await supabase.storage.from(BUCKET).remove([path]); // don't leave an orphan
    throw error;
  }
  if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath]); // best effort
  return path;
}

export async function removeProfilePhoto(userId: string, path: string): Promise<void> {
  const { error } = await supabase.from('profiles').update({ photo_path: null }).eq('id', userId);
  if (error) throw error;
  await supabase.storage.from(BUCKET).remove([path]); // best effort; delete-account cleans up anyway
}

/** Short-lived URL for showing a photo (profile screens only). */
export async function photoUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, SIGNED_URL_SECONDS);
  if (error) throw error;
  return data.signedUrl;
}
