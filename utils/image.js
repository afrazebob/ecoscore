import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

// Shrinks the photo (640 px wide, JPEG 50%) so it fits in a Firestore document (1 MB limit).
export async function preparePhoto(uri, width = 640) {
  const r = await manipulateAsync(uri, [{ resize: { width: width } }], {
    compress: 0.5,
    format: SaveFormat.JPEG,
    base64: true,
  });
  return { uri: r.uri, base64: r.base64 };
}

export function photoSource(base64) {
  return base64 ? { uri: `data:image/jpeg;base64,${base64}` } : null;
}
