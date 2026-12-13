import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileImage,
  FileText,
  Palette,
  QrCode,
  Sparkles,
  Upload,
} from 'lucide-react';
import StickerSvg from './sticker/StickerSvg';
import {
  STICKER_SIZES,
  STICKER_TEMPLATES,
  STICKER_TYPES,
  buildStickerFilename,
  buildWhatsappUrl,
  extractWhatsappDigitsFromUrl,
  normalizeHttpUrl,
  normalizeWhatsappNumber,
} from '../utils/validators';
import { exportAndSaveSticker } from '../utils/stickerExport';
import { saveGeneratedDesign } from '../services/shopService';

function extractLinkUrl(raw) {
  if (!raw) return '';
  if (typeof raw === 'string') return raw;
  return raw.url || '';
}

function resolveInitialType(shop, preferredType) {
  if (preferredType && STICKER_TYPES.some((t) => t.id === preferredType)) return preferredType;
  if (Array.isArray(shop?.selectedStickerTypes) && shop.selectedStickerTypes.length > 0) {
    return shop.selectedStickerTypes[0];
  }
  if (extractLinkUrl(shop?.links?.googleReview)) return 'googleReview';
  if (extractLinkUrl(shop?.links?.instagram)) return 'instagram';
  if (shop?.links?.whatsapp?.number || extractLinkUrl(shop?.links?.whatsapp)) return 'whatsapp';
  if (extractLinkUrl(shop?.links?.custom)) return 'custom';
  return 'googleReview';
}

