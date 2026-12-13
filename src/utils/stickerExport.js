import { STICKER_SIZES, buildStickerFilename } from './validators';

/**
 * Converts an external image URL to an embedded data URL so SVG serialization
 * never fails or taints the canvas during 300 DPI export.
 */
export async function toDataUrlSafe(url) {
  if (!url) return '';
  if (url.startsWith('data:')) return url;
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) return '';
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

/**
 * Serializes an SVG DOM node into a high-resolution Canvas at exact 300 DPI dimensions.
 */
export async function renderSvgToCanvas(svgElement, sizeId = '4x6') {
  if (!svgElement) throw new Error('Sticker preview is not ready yet.');
  const spec = STICKER_SIZES[sizeId] || STICKER_SIZES['4x6'];
  const { widthPx, heightPx } = spec;

  const clone = svgElement.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('width', String(widthPx));
  clone.setAttribute('height', String(heightPx));

  // Inline any external <image> hrefs so canvas export stays untainted
  const images = clone.querySelectorAll('image');
  for (const imgEl of images) {
    const href = imgEl.getAttribute('href') || imgEl.getAttribute('xlink:href');
    if (href && !href.startsWith('data:')) {
      const dataUri = await toDataUrlSafe(href);
      if (dataUri) {
        imgEl.setAttribute('href', dataUri);
      } else {
        imgEl.remove();
      }
    }
  }

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to render sticker SVG for export.'));
      image.src = blobUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = widthPx;
    canvas.height = heightPx;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');

    // Solid black base prevents transparent edges on JPG/PDF
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, widthPx, heightPx);
    ctx.drawImage(img, 0, 0, widthPx, heightPx);
    return canvas;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

function canvasToBlob(canvas, mimeType, quality = 0.98) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Failed to encode image file.'));
        else resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

/**
 * Wraps a 300 DPI JPEG byte stream into a standard, print-ready PDF 1.4 document
 * with exact physical dimensions in points (72 pt = 1 inch).
 */
function buildPdfFromJpegBytes(jpegBytes, widthPx, heightPx, widthIn, heightIn) {
  const ptW = Math.round(widthIn * 72);
  const ptH = Math.round(heightIn * 72);
  const encoder = new TextEncoder();

  const contentStream = `q ${ptW} 0 0 ${ptH} 0 0 cm /Im0 Do Q\n`;
  const contentBytes = encoder.encode(contentStream);

  const chunks = [];
  const offsets = [0];
  let byteLength = 0;

  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };
  const pushStr = (str) => pushBytes(encoder.encode(str));

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  offsets.push(byteLength);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets.push(byteLength);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  offsets.push(byteLength);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  offsets.push(byteLength);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${widthPx} /Height ${heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  offsets.push(byteLength);
  pushStr(
    `5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`
  );
  pushBytes(contentBytes);
  pushStr('endstream\nendobj\n');

  const xrefStart = byteLength;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  return new Blob(chunks, { type: 'application/pdf' });
}

export async function generateStickerBlob(svgElement, sizeId, format) {
  const spec = STICKER_SIZES[sizeId] || STICKER_SIZES['4x6'];
  const canvas = await renderSvgToCanvas(svgElement, spec.id);

  if (format === 'png') {
    return canvasToBlob(canvas, 'image/png');
  }
  if (format === 'jpg' || format === 'jpeg') {
    return canvasToBlob(canvas, 'image/jpeg', 0.98);
  }
  if (format === 'pdf') {
    const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', 0.98);
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    return buildPdfFromJpegBytes(jpgBytes, spec.widthPx, spec.heightPx, spec.widthIn, spec.heightIn);
  }
  throw new Error(`Unsupported export format: ${format}`);
}

const FORMAT_MIME_TYPES = {
  png: { description: 'PNG Image (300 DPI)', accept: { 'image/png': ['.png'] } },
  jpg: { description: 'JPEG Image (300 DPI)', accept: { 'image/jpeg': ['.jpg', '.jpeg'] } },
  pdf: { description: 'Print-Ready PDF (300 DPI)', accept: { 'application/pdf': ['.pdf'] } },
};

/**
 * Saves a sticker blob using the File System Access API (showSaveFilePicker) when
 * supported by the browser, or falls back to a standard browser download.
 * Never reports success if the user cancels the save dialog.
 */
export async function saveBlobWithPicker(blob, fileName, format) {
  const ext = String(format || 'png').toLowerCase();
  if (typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: fileName,
        types: [FORMAT_MIME_TYPES[ext] || FORMAT_MIME_TYPES.png],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return { saved: true, method: 'picker', fileName };
    } catch (err) {
      if (err?.name === 'AbortError') {
        return { saved: false, cancelled: true, fileName };
      }
      // Fall through to standard download if picker fails for security/iframe reasons
    }
  }

  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return { saved: true, method: 'download', fileName };
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export async function exportAndSaveSticker({ svgElement, shopName, stickerType, sizeId, format }) {
  const normalizedFormat = format === 'jpeg' ? 'jpg' : format;
  const fileName = buildStickerFilename(shopName, stickerType, sizeId, normalizedFormat);
  const blob = await generateStickerBlob(svgElement, sizeId, normalizedFormat);
  const result = await saveBlobWithPicker(blob, fileName, normalizedFormat);
  return { ...result, blob };
}
