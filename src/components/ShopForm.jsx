import { useEffect, useState } from 'react';
import {
  DEFAULT_ACCENT,
  DEFAULT_LINK_CONFIG,
  extractWhatsappDigitsFromUrl,
  generateSlug,
  isValidSlug,
} from '../utils/validators';
import { Globe, MessageCircle, Save, Star, X } from 'lucide-react';
import InstagramIcon from './InstagramIcon';

function buildInitialState(initialShop) {
  const links = initialShop?.links || {};
  const getLinkObj = (key, isWhatsapp = false) => {
    const raw = links[key];
    const defaults = DEFAULT_LINK_CONFIG[key];
    if (!raw) {
      return isWhatsapp
        ? { label: defaults.defaultLabel, number: '' }
        : { label: defaults.defaultLabel, url: '' };
    }
    if (typeof raw === 'string') {
      return isWhatsapp
        ? { label: defaults.defaultLabel, number: extractWhatsappDigitsFromUrl(raw) }
        : { label: defaults.defaultLabel, url: raw };
    }
    return isWhatsapp
      ? {
          label: raw.label || defaults.defaultLabel,
          number: raw.number || extractWhatsappDigitsFromUrl(raw.url),
        }
      : {
          label: raw.label || defaults.defaultLabel,
          url: raw.url || '',
        };
  };

  return {
    name: initialShop?.name || '',
    slug: initialShop?.slug || '',
    logoUrl: initialShop?.logoUrl || '',
    tagline: initialShop?.tagline || '',
    address: initialShop?.address || '',
    accent: initialShop?.accent || DEFAULT_ACCENT,
    active: initialShop ? Boolean(initialShop.active) : true,
    links: {
      googleReview: getLinkObj('googleReview'),
      whatsapp: getLinkObj('whatsapp', true),
      instagram: getLinkObj('instagram'),
      website: getLinkObj('website'),
    },
  };
}

