import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ExternalLink, QrCode, X } from 'lucide-react';

export default function QrCodeModal({ shop, publicBaseUrl, onClose }) {
  const [previewUrl, setPreviewUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const cleanBase = (publicBaseUrl || window.location.origin).replace(/\/+$/, '');
  const profileUrl = shop ? `${cleanBase}/shop/${shop.slug}` : '';

  useEffect(() => {
    if (!profileUrl) return;
    let cancelled = false;
    QRCode.toDataURL(profileUrl, {
      errorCorrectionLevel: 'H',
      width: 512,
      margin: 3,
      color: {
        dark: '#09090B',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) setPreviewUrl(url);
      })
      .catch(() => {
        if (!cancelled) setPreviewUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [profileUrl]);

  if (!shop) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleDownloadPng() {
    setDownloading(true);
    try {
      const printDataUrl = await QRCode.toDataURL(profileUrl, {
        errorCorrectionLevel: 'H',
        width: 1024,
        margin: 4,
        color: {
          dark: '#09090B',
          light: '#FFFFFF',
        },
      });
      const link = document.createElement('a');
      link.href = printDataUrl;
      link.download = `${shop.slug}-qr.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#141416] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <QrCode className="h-5 w-5 text-[#B6F36B]" />
            <h3 className="text-base font-semibold text-white">QR &amp; NFC Profile</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-white transition-colors"
            aria-label="Close QR modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 text-sm text-zinc-400">{shop.name}</p>

        <div className="mt-5 flex flex-col items-center rounded-2xl border border-zinc-800 bg-white p-5">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`QR code for ${shop.name}`}
              className="h-56 w-56 object-contain"
            />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center text-sm text-zinc-500">
              Generating QR...
            </div>
          )}
          <span className="mt-2 text-xs font-medium text-zinc-600">
            Error Correction: High (H) • 1024px Print Ready
          </span>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Permanent Public URL (for QR &amp; NFC NDEF Tag)
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-[#09090B] px-3 py-2">
            <input
              type="text"
              readOnly
              value={profileUrl}
              className="w-full bg-transparent text-xs text-zinc-200 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="shrink-0 rounded-lg bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 transition-colors flex items-center gap-1"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#B6F36B]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloading || !previewUrl}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#B6F36B] px-4 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-[#a6e658] transition-colors disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {downloading ? 'Preparing...' : 'Download PNG'}
          </button>
          <a
            href={`/shop/${shop.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            Preview
          </a>
        </div>
      </div>
    </div>
  );
}
