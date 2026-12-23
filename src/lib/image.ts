const MAX_SIDE = 1024;
const MAX_INPUT_BYTES = 25 * 1024 * 1024;

export interface PreparedImage {
  /** base64 JPEG without the data: prefix, ready for the API */
  base64: string;
  /** data URL for the <img> preview */
  previewUrl: string;
}

export function validateFile(file: File): string | null {
  if (!file.type.startsWith('image/')) return 'Please choose an image file (JPG, PNG, HEIC or WebP).';
  if (file.size > MAX_INPUT_BYTES) return 'That image is larger than 25 MB. Please choose a smaller photo.';
  return null;
}

/**
 * Shrinks the photo to at most 1024 px on its longest side and re-encodes it as JPEG,
 * respecting the phone's rotation. Keeps uploads small (the endpoint accepts max 4 MB).
 */
export async function prepareImage(file: File): Promise<PreparedImage> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error(
      'This browser could not read the photo. If it is a HEIC photo, try a JPG or PNG instead.',
    );
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not process the image in this browser.');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const previewUrl = canvas.toDataURL('image/jpeg', 0.9);
  return { previewUrl, base64: previewUrl.split(',')[1] };
}
