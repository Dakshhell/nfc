import QRCode from 'qrcode';
import { normalizeHttpUrl } from './validators';

/**
 * Generates a vector QR code module matrix for a validated http/https URL.
 * Returns null if the URL is empty or invalid.
 */
export function buildQrMatrix(rawUrl) {
  const validUrl = normalizeHttpUrl(rawUrl);
  if (!validUrl) return null;

  try {
    const qr = QRCode.create(validUrl, { errorCorrectionLevel: 'H' });
    const size = qr.modules.size;
    const data = qr.modules.data;
    const modules = [];

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (data[y * size + x]) {
          modules.push({ x, y });
        }
      }
    }

    return {
      url: validUrl,
      size,
      modules,
    };
  } catch {
    return null;
  }
}
