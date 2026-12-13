import { useEffect, useState } from 'react';
import {
  DEFAULT_ACCENT,
  DEFAULT_LINK_CONFIG,
  STICKER_TYPES,
  extractWhatsappDigitsFromUrl,
  generateSlug,
  isValidSlug,
} from '../utils/validators';
import {
  Globe,
  Link2,
  MessageCircle,
  Save,
  Sparkles,
  Star,
  Upload,
  X,
} from 'lucide-react';
import InstagramIcon from './InstagramIcon';

function buildInitialState(initialShop) {
  const links = initialShop?.links || {};
  const getLinkObj = (key, isWhatsapp = false) => {
    const raw = links[key];
    const defaults = DEFAULT_LINK_CONFIG[key];
    if (!raw) {
      return isWhatsapp
        ? { label: defaults.defaultLabel, number: '' }
        : { label: defaults.defaultLabel, url: '', description: '', buttonText: '' };
    }
    if (typeof raw === 'string') {
      return isWhatsapp
        ? { label: defaults.defaultLabel, number: extractWhatsappDigitsFromUrl(raw) }
        : { label: defaults.defaultLabel, url: raw, description: '', buttonText: '' };
    }
    return isWhatsapp
      ? {
          label: raw.label || defaults.defaultLabel,
          number: raw.number || extractWhatsappDigitsFromUrl(raw.url),
        }
      : {
          label: raw.label || defaults.defaultLabel,
          url: raw.url || '',
          description: raw.description || '',
          buttonText: raw.buttonText || '',
        };
  };

  return {
    name: initialShop?.name || '',
    ownerName: initialShop?.ownerName || '',
    contactNumber: initialShop?.contactNumber || '',
    slug: initialShop?.slug || '',
    logoUrl: initialShop?.logoUrl || '',
    logoStoragePath: initialShop?.logoStoragePath || '',
    tagline: initialShop?.tagline || '',
    address: initialShop?.address || '',
    accent: initialShop?.accent || DEFAULT_ACCENT,
    active: initialShop ? Boolean(initialShop.active) : true,
    selectedStickerTypes: Array.isArray(initialShop?.selectedStickerTypes)
      ? initialShop.selectedStickerTypes
      : [],
    links: {
      googleReview: getLinkObj('googleReview'),
      whatsapp: getLinkObj('whatsapp', true),
      instagram: getLinkObj('instagram'),
      website: getLinkObj('website'),
      custom: getLinkObj('custom'),
    },
  };
}

