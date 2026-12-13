import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Power,
  QrCode,
  Search,
  Settings,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createShop,
  deleteShop,
  getAllShops,
  toggleShopActive,
  updateShop,
} from '../services/shopService';
import ShopForm from '../components/ShopForm';
import QrCodeModal from '../components/QrCodeModal';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';

const PUBLIC_BASE_STORAGE_KEY = 'beastx_public_base_url';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'shops' | 'add' | 'edit' | 'settings'
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [shops, setShops] = useState([]);
  const [loadingShops, setLoadingShops] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [editingShop, setEditingShop] = useState(null);
  const [savingShop, setSavingShop] = useState(false);

  const [qrShop, setQrShop] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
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
    }, 3500);
  }

  async function loadShops() {
    setLoadingShops(true);
    try {
      const data = await getAllShops();
      setShops(data);
    } catch (err) {
      showToast(err?.message || 'Failed to load shops from Firestore.', 'error');
    } finally {
      setLoadingShops(false);
    }
  }

  useEffect(() => {
    loadShops();
  }, []);

  const stats = useMemo(() => {
    const total = shops.length;
    const active = shops.filter((s) => s.active).length;
    return {
      total,
      active,
      inactive: total - active,
    };
  }, [shops]);

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return shops;
    return shops.filter(
      (s) =>
        (s.name || '').toLowerCase().includes(q) ||
        (s.slug || '').toLowerCase().includes(q) ||
        (s.tagline || '').toLowerCase().includes(q)
    );
  }, [shops, searchQuery]);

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

  async function handleCreateShop(form) {
    setSavingShop(true);
    try {
      await createShop(form);
      await loadShops();
      setActiveTab('shops');
      showToast(`Shop "${form.name.trim()}" created.`);
    } finally {
      setSavingShop(false);
    }
  }

  async function handleUpdateShop(form) {
    if (!editingShop?.id) return;
    setSavingShop(true);
    try {
      await updateShop(editingShop.id, form);
      await loadShops();
      setEditingShop(null);
      setActiveTab('shops');
      showToast(`Shop "${form.name.trim()}" updated.`);
    } finally {
      setSavingShop(false);
    }
  }

  async function handleToggleActive(shop) {
    const nextState = !shop.active;
    try {
      await toggleShopActive(shop.id, nextState);
      setShops((prev) =>
        prev.map((item) => (item.id === shop.id ? { ...item, active: nextState } : item))
      );
      showToast(`${shop.name} is now ${nextState ? 'active' : 'inactive'}.`);
    } catch (err) {
      showToast(err?.message || 'Failed to update shop status.', 'error');
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteShop(deleteTarget.id);
      setShops((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      showToast(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err?.message || 'Failed to delete shop.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  function handleSaveBaseUrl(e) {
    e.preventDefault();
    const cleaned = publicBaseUrl.trim().replace(/\/+$/, '');
    setPublicBaseUrl(cleaned);
    try {
      if (cleaned) {
        localStorage.setItem(PUBLIC_BASE_STORAGE_KEY, cleaned);
      } else {
        localStorage.removeItem(PUBLIC_BASE_STORAGE_KEY);
      }
      showToast('Public profile base URL saved.');
    } catch {
      showToast('Settings updated for this session.');
    }
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'shops', label: 'All Shops', icon: Store },
    { id: 'add', label: 'Add New Shop', icon: PlusCircle },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  function selectTab(tabId) {
    if (tabId !== 'edit') setEditingShop(null);
    setActiveTab(tabId);
    setMobileNavOpen(false);
  }

  function renderShopList() {
    if (loadingShops) {
      return (
        <div className="rounded-2xl border border-zinc-800 bg-[#141416] p-10 text-center text-sm text-zinc-400">
          Loading shops from Firebase...
        </div>
      );
    }

    if (shops.length === 0) {
      return (
        <div className="rounded-2xl border border-zinc-800 bg-[#141416] p-10 text-center">
          <Store className="h-10 w-10 text-zinc-600 mx-auto" />
          <h3 className="mt-3 text-base font-semibold text-white">No shops yet</h3>
          <p className="mt-1 text-sm text-zinc-400">
            Create your first smart shop profile to generate QR codes and NFC links.
          </p>
          <button
            type="button"
            onClick={() => selectTab('add')}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#B6F36B] px-4 py-2 text-sm font-semibold text-[#09090B] hover:bg-[#a6e658] transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            Add New Shop
          </button>
        </div>
      );
    }

    if (filteredShops.length === 0) {
      return (
        <div className="rounded-2xl border border-zinc-800 bg-[#141416] p-8 text-center text-sm text-zinc-400">
          No shops match &ldquo;{searchQuery}&rdquo;.
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {filteredShops.map((shop) => (
          <div
            key={shop.id}
            className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 rounded-2xl border border-zinc-800 bg-[#141416] p-4 hover:border-zinc-700 transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-12 w-12 shrink-0 rounded-full border border-zinc-700 bg-[#09090B] overflow-hidden flex items-center justify-center">
                {shop.logoUrl ? (
                  <img
                    src={shop.logoUrl}
                    alt={shop.name}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <Store className="h-5 w-5 text-zinc-400" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-sm font-semibold text-white truncate">{shop.name}</h3>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      shop.active
                        ? 'bg-[#B6F36B]/15 text-[#B6F36B] border border-[#B6F36B]/30'
                        : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                    }`}
                  >
                    {shop.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 font-mono truncate mt-0.5">/shop/{shop.slug}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/shop/${shop.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors"
                title="Preview public page"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Preview
              </a>

              <button
                type="button"
                onClick={() => {
                  setEditingShop(shop);
                  setActiveTab('edit');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </button>

              <button
                type="button"
                onClick={() => setQrShop(shop)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-xs font-medium text-[#B6F36B] hover:border-[#B6F36B]/40 transition-colors"
              >
                <QrCode className="h-3.5 w-3.5" />
                QR
              </button>

              <button
                type="button"
                onClick={() => handleCopyLink(shop)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors"
              >
                {copiedId === shop.id ? (
                  <Check className="h-3.5 w-3.5 text-[#B6F36B]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedId === shop.id ? 'Copied' : 'Copy Link'}
              </button>

              <button
                type="button"
                onClick={() => handleToggleActive(shop)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors"
                title={shop.active ? 'Deactivate shop' : 'Activate shop'}
              >
                <Power className="h-3.5 w-3.5" />
                {shop.active ? 'Deactivate' : 'Activate'}
              </button>

              <button
                type="button"
                onClick={() => setDeleteTarget(shop)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between border-b border-zinc-800 bg-[#141416] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[#B6F36B] flex items-center justify-center text-[#09090B] font-bold text-sm">
            BX
          </div>
          <span className="text-sm font-semibold">BeastX Digitals</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((p) => !p)}
          className="rounded-lg border border-zinc-800 p-2 text-zinc-300"
          aria-label="Toggle navigation"
        >
          {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? 'flex' : 'hidden'
        } md:flex flex-col justify-between w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-zinc-800 bg-[#141416] p-4`}
      >
        <div className="space-y-6">
          <div className="hidden md:flex items-center gap-3 px-2 pt-1">
            <div className="h-9 w-9 rounded-xl bg-[#B6F36B] flex items-center justify-center text-[#09090B] font-bold text-sm">
              BX
            </div>
            <div>
              <h1 className="text-sm font-semibold text-white leading-tight">BeastX Digitals</h1>
              <p className="text-[11px] text-zinc-400">Smart Shop System</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeTab === item.id || (activeTab === 'edit' && item.id === 'shops');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#B6F36B]/15 text-[#B6F36B] border border-[#B6F36B]/25'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60 border border-transparent'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 pt-4 border-t border-zinc-800 space-y-3">
          <div className="px-2">
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">Signed in as</p>
            <p className="text-xs text-zinc-300 truncate mt-0.5">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        {(activeTab === 'overview' || activeTab === 'shops') && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  {activeTab === 'overview' ? 'Dashboard Overview' : 'All Shops'}
                </h2>
                <p className="text-sm text-zinc-400 mt-0.5">
                  Manage shop profiles, QR codes, and NFC landing URLs.
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectTab('add')}
                className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl bg-[#B6F36B] px-4 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-[#a6e658] transition-colors"
              >
                <PlusCircle className="h-4 w-4" />
                Add New Shop
              </button>
            </div>

            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-zinc-800 bg-[#141416] p-5">
                  <p className="text-xs font-medium text-zinc-400">Total Shops</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{stats.total}</p>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-[#141416] p-5">
                  <p className="text-xs font-medium text-zinc-400">Active Shops</p>
                  <p className="mt-2 text-3xl font-semibold text-[#B6F36B]">{stats.active}</p>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-[#141416] p-5">
                  <p className="text-xs font-medium text-zinc-400">Inactive Shops</p>
                  <p className="mt-2 text-3xl font-semibold text-zinc-300">{stats.inactive}</p>
                </div>
              </div>
            )}

            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shops by name or slug..."
                className="w-full rounded-xl border border-zinc-800 bg-[#141416] pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
              />
            </div>

            {renderShopList()}
          </div>
        )}

        {activeTab === 'add' && (
          <ShopForm
            initialShop={null}
            onSubmit={handleCreateShop}
            onCancel={() => selectTab('shops')}
            saving={savingShop}
          />
        )}

        {activeTab === 'edit' && editingShop && (
          <ShopForm
            initialShop={editingShop}
            onSubmit={handleUpdateShop}
            onCancel={() => selectTab('shops')}
            saving={savingShop}
          />
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h2 className="text-xl font-semibold text-white">Settings</h2>
              <p className="text-sm text-zinc-400 mt-0.5">
                Configure your production domain for QR code and NFC tag URLs.
              </p>
            </div>

            <form
              onSubmit={handleSaveBaseUrl}
              className="rounded-2xl border border-zinc-800 bg-[#141416] p-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Public Profile Base URL
                </label>
                <input
                  type="url"
                  value={publicBaseUrl}
                  onChange={(e) => setPublicBaseUrl(e.target.value)}
                  placeholder={window.location.origin}
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#B6F36B] focus:outline-none"
                />
                <p className="mt-1.5 text-xs text-zinc-500">
                  Leave blank to use the current site origin ({window.location.origin}). Set your
                  Netlify URL (e.g. https://your-site.netlify.app) when generating print QR codes
                  from localhost.
                </p>
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#B6F36B] px-5 py-2 text-sm font-semibold text-[#09090B] hover:bg-[#a6e658] transition-colors"
              >
                Save Settings
              </button>
            </form>

            <div className="rounded-2xl border border-zinc-800 bg-[#141416] p-6 space-y-3">
              <h3 className="text-sm font-semibold text-white">Connected Firebase Project</h3>
              <div className="text-xs text-zinc-400 space-y-1">
                <p>
                  Project ID:{' '}
                  <span className="text-zinc-200 font-mono">
                    {import.meta.env.VITE_FIREBASE_PROJECT_ID}
                  </span>
                </p>
                <p>
                  Admin Email: <span className="text-zinc-200">{user?.email}</span>
                </p>
              </div>
              <p className="text-xs text-zinc-500 pt-2 border-t border-zinc-800">
                Security tip: If you are using an initial setup password, update it to a strong
                unique password in Firebase Authentication.
              </p>
            </div>
          </div>
        )}
      </main>

      <QrCodeModal
        shop={qrShop}
        publicBaseUrl={effectiveBaseUrl}
        onClose={() => setQrShop(null)}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Shop Profile"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name}" (/shop/${deleteTarget.slug})? Existing QR codes and NFC tags for this shop will stop working.`
            : ''
        }
        confirmLabel="Delete Shop"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
