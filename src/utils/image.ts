/**
 * Compresses a user-uploaded product photo to a lightweight square WebP (or JPEG fallback)
 * data URL so it fits comfortably inside browser Local Storage.
 */
export async function compressProductImage(file: File, maxSize = 320): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Image is too large. Please pick a photo under 12 MB.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not load the selected image.'));
    el.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = maxSize;
  canvas.height = maxSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Image compression is not supported in this browser.');

  // Clean white studio background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, maxSize, maxSize);

  const scale = Math.min((maxSize - 16) / img.width, (maxSize - 16) / img.height);
  const drawW = Math.round(img.width * scale);
  const drawH = Math.round(img.height * scale);
  const offsetX = Math.round((maxSize - drawW) / 2);
  const offsetY = Math.round((maxSize - drawH) / 2);

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

  // Prefer WebP; fall back to JPEG
  let compressed = canvas.toDataURL('image/webp', 0.78);
  if (!compressed.startsWith('data:image/webp')) {
    compressed = canvas.toDataURL('image/jpeg', 0.78);
  }
  return compressed;
}