export default function ShopForm({ initialShop, onSubmit, onCancel, saving }) {
  const isEditing = Boolean(initialShop?.id);
  const [form, setForm] = useState(() => buildInitialState(initialShop));
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [slugEditedManually, setSlugEditedManually] = useState(isEditing);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(buildInitialState(initialShop));
    setLogoFile(null);
    setLogoPreview('');
    setSlugEditedManually(Boolean(initialShop?.id));
    setError('');
  }, [initialShop]);

  function handleNameChange(value) {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: !isEditing && !slugEditedManually ? generateSlug(value) : prev.slug,
    }));
  }

  function handleSlugChange(value) {
    setSlugEditedManually(true);
    setForm((prev) => ({
      ...prev,
      slug: value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
    }));
  }

  function handleLinkChange(key, field, value) {
    setForm((prev) => ({
      ...prev,
      links: {
        ...prev.links,
        [key]: {
          ...prev.links[key],
          [field]: value,
        },
      },
    }));
  }

  function toggleStickerType(typeId) {
    setForm((prev) => {
      const exists = prev.selectedStickerTypes.includes(typeId);
      return {
        ...prev,
        selectedStickerTypes: exists
          ? prev.selectedStickerTypes.filter((t) => t !== typeId)
          : [...prev.selectedStickerTypes, typeId],
      };
    });
  }

  function handleLogoFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Logo image must be under 3 MB.');
      return;
    }
    setError('');
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function submitWithMode(openGeneratorAfter = false) {
    setError('');
    if (!form.name.trim()) {
      setError('Please enter a shop name.');
      return;
    }
    if (!isValidSlug(form.slug)) {
      setError('Please enter a valid URL slug (lowercase letters, numbers, and hyphens only).');
      return;
    }

    try {
      await onSubmit(form, { logoFile, openGeneratorAfter });
    } catch (err) {
      setError(err?.message || 'Failed to save customer.');
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    submitWithMode(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white">
            {isEditing ? `Edit Customer: ${initialShop.name}` : 'Add New Customer'}
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            {isEditing
              ? 'Updates sync to the NFC landing page and Sticker Generator.'
              : 'Enter customer shop details, social links, and preferred sticker types.'}
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 px-3.5 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
          >
            <X className="h-4 w-4" />
            Cancel
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Customer & Shop Details */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F5C542]">
          Customer &amp; Shop Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Shop Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g., ABC Store"
              className="w-full rounded-xl border border-zinc-700/80 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Owner Name
            </label>
            <input
              type="text"
              maxLength={120}
              value={form.ownerName}
              onChange={(e) => setForm((p) => ({ ...p, ownerName: e.target.value }))}
              placeholder="e.g., Rahul Sharma"
              className="w-full rounded-xl border border-zinc-700/80 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Contact Number (Optional)
            </label>
            <input
              type="text"
              maxLength={30}
              value={form.contactNumber}
              onChange={(e) => setForm((p) => ({ ...p, contactNumber: e.target.value }))}
              placeholder="e.g., +91 98765 43210"
              className="w-full rounded-xl border border-zinc-700/80 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Public Landing Slug <span className="text-red-400">*</span>
            </label>
            <div className="flex items-center rounded-xl border border-zinc-700/80 bg-[#09090B] px-3.5 py-2.5 focus-within:border-[#D4AF37]">
              <span className="text-xs text-zinc-500 mr-1">/shop/</span>
              <input
                type="text"
                required
                maxLength={100}
                value={form.slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="abc-store"
                className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Shop Logo (Upload or URL)
            </label>
            <div className="flex items-center gap-2.5">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-2.5 text-xs font-medium text-[#F5C542] hover:bg-[#D4AF37]/20 transition-colors shrink-0">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input type="file" accept="image/*" onChange={handleLogoFileChange} className="hidden" />
              </label>
              <input
                type="url"
                maxLength={1000}
                value={form.logoUrl}
                onChange={(e) => {
                  setLogoFile(null);
                  setLogoPreview('');
                  setForm((p) => ({ ...p, logoUrl: e.target.value }));
                }}
                placeholder="https://... or upload file"
                className="w-full rounded-xl border border-zinc-700/80 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            {(logoPreview || form.logoUrl) && (
              <div className="mt-2 flex items-center gap-2">
                <img
                  src={logoPreview || form.logoUrl}
                  alt="Logo preview"
                  className="h-10 w-10 rounded-lg object-cover border border-zinc-700"
                />
                <span className="text-xs text-zinc-400">
                  {logoFile ? `Ready to upload: ${logoFile.name}` : 'Current logo'}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Short Tagline
            </label>
            <input
              type="text"
              maxLength={200}
              value={form.tagline}
              onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
              placeholder="e.g., Freshly brewed every morning"
              className="w-full rounded-xl border border-zinc-700/80 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Address (Optional)
            </label>
            <input
              type="text"
              maxLength={300}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="e.g., 24 MG Road, Bengaluru"
              className="w-full rounded-xl border border-zinc-700/80 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
            className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 accent-[#D4AF37]"
          />
          <span className="text-sm text-zinc-300">
            Active (public Combined landing page is live)
          </span>
        </label>
      </div>

      {/* Platform Links */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F5C542]">
            Social &amp; Review Links
          </h3>
          <p className="text-xs text-zinc-500 mt-1">
            Only filled links are used for single-platform stickers and shown on the Combined landing page.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-zinc-800 bg-[#09090B]/80 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Star className="h-4 w-4 text-[#F5C542]" />
              Google Review URL
            </div>
            <input
              type="text"
              maxLength={1000}
              value={form.links.googleReview.url}
              onChange={(e) => handleLinkChange('googleReview', 'url', e.target.value)}
              placeholder="https://g.page/r/..."
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-zinc-800 bg-[#09090B]/80 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <InstagramIcon className="h-4 w-4 text-pink-400" />
              Instagram URL
            </div>
            <input
              type="text"
              maxLength={1000}
              value={form.links.instagram.url}
              onChange={(e) => handleLinkChange('instagram', 'url', e.target.value)}
              placeholder="https://instagram.com/yourshop"
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-zinc-800 bg-[#09090B]/80 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              WhatsApp Number (with country code)
            </div>
            <input
              type="text"
              maxLength={30}
              value={form.links.whatsapp.number}
              onChange={(e) => handleLinkChange('whatsapp', 'number', e.target.value)}
              placeholder="919876543210"
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-zinc-800 bg-[#09090B]/80 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Globe className="h-4 w-4 text-sky-400" />
              Website URL (Optional)
            </div>
            <input
              type="text"
              maxLength={1000}
              value={form.links.website.url}
              onChange={(e) => handleLinkChange('website', 'url', e.target.value)}
              placeholder="https://yourshop.com"
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 rounded-xl border border-zinc-800 bg-[#09090B]/80 p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Link2 className="h-4 w-4 text-[#F5C542]" />
              Custom Link (for Custom Sticker)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                maxLength={1000}
                value={form.links.custom.url}
                onChange={(e) => handleLinkChange('custom', 'url', e.target.value)}
                placeholder="https://menu.yourshop.com"
                className="rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-[#D4AF37] focus:outline-none"
              />
              <input
                type="text"
                maxLength={60}
                value={form.links.custom.label}
                onChange={(e) => handleLinkChange('custom', 'label', e.target.value)}
                placeholder="Heading (e.g., View Digital Menu)"
                className="rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-[#D4AF37] focus:outline-none"
              />
              <input
                type="text"
                maxLength={60}
                value={form.links.custom.buttonText}
                onChange={(e) => handleLinkChange('custom', 'buttonText', e.target.value)}
                placeholder="Button text (e.g., Tap or Scan)"
                className="rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sticker Type Selection */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F5C542]">
            Sticker Type Selection
          </h3>
          <p className="text-xs text-zinc-500 mt-1">
            Select which sticker designs this customer needs.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {STICKER_TYPES.map((st) => {
            const active = form.selectedStickerTypes.includes(st.id);
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => toggleStickerType(st.id)}
                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all text-center ${
                  active
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#FCE38A]'
                    : 'border-zinc-800 bg-[#09090B] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                {st.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-zinc-700 px-5 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-[#FCE38A] hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Save Customer'}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => submitWithMode(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F5C542] to-[#D4AF37] px-5 py-2.5 text-sm font-bold text-[#09090B] hover:brightness-110 transition-all disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save & Generate Sticker'}
        </button>
      </div>
    </form>
  );
}