export default function StickerGenerator({
  shops = [],
  selectedShopId = '',
  initialTemplateId = 'royal-gold',
  initialStickerType = '',
  publicBaseUrl = '',
  onSelectShop,
  onDesignSaved,
  onNotify,
}) {
  const svgRef = useRef(null);

  const selectedShop = useMemo(
    () => shops.find((s) => s.id === selectedShopId) || null,
    [shops, selectedShopId]
  );

  const [stickerType, setStickerType] = useState(() =>
    resolveInitialType(selectedShop, initialStickerType)
  );
  const [sizeId, setSizeId] = useState('4x6');
  const [templateId, setTemplateId] = useState(initialTemplateId || 'royal-gold');

  const [shopName, setShopName] = useState(selectedShop?.name || 'Our Shop Name');
  const [ownerName, setOwnerName] = useState(selectedShop?.ownerName || '');
  const [logoUrl, setLogoUrl] = useState(selectedShop?.logoUrl || '');
  const [slug, setSlug] = useState(selectedShop?.slug || 'our-shop');

  const [googleReviewUrl, setGoogleReviewUrl] = useState(
    extractLinkUrl(selectedShop?.links?.googleReview)
  );
  const [instagramUrl, setInstagramUrl] = useState(extractLinkUrl(selectedShop?.links?.instagram));
  const [whatsappInput, setWhatsappInput] = useState(
    selectedShop?.links?.whatsapp?.number ||
      extractWhatsappDigitsFromUrl(extractLinkUrl(selectedShop?.links?.whatsapp)) ||
      ''
  );
  const [customUrl, setCustomUrl] = useState(extractLinkUrl(selectedShop?.links?.custom));
  const [customHeading, setCustomHeading] = useState(
    selectedShop?.links?.custom?.label || 'Scan & Connect With Us'
  );
  const [customDescription, setCustomDescription] = useState(
    selectedShop?.links?.custom?.description || 'Tap or scan to open our link'
  );
  const [customButtonText, setCustomButtonText] = useState(
    selectedShop?.links?.custom?.buttonText || 'Tap or Scan to Open'
  );

  const [exportingFormat, setExportingFormat] = useState('');

  // Auto-select first shop if none selected yet
  useEffect(() => {
    if (!selectedShopId && shops.length > 0) {
      onSelectShop?.(shops[0].id);
    }
  }, [selectedShopId, shops, onSelectShop]);

  // Sync editor fields when user switches customer or template
  useEffect(() => {
    if (!selectedShop) return;
    setShopName(selectedShop.name || 'Our Shop Name');
    setOwnerName(selectedShop.ownerName || '');
    setLogoUrl(selectedShop.logoUrl || '');
    setSlug(selectedShop.slug || 'our-shop');
    setGoogleReviewUrl(extractLinkUrl(selectedShop.links?.googleReview));
    setInstagramUrl(extractLinkUrl(selectedShop.links?.instagram));
    setWhatsappInput(
      selectedShop.links?.whatsapp?.number ||
        extractWhatsappDigitsFromUrl(extractLinkUrl(selectedShop.links?.whatsapp)) ||
        ''
    );
    setCustomUrl(extractLinkUrl(selectedShop.links?.custom));
    setCustomHeading(selectedShop.links?.custom?.label || 'Scan & Connect With Us');
    setCustomDescription(
      selectedShop.links?.custom?.description || 'Tap or scan to open our link'
    );
    setCustomButtonText(selectedShop.links?.custom?.buttonText || 'Tap or Scan to Open');
    setStickerType(resolveInitialType(selectedShop, initialStickerType));
  }, [selectedShop, initialStickerType]);

  useEffect(() => {
    if (initialTemplateId) setTemplateId(initialTemplateId);
  }, [initialTemplateId]);

  const cleanBase = (publicBaseUrl || window.location.origin).replace(/\/+$/, '');
  const combinedLandingUrl = `${cleanBase}/shop/${slug || 'shop'}`;

  const whatsappDigits = normalizeWhatsappNumber(whatsappInput);
  const whatsappUrl = whatsappDigits ? buildWhatsappUrl(whatsappDigits) : '';

  const combinedChannels = useMemo(() => {
    const list = [];
    if (normalizeHttpUrl(googleReviewUrl)) {
      list.push({ key: 'googleReview', label: 'Google Reviews', shortLabel: 'Google' });
    }
    if (normalizeHttpUrl(instagramUrl)) {
      list.push({ key: 'instagram', label: 'Instagram', shortLabel: 'Instagram' });
    }
    if (whatsappUrl) {
      list.push({ key: 'whatsapp', label: 'WhatsApp', shortLabel: 'WhatsApp' });
    }
    if (normalizeHttpUrl(customUrl)) {
      list.push({ key: 'custom', label: customHeading || 'Custom Link', shortLabel: 'Link' });
    }
    return list;
  }, [googleReviewUrl, instagramUrl, whatsappUrl, customUrl, customHeading]);

  const targetUrl = useMemo(() => {
    if (stickerType === 'googleReview') return normalizeHttpUrl(googleReviewUrl) || '';
    if (stickerType === 'instagram') return normalizeHttpUrl(instagramUrl) || '';
    if (stickerType === 'whatsapp') return whatsappUrl;
    if (stickerType === 'combined') return combinedLandingUrl;
    if (stickerType === 'custom') return normalizeHttpUrl(customUrl) || '';
    return '';
  }, [stickerType, googleReviewUrl, instagramUrl, whatsappUrl, combinedLandingUrl, customUrl]);

  const isTargetValid = Boolean(targetUrl);
  const sizeSpec = STICKER_SIZES[sizeId] || STICKER_SIZES['4x6'];

  function handleLocalLogoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify?.('Please choose a valid image file.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleDownload(format) {
    if (!isTargetValid) {
      onNotify?.('Please enter a valid URL for the selected sticker type first.', 'error');
      return;
    }
    if (!svgRef.current) return;

    setExportingFormat(format);
    try {
      const result = await exportAndSaveSticker({
        svgElement: svgRef.current,
        shopName,
        stickerType,
        sizeId,
        format,
      });

      if (result.cancelled) {
        onNotify?.('Save cancelled.', 'error');
        return;
      }

      if (result.saved) {
        if (selectedShop?.id) {
          try {
            await saveGeneratedDesign(
              selectedShop.id,
              {
                stickerType,
                size: sizeId,
                templateId,
                format,
                fileName: result.fileName,
                targetUrl,
              },
              format === 'png' ? result.blob : null
            );
            onDesignSaved?.();
          } catch {
            // Non-blocking: local file was still saved
          }
        }
        onNotify?.(`Saved ${result.fileName} (${sizeSpec.widthPx}×${sizeSpec.heightPx}px @ 300 DPI)`);
      }
    } catch (err) {
      onNotify?.(err?.message || 'Failed to export sticker.', 'error');
    } finally {
      setExportingFormat('');
    }
  }

  const suggestedName = buildStickerFilename(shopName, stickerType, sizeId, 'png');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#F5C542]" />
            Live NFC &amp; QR Sticker Generator
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Customize shop details, switch sizes (4×6 / 6×6) &amp; templates, and export 300 DPI print-ready files.
          </p>
        </div>

        {/* Customer Selector */}
        <div className="w-full sm:w-72">
          <select
            value={selectedShopId}
            onChange={(e) => onSelectShop?.(e.target.value)}
            className="w-full rounded-xl border border-[#D4AF37]/30 bg-[#111114] px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
          >
            <option value="">-- Custom / Unlinked Draft --</option>
            {shops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} {s.ownerName ? `(${s.ownerName})` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT: Live Controls */}
        <div className="xl:col-span-5 space-y-5">
          {/* Sticker Type */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#F5C542]">
              1. Sticker Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STICKER_TYPES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStickerType(st.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    stickerType === st.id
                      ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#FCE38A]'
                      : 'border-zinc-800 bg-[#09090B] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {st.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Size & Design Template */}
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#F5C542] mb-2">
                2. Print Size (300 DPI)
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {Object.values(STICKER_SIZES).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => setSizeId(sz.id)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      sizeId === sz.id
                        ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-white'
                        : 'border-zinc-800 bg-[#09090B] text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#FCE38A]">{sz.label}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {sz.widthPx} × {sz.heightPx} px
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#F5C542] mb-2 flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5" />
                3. Design Template
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {STICKER_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      templateId === tpl.id
                        ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-white'
                        : 'border-zinc-800 bg-[#09090B] text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#FCE38A]">{tpl.name}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-2">
                      {tpl.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Text & Branding */}
          <div className="glass-panel rounded-2xl p-5 space-y-3.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#F5C542]">
              4. Shop Branding &amp; Target URL
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Shop Name</label>
                <input
                  type="text"
                  maxLength={120}
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Owner Name</label>
                <input
                  type="text"
                  maxLength={120}
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Shop Logo (Upload or URL)</label>
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-2 text-xs font-medium text-[#F5C542] hover:bg-[#D4AF37]/20 shrink-0">
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                  <input type="file" accept="image/*" onChange={handleLocalLogoUpload} className="hidden" />
                </label>
                <input
                  type="text"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://... or leave blank for shop icon"
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            {/* Dynamic URL Input based on Sticker Type */}
            {stickerType === 'googleReview' && (
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Google Review URL</label>
                <input
                  type="url"
                  value={googleReviewUrl}
                  onChange={(e) => setGoogleReviewUrl(e.target.value)}
                  placeholder="https://g.page/r/..."
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            )}

            {stickerType === 'instagram' && (
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Instagram Profile URL</label>
                <input
                  type="url"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  placeholder="https://instagram.com/abcstore"
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            )}

            {stickerType === 'whatsapp' && (
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  WhatsApp Number (with country code)
                </label>
                <input
                  type="text"
                  value={whatsappInput}
                  onChange={(e) => setWhatsappInput(e.target.value)}
                  placeholder="919876543210"
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            )}

            {stickerType === 'combined' && (
              <div className="space-y-2 rounded-xl border border-zinc-800 bg-[#09090B] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-300">
                    Active Channels on Combined Sticker ({combinedChannels.length})
                  </span>
                  {selectedShop?.slug && (
                    <a
                      href={`/shop/${selectedShop.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#F5C542] hover:underline"
                    >
                      Open Landing Page <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {combinedChannels.length > 0 ? (
                    combinedChannels.map((ch) => (
                      <span
                        key={ch.key}
                        className="rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2 py-0.5 text-[11px] text-[#FCE38A]"
                      >
                        {ch.label}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-zinc-500">
                      Add Google, Instagram, or WhatsApp URLs on the customer profile.
                    </span>
                  )}
                </div>
              </div>
            )}

            {stickerType === 'custom' && (
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Custom Target URL</label>
                  <input
                    type="url"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Heading</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={customHeading}
                    onChange={(e) => setCustomHeading(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Description</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={customDescription}
                      onChange={(e) => setCustomDescription(e.target.value)}
                      className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Button Text</label>
                    <input
                      type="text"
                      maxLength={32}
                      value={customButtonText}
                      onChange={(e) => setCustomButtonText(e.target.value)}
                      className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* QR Target Verification */}
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                isTargetValid
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              }`}
            >
              {isTargetValid ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <p className="font-semibold">
                  {isTargetValid ? 'Live QR Encoded URL:' : 'Valid URL Required'}
                </p>
                <p className="truncate text-[11px] opacity-90">
                  {isTargetValid
                    ? targetUrl
                    : 'Enter a valid http(s) URL or WhatsApp number to generate a scannable QR code.'}
                </p>
              </div>
            </div>
          </div>

          {/* Export / Download Actions */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#F5C542]">
                5. Download Print-Ready Sticker
              </span>
              <span className="text-[11px] text-zinc-400">{suggestedName}</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                disabled={!isTargetValid || Boolean(exportingFormat)}
                onClick={() => handleDownload('png')}
                className="flex flex-col items-center justify-center gap-1 rounded-xl bg-gradient-to-br from-[#F5C542] to-[#D4AF37] px-3 py-3 text-xs font-bold text-[#09090B] hover:brightness-110 transition-all disabled:opacity-40"
              >
                <Download className="h-4 w-4" />
                {exportingFormat === 'png' ? 'Saving...' : 'PNG'}
              </button>

              <button
                type="button"
                disabled={!isTargetValid || Boolean(exportingFormat)}
                onClick={() => handleDownload('jpg')}
                className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#D4AF37]/50 bg-[#141416] px-3 py-3 text-xs font-bold text-[#FCE38A] hover:bg-zinc-800 transition-all disabled:opacity-40"
              >
                <FileImage className="h-4 w-4" />
                {exportingFormat === 'jpg' ? 'Saving...' : 'JPG'}
              </button>

              <button
                type="button"
                disabled={!isTargetValid || Boolean(exportingFormat)}
                onClick={() => handleDownload('pdf')}
                className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#D4AF37]/50 bg-[#141416] px-3 py-3 text-xs font-bold text-[#FCE38A] hover:bg-zinc-800 transition-all disabled:opacity-40"
              >
                <FileText className="h-4 w-4" />
                {exportingFormat === 'pdf' ? 'Saving...' : 'PDF'}
              </button>
            </div>
            <p className="text-[11px] text-zinc-500 text-center">
              Exports at exact 300 DPI ({sizeSpec.widthPx}×{sizeSpec.heightPx}px) with white QR quiet zone.
            </p>
          </div>
        </div>

        {/* RIGHT: Live Sticker Preview */}
        <div className="xl:col-span-7 xl:sticky xl:top-6">
          <div className="glass-panel rounded-2xl p-4 sm:p-6 flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                <QrCode className="h-4 w-4 text-[#F5C542]" />
                <span>Live Vector Preview</span>
              </div>
              <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#FCE38A]">
                {sizeSpec.label}
              </span>
            </div>

            <div
              className={`w-full flex justify-center overflow-hidden rounded-2xl bg-[#050505] p-2 sm:p-4 border border-zinc-800/80`}
            >
              <div
                className={
                  sizeId === '6x6'
                    ? 'w-full max-w-[520px] aspect-square shadow-2xl'
                    : 'w-full max-w-[380px] aspect-[2/3] shadow-2xl'
                }
              >
                <StickerSvg
                  ref={svgRef}
                  stickerType={stickerType}
                  sizeId={sizeId}
                  templateId={templateId}
                  shopName={shopName}
                  ownerName={ownerName}
                  logoUrl={logoUrl}
                  targetUrl={targetUrl}
                  combinedChannels={combinedChannels}
                  customHeading={customHeading}
                  customDescription={customDescription}
                  customButtonText={customButtonText}
                  className="w-full h-full block rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
