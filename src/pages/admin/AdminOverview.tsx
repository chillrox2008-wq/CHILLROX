import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  BarChart3,
  Clock,
  Package,
  ShoppingBag,
  ShoppingCart,
  Tag,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { ProductVisual } from '../../components/ProductVisual';
import { ASSETS } from '../../data/assets';
import { useLocale } from '../../context/LocaleContext';
import { useStore } from '../../context/StoreContext';
import type { AdminSection } from '../../types/chillrox';

const SALES_SERIES: Record<'7D' | '30D' | '3M' | '1Y', { label: string; labelAr: string; revenue: number; growth: string }[]> = {
  '7D': [
    { label: 'Mon', labelAr: 'الإثنين', revenue: 14200, growth: '+8.4%' },
    { label: 'Tue', labelAr: 'الثلاثاء', revenue: 18600, growth: '+11.2%' },
    { label: 'Wed', labelAr: 'الأربعاء', revenue: 16900, growth: '+6.7%' },
    { label: 'Thu', labelAr: 'الخميس', revenue: 21400, growth: '+14.1%' },
    { label: 'Fri', labelAr: 'الجمعة', revenue: 24800, growth: '+17.5%' },
    { label: 'Sat', labelAr: 'السبت', revenue: 19300, growth: '+9.8%' },
    { label: 'Sun', labelAr: 'الأحد', revenue: 26100, growth: '+19.4%' },
  ],
  '30D': [
    { label: 'Apr 1', labelAr: '1 أبريل', revenue: 24000, growth: '+9.1%' },
    { label: 'Apr 4', labelAr: '4 أبريل', revenue: 33000, growth: '+11.4%' },
    { label: 'Apr 7', labelAr: '7 أبريل', revenue: 48000, growth: '+14.2%' },
    { label: 'Apr 10', labelAr: '10 أبريل', revenue: 31000, growth: '+6.8%' },
    { label: 'Apr 14', labelAr: '14 أبريل', revenue: 51000, growth: '+15.1%' },
    { label: 'Apr 18', labelAr: '18 أبريل', revenue: 61500, growth: '+16.4%' },
    { label: 'Apr 20', labelAr: '20 أبريل', revenue: 87420, growth: '+18.2%' },
    { label: 'Apr 23', labelAr: '23 أبريل', revenue: 60500, growth: '+12.9%' },
    { label: 'Apr 26', labelAr: '26 أبريل', revenue: 68500, growth: '+14.7%' },
    { label: 'Apr 28', labelAr: '28 أبريل', revenue: 79200, growth: '+16.8%' },
  ],
  '3M': [
    { label: 'Feb', labelAr: 'فبراير', revenue: 94000, growth: '+10.2%' },
    { label: 'Mar', labelAr: 'مارس', revenue: 112500, growth: '+13.8%' },
    { label: 'Apr', labelAr: 'أبريل', revenue: 124780, growth: '+15.6%' },
  ],
  '1Y': [
    { label: 'Q1', labelAr: 'الربع 1', revenue: 280000, growth: '+12.0%' },
    { label: 'Q2', labelAr: 'الربع 2', revenue: 342000, growth: '+15.4%' },
    { label: 'Q3', labelAr: 'الربع 3', revenue: 398000, growth: '+18.1%' },
    { label: 'Q4', labelAr: 'الربع 4', revenue: 486000, growth: '+22.5%' },
  ],
};

const CATEGORY_DONUT = [
  { name: 'Electronics', nameAr: 'الإلكترونيات', value: 35, color: '#C69A45' },
  { name: 'Fashion', nameAr: 'الأزياء', value: 28, color: '#101010' },
  { name: 'Home & Living', nameAr: 'المنزل والمعيشة', value: 22, color: '#B5AEA0' },
  { name: 'Sports', nameAr: 'الرياضة', value: 15, color: '#E8DEC8' },
];