export default function ShopForm({ initialShop, onSubmit, onCancel, saving }) {
  const isEditing = Boolean(initialShop?.id);
  const [form, setForm] = useState(() => buildInitialState(initialShop));
  const [slugEditedManually, setSlugEditedManually] = useState(isEditing);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(buildInitialState(initialShop));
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

  async function handleSubmit(e) {
    e.preventDefault();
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
      await onSubmit(form);
    } catch (err) {
      setError(err?.message || 'Failed to save shop.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white">
            {isEditing ? `Edit Shop: ${initialShop.name}` : 'Add New Shop'}
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            {isEditing
              ? 'Updates sync immediately to the public QR & NFC landing page.'
              : 'Create a smart shop profile with up to four customer links.'}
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

      {/* Basic Details */}
      <div className="rounded-2xl border border-zinc-800 bg-[#141416] p-5 sm:p-6 space-y-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Shop Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Shop Name <span className="text-[#B6F36B]">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Gautam Automobiles"
              className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Unique URL Slug <span className="text-[#B6F36B]">*</span>
            </label>
            <div className="flex items-center rounded-xl border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 focus-within:border-[#B6F36B]">
              <span className="text-xs text-zinc-500 mr-1 select-none">/shop/</span>
              <input
                type="text"
                required
                maxLength={100}
                value={form.slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="gautam-automobiles"
                className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Shop Logo URL <span className="text-zinc-500 font-normal">(optional)</span>
            </label>
            <input
              type="url"
              maxLength={1000}
              value={form.logoUrl}
              onChange={(e) => setForm((p) => ({ ...p, logoUrl: e.target.value }))}
              placeholder="https://example.com/logo.png"
              className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Short Tagline <span className="text-zinc-500 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              maxLength={200}
              value={form.tagline}
              onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
              placeholder="Authorized Service & Genuine Parts"
              className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Shop Address <span className="text-zinc-500 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              maxLength={300}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="123 Main Market Road, City"
              className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Accent Color <span className="text-zinc-500 font-normal">(optional)</span>
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(form.accent) ? form.accent : DEFAULT_ACCENT}
                onChange={(e) => setForm((p) => ({ ...p, accent: e.target.value }))}
                className="h-10 w-12 cursor-pointer rounded-lg border border-zinc-800 bg-[#09090B] p-1"
              />
              <input
                type="text"
                maxLength={7}
                value={form.accent}
                onChange={(e) => setForm((p) => ({ ...p, accent: e.target.value }))}
                placeholder="#B6F36B"
                className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white font-mono focus:border-[#B6F36B] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-[#09090B] px-4 py-3">
            <div>
              <p className="text-sm font-medium text-white">Profile Status</p>
              <p className="text-xs text-zinc-400">
                {form.active ? 'Publicly visible via QR & NFC' : 'Hidden (shows unavailable page)'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.active}
              onClick={() => setForm((p) => ({ ...p, active: !p.active }))}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                form.active ? 'bg-[#B6F36B]' : 'bg-zinc-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#09090B] shadow transition ${
                  form.active ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Four Customer-Facing Links */}
      <div className="rounded-2xl border border-zinc-800 bg-[#141416] p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Customer Action Links (Max 4)
          </h3>
          <p className="text-xs text-zinc-500 mt-1">
            All four links are optional. Only links with a valid URL or WhatsApp number will appear on the public page.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 1. Google Review */}
          <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Star className="h-4 w-4 text-[#B6F36B]" />
              1. Google Review
            </div>
            <input
              type="text"
              maxLength={60}
              value={form.links.googleReview.label}
              onChange={(e) => handleLinkChange('googleReview', 'label', e.target.value)}
              placeholder="Button label (e.g. Write a Review)"
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
            <input
              type="url"
              value={form.links.googleReview.url}
              onChange={(e) => handleLinkChange('googleReview', 'url', e.target.value)}
              placeholder="https://g.page/r/..."
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
          </div>

          {/* 2. WhatsApp */}
          <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <MessageCircle className="h-4 w-4 text-[#B6F36B]" />
              2. WhatsApp
            </div>
            <input
              type="text"
              maxLength={60}
              value={form.links.whatsapp.label}
              onChange={(e) => handleLinkChange('whatsapp', 'label', e.target.value)}
              placeholder="Button label (e.g. Chat With Us)"
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
            <input
              type="tel"
              value={form.links.whatsapp.number}
              onChange={(e) => handleLinkChange('whatsapp', 'number', e.target.value)}
              placeholder="+91 9876543210 (with country code)"
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
            {form.links.whatsapp.number && (
              <p className="text-[11px] text-zinc-500 truncate">
                Generates: https://wa.me/{form.links.whatsapp.number.replace(/\D/g, '')}
              </p>
            )}
          </div>

          {/* 3. Instagram */}
          <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <InstagramIcon className="h-4 w-4 text-[#B6F36B]" />
              3. Instagram
            </div>
            <input
              type="text"
              maxLength={60}
              value={form.links.instagram.label}
              onChange={(e) => handleLinkChange('instagram', 'label', e.target.value)}
              placeholder="Button label (e.g. Follow Us)"
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
            <input
              type="url"
              value={form.links.instagram.url}
              onChange={(e) => handleLinkChange('instagram', 'url', e.target.value)}
              placeholder="https://instagram.com/yourshop"
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
          </div>

          {/* 4. Website */}
          <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Globe className="h-4 w-4 text-[#B6F36B]" />
              4. Website
            </div>
            <input
              type="text"
              maxLength={60}
              value={form.links.website.label}
              onChange={(e) => handleLinkChange('website', 'label', e.target.value)}
              placeholder="Button label (e.g. Visit Website)"
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
            <input
              type="url"
              value={form.links.website.url}
              onChange={(e) => handleLinkChange('website', 'url', e.target.value)}
              placeholder="https://yourshop.com"
              className="w-full rounded-lg border border-zinc-800 bg-[#141416] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-xl border border-zinc-700 px-5 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#B6F36B] px-6 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-[#a6e658] transition-colors disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Shop'}
        </button>
      </div>
    </form>
  );
}
