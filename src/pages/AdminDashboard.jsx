import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FolderDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  PlusCircle,
  Power,
  QrCode,
  Search,
  Settings,
  Sparkles,
  Store,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createShop,
  deleteCustomerCompletely,
  getAllDesignsForShops,
  getAllShops,
  toggleShopActive,
  updateShop,
  uploadCustomerLogo,
} from '../services/shopService';
import ShopForm from '../components/ShopForm';
import StickerGenerator from '../components/StickerGenerator';
import QrCodeModal from '../components/QrCodeModal';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import { STICKER_TEMPLATES, STICKER_TYPES } from '../utils/validators';

const PUBLIC_BASE_STORAGE_KEY = 'beastx_public_base_url';

const REFERENCE_GALLERY = [
  {
    title: 'Google Review • 4×6 Portrait',
    type: 'googleReview',
    src: '/assets/reference-designs/google-review/google-review-4x6.webp',
  },
  {
    title: 'Google Review • 6×6 Square',
    type: 'googleReview',
    src: '/assets/reference-designs/google-review/google-review-6x6.webp',
  },
  {
    title: 'Instagram • 4×6 Portrait',
    type: 'instagram',
    src: '/assets/reference-designs/instagram/instagram-4x6.webp',
  },
  {
    title: 'Instagram • 6×6 Square',
    type: 'instagram',
    src: '/assets/reference-designs/instagram/instagram-6x6.webp',
  },
  {
    title: 'WhatsApp • 4×6 Portrait',
    type: 'whatsapp',
    src: '/assets/reference-designs/whatsapp/whatsapp-4x6.webp',
  },
  {
    title: 'Combined • 4×6 Portrait',
    type: 'combined',
    src: '/assets/reference-designs/combined/combined-4x6.webp',
  },
  {
    title: 'Combined • 6×6 Square',
    type: 'combined',
    src: '/assets/reference-designs/combined/combined-6x6.webp',
  },
];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [shops, setShops] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [loadingShops, setLoadingShops] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'inactive'
  const [typeFilter, setTypeFilter] = useState('all');

  const [editingShop, setEditingShop] = useState(null);
  const [viewingShop, setViewingShop] = useState(null);
  const [savingShop, setSavingShop] = useState(false);

  const [generatorShopId, setGeneratorShopId] = useState('');
  const [generatorTemplateId, setGeneratorTemplateId] = useState('royal-gold');
  const [generatorType, setGeneratorType] = useState('');

  const [qrShop, setQrShop] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteErrors, setDeleteErrors] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  const [toast, setToast] = useState(null);
  const [publicBaseUrl, setPublicBaseUrl] = useState(() => {
    try {
      return localStorage.getItem(PUBLIC_BASE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  function showToast(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  }

  async function loadDashboardData() {
    setLoadingShops(true);
    try {
      const shopList = await getAllShops();
      setShops(shopList);
      const allDesigns = await getAllDesignsForShops(shopList);
      setDesigns(allDesigns);
    } catch (err) {
      showToast(err?.message || 'Failed to load customers from Firestore.', 'error');
    } finally {
      setLoadingShops(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  const stats = useMemo(() => {
    const googleCount = designs.filter((d) => d.stickerType === 'googleReview').length;
    const instagramCount = designs.filter((d) => d.stickerType === 'instagram').length;
    const whatsappCount = designs.filter((d) => d.stickerType === 'whatsapp').length;
    const combinedCount = designs.filter((d) => d.stickerType === 'combined').length;
    return {
      totalCustomers: shops.length,
      totalStickers: designs.length,
      googleReview: googleCount,
      instagram: instagramCount,
      whatsapp: whatsappCount,
      combined: combinedCount,
    };
  }, [shops, designs]);

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shops.filter((s) => {
      if (statusFilter === 'active' && !s.active) return false;
      if (statusFilter === 'inactive' && s.active) return false;
      if (typeFilter !== 'all') {
        const types = Array.isArray(s.selectedStickerTypes) ? s.selectedStickerTypes : [];
        if (!types.includes(typeFilter)) return false;
      }
      if (!q) return true;
      return (
        (s.name || '').toLowerCase().includes(q) ||
        (s.ownerName || '').toLowerCase().includes(q) ||
        (s.slug || '').toLowerCase().includes(q) ||
        (s.contactNumber || '').toLowerCase().includes(q)
      );
    });
  }, [shops, searchQuery, statusFilter, typeFilter]);

  const effectiveBaseUrl = (publicBaseUrl || window.location.origin).replace(/\/+$/, '');

  function getShopPublicUrl(slug) {
    return `${effectiveBaseUrl}/shop/${slug}`;
  }

  async function handleCopyLink(shop) {
    const url = getShopPublicUrl(shop.slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(shop.id);
      showToast(`Copied link for ${shop.name}`);
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      showToast('Unable to copy link to clipboard.', 'error');
    }
  }

  async function handleCreateShop(form, { logoFile, openGeneratorAfter } = {}) {
    setSavingShop(true);
    try {
      const newShopId = await createShop(form);
      if (logoFile) {
        try {
          const { logoUrl, logoStoragePath } = await uploadCustomerLogo(newShopId, logoFile);
          await updateShop(newShopId, { ...form, logoUrl, logoStoragePath });
        } catch {
          showToast('Customer saved, but logo upload to Storage failed. You can paste a logo URL.', 'error');
        }
      }
      await loadDashboardData();
      if (openGeneratorAfter) {
        setGeneratorShopId(newShopId);
        setGeneratorType(form.selectedStickerTypes?.[0] || '');
        setActiveTab('generator');
      } else {
        setActiveTab('customers');
      }
      showToast(`Customer "${form.name.trim()}" created.`);
    } finally {
      setSavingShop(false);
    }
  }

  async function handleUpdateShop(form, { logoFile, openGeneratorAfter } = {}) {
    if (!editingShop?.id) return;
    setSavingShop(true);
    try {
      let nextForm = { ...form };
      if (logoFile) {
        try {
          const { logoUrl, logoStoragePath } = await uploadCustomerLogo(editingShop.id, logoFile);
          nextForm = { ...nextForm, logoUrl, logoStoragePath };
        } catch {
          showToast('Logo upload to Storage failed; keeping previous logo.', 'error');
        }
      }
      await updateShop(editingShop.id, nextForm);
      const updatedId = editingShop.id;
      await loadDashboardData();
      setEditingShop(null);
      if (openGeneratorAfter) {
        setGeneratorShopId(updatedId);
        setGeneratorType(nextForm.selectedStickerTypes?.[0] || '');
        setActiveTab('generator');
      } else {
        setActiveTab('customers');
      }
      showToast(`Customer "${form.name.trim()}" updated.`);
    } finally {
      setSavingShop(false);
    }
  }

  async function handleToggleActive(shop) {
    const nextState = !shop.active;
    try {
      await toggleShopActive(shop.id, nextState);
      setShops((prev) => prev.map((s) => (s.id === shop.id ? { ...s, active: nextState } : s)));
      showToast(`${shop.name} is now ${nextState ? 'active' : 'inactive'}.`);
    } catch (err) {
      showToast(err?.message || 'Failed to update status.', 'error');
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteErrors([]);
    try {
      const result = await deleteCustomerCompletely(deleteTarget);
      if (result.success) {
        setShops((prev) => prev.filter((s) => s.id !== deleteTarget.id));
        setDesigns((prev) => prev.filter((d) => d.shopId !== deleteTarget.id));
        if (generatorShopId === deleteTarget.id) setGeneratorShopId('');
        showToast(
          `Deleted "${deleteTarget.name}" (${result.deletedDesigns} designs, ${result.deletedFiles} storage files removed).`
        );
        setDeleteTarget(null);
      } else {
        setDeleteErrors(result.errors);
        await loadDashboardData();
        showToast('Deletion partially failed. Review details and retry.', 'error');
      }
    } catch (err) {
      setDeleteErrors([err?.message || 'Unexpected error during customer deletion.']);
      showToast(err?.message || 'Failed to delete customer.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  function handleSaveSettings(e) {
    e.preventDefault();
    try {
      const cleaned = publicBaseUrl.trim().replace(/\/+$/, '');
      localStorage.setItem(PUBLIC_BASE_STORAGE_KEY, cleaned);
      setPublicBaseUrl(cleaned);
      showToast('Settings saved.');
    } catch {
      showToast('Could not save settings to localStorage.', 'error');
    }
  }

  function openInGenerator(shopId, type = '', templateId = 'royal-gold') {
    setGeneratorShopId(shopId);
    setGeneratorType(type);
    setGeneratorTemplateId(templateId);
    setActiveTab('generator');
    setMobileNavOpen(false);
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'add', label: 'Add Customer', icon: PlusCircle },
    { id: 'generator', label: 'Sticker Generator', icon: Sparkles },
    { id: 'templates', label: 'Design Templates', icon: Palette },
    { id: 'downloads', label: 'Downloads', icon: FolderDown },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderNav = () => (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isCurrent =
          activeTab === item.id || (item.id === 'customers' && activeTab === 'edit');
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.id !== 'edit') setEditingShop(null);
              setActiveTab(item.id);
              setMobileNavOpen(false);
            }}
            className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
              isCurrent
                ? 'bg-gradient-to-r from-[#F5C542]/20 to-[#D4AF37]/10 text-[#FCE38A] border border-[#D4AF37]/40'
                : 'text-zinc-400 hover:bg-zinc-900 hover:text-white border border-transparent'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#070709] text-[#FAFAFA] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-zinc-800/80 lg:bg-[#0B0B0E] lg:p-5 justify-between shrink-0">
        <div>
          <div className="flex items-center gap-3 px-1 pb-6 border-b border-zinc-800/80">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F5C542] to-[#9A721C] text-[#09090B] font-extrabold text-sm shadow-lg shadow-[#D4AF37]/10">
              BX
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-tight">BeastX Digitals</p>
              <p className="text-[11px] text-[#F5C542]">NFC &amp; QR Studio</p>
            </div>
          </div>
          <div className="mt-5">{renderNav()}</div>
        </div>

        <div className="pt-4 border-t border-zinc-800/80 space-y-3">
          <div className="px-2">
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">Admin</p>
            <p className="text-xs text-zinc-300 truncate mt-0.5">{user?.email || 'Authenticated'}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 rounded-xl border border-zinc-800 px-3.5 py-2 text-sm text-zinc-300 hover:bg-zinc-900 hover:text-white transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden flex items-center justify-between border-b border-zinc-800 bg-[#0B0B0E] px-4 py-3 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#F5C542] to-[#9A721C] text-[#09090B] font-extrabold text-xs">
            BX
          </div>
          <span className="text-sm font-semibold text-white">BeastX Digitals</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          className="rounded-lg border border-zinc-800 p-2 text-zinc-300"
          aria-label="Toggle navigation"
        >
          {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {mobileNavOpen && (
        <div className="lg:hidden border-b border-zinc-800 bg-[#0B0B0E] p-4 space-y-4">
          {renderNav()}
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 rounded-xl border border-zinc-800 px-3.5 py-2 text-sm text-zinc-300"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {/* 1. OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-white">
                  BeastX <span className="gold-gradient-text">Studio Overview</span>
                </h1>
                <p className="text-sm text-zinc-400 mt-0.5">
                  Manage customer NFC profiles, generate 300 DPI stickers, and track designs.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingShop(null);
                    setActiveTab('add');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#141416] px-4 py-2.5 text-sm font-semibold text-[#FCE38A] hover:bg-zinc-900 transition-colors"
                >
                  <PlusCircle className="h-4 w-4" />
                  Add Customer
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('generator')}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F5C542] to-[#D4AF37] px-4 py-2.5 text-sm font-bold text-[#09090B] hover:brightness-110 transition-all"
                >
                  <Sparkles className="h-4 w-4" />
                  Sticker Generator
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {[
                { label: 'Total Customers', value: stats.totalCustomers, accent: 'text-white' },
                { label: 'Stickers Generated', value: stats.totalStickers, accent: 'text-[#F5C542]' },
                { label: 'Google Review', value: stats.googleReview, accent: 'text-sky-400' },
                { label: 'Instagram', value: stats.instagram, accent: 'text-pink-400' },
                { label: 'WhatsApp', value: stats.whatsapp, accent: 'text-emerald-400' },
                { label: 'Combined', value: stats.combined, accent: 'text-[#FCE38A]' },
              ].map((card) => (
                <div key={card.label} className="glass-panel rounded-2xl p-4">
                  <p className="text-xs font-medium text-zinc-400">{card.label}</p>
                  <p className={`mt-2 text-2xl font-bold ${card.accent}`}>{card.value}</p>
                </div>
              ))}
            </div>

            <div className="glass-panel rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-white">Recent Customers</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('customers')}
                  className="text-xs font-medium text-[#F5C542] hover:underline"
                >
                  View All →
                </button>
              </div>

              {loadingShops ? (
                <p className="text-sm text-zinc-500">Loading customers...</p>
              ) : shops.length === 0 ? (
                <p className="text-sm text-zinc-500">No customers yet. Add your first customer to start generating stickers.</p>
              ) : (
                <div className="divide-y divide-zinc-800/70">
                  {shops.slice(0, 5).map((shop) => (
                    <div
                      key={shop.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {shop.logoUrl ? (
                          <img src={shop.logoUrl} alt={shop.name} className="h-9 w-9 rounded-lg object-cover border border-zinc-700" />
                        ) : (
                          <div className="h-9 w-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[#F5C542]">
                            <Store className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">{shop.name}</p>
                          <p className="text-xs text-zinc-500 truncate">
                            {shop.ownerName ? `Owner: ${shop.ownerName} • ` : ''}/shop/{shop.slug}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openInGenerator(shop.id)}
                          className="rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-semibold text-[#FCE38A] hover:bg-[#D4AF37]/20"
                        >
                          Generate Sticker
                        </button>
                        <button
                          type="button"
                          onClick={() => setQrShop(shop)}
                          className="rounded-lg border border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
                        >
                          QR / NFC
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-white">Customers</h1>
                <p className="text-sm text-zinc-400 mt-0.5">
                  Search, filter, view, edit, generate stickers, or safely delete customer profiles.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingShop(null);
                  setActiveTab('add');
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F5C542] to-[#D4AF37] px-4 py-2.5 text-sm font-bold text-[#09090B] hover:brightness-110 self-start sm:self-auto"
              >
                <PlusCircle className="h-4 w-4" />
                Add Customer
              </button>
            </div>

            {/* Search & Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-6 flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-[#111114] px-3.5 py-2.5">
                <Search className="h-4 w-4 text-zinc-500 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by shop name, owner, slug, or phone..."
                  className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#111114] px-3 py-2.5 text-sm text-zinc-200 focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#111114] px-3 py-2.5 text-sm text-zinc-200 focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="all">All Sticker Types</option>
                  {STICKER_TYPES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.shortLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loadingShops ? (
              <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-500">
                Loading customers...
              </div>
            ) : filteredShops.length === 0 ? (
              <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-500">
                No matching customers found.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredShops.map((shop) => {
                  const shopDesigns = designs.filter((d) => d.shopId === shop.id);
                  return (
                    <div
                      key={shop.id}
                      className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        {shop.logoUrl ? (
                          <img
                            src={shop.logoUrl}
                            alt={shop.name}
                            className="h-12 w-12 rounded-xl object-cover border border-zinc-700 shrink-0"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[#F5C542] shrink-0">
                            <Store className="h-5 w-5" />
                          </div>
                        )}

                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold text-white truncate">{shop.name}</h3>
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                shop.active
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20'
                                  : 'bg-zinc-800 text-zinc-400'
                              }`}
                            >
                              {shop.active ? 'Active' : 'Inactive'}
                            </span>
                            <span className="rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/25 px-2 py-0.5 text-[11px] text-[#FCE38A]">
                              {shopDesigns.length} design{shopDesigns.length === 1 ? '' : 's'}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400">
                            {shop.ownerName ? `Owner: ${shop.ownerName}` : 'No owner name'}
                            {shop.contactNumber ? ` • ${shop.contactNumber}` : ''}
                            {` • /shop/${shop.slug}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openInGenerator(shop.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F5C542] to-[#D4AF37] px-3 py-1.5 text-xs font-bold text-[#09090B] hover:brightness-110"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Generate Sticker
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewingShop(shop)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyLink(shop)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                        >
                          {copiedId === shop.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedId === shop.id ? 'Copied' : 'Copy Link'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setQrShop(shop)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          QR
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingShop(shop);
                            setActiveTab('edit');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(shop)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                          title={shop.active ? 'Disable' : 'Enable'}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteErrors([]);
                            setDeleteTarget(shop);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 3. ADD / EDIT CUSTOMER */}
        {activeTab === 'add' && (
          <ShopForm
            onSubmit={handleCreateShop}
            onCancel={() => setActiveTab('customers')}
            saving={savingShop}
          />
        )}

        {activeTab === 'edit' && editingShop && (
          <ShopForm
            initialShop={editingShop}
            onSubmit={handleUpdateShop}
            onCancel={() => {
              setEditingShop(null);
              setActiveTab('customers');
            }}
            saving={savingShop}
          />
        )}

        {/* 4. STICKER GENERATOR */}
        {activeTab === 'generator' && (
          <StickerGenerator
            shops={shops}
            selectedShopId={generatorShopId}
            initialTemplateId={generatorTemplateId}
            initialStickerType={generatorType}
            publicBaseUrl={publicBaseUrl}
            onSelectShop={(id) => setGeneratorShopId(id)}
            onDesignSaved={loadDashboardData}
            onNotify={showToast}
          />
        )}

        {/* 5. DESIGN TEMPLATES */}
        {activeTab === 'templates' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-white">Design Templates &amp; References</h1>
              <p className="text-sm text-zinc-400 mt-0.5">
                Choose a live editable template or inspect your original BeastX reference designs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {STICKER_TEMPLATES.map((tpl) => (
                <div key={tpl.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div>
                    <span className="inline-block rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FCE38A]">
                      Editable Vector SVG
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-white">{tpl.name}</h3>
                    <p className="mt-1 text-sm text-zinc-400">{tpl.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openInGenerator(generatorShopId, '', tpl.id)}
                    className="self-start inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F5C542] to-[#D4AF37] px-4 py-2 text-xs font-bold text-[#09090B] hover:brightness-110"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Use This Template
                  </button>
                </div>
              ))}
            </div>

            <div>
              <h2 className="text-base font-semibold text-white mb-3">
                Original Reference Designs ({REFERENCE_GALLERY.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {REFERENCE_GALLERY.map((refItem) => (
                  <div
                    key={refItem.src}
                    className="glass-panel rounded-2xl overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[3/4] bg-black overflow-hidden">
                      <img
                        src={refItem.src}
                        alt={refItem.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="p-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-zinc-200 truncate">
                        {refItem.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => openInGenerator(generatorShopId, refItem.type)}
                        className="shrink-0 rounded-lg border border-[#D4AF37]/40 px-2.5 py-1 text-[11px] font-semibold text-[#FCE38A] hover:bg-[#D4AF37]/15"
                      >
                        Create
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 6. DOWNLOADS */}
        {activeTab === 'downloads' && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-white">Downloads &amp; Design History</h1>
              <p className="text-sm text-zinc-400 mt-0.5">
                All generated sticker exports saved across customer profiles.
              </p>
            </div>

            {designs.length === 0 ? (
              <div className="glass-panel rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm text-zinc-400">
                  No saved sticker downloads yet. Generate and download a sticker for a customer to record it here.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('generator')}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F5C542] to-[#D4AF37] px-4 py-2 text-xs font-bold text-[#09090B]"
                >
                  <Sparkles className="h-4 w-4" />
                  Open Sticker Generator
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {designs.map((d) => (
                  <div
                    key={d.id}
                    className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {d.fileName || `${d.shopName}_${d.stickerType}_${d.size}.${d.format}`}
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Customer: <span className="text-zinc-200">{d.shopName}</span> •{' '}
                        <span className="uppercase">{d.format}</span> • {d.size} •{' '}
                        {d.stickerType}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {d.downloadUrl && (
                        <a
                          href={d.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-semibold text-[#FCE38A] hover:bg-[#D4AF37]/20"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => openInGenerator(d.shopId, d.stickerType, d.templateId)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Open in Editor
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 7. SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h1 className="text-2xl font-bold text-white">Settings</h1>
              <p className="text-sm text-zinc-400 mt-0.5">
                Configure your production domain for Combined NFC &amp; QR landing page links.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="glass-panel rounded-2xl p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1.5">
                  Public Base URL
                </label>
                <p className="text-xs text-zinc-400 mb-3">
                  Used when generating Combined sticker QR codes and NFC NDEF links. Defaults to{' '}
                  <code className="text-zinc-200">{window.location.origin}</code>.
                </p>
                <input
                  type="url"
                  value={publicBaseUrl}
                  onChange={(e) => setPublicBaseUrl(e.target.value)}
                  placeholder="https://beastxdigitals.netlify.app"
                  className="w-full rounded-xl border border-zinc-700 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-[#F5C542] to-[#D4AF37] px-5 py-2.5 text-sm font-bold text-[#09090B] hover:brightness-110"
              >
                Save Settings
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Customer Details Modal */}
      {viewingShop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#D4AF37]/30 bg-[#121216] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">{viewingShop.name}</h3>
                <p className="text-xs text-zinc-400">
                  {viewingShop.ownerName ? `Owner: ${viewingShop.ownerName}` : 'No owner specified'}
                  {viewingShop.contactNumber ? ` • ${viewingShop.contactNumber}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingShop(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-zinc-300 rounded-xl border border-zinc-800 bg-[#09090B] p-4">
              <p>
                <span className="text-zinc-500">Landing URL:</span>{' '}
                <a
                  href={`/shop/${viewingShop.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F5C542] hover:underline inline-flex items-center gap-1"
                >
                  {getShopPublicUrl(viewingShop.slug)} <ExternalLink className="h-3 w-3" />
                </a>
              </p>
              <p>
                <span className="text-zinc-500">Google Review:</span>{' '}
                {viewingShop.links?.googleReview?.url || '—'}
              </p>
              <p>
                <span className="text-zinc-500">Instagram:</span>{' '}
                {viewingShop.links?.instagram?.url || '—'}
              </p>
              <p>
                <span className="text-zinc-500">WhatsApp:</span>{' '}
                {viewingShop.links?.whatsapp?.url || '—'}
              </p>
              <p>
                <span className="text-zinc-500">Custom Link:</span>{' '}
                {viewingShop.links?.custom?.url || '—'}
              </p>
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const id = viewingShop.id;
                  setViewingShop(null);
                  openInGenerator(id);
                }}
                className="rounded-xl bg-gradient-to-r from-[#F5C542] to-[#D4AF37] px-4 py-2 text-xs font-bold text-[#09090B]"
              >
                Open in Sticker Generator
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR & NFC Modal */}
      {qrShop && (
        <QrCodeModal
          shop={qrShop}
          publicBaseUrl={publicBaseUrl}
          onClose={() => setQrShop(null)}
        />
      )}

      {/* Safe Deletion Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Permanently Delete Customer?"
        message={
          deleteTarget
            ? `This will permanently delete "${deleteTarget.name}" and all exclusively owned data:`
            : ''
        }
        details={[
          'Customer Firestore document',
          'All saved sticker design records (subcollection)',
          'Uploaded shop logo & generated sticker files in Firebase Storage',
          'Shared reference designs and other customers remain untouched',
        ]}
        errorMessages={deleteErrors}
        confirmLabel={deleteErrors.length > 0 ? 'Retry Deletion' : 'Delete Permanently'}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) {
            setDeleteTarget(null);
            setDeleteErrors([]);
          }
        }}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