export const AdminOverview: React.FC<{ onNavigateSection: (s: AdminSection) => void }> = ({
  onNavigateSection,
}) => {
  const { locale, isRtl, t, formatPrice } = useLocale();
  const { products, orders, customers, coupons } = useStore();
  const [range, setRange] = useState<'7D' | '30D' | '3M' | '1Y'>('30D');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  // Live metrics derived from database records
  const liveOrdersSum = useMemo(() => orders.reduce((s, o) => s + Number(o.total || 0), 0), [orders]);
  const totalRevenue = liveOrdersSum;
  const totalOrdersCount = orders.length;
  const totalCustomersCount = customers.filter((c) => c.role === 'customer').length;
  const totalProductsCount = products.length;

  const topProducts = useMemo(
    () => [...products].sort((a, b) => b.soldCount - a.soldCount).slice(0, 5),
    [products],
  );

  const inventoryAlerts = useMemo(
    () => [...products].filter((p) => p.stock <= 20).sort((a, b) => a.stock - b.stock).slice(0, 4),
    [products],
  );

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  const dateStr = now.toLocaleDateString(locale === 'ar' ? 'ar-AE' : 'en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeStr = now.toLocaleTimeString(locale === 'ar' ? 'ar-AE' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const kpis = [
    {
      label: t.admin.kpis.totalRevenue,
      value: formatPrice(totalRevenue),
      delta: '+12.5%',
      icon: ShoppingCart,
      path: 'M0 24 Q14 14, 28 20 T56 12 T84 6',
    },
    {
      label: t.admin.kpis.totalOrders,
      value: totalOrdersCount.toLocaleString(),
      delta: '+8.2%',
      icon: ShoppingBag,
      path: 'M0 22 Q18 18, 32 14 T62 16 T84 6',
    },
    {
      label: t.admin.kpis.totalCustomers,
      value: totalCustomersCount.toLocaleString(),
      delta: '+14.7%',
      icon: Users,
      path: 'M0 24 Q16 20, 34 12 T60 14 T84 4',
    },
    {
      label: t.admin.kpis.totalProducts,
      value: totalProductsCount.toLocaleString(),
      delta: '+6.1%',
      icon: Package,
      path: 'M0 20 Q20 12, 40 16 T66 10 T84 7',
    },
    {
      label: t.admin.kpis.conversionRate,
      value: '3.8%',
      delta: '+0.6%',
      icon: BarChart3,
      path: 'M0 24 Q24 22, 46 14 T70 8 T84 3',
    },
  ];

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      pending: 'bg-amber-50 text-amber-700 border-amber-200',
      processing: 'bg-yellow-50 text-yellow-800 border-yellow-200',
      shipped: 'bg-sky-50 text-sky-700 border-sky-200',
      delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      cancelled: 'bg-red-50 text-red-700 border-red-200',
      refunded: 'bg-slate-100 text-slate-700 border-slate-200',
    };
    return map[status] || map.pending;
  };

  return (
    <div className="space-y-5">
      {/* C. Cinematic Dashboard Welcome Banner (Matching Reference 3) */}
      <section className="relative rounded-2xl overflow-hidden border border-[#E8E3DA] bg-white shadow-sm min-h-[140px] flex items-center">
        <img
          src={ASSETS.adminLionBanner}
          alt="CHILLROX Lion"
          className={`absolute inset-y-0 ${isRtl ? 'left-0' : 'right-0'} w-full md:w-[68%] h-full object-cover object-center`}
        />
        <div
          className={`absolute inset-0 ${
            isRtl
              ? 'bg-gradient-to-l from-[#FFFFFF] via-[#FFFFFF]/95 to-transparent'
              : 'bg-gradient-to-r from-[#FFFFFF] via-[#FFFFFF]/95 to-transparent'
          }`}
        />

        <div className="relative z-10 w-full px-6 py-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="ps-4 border-s-[4px] border-[#C69A45]">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
              {t.admin.welcomeTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#555555] mt-1">{t.admin.welcomeSubtitle}</p>
          </div>

          <div className="flex flex-wrap md:flex-col items-start md:items-end gap-2 shrink-0">
            <div className="px-4 py-1.5 rounded-full bg-black/75 border border-[#C69A45]/50 text-white text-xs sm:text-sm font-semibold backdrop-blur-xs">
              {dateStr}
            </div>
            <div className="px-4 py-1.5 rounded-full bg-black/75 border border-[#C69A45]/50 text-[#F4D48A] text-xs sm:text-sm font-bold flex items-center gap-1.5 tabular-nums backdrop-blur-xs">
              <Clock className="w-4 h-4" />
              <span>{timeStr}</span>
            </div>
          </div>
        </div>
      </section>

      {/* D. Five KPI Cards Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="relative bg-white rounded-2xl border border-[#E8E3DA] p-5 shadow-xs overflow-hidden hover:border-[#C69A45]/60 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl gold-gradient flex items-center justify-center shrink-0 shadow-xs">
                  <Icon className="w-5 h-5 text-[#101010]" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#555555] truncate">{kpi.label}</div>
                  <div className="font-display text-xl sm:text-2xl font-extrabold text-[#101010] mt-0.5 tabular-nums">
                    {kpi.value}
                  </div>
                  <div className="text-xs font-bold text-emerald-600 mt-1 flex items-center gap-0.5 tabular-nums">
                    <span>↑ {kpi.delta}</span>
                  </div>
                </div>
              </div>
              <svg
                viewBox="0 0 84 28"
                className="absolute bottom-0 end-2 w-24 h-8 opacity-80 pointer-events-none"
              >
                <defs>
                  <linearGradient id={`spark-${idx}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E5B653" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#E5B653" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={`${kpi.path} L84 28 L0 28 Z`} fill={`url(#spark-${idx})`} />
                <path d={kpi.path} fill="none" stroke="#C69A45" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          );
        })}
      </section>

      {/* E, F, G. Sales Overview + Sales by Category + Recent Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sales Overview Chart */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8E3DA] p-5 shadow-xs flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#101010]" />
              <h2 className="font-display font-extrabold text-sm sm:text-base text-[#101010]">
                {t.admin.charts.salesOverview}
              </h2>
            </div>
            <div className="flex items-center gap-1 bg-[#FAF9F6] p-1 rounded-lg border border-[#E8E3DA]">
              {(['7D', '30D', '3M', '1Y'] as const).map((r) => {
                const rangeLabels: Record<'7D' | '30D' | '3M' | '1Y', string> =
                  locale === 'ar'
                    ? { '7D': '7 أيام', '30D': '30 يوم', '3M': '3 أشهر', '1Y': 'سنة' }
                    : { '7D': '7D', '30D': '30D', '3M': '3M', '1Y': '1Y' };
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                      range === r ? 'bg-[#101010] text-white' : 'text-[#555555] hover:text-[#101010]'
                    }`}
                  >
                    {rangeLabels[r]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-[235px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SALES_SERIES[range]} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="goldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E5B653" stopOpacity={0.42} />
                    <stop offset="100%" stopColor="#E5B653" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" vertical={false} />
                <XAxis dataKey={locale === 'ar' ? 'labelAr' : 'label'} tick={{ fontSize: 11, fill: '#777777' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#777777' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Math.round(v / 1000)}K`}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload as { revenue: number; growth: string };
                    return (
                      <div className="bg-white border border-[#E8E3DA] rounded-xl px-3.5 py-2.5 shadow-lg text-xs">
                        <div className="text-[#777777] font-semibold">{label}</div>
                        <div className="font-extrabold text-base text-[#101010] tabular-nums">
                          {formatPrice(row.revenue)}
                        </div>
                        <div className="text-[11px] font-bold text-emerald-600">↑ {row.growth}</div>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#C69A45"
                  strokeWidth={2.5}
                  fill="url(#goldAreaGrad)"
                  dot={{ r: 3.5, fill: '#C69A45', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                  activeDot={{ r: 5.5, fill: '#101010', stroke: '#E5B653', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales by Category Donut */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E8E3DA] p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-extrabold text-sm sm:text-base text-[#101010]">
              {t.admin.charts.salesByCategory}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('analytics')}
              className="text-[11px] font-bold text-[#A47924] hover:text-[#101010] flex items-center gap-0.5 cursor-pointer"
            >
              <span>{t.admin.charts.viewDetails}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative h-[185px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CATEGORY_DONUT}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {CATEGORY_DONUT.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4 text-center">
              <span className="font-display text-sm font-extrabold text-[#101010] tabular-nums leading-tight">
                {formatPrice(124700)}
              </span>
              <span className="text-[11px] text-[#777777] mt-0.5">{t.admin.charts.totalSales}</span>
            </div>
          </div>

          <div className="space-y-2 text-sm mt-2">
            {CATEGORY_DONUT.map((c) => (
              <div key={c.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                  <span className="text-[#343434] font-medium">
                    {locale === 'ar' ? c.nameAr : c.name}
                  </span>
                </div>
                <span className="font-bold text-[#101010] tabular-nums">{c.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E8E3DA] p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-extrabold text-sm sm:text-base text-[#101010]">
              {t.admin.charts.recentActivities}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('orders')}
              className="text-[11px] font-bold text-[#A47924] cursor-pointer"
            >
              {t.admin.charts.viewAll} →
            </button>
          </div>

          <div className="space-y-3.5 text-xs flex-1">
            {orders.length === 0 && products.length === 0 && coupons.length === 0 ? (
              <div className="text-center text-[#777777] py-8">
                {locale === 'ar' ? 'لا توجد نشاطات بعد' : 'No recent activities yet'}
              </div>
            ) : (
              [
                ...(orders[0]
                  ? [
                      {
                        icon: ShoppingCart,
                        title: `${locale === 'ar' ? 'طلب جديد' : 'New order'} ${orders[0].orderNumber}`,
                        sub: `${formatPrice(orders[0].total)} · ${locale === 'ar' ? 'منذ دقيقتين' : '2 min ago'}`,
                        action: () => onNavigateSection('orders'),
                      },
                    ]
                  : []),
                ...(customers.find((c) => c.role === 'customer')
                  ? [
                      {
                        icon: UserPlus,
                        title: locale === 'ar' ? 'عميل جديد مسجل' : 'New customer registered',
                        sub: `${customers.find((c) => c.role === 'customer')?.email || customers.find((c) => c.role === 'customer')?.name} · ${locale === 'ar' ? 'منذ 5 دقائق' : '5 min ago'}`,
                        action: () => onNavigateSection('customers'),
                      },
                    ]
                  : []),
                ...(coupons[0]
                  ? [
                      {
                        icon: Tag,
                        title: locale === 'ar' ? 'تم إنشاء كوبون جديد' : 'New coupon created',
                        sub: `${coupons[0].code} · ${locale === 'ar' ? 'منذ 10 دقائق' : '10 min ago'}`,
                        action: () => onNavigateSection('coupons'),
                      },
                    ]
                  : []),
                ...(inventoryAlerts[0]
                  ? [
                      {
                        icon: Package,
                        title: locale === 'ar' ? 'نفاد مخزون منتج' : 'Product out of stock',
                        sub: `${locale === 'ar' ? inventoryAlerts[0].nameAr : inventoryAlerts[0].nameEn} · ${locale === 'ar' ? 'منذ 15 دقيقة' : '15 min ago'}`,
                        action: () => onNavigateSection('inventory'),
                      },
                    ]
                  : []),
              ].map((act, i) => {
              const Icon = act.icon;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={act.action}
                  className="w-full flex items-start gap-3 text-start hover:bg-[#FAF9F6] p-1.5 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-[#F4D48A]/25 border border-[#C69A45]/40 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#A47924]" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-[#101010] truncate">{act.title}</div>
                    <div className="text-[11px] text-[#777777] truncate">{act.sub}</div>
                  </div>
                </button>
              );
            })
            )}
          </div>
        </div>
      </section>

      {/* H, I, J. Top Selling Products + Recent Orders + Inventory Alerts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top Selling Products */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E8E3DA] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-extrabold text-sm sm:text-base text-[#101010]">
              {t.admin.charts.topSellingProducts}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('products')}
              className="text-[11px] font-bold text-[#A47924] cursor-pointer"
            >
              {t.admin.charts.viewAll} →
            </button>
          </div>

          <div className="space-y-3">
            {topProducts.map((p, idx) => (
              <div key={p.id} className="flex items-center gap-3 text-xs">
                <span className="w-4 font-bold text-[#777777] tabular-nums">{idx + 1}</span>
                <div className="w-10 h-10 rounded-lg bg-[#FAF9F6] border border-[#EFECE6] p-1 shrink-0">
                  <ProductVisual visual={p.imageUrl} alt={p.nameEn} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-[#101010] truncate">
                    {locale === 'ar' ? p.nameAr : p.nameEn}
                  </div>
                  <div className="text-[11px] text-[#777777] tabular-nums">
                    {formatPrice(p.price)} · {(p.soldCount / 1000).toFixed(1)}{locale === 'ar' ? ' ألف مبيعة' : 'k sold'}
                  </div>
                </div>
                <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8E3DA] p-5 shadow-xs overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-extrabold text-sm sm:text-base text-[#101010]">
              {t.admin.charts.recentOrders}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('orders')}
              className="text-[11px] font-bold text-[#A47924] cursor-pointer"
            >
              {t.admin.charts.viewAll} →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
              <thead>
                <tr className="border-b border-[#EFECE6] text-[#777777] text-xs">
                  <th className="py-2.5 text-start font-semibold">#</th>
                  <th className="py-2.5 text-start font-semibold">{locale === 'ar' ? 'العميل' : 'Customer'}</th>
                  <th className="py-2.5 text-start font-semibold">{locale === 'ar' ? 'الإجمالي' : 'Total'}</th>
                  <th className="py-2.5 text-start font-semibold">{locale === 'ar' ? 'الحالة' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F2EB]">
                {recentOrders.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => onNavigateSection('orders')}
                    className="hover:bg-[#FAF9F6] cursor-pointer"
                  >
                    <td className="py-3 font-bold text-[#101010] tabular-nums">{o.orderNumber}</td>
                    <td className="py-3 font-medium text-[#343434]">{o.customerName}</td>
                    <td className="py-3 font-bold tabular-nums">{formatPrice(o.total)}</td>
                    <td className="py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full border text-xs font-bold capitalize ${statusBadge(
                          o.fulfillmentStatus,
                        )}`}
                      >
                        {locale === 'ar'
                          ? ({
                              pending: 'قيد الانتظار',
                              processing: 'قيد التجهيز',
                              shipped: 'تم الشحن',
                              delivered: 'تم التوصيل',
                              cancelled: 'ملغي',
                            }[o.fulfillmentStatus] || o.fulfillmentStatus)
                          : o.fulfillmentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inventory Alerts */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E8E3DA] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-extrabold text-sm sm:text-base text-[#101010]">
              {t.admin.charts.inventoryAlerts}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('inventory')}
              className="text-[11px] font-bold text-[#A47924] cursor-pointer"
            >
              {t.admin.charts.viewAll} →
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {inventoryAlerts.map((p) => (
              <div key={p.id} className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-lg bg-[#FAF9F6] border border-[#EFECE6] p-1 shrink-0">
                  <ProductVisual visual={p.imageUrl} alt={p.nameEn} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-[#101010] truncate">
                    {locale === 'ar' ? p.nameAr : p.nameEn}
                  </div>
                  <div className="text-[11px] text-red-600 font-semibold tabular-nums">
                    {p.stock === 0
                      ? locale === 'ar'
                        ? 'نفذت الكمية'
                        : '0 units left'
                      : locale === 'ar'
                      ? `متبقي ${p.stock} فقط`
                      : `Only ${p.stock} left`}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                    p.stock === 0
                      ? 'bg-red-500 text-white'
                      : 'bg-[#F4D48A]/45 text-[#7A5610]'
                  }`}
                >
                  {p.stock === 0 ? t.catalog.outOfStock : locale === 'ar' ? 'مخزون منخفض' : 'Low Stock'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
