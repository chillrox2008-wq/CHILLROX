import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { ASSETS } from '../../data/assets';
import { useCart } from '../../context/CartContext';
import { useLocale } from '../../context/LocaleContext';
import { useStore } from '../../context/StoreContext';
import type { BannerItem, HomepageSectionConfig, HomepageSectionId } from '../../types/chillrox';

export const AdminDiscountsView: React.FC = () => {
  const { discounts, setDiscounts, categories, adminFetch } = useStore();
  const { showToast } = useCart();
  const [nameEn, setNameEn] = useState('');
  const [categorySlug, setCategorySlug] = useState('electronics');
  const [percent, setPercent] = useState(20);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch('/api/admin/discounts', {
      method: 'POST',
      body: JSON.stringify({ nameEn, categorySlug, discountPercent: percent }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Unable to create discount', 'error');
      return;
    }
    setDiscounts((prev) => [data.discount, ...prev]);
    setNameEn('');
    showToast('Discount campaign created', 'success');
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Discount Campaigns</h1>
      <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-[#E8E3DA] p-5 flex flex-wrap gap-3 text-sm">
        <input
          type="text"
          required
          placeholder="Campaign Name"
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
        />
        <select
          value={categorySlug}
          onChange={(e) => setCategorySlug(e.target.value)}
          className="px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.nameEn}</option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          max={90}
          value={percent}
          onChange={(e) => setPercent(Number(e.target.value))}
          className="w-24 px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
        />
        <button type="submit" className="gold-gradient text-[#101010] font-bold px-5 py-2.5 rounded-lg flex items-center gap-1 cursor-pointer">
          <Plus className="w-4 h-4" /> Create
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-[#E8E3DA] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
          <thead className="bg-[#FAF9F6] border-b border-[#E8E3DA]">
            <tr>
              <th className="p-3.5 text-start">Campaign</th>
              <th className="p-3.5 text-start">Category</th>
              <th className="p-3.5 text-start">Discount</th>
              <th className="p-3.5 text-start">Status</th>
              <th className="p-3.5 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0ECE4]">
            {discounts.map((d) => (
              <tr key={d.id}>
                <td className="p-3.5 font-bold">{d.nameEn}</td>
                <td className="p-3.5 capitalize">{d.categorySlug}</td>
                <td className="p-3.5 font-bold text-[#A47924]">{d.discountPercent}%</td>
                <td className="p-3.5">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await adminFetch(`/api/admin/discounts/${d.id}`, {
                        method: 'PUT',
                        body: JSON.stringify({ isActive: !d.isActive }),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        showToast(data.error || 'Permission denied', 'error');
                        return;
                      }
                      setDiscounts((prev) => prev.map((x) => (x.id === d.id ? data.discount : x)));
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                      d.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {d.isActive ? 'Active' : 'Paused'}
                  </button>
                </td>
                <td className="p-3.5 text-end">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await adminFetch(`/api/admin/discounts/${d.id}`, { method: 'DELETE' });
                      if (!res.ok) {
                        const err = await res.json().catch(() => ({}));
                        showToast(err.error || 'Permission denied', 'error');
                        return;
                      }
                      setDiscounts((prev) => prev.filter((x) => x.id !== d.id));
                    }}
                    className="p-1.5 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
};

export const AdminCouponsView: React.FC = () => {
  const { coupons, setCoupons, adminFetch } = useStore();
  const { showToast } = useCart();
  const [code, setCode] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState(15);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch('/api/admin/coupons', {
      method: 'POST',
      body: JSON.stringify({ code, titleEn, discountType, discountValue, minOrderAmount: 50 }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Unable to create coupon', 'error');
      return;
    }
    setCoupons((prev) => [data.coupon, ...prev]);
    setCode('');
    setTitleEn('');
    showToast('Coupon created', 'success');
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Coupons Management</h1>
      <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-[#E8E3DA] p-5 flex flex-wrap gap-3 text-sm">
        <input
          type="text"
          required
          placeholder="CODE (e.g. GOLD20)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="px-3.5 py-2.5 rounded-lg border border-[#E8E3DA] uppercase font-mono"
        />
        <input
          type="text"
          required
          placeholder="Description"
          value={titleEn}
          onChange={(e) => setTitleEn(e.target.value)}
          className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
        />
        <select
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')}
          className="px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
        >
          <option value="percentage">% Off</option>
          <option value="fixed">$ Fixed</option>
        </select>
        <input
          type="number"
          value={discountValue}
          onChange={(e) => setDiscountValue(Number(e.target.value))}
          className="w-24 px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
        />
        <button type="submit" className="gold-gradient text-[#101010] font-bold px-5 py-2.5 rounded-lg cursor-pointer">
          Create Coupon
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-[#E8E3DA] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
          <thead className="bg-[#FAF9F6] border-b border-[#E8E3DA]">
            <tr>
              <th className="p-3.5 text-start">Code</th>
              <th className="p-3.5 text-start">Title</th>
              <th className="p-3.5 text-start">Value</th>
              <th className="p-3.5 text-start">Usage</th>
              <th className="p-3.5 text-start">Status</th>
              <th className="p-3.5 text-end">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0ECE4]">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="p-3.5 font-mono font-extrabold">{c.code}</td>
                <td className="p-3.5">{c.titleEn}</td>
                <td className="p-3.5 font-bold tabular-nums">
                  {c.discountType === 'percentage' ? `${c.discountValue}%` : `$${c.discountValue}`}
                </td>
                <td className="p-3.5 tabular-nums">
                  {c.usageCount} / {c.usageLimit}
                </td>
                <td className="p-3.5">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await adminFetch(`/api/admin/coupons/${c.id}`, {
                        method: 'PUT',
                        body: JSON.stringify({ isActive: !c.isActive }),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        showToast(data.error || 'Permission denied', 'error');
                        return;
                      }
                      setCoupons((prev) => prev.map((x) => (x.id === c.id ? data.coupon : x)));
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                      c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Disabled'}
                  </button>
                </td>
                <td className="p-3.5 text-end">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await adminFetch(`/api/admin/coupons/${c.id}`, { method: 'DELETE' });
                      if (!res.ok) {
                        const err = await res.json().catch(() => ({}));
                        showToast(err.error || 'Permission denied', 'error');
                        return;
                      }
                      setCoupons((prev) => prev.filter((x) => x.id !== c.id));
                    }}
                    className="p-1.5 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
};

export const AdminShippingView: React.FC = () => {
  const { shippingZones, setShippingZones, adminFetch } = useStore();
  const { formatPrice } = useLocale();
  const { showToast } = useCart();
  const [nameEn, setNameEn] = useState('');
  const [countries, setCountries] = useState('');
  const [carrier, setCarrier] = useState('DHL Express');
  const [rate, setRate] = useState(15);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch('/api/admin/shipping', {
      method: 'POST',
      body: JSON.stringify({ nameEn, countries, carrier, rate }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Unable to add shipping zone', 'error');
      return;
    }
    setShippingZones((prev) => [...prev, data.zone]);
    setNameEn('');
    setCountries('');
    showToast('Shipping zone added', 'success');
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Shipping Zones & Carriers</h1>
      <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-[#E8E3DA] p-5 flex flex-wrap gap-3 text-sm">
        <input
          type="text"
          required
          placeholder="Zone Name"
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          className="px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
        />
        <input
          type="text"
          required
          placeholder="Countries"
          value={countries}
          onChange={(e) => setCountries(e.target.value)}
          className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
        />
        <input
          type="text"
          required
          placeholder="Carrier"
          value={carrier}
          onChange={(e) => setCarrier(e.target.value)}
          className="px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
        />
        <input
          type="number"
          value={rate}
          onChange={(e) => setRate(Number(e.target.value))}
          className="w-24 px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
        />
        <button type="submit" className="gold-gradient text-[#101010] font-bold px-5 py-2.5 rounded-lg cursor-pointer">
          Add Zone
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        {shippingZones.map((z) => (
          <div key={z.id} className="bg-white rounded-2xl border border-[#E8E3DA] p-5 space-y-2.5">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base">{z.nameEn}</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#101010] text-[#F4D48A] text-xs font-bold">
                {z.carrier}
              </span>
            </div>
            <p className="text-[#777777]">{z.countries}</p>
            <div className="pt-2.5 border-t border-[#F0ECE4] flex justify-between font-bold tabular-nums">
              <span>Rate: {formatPrice(z.rate)}</span>
              <span>ETA: {z.estimatedDays}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminPaymentsView: React.FC = () => {
  const { orders, setOrders, adminFetch } = useStore();
  const { formatPrice } = useLocale();
  const { showToast } = useCart();

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Payments & Transactions</h1>
      <div className="bg-white rounded-2xl border border-[#E8E3DA] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
          <thead className="bg-[#FAF9F6] border-b border-[#E8E3DA]">
            <tr>
              <th className="p-3.5 text-start">Order</th>
              <th className="p-3.5 text-start">Customer</th>
              <th className="p-3.5 text-start">Method</th>
              <th className="p-3.5 text-start">Amount</th>
              <th className="p-3.5 text-start">Status</th>
              <th className="p-3.5 text-end">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0ECE4]">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="p-3.5 font-bold tabular-nums">{o.orderNumber}</td>
                <td className="p-3.5">{o.customerName}</td>
                <td className="p-3.5 uppercase font-semibold">{o.paymentMethod}</td>
                <td className="p-3.5 font-bold tabular-nums">{formatPrice(o.total)}</td>
                <td className="p-3.5 capitalize font-bold">{o.paymentStatus}</td>
                <td className="p-3.5 text-end">
                  {o.paymentStatus !== 'refunded' && (
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await adminFetch(`/api/admin/orders/${o.id}`, {
                          method: 'PUT',
                          body: JSON.stringify({ paymentStatus: 'refunded', fulfillmentStatus: 'refunded' }),
                        });
                        const data = await res.json();
                        if (!res.ok) {
                          showToast(data.error || 'Permission denied', 'error');
                          return;
                        }
                        setOrders((prev) => prev.map((x) => (x.id === o.id ? data.order : x)));
                        showToast('Transaction refunded', 'info');
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-red-50 text-red-700 font-bold text-xs cursor-pointer"
                    >
                      Refund
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
};

export const AdminReviewsView: React.FC = () => {
  const { reviews, setReviews, adminFetch } = useStore();
  const { showToast } = useCart();

  const moderate = async (id: number, status: string) => {
    const res = await adminFetch(`/api/admin/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Permission denied', 'error');
      return;
    }
    setReviews((prev) => prev.map((r) => (r.id === id ? data.review : r)));
    showToast(`Review ${status}`, 'success');
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Reviews Moderation</h1>
      <div className="space-y-3.5 text-sm">
        {reviews.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl border border-[#E8E3DA] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="font-bold text-base">
                {r.productName} · <span className="text-[#C69A45]">{r.rating} ★</span>
              </div>
              <div className="font-semibold">
                {r.title} — <span className="text-[#777777]">{r.customerName}</span>
              </div>
              <p className="text-[#555555]">{r.comment}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#FAF9F6] border border-[#E8E3DA] font-bold text-xs capitalize">
                {r.status}
              </span>
              <button
                type="button"
                onClick={() => moderate(r.id, 'approved')}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs cursor-pointer"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => moderate(r.id, 'rejected')}
                className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white font-bold text-xs cursor-pointer"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const DEFAULT_SECTIONS: HomepageSectionConfig[] = [
  { id: 'categories', enabled: true },
  { id: 'featured', enabled: true },
  { id: 'promo_banners', enabled: true },
  { id: 'custom_sections', enabled: true },
  { id: 'showcase_tabs', enabled: true },
  { id: 'recently_viewed', enabled: true },
];

const SECTION_LABELS: Record<HomepageSectionId, { en: string; ar: string }> = {
  categories: { en: 'Shop by Categories Strip', ar: 'شريط التصنيفات (تصفح حسب الفئة)' },
  featured: { en: 'Featured Products Row', ar: 'قسم المنتجات المميزة' },
  promo_banners: { en: 'Promotional Offer Banners', ar: 'قسم بنرات العروض الترويجية' },
  custom_sections: { en: 'Custom Added Sections', ar: 'الأقسام المخصصة الجديدة' },
  showcase_tabs: { en: 'Curated Collections (Tabs)', ar: 'أقسام التصفح (الأكثر مبيعاً / عروض / وصل حديثاً)' },
  recently_viewed: { en: 'Recently Viewed Products', ar: 'المنتجات التي شاهدتها مؤخراً' },
};

const PRESET_BANNER_IMAGES = [
  { label: 'Hero Showcase', url: ASSETS.heroShowcase },
  { label: 'Gaming Arena', url: ASSETS.gamingPromo },
  { label: 'Fashion Atelier', url: ASSETS.fashionPromo },
  { label: 'Golden Lion', url: ASSETS.adminLionBanner },
];

async function compressImageFile(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

  if (file.type === 'image/gif' && dataUrl.length <= 2_500_000) {
    return dataUrl;
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file'));
    el.src = dataUrl;
  });

  const maxWidth = 1600;
  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.86);
}

export const AdminBannersView: React.FC = () => {
  const { locale } = useLocale();
  const { banners, setBanners, settings, setSettings, adminFetch } = useStore();
  const { showToast } = useCart();

  const [editing, setEditing] = useState<Partial<BannerItem> | null>(null);
  const [savingBanner, setSavingBanner] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingSections, setSavingSections] = useState(false);

  const sortedBanners = [...banners].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id,
  );

  const sections: HomepageSectionConfig[] =
    settings.homepageSections && settings.homepageSections.length > 0
      ? settings.homepageSections
      : DEFAULT_SECTIONS;

  const persistSections = async (nextSections: HomepageSectionConfig[]) => {
    setSavingSections(true);
    try {
      const nextSettings = { ...settings, homepageSections: nextSections };
      const res = await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(nextSettings),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showToast(err.error || 'Permission denied', 'error');
        return;
      }
      setSettings(nextSettings);
      showToast(
        locale === 'ar' ? 'تم تحديث ترتيب وظهور الأقسام بنجاح' : 'Homepage sections order updated',
        'success',
      );
    } finally {
      setSavingSections(false);
    }
  };

  const moveSection = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    persistSections(copy);
  };

  const toggleSectionVisibility = (id: HomepageSectionId) => {
    const next = sections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s));
    persistSections(next);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const compressed = await compressImageFile(file);
      setEditing((prev) => (prev ? { ...prev, imageUrl: compressed } : prev));
      showToast(
        locale === 'ar' ? 'تم رفع ومعالجة الصورة بنجاح' : 'Image uploaded and ready',
        'success',
      );
    } catch {
      showToast(
        locale === 'ar' ? 'تعذر قراءة ملف الصورة، اختر PNG أو JPG' : 'Could not read image file',
        'error',
      );
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.titleEn && !editing?.titleAr) return;
    setSavingBanner(true);
    try {
      const payload = {
        ...editing,
        titleEn: editing.titleEn?.trim() || editing.titleAr?.trim() || 'Special Offer',
        titleAr: editing.titleAr?.trim() || editing.titleEn?.trim() || 'عرض خاص',
        sortOrder: Number(editing.sortOrder ?? sortedBanners.length + 1),
      };
      const isUpdate = Boolean(editing.id);
      const res = await adminFetch(
        isUpdate ? `/api/admin/banners/${editing.id}` : '/api/admin/banners',
        {
          method: isUpdate ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to save banner', 'error');
        return;
      }
      if (isUpdate) {
        setBanners((prev) => prev.map((x) => (x.id === data.banner.id ? data.banner : x)));
      } else {
        setBanners((prev) => [...prev, data.banner]);
      }
      setEditing(null);
      showToast(
        locale === 'ar'
          ? isUpdate
            ? 'تم حفظ تعديلات البانر بنجاح'
            : 'تمت إضافة البانر/القسم الجديد بنجاح'
          : isUpdate
            ? 'Banner updated'
            : 'New banner/section added',
        'success',
      );
    } finally {
      setSavingBanner(false);
    }
  };

  const handleDeleteBanner = async (id: number) => {
    const res = await adminFetch(`/api/admin/banners/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(err.error || 'Permission denied', 'error');
      return;
    }
    setBanners((prev) => prev.filter((b) => b.id !== id));
    showToast(locale === 'ar' ? 'تم حذف البانر من المتجر' : 'Banner removed', 'info');
  };

  const moveBanner = async (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= sortedBanners.length) return;
    const copy = [...sortedBanners];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    const orderedIds = copy.map((b) => b.id);
    const res = await adminFetch('/api/admin/banners/reorder', {
      method: 'POST',
      body: JSON.stringify({ orderedIds }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Failed to reorder banners', 'error');
      return;
    }
    setBanners(data.banners);
    showToast(locale === 'ar' ? 'تم تغيير ترتيب البانر' : 'Banner order updated', 'success');
  };

  const placementLabel = (placement: string) => {
    if (placement === 'hero') return locale === 'ar' ? 'سلايدر رئيسي' : 'Hero Slider';
    if (placement === 'custom_section')
      return locale === 'ar' ? 'قسم مخصص جديد' : 'Custom Section';
    if (placement === 'category_electronics')
      return locale === 'ar' ? 'رأس صفحة المنتجات' : 'Catalog Header';
    return locale === 'ar' ? 'بانر عروض' : 'Offer Banner';
  };

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#101010]">
            {locale === 'ar' ? 'إدارة البنرات والعروض وأقسام الصفحة الرئيسية' : 'Banners, Offers & Homepage Sections'}
          </h1>
          <p className="text-sm text-[#777777] mt-1">
            {locale === 'ar'
              ? 'أضف أو عدّل أو احذف أي بانر عروض، ارفع صورك الخاصة، ورتّب أقسام المتجر للأعلى والأسفل.'
              : 'Add, edit, upload custom images, remove offer banners, and move storefront sections up or down.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing({
              placement: 'promo',
              titleEn: '',
              titleAr: '',
              subtitleEn: '',
              subtitleAr: '',
              badgeEn: 'SPECIAL OFFER',
              badgeAr: 'عرض خاص',
              ctaEn: 'Shop Now',
              ctaAr: 'تسوق الآن',
              ctaLink: '/products?deals=1',
              imageUrl: ASSETS.gamingPromo,
              isActive: true,
              sortOrder: sortedBanners.length + 1,
            })
          }
          className="gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-sm px-5 py-3 rounded-xl flex items-center gap-2 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{locale === 'ar' ? 'إضافة بانر أو قسم جديد' : 'Add Banner / Section'}</span>
        </button>
      </div>

      {/* Homepage Section Order & Toggle Manager */}
      <div className="bg-white rounded-2xl border border-[#E8E3DA] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#C69A45]" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#101010]">
                {locale === 'ar' ? 'ترتيب وإظهار أقسام الصفحة الرئيسية' : 'Homepage Sections Order & Visibility'}
              </h2>
              <p className="text-xs text-[#777777]">
                {locale === 'ar'
                  ? 'انقر على الأسهم لنقل أي قسم للأعلى أو الأسفل أو إخفائه فوراً من المتجر'
                  : 'Use the arrows to move any section up or down or toggle its visibility on the homepage'}
              </p>
            </div>
          </div>
          {savingSections && (
            <span className="text-xs font-bold text-[#A47924]">
              {locale === 'ar' ? 'جاري الحفظ...' : 'Saving...'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-colors ${
                sec.enabled ? 'bg-[#FAF9F6] border-[#E8E3DA]' : 'bg-slate-50 border-slate-200 opacity-65'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-[#101010] text-[#F4D48A] text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                  {idx + 1}
                </span>
                <span className="font-bold text-sm text-[#101010] truncate">
                  {locale === 'ar' ? SECTION_LABELS[sec.id]?.ar : SECTION_LABELS[sec.id]?.en}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0 || savingSections}
                  onClick={() => moveSection(idx, -1)}
                  title={locale === 'ar' ? 'نقل للأعلى' : 'Move Up'}
                  className="p-1.5 rounded-lg bg-white border border-[#E8E3DA] hover:border-[#C69A45] disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === sections.length - 1 || savingSections}
                  onClick={() => moveSection(idx, 1)}
                  title={locale === 'ar' ? 'نقل للأسفل' : 'Move Down'}
                  className="p-1.5 rounded-lg bg-white border border-[#E8E3DA] hover:border-[#C69A45] disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={savingSections}
                  onClick={() => toggleSectionVisibility(sec.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                    sec.enabled
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {sec.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{sec.enabled ? (locale === 'ar' ? 'ظاهر' : 'Visible') : locale === 'ar' ? 'مخفي' : 'Hidden'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Banners & Custom Sections Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sortedBanners.map((b, idx) => (
          <div
            key={b.id}
            className={`bg-white rounded-2xl border overflow-hidden shadow-xs flex flex-col justify-between ${
              b.isActive ? 'border-[#E8E3DA]' : 'border-slate-200 opacity-75'
            }`}
          >
            <div>
              <div className="relative h-48 bg-[#101010] overflow-hidden">
                <img src={b.imageUrl} alt={b.titleEn} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
                <div className="absolute top-3 start-3 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#101010]/85 border border-[#C69A45]/50 text-[#F4D48A] text-xs font-bold">
                    {placementLabel(b.placement)}
                  </span>
                  {b.badgeEn && (
                    <span className="px-2.5 py-1 rounded-full gold-gradient text-[#101010] text-xs font-extrabold">
                      {locale === 'ar' ? b.badgeAr || b.badgeEn : b.badgeEn}
                    </span>
                  )}
                </div>
                <div className="absolute top-3 end-3 flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveBanner(idx, -1)}
                    title={locale === 'ar' ? 'نقل للأعلى' : 'Move Up'}
                    className="p-1.5 rounded-lg bg-black/75 text-white hover:text-[#F4D48A] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sortedBanners.length - 1}
                    onClick={() => moveBanner(idx, 1)}
                    title={locale === 'ar' ? 'نقل للأسفل' : 'Move Down'}
                    className="p-1.5 rounded-lg bg-black/75 text-white hover:text-[#F4D48A] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-5 space-y-2 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-extrabold text-base text-[#101010]">
                      {locale === 'ar' ? b.titleAr || b.titleEn : b.titleEn}
                    </div>
                    <div className="text-xs text-[#777777] mt-0.5">
                      {locale === 'ar' ? b.subtitleAr || b.subtitleEn : b.subtitleEn}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await adminFetch(`/api/admin/banners/${b.id}`, {
                        method: 'PUT',
                        body: JSON.stringify({ isActive: !b.isActive }),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        showToast(data.error || 'Permission denied', 'error');
                        return;
                      }
                      setBanners((prev) => prev.map((x) => (x.id === b.id ? data.banner : x)));
                      showToast(locale === 'ar' ? 'تم تحديث الحالة' : 'Banner updated', 'success');
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 cursor-pointer ${
                      b.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {b.isActive
                      ? locale === 'ar'
                        ? 'مفعّل'
                        : 'Active'
                      : locale === 'ar'
                        ? 'مخفي'
                        : 'Hidden'}
                  </button>
                </div>

                <div className="text-xs text-[#A47924] font-semibold pt-1 truncate">
                  {locale === 'ar' ? 'الرابط:' : 'Link:'} {b.ctaLink || '/products'} ·{' '}
                  {locale === 'ar' ? b.ctaAr || b.ctaEn : b.ctaEn}
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-[#FAF9F6] border-t border-[#E8E3DA] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setEditing(b)}
                className="flex-1 py-2 px-3 rounded-xl bg-white border border-[#E8E3DA] hover:border-[#C69A45] text-[#101010] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#A47924]" />
                <span>{locale === 'ar' ? 'تعديل / تغيير الصورة' : 'Edit / Change Image'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteBanner(b.id)}
                className="py-2 px-3.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{locale === 'ar' ? 'حذف' : 'Remove'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Banner Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveBanner}
            className="bg-white rounded-3xl border border-[#E8E3DA] max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-5 text-sm shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E8E3DA] pb-3.5">
              <div className="flex items-center gap-2">
                <ImagePlus className="w-5 h-5 text-[#C69A45]" />
                <h2 className="font-display text-lg font-extrabold text-[#101010]">
                  {editing.id
                    ? locale === 'ar'
                      ? 'تعديل البانر / القسم'
                      : 'Edit Banner / Section'
                    : locale === 'ar'
                      ? 'إضافة بانر عروض أو قسم جديد'
                      : 'Add New Offer Banner / Section'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg hover:bg-[#FAF9F6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Image Upload & Preview */}
            <div className="space-y-3 bg-[#FAF9F6] p-4 rounded-2xl border border-[#E8E3DA]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="font-bold text-[#101010]">
                  {locale === 'ar' ? 'صورة البانر (ارفع من جهازك أو ضع رابط)' : 'Banner Image (Upload from device or paste URL)'}
                </label>
                <label className="gold-gradient text-[#101010] font-extrabold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {uploadingImg
                      ? locale === 'ar'
                        ? 'جاري المعالجة...'
                        : 'Processing...'
                      : locale === 'ar'
                        ? 'رفع صورة من الجهاز'
                        : 'Upload Image'}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {editing.imageUrl && (
                <div className="relative h-40 rounded-xl overflow-hidden border border-[#E8E3DA] bg-[#101010]">
                  <img
                    src={editing.imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <input
                type="text"
                placeholder="https://... or uploaded image"
                value={editing.imageUrl || ''}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E3DA] bg-white text-xs font-mono"
              />

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#777777]">
                  {locale === 'ar' ? 'صور جاهزة:' : 'Presets:'}
                </span>
                {PRESET_BANNER_IMAGES.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setEditing({ ...editing, imageUrl: preset.url })}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#E8E3DA] hover:border-[#C69A45] text-xs font-semibold cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold block mb-1">
                  {locale === 'ar' ? 'الموضع / نوع القسم' : 'Placement / Section Type'}
                </label>
                <select
                  value={editing.placement || 'promo'}
                  onChange={(e) => setEditing({ ...editing, placement: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] font-semibold"
                >
                  <option value="hero">
                    {locale === 'ar' ? 'السلايدر الرئيسي (أعلى المتجر)' : 'Hero Slider (Top Banner)'}
                  </option>
                  <option value="promo">
                    {locale === 'ar' ? 'بانر عروض ترويجي' : 'Promotional Offer Banner'}
                  </option>
                  <option value="custom_section">
                    {locale === 'ar' ? 'قسم جديد كامل بالصفحة الرئيسية' : 'New Full-Width Homepage Section'}
                  </option>
                  <option value="category_electronics">
                    {locale === 'ar' ? 'بانر رأس صفحة المنتجات' : 'Products Catalog Header'}
                  </option>
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">
                  {locale === 'ar' ? 'وجهة الزر (الرابط)' : 'Target Link / Destination'}
                </label>
                <select
                  value={editing.ctaLink || '/products'}
                  onChange={(e) => setEditing({ ...editing, ctaLink: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] font-semibold"
                >
                  <option value="/products">{locale === 'ar' ? 'كل المنتجات' : 'All Products'}</option>
                  <option value="/products?deals=1">{locale === 'ar' ? 'صفحة العروض والخصومات' : 'Deals & Discounts'}</option>
                  <option value="/products?category=electronics">{locale === 'ar' ? 'الإلكترونيات' : 'Electronics Category'}</option>
                  <option value="/products?category=gaming">{locale === 'ar' ? 'الألعاب' : 'Gaming Category'}</option>
                  <option value="/products?category=fashion">{locale === 'ar' ? 'الأزياء' : 'Fashion Category'}</option>
                  <option value="/products?category=home-living">{locale === 'ar' ? 'المنزل والمعيشة' : 'Home & Living'}</option>
                  <option value="/track">{locale === 'ar' ? 'تتبع الطلبات' : 'Track Orders'}</option>
                  <option value="/seller">{locale === 'ar' ? 'بوابة التجار' : 'Become a Seller'}</option>
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">
                  {locale === 'ar' ? 'العنوان بالعربية *' : 'Title (Arabic)'}
                </label>
                <input
                  type="text"
                  required
                  value={editing.titleAr || ''}
                  onChange={(e) => setEditing({ ...editing, titleAr: e.target.value })}
                  placeholder="مثال: عروض الصيف الكبرى"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E3DA]"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">
                  {locale === 'ar' ? 'العنوان بالإنجليزية *' : 'Title (English) *'}
                </label>
                <input
                  type="text"
                  required
                  value={editing.titleEn || ''}
                  onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
                  placeholder="e.g. Grand Summer Offers"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E3DA]"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">
                  {locale === 'ar' ? 'الوصف الفرعي (عربي)' : 'Subtitle (Arabic)'}
                </label>
                <input
                  type="text"
                  value={editing.subtitleAr || ''}
                  onChange={(e) => setEditing({ ...editing, subtitleAr: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E3DA]"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">
                  {locale === 'ar' ? 'الوصف الفرعي (إنجليزي)' : 'Subtitle (English)'}
                </label>
                <input
                  type="text"
                  value={editing.subtitleEn || ''}
                  onChange={(e) => setEditing({ ...editing, subtitleEn: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E3DA]"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">
                  {locale === 'ar' ? 'شارة العرض (عربي - مثل خصم 50%)' : 'Offer Badge (Arabic)'}
                </label>
                <input
                  type="text"
                  value={editing.badgeAr || ''}
                  onChange={(e) => setEditing({ ...editing, badgeAr: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E3DA]"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">
                  {locale === 'ar' ? 'شارة العرض (إنجليزي)' : 'Offer Badge (English)'}
                </label>
                <input
                  type="text"
                  value={editing.badgeEn || ''}
                  onChange={(e) => setEditing({ ...editing, badgeEn: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E3DA]"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">
                  {locale === 'ar' ? 'نص الزر (عربي)' : 'Button Label (Arabic)'}
                </label>
                <input
                  type="text"
                  value={editing.ctaAr || ''}
                  onChange={(e) => setEditing({ ...editing, ctaAr: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E3DA]"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">
                  {locale === 'ar' ? 'نص الزر (إنجليزي)' : 'Button Label (English)'}
                </label>
                <input
                  type="text"
                  value={editing.ctaEn || ''}
                  onChange={(e) => setEditing({ ...editing, ctaEn: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E3DA]"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isActive !== false}
                onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                className="accent-[#C69A45] w-4 h-4"
              />
              <span>{locale === 'ar' ? 'تفعيل وإظهار البانر في المتجر الآن' : 'Active & visible on storefront'}</span>
            </label>

            <div className="flex justify-end gap-3 pt-2 border-t border-[#E8E3DA]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-5 py-2.5 rounded-xl border border-[#E8E3DA] font-bold cursor-pointer"
              >
                {locale === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={savingBanner}
                className="gold-gradient text-[#101010] font-extrabold px-6 py-2.5 rounded-xl cursor-pointer disabled:opacity-60"
              >
                {savingBanner
                  ? locale === 'ar'
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : locale === 'ar'
                    ? 'حفظ ونشر البانر'
                    : 'Save & Publish'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const AdminAnalyticsView: React.FC = () => {
  const { orders, products } = useStore();
  const { formatPrice } = useLocale();

  const totalRevenue = orders.reduce((s, o) => s + Number(o.total || 0), 0) + 122580;
  const aov = orders.length ? totalRevenue / (orders.length + 400) : 284;

  const brandData = ['Apple', 'Sony', 'Samsung', 'Nike', 'Dell', 'HP'].map((brand) => ({
    brand,
    sales: products
      .filter((p) => p.brand === brand)
      .reduce((s, p) => s + p.soldCount, 0),
  }));

  const exportCsv = () => {
    const csv = [
      'OrderNumber,Customer,Total,Status',
      ...orders.map((o) => `${o.orderNumber},"${o.customerName}",${o.total},${o.fulfillmentStatus}`),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chillrox-analytics-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold">Enterprise Analytics</h1>
        <button
          type="button"
          onClick={exportCsv}
          className="gold-gradient text-[#101010] font-bold text-sm px-5 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
        <div className="bg-white rounded-2xl border border-[#E8E3DA] p-5">
          <div className="text-[#777777]">Gross Merchandise Value</div>
          <div className="font-display text-2xl font-extrabold mt-1 tabular-nums">
            {formatPrice(totalRevenue)}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8E3DA] p-5">
          <div className="text-[#777777]">Average Order Value</div>
          <div className="font-display text-2xl font-extrabold mt-1 tabular-nums">{formatPrice(aov)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8E3DA] p-5">
          <div className="text-[#777777]">Conversion Rate</div>
          <div className="font-display text-2xl font-extrabold mt-1 tabular-nums">3.8%</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8E3DA] p-6">
        <h2 className="font-display font-bold text-lg mb-4">Units Sold by Brand</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={brandData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" vertical={false} />
              <XAxis dataKey="brand" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="sales" fill="#C69A45" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export const AdminUsersPermissionsView: React.FC = () => {
  const { locale } = useLocale();
  const { rolePermissions, setRolePermissions, sellers, setSellers, customers, setCustomers, adminFetch } =
    useStore();
  const { showToast } = useCart();

  const [staffName, setStaffName] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState('product_manager');
  const [addingStaff, setAddingStaff] = useState(false);

  const permKeys = ['products', 'orders', 'customers', 'inventory', 'promotions', 'analytics', 'users', 'settings', 'vendors'];

  const staffAccounts = customers.filter((u) => u.role !== 'customer');

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingStaff(true);
    try {
      const res = await adminFetch('/api/admin/staff', {
        method: 'POST',
        body: JSON.stringify({
          name: staffName.trim(),
          phone: staffPhone.trim(),
          password: staffPassword,
          role: staffRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to add staff user', 'error');
        return;
      }
      setCustomers((prev) => [data.customer, ...prev]);
      setStaffName('');
      setStaffPhone('');
      setStaffPassword('');
      showToast(locale === 'ar' ? 'تمت إضافة الموظف بنجاح' : 'Staff operator created', 'success');
    } finally {
      setAddingStaff(false);
    }
  };

  const togglePerm = async (roleId: number, key: string, current: Record<string, boolean>) => {
    const updated = { ...current, [key]: !current[key] };
    const res = await adminFetch(`/api/admin/roles/${roleId}`, {
      method: 'PUT',
      body: JSON.stringify({ permissions: updated }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Permission denied', 'error');
      return;
    }
    setRolePermissions((prev) => prev.map((r) => (r.id === roleId ? data.role : r)));
    showToast('Role permissions updated', 'success');
  };

  const updateSellerStatus = async (id: number, verificationStatus: string) => {
    const res = await adminFetch(`/api/admin/sellers/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ verificationStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Permission denied', 'error');
      return;
    }
    setSellers((prev) => prev.map((s) => (s.id === id ? data.seller : s)));
    showToast(`Seller ${verificationStatus}`, 'success');
  };

  return (
    <div className="space-y-8">
      {/* Add Staff User */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <UserPlus className="w-6 h-6 text-[#C69A45]" />
          <h1 className="font-display text-2xl font-extrabold">
            {locale === 'ar' ? 'إدارة فريق العمل والصلاحيات' : 'Staff Accounts & Role Permissions'}
          </h1>
        </div>

        <form
          onSubmit={handleCreateStaff}
          className="bg-white rounded-2xl border border-[#E8E3DA] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-sm shadow-xs"
        >
          <input
            type="text"
            required
            placeholder={locale === 'ar' ? 'اسم الموظف' : 'Staff Full Name'}
            value={staffName}
            onChange={(e) => setStaffName(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
          />
          <input
            type="tel"
            required
            dir="ltr"
            placeholder={locale === 'ar' ? 'رقم التليفون (+20 10...)' : 'Phone (+20 10...)'}
            value={staffPhone}
            onChange={(e) => setStaffPhone(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] tabular-nums"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder={locale === 'ar' ? 'كلمة المرور (6+)' : 'Password (min 6)'}
            value={staffPassword}
            onChange={(e) => setStaffPassword(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
          />
          <select
            value={staffRole}
            onChange={(e) => setStaffRole(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] font-semibold"
          >
            <option value="super_admin">Super Admin</option>
            <option value="admin">Admin Manager</option>
            <option value="store_manager">Store Manager</option>
            <option value="product_manager">Product Manager</option>
            <option value="order_manager">Order Manager</option>
            <option value="support_agent">Support Agent</option>
          </select>
          <button
            type="submit"
            disabled={addingStaff}
            className="gold-gradient text-[#101010] font-extrabold px-5 py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{locale === 'ar' ? 'إضافة موظف' : 'Add Staff User'}</span>
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-[#E8E3DA] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
            <thead className="bg-[#FAF9F6] border-b border-[#E8E3DA]">
              <tr>
                <th className="p-3.5 text-start">Name</th>
                <th className="p-3.5 text-start">Phone Number</th>
                <th className="p-3.5 text-start">Role</th>
                <th className="p-3.5 text-start">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {staffAccounts.map((u) => (
                <tr key={u.id}>
                  <td className="p-3.5 font-bold">{u.name}</td>
                  <td className="p-3.5 tabular-nums font-medium">{u.phone || u.email || '—'}</td>
                  <td className="p-3.5 capitalize font-semibold text-[#A47924]">
                    {u.role.replace('_', ' ')}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        u.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </div>

      {/* Role Permissions Matrix */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#C69A45]" />
          <h2 className="font-display text-xl font-extrabold">Role-Based Permissions Matrix</h2>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8E3DA] overflow-x-auto shadow-xs">
          <table className="w-full text-sm text-start">
            <thead className="bg-[#FAF9F6] border-b border-[#E8E3DA]">
              <tr>
                <th className="p-3.5 text-start">Role</th>
                {permKeys.map((k) => (
                  <th key={k} className="p-3.5 text-center capitalize">
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {rolePermissions.map((r) => (
                <tr key={r.id}>
                  <td className="p-3.5 font-bold whitespace-nowrap">{r.roleNameEn}</td>
                  {permKeys.map((k) => (
                    <td key={k} className="p-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={Boolean(r.permissions?.[k])}
                        onChange={() => togglePerm(r.id, k, r.permissions || {})}
                        className="accent-[#C69A45] cursor-pointer w-4 h-4"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Multi-Vendor Readiness Panel */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-extrabold">Marketplace Vendors & Onboarding Queue</h2>
        <div className="bg-white rounded-2xl border border-[#E8E3DA] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
            <thead className="bg-[#FAF9F6] border-b border-[#E8E3DA]">
              <tr>
                <th className="p-3.5 text-start">Store</th>
                <th className="p-3.5 text-start">Owner</th>
                <th className="p-3.5 text-start">Commission</th>
                <th className="p-3.5 text-start">Status</th>
                <th className="p-3.5 text-end">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {sellers.map((s) => (
                <tr key={s.id}>
                  <td className="p-3.5 font-bold">{s.storeName}</td>
                  <td className="p-3.5">{s.ownerName}</td>
                  <td className="p-3.5 tabular-nums font-bold">{s.commissionRate}%</td>
                  <td className="p-3.5 capitalize font-bold">{s.verificationStatus}</td>
                  <td className="p-3.5 text-end space-x-2">
                    <button
                      type="button"
                      onClick={() => updateSellerStatus(s.id, 'approved')}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSellerStatus(s.id, 'rejected')}
                      className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white font-bold text-xs cursor-pointer"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminSettingsView: React.FC = () => {
  const { locale } = useLocale();
  const { settings, setSettings, adminFetch, refreshStore } = useStore();
  const { showToast } = useCart();
  const [form, setForm] = useState(settings);
  const [clearingDemo, setClearingDemo] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast(
        locale === 'ar' ? 'كلمة المرور الجديدة يجب أن لا تقل عن 6 أحرف' : 'New password must be at least 6 characters',
        'error',
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast(
        locale === 'ar' ? 'كلمتا المرور غير متطابقتين' : 'Passwords do not match',
        'error',
      );
      return;
    }
    setChangingPassword(true);
    try {
      const res = await adminFetch('/api/admin/change-password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || (locale === 'ar' ? 'فشل تغيير كلمة المرور' : 'Failed to change password'), 'error');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast(
        locale === 'ar' ? 'تم تغيير كلمة مرور الأدمن بنجاح' : 'Admin password changed successfully',
        'success',
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleClearDemoData = async () => {
    const confirmed = window.confirm(
      locale === 'ar'
        ? 'هل أنت متأكد من مسح جميع البيانات الوهمية (المنتجات، الفئات، الطلبات، العملاء، الكوبونات، البنرات، المراجعات)؟ سيتم الإبقاء على حساب الأدمن فقط.'
        : 'Are you sure you want to delete all demo data (products, categories, orders, customers, coupons, banners, reviews)? Your admin account will be kept.',
    );
    if (!confirmed) return;

    setClearingDemo(true);
    try {
      const res = await adminFetch('/api/admin/clear-demo-data', { method: 'POST' });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showToast(err.error || (locale === 'ar' ? 'فشل مسح البيانات' : 'Failed to clear demo data'), 'error');
        return;
      }
      await refreshStore();
      showToast(
        locale === 'ar' ? 'تم مسح جميع البيانات الوهمية بنجاح' : 'All demo data cleared successfully',
        'success',
      );
    } finally {
      setClearingDemo(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(err.error || 'Permission denied', 'error');
      return;
    }
    setSettings(form);
    showToast('Store settings saved to PostgreSQL', 'success');
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <h1 className="font-display text-2xl font-extrabold">Store Settings</h1>
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-[#E8E3DA] p-6 space-y-5 text-sm shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="font-bold block mb-1">Store Name</label>
            <input
              type="text"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">Support Email</label>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">Tagline (English)</label>
            <input
              type="text"
              value={form.taglineEn}
              onChange={(e) => setForm({ ...form, taglineEn: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">Tagline (Arabic)</label>
            <input
              type="text"
              value={form.taglineAr}
              onChange={(e) => setForm({ ...form, taglineAr: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">Tax Rate (%)</label>
            <input
              type="number"
              value={form.taxRatePercent}
              onChange={(e) => setForm({ ...form, taxRatePercent: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">Free Shipping Over (USD Base)</label>
            <input
              type="number"
              value={form.freeShippingThreshold}
              onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-bold block mb-1">SEO Title</label>
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2 border-t border-[#F0ECE4]">
          <label className="flex items-center gap-2 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.enableCod}
              onChange={(e) => setForm({ ...form, enableCod: e.target.checked })}
              className="accent-[#C69A45] w-4 h-4"
            />
            <span>Enable Cash on Delivery</span>
          </label>
          <label className="flex items-center gap-2 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.notifyLowStock}
              onChange={(e) => setForm({ ...form, notifyLowStock: e.target.checked })}
              className="accent-[#C69A45] w-4 h-4"
            />
            <span>Low Stock Alerts</span>
          </label>
          <label className="flex items-center gap-2 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.twoFactorAdmin}
              onChange={(e) => setForm({ ...form, twoFactorAdmin: e.target.checked })}
              className="accent-[#C69A45] w-4 h-4"
            />
            <span>Require Admin 2FA</span>
          </label>
        </div>

        <button type="submit" className="gold-gradient text-[#101010] font-bold px-6 py-3 rounded-xl cursor-pointer">
          {locale === 'ar' ? 'حفظ الإعدادات' : 'Save Settings'}
        </button>
      </form>

      {/* Change Admin Password */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white rounded-2xl border border-[#E8E3DA] p-6 space-y-4 text-sm"
      >
        <h2 className="font-display text-lg font-extrabold text-[#101010]">
          {locale === 'ar' ? 'تغيير كلمة مرور الأدمن' : 'Change Admin Password'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="font-bold block mb-1">
              {locale === 'ar' ? 'كلمة المرور الحالية' : 'Current Password'}
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">
              {locale === 'ar' ? 'كلمة المرور الجديدة' : 'New Password'}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">
              {locale === 'ar' ? 'تأكيد كلمة المرور الجديدة' : 'Confirm New Password'}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA]"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={changingPassword}
          className="bg-[#101010] hover:bg-[#2a2a2a] disabled:opacity-60 text-[#F4D48A] font-bold px-6 py-2.5 rounded-xl cursor-pointer"
        >
          {changingPassword
            ? locale === 'ar'
              ? 'جاري التحديث...'
              : 'Updating...'
            : locale === 'ar'
              ? 'تحديث كلمة المرور'
              : 'Update Password'}
        </button>
      </form>

      {/* Clear Demo Data Section */}
      <div className="bg-red-50/70 rounded-2xl border border-red-200 p-6 space-y-3">
        <h2 className="font-display text-lg font-extrabold text-red-800">
          {locale === 'ar' ? 'مسح البيانات الوهمية (تصفير المتجر)' : 'Clear Demo Data (Reset Store)'}
        </h2>
        <p className="text-sm text-red-700 leading-relaxed">
          {locale === 'ar'
            ? 'احذف جميع المنتجات والفئات والطلبات والعملاء والكوبونات والبنرات والتقييمات التجريبية للبدء ببيانات متجرك الحقيقية. لن يتم حذف حساب الأدمن.'
            : 'Remove all demo products, categories, orders, customers, coupons, banners, and reviews to start fresh with your real store data. Your admin account will remain intact.'}
        </p>
        <button
          type="button"
          disabled={clearingDemo}
          onClick={handleClearDemoData}
          className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
        >
          {clearingDemo
            ? locale === 'ar'
              ? 'جاري المسح...'
              : 'Clearing...'
            : locale === 'ar'
              ? 'مسح جميع البيانات الوهمية'
              : 'Clear All Demo Data'}
        </button>
      </div>
    </div>
  );
};
