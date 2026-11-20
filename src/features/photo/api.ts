import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { supabase } from '@/lib/supabase';

/*
 * Real profile photo (optional). Private bucket `profile-photos`, path `{userId}/photo-<ts>.jpg`;
 * the current path is in `profile_photos`. The server only returns the path — and Storage only
 * serves the file — to the OWNER and their ACCEPTED FRIENDS (hard rule 6). Everyone else gets
 * the public icon. Shown via short-lived signed URLs. delete-account removes the folder.
 */
const BUCKET = 'profile-photos';
/** Square, small enough to load fast, big enough for a profile header. */
const PHOTO_SIZE = 640;
const JPEG_QUALITY = 0.8;
const SIGNED_URL_SECONDS = 60 * 60;
/** Re-sign a cached URL once it has less than this left. */
const SIGNED_URL_MIN_LEFT_MS = 5 * 60 * 1000;

export type PhotoSource = 'library' | 'camera';
export type PickResult = { status: 'ok'; uri: string } | { status: 'cancelled' } | { status: 'denied' };

/** Opens the photo library or the camera with a square crop. */
export async function pickPhoto(source: PhotoSource): Promise<PickResult> {
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  };
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return { status: 'denied' };
  }
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  const uri = result.canceled ? undefined : result.assets[0]?.uri;
  return uri ? { status: 'ok', uri } : { status: 'cancelled' };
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
  const { data, error } = await supabase.from('profile_photos').select('path').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data?.path ?? null;
}

/** Uploads a new photo, points the profile at it, then deletes the old file. Returns the new path. */
export async function setProfilePhoto(userId: string, localUri: string, oldPath: string | null): Promise<string> {
  const jpegUri = await prepare(localUri);
  const bytes = await new File(jpegUri).arrayBuffer();
  const path = `${userId}/photo-${Date.now()}.jpg`;

  const upload = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: 'image/jpeg' });
  if (upload.error) throw upload.error;

  const { error } = await supabase.from('profile_photos').upsert({ user_id: userId, path });
  if (error) {
    await supabase.storage.from(BUCKET).remove([path]); // don't leave an orphan
    throw error;
  }
  if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath]); // best effort
  return path;
}

export async function removeProfilePhoto(userId: string, path: string): Promise<void> {
  const { error } = await supabase.from('profile_photos').delete().eq('user_id', userId);
  if (error) throw error;
  await supabase.storage.from(BUCKET).remove([path]); // best effort; delete-account cleans up anyway
}

const urlCache = new Map<string, { url: string; expiresAt: number }>();
const pending = new Map<string, Promise<string>>();

/** Short-lived URL for showing a photo. Storage refuses it unless you're the owner or a friend. */
export async function photoUrl(path: string): Promise<string> {
  const cached = urlCache.get(path);
  if (cached && cached.expiresAt - Date.now() > SIGNED_URL_MIN_LEFT_MS) return cached.url;
  const inFlight = pending.get(path);
  if (inFlight) return inFlight;
  const request = supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS)
    .then(({ data, error }) => {
      if (error) throw error;
      urlCache.set(path, { url: data.signedUrl, expiresAt: Date.now() + SIGNED_URL_SECONDS * 1000 });
      return data.signedUrl;
    })
    .finally(() => pending.delete(path));
  pending.set(path, request);
  return request;
}
