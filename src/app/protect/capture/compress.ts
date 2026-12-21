export const PHOTO_LIMIT = 600 * 1024;

const QUALITIES = [0.82, 0.72, 0.62, 0.52, 0.42];
const SIDES = [1600, 1280, 1024, 800];

/**
 * Shrinks a phone photo to a JPEG the server accepts (under 600 KB). Tries quality first, then size.
 * Returns null when the browser cannot read the image or nothing small enough comes out.
 */
export async function compressPhoto(file: Blob): Promise<Blob | null> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return null;
  }
  try {
    for (const side of SIDES) {
      const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) return null;
      context.drawImage(bitmap, 0, 0, width, height);
      for (const quality of QUALITIES) {
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
        if (blob && blob.size > 0 && blob.size <= PHOTO_LIMIT) return blob;
      }
    }
    return null;
  } finally {
    bitmap.close();
  }
}
