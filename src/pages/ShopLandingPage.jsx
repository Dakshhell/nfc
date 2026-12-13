import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  ChevronRight,
  Globe,
  Link2,
  MapPin,
  MessageCircle,
  Star,
  Store,
} from 'lucide-react';
import InstagramIcon from '../components/InstagramIcon';
import { getActiveShopBySlug } from '../services/shopService';
import { resolveShopLinks } from '../utils/validators';

const LINK_ICONS = {
  googleReview: Star,
  whatsapp: MessageCircle,
  instagram: InstagramIcon,
  website: Globe,
  custom: Link2,
};

export default function ShopLandingPage() {
  const { slug } = useParams();
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLogoError(false);

    getActiveShopBySlug(slug)
      .then((data) => {
        if (active) setShop(data);
      })
      .catch(() => {
        if (active) setShop(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-2 border-zinc-200 border-t-zinc-900 animate-spin" />
          <p className="text-sm text-zinc-500">Loading shop profile...</p>
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] text-[#09090B] flex flex-col items-center justify-between p-6">
        <div className="my-auto w-full max-w-sm rounded-3xl bg-white border border-zinc-200/80 p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
            <Store className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-lg font-semibold text-zinc-900">Shop Unavailable</h1>
          <p className="mt-2 text-sm text-zinc-500 leading-relaxed">
            This shop profile is currently inactive or could not be found.
          </p>
        </div>
        <footer className="pb-2 text-xs text-zinc-400">Powered by BeastX Digitals</footer>
      </div>
    );
  }

  const links = resolveShopLinks(shop.links);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B] flex flex-col items-center justify-between px-4 py-10 sm:py-14">
      <main className="w-full max-w-md mx-auto flex flex-col items-center">
        {/* Centered Circular Shop Logo */}
        <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-full bg-white border border-zinc-200 shadow-sm overflow-hidden flex items-center justify-center">
          {shop.logoUrl && !logoError ? (
            <img
              src={shop.logoUrl}
              alt={`${shop.name} logo`}
              className="h-full w-full object-cover"
              onError={() => setLogoError(true)}
            />
          ) : (
            <Store className="h-10 w-10 text-zinc-700" />
          )}
        </div>

        {/* Shop Name */}
        <h1 className="mt-5 text-2xl sm:text-[26px] font-bold tracking-tight text-center text-zinc-900">
          {shop.name}
        </h1>

        {shop.ownerName && (
          <p className="mt-0.5 text-xs font-medium tracking-wide uppercase text-zinc-500 text-center">
            Owner: {shop.ownerName}
          </p>
        )}

        {/* Optional Short Tagline */}
        {shop.tagline && (
          <p className="mt-1.5 text-sm sm:text-base text-zinc-600 text-center max-w-xs leading-relaxed">
            {shop.tagline}
          </p>
        )}

        {/* Customer Links (max 4, only added valid links) */}
        {links.length > 0 && (
          <div className="mt-8 w-full space-y-3.5">
            {links.map((item) => {
              const Icon = LINK_ICONS[item.key] || Globe;
              return (
                <a
                  key={item.key}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between w-full rounded-2xl bg-white border border-zinc-200/90 px-5 py-4 shadow-sm hover:shadow-md hover:border-zinc-300 active:scale-[0.99] transition-all"
                >
                  <span className="flex items-center gap-3.5 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[15px] font-semibold text-zinc-900 truncate">
                      {item.label}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-zinc-400 group-hover:text-zinc-700 transition-colors" />
                </a>
              );
            })}
          </div>
        )}

        {/* Optional Shop Address */}
        {shop.address && (
          <div className="mt-8 flex items-start justify-center gap-2 text-center text-xs sm:text-sm text-zinc-500 max-w-xs leading-relaxed">
            <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-zinc-400" />
            <span>{shop.address}</span>
          </div>
        )}
      </main>

      <footer className="mt-12 pt-4 text-center text-xs text-zinc-400">
        Powered by BeastX Digitals
      </footer>
    </div>
  );
}
