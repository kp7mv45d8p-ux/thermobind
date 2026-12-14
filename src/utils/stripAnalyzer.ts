import type { StripOutcome } from '../data/ucgAwareRules';

export interface ImageCheck {
  width: number;
  height: number;
  brightness: number;
  contrast: number;
  quality: 'good' | 'dim' | 'low-contrast';
}

export function simulateStrip(outcome: StripOutcome): StripOutcome {
  return outcome;
}

export async function inspectStripImage(file: File): Promise<ImageCheck> {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 320 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Image inspection is unavailable in this browser.');

    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let total = 0;
    let min = 255;
    let max = 0;
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4 * 8) {
      const luminance = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
      total += luminance;
      min = Math.min(min, luminance);
      max = Math.max(max, luminance);
      count += 1;
    }

    const brightness = Math.round(total / count);
    const contrast = Math.round(max - min);
    return {
      width: image.width,
      height: image.height,
      brightness,
      contrast,
      quality: brightness < 55 ? 'dim' : contrast < 24 ? 'low-contrast' : 'good',
    };
  } finally {
    image.close();
  }
}
