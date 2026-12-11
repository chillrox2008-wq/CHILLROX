import React, { useMemo, useState } from 'react';
import {
  Edit3,
  Eye,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ProductVisual } from '../../components/ProductVisual';
import { ASSETS } from '../../data/assets';
import { useCart } from '../../context/CartContext';
import { useLocale } from '../../context/LocaleContext';
import { useStore } from '../../context/StoreContext';
import type { Category, CustomerUser, Order, Product } from '../../types/chillrox';

const VISUAL_OPTIONS = [
  { label: 'Laptop Studio', value: 'svg:laptop' },
  { label: 'Luxury Headphones', value: ASSETS.headphonesStudio },
  { label: 'Flagship Phone', value: ASSETS.smartphoneStudio },
  { label: 'PS5 Console', value: 'svg:ps5' },
  { label: 'AirPods Pro', value: 'svg:airpods' },
  { label: '4K Smart TV', value: 'svg:tv' },
  { label: 'Sneaker Air Max', value: 'svg:sneaker' },
  { label: 'DualSense Controller', value: 'svg:controller' },
  { label: 'Titanium Watch', value: 'svg:watch' },
  { label: 'Royal Oud Perfume', value: 'svg:perfume' },
  { label: 'Lounge Chair', value: 'svg:chair' },
];

export const AdminProductsView: React.FC = () => {
  const { locale, formatPrice } = useLocale();
  const { products, setProducts, categories, adminFetch } = useStore();
  const { showToast } = useCart();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in' | 'low' | 'out'>('all');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categorySlug !== catFilter) return false;
      if (stockFilter === 'in' && p.stock <= 0) return false;
      if (stockFilter === 'low' && (p.stock === 0 || p.stock > 15)) return false;
      if (stockFilter === 'out' && p.stock > 0) return false;
      if (q && !p.nameEn.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, query, catFilter, stockFilter]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.nameEn) return;
    const isUpdate = Boolean(editing.id);
    const url = isUpdate ? `/api/admin/products/${editing.id}` : '/api/admin/products';
    const res = await adminFetch(url, {
      method: isUpdate ? 'PUT' : 'POST',
      body: JSON.stringify(editing),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Unable to save product', 'error');
      return;
    }
    if (isUpdate) {
      setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
    } else {
      setProducts((prev) => [data.product, ...prev]);
    }
    setEditing(null);
    showToast(isUpdate ? 'Product updated' : 'Product added', 'success');
  };

  const handleDelete = async (id: number) => {
    const res = await adminFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(err.error || 'Permission denied', 'error');
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    showToast('Product deleted', 'info');
  };

  const handleBulkDelete = async () => {
    const deleted: number[] = [];
    for (const id of selectedIds) {
      const res = await adminFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      if (res.ok) deleted.push(id);
    }
    if (deleted.length === 0) {
      showToast('Unable to remove selected products', 'error');
      return;
    }
    setProducts((prev) => prev.filter((p) => !deleted.includes(p.id)));
    setSelectedIds([]);
    showToast('Selected products removed', 'info');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold text-[#101010]">
          {locale === 'ar' ? 'إدارة المنتجات' : 'Products Management'}
        </h1>
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleBulkDelete}
              className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
            >
              Delete Selected ({selectedIds.length})
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              setEditing({
                nameEn: '',
                nameAr: '',
                sku: `CHL-${Math.floor(1000 + Math.random() * 8999)}`,
                barcode: '',
                brand: 'Apple',
                categorySlug: 'electronics',
                price: 299,
                originalPrice: 349,
                stock: 25,
                status: 'active',
                condition: 'new',
                isFeatured: false,
                imageUrl: 'svg:laptop',
              })
            }
            className="gold-gradient text-[#101010] font-bold text-sm px-5 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{locale === 'ar' ? 'إضافة منتج' : 'Add Product'}</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-2xl border border-[#E8E3DA] p-4 flex flex-wrap gap-3 text-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#777777] absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by product name, SKU, or brand..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full ps-9 pe-3 py-2.5 rounded-lg border border-[#E8E3DA] bg-[#FAF9F6]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-lg border border-[#E8E3DA] bg-[#FAF9F6]"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.nameEn}
            </option>
          ))}
        </select>
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
          className="px-3.5 py-2.5 rounded-lg border border-[#E8E3DA] bg-[#FAF9F6]"
        >
          <option value="all">All Stock</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock (&le; 15)</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E8E3DA] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
            <thead className="bg-[#FAF9F6] border-b border-[#E8E3DA] text-[#555555]">
              <tr>
                <th className="p-3.5 text-start">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? filtered.map((p) => p.id) : [])
                    }
                    className="accent-[#C69A45]"
                  />
                </th>
                <th className="p-3.5 text-start">Product</th>
                <th className="p-3.5 text-start">SKU</th>
                <th className="p-3.5 text-start">Category</th>
                <th className="p-3.5 text-start">Price</th>
                <th className="p-3.5 text-start">Stock</th>
                <th className="p-3.5 text-start">Status</th>
                <th className="p-3.5 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF9F6]">
                  <td className="p-3.5">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, p.id] : prev.filter((x) => x !== p.id),
                        )
                      }
                      className="accent-[#C69A45]"
                    />
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#FAF9F6] border border-[#E8E3DA] p-1 shrink-0">
                        <ProductVisual visual={p.imageUrl} alt={p.nameEn} />
                      </div>
                      <div>
                        <div className="font-bold text-[#101010]">
                          {locale === 'ar' ? p.nameAr : p.nameEn}
                        </div>
                        <div className="text-[11px] text-[#777777]">{p.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 font-mono text-[11px]">{p.sku}</td>
                  <td className="p-3.5 capitalize">{p.categorySlug}</td>
                  <td className="p-3.5 font-bold tabular-nums">{formatPrice(p.price)}</td>
                  <td className="p-3.5 font-bold tabular-nums">{p.stock}</td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-end">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(p)}
                        className="p-1.5 rounded-lg border border-[#E8E3DA] hover:border-[#C69A45] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 rounded-lg border border-[#E8E3DA] text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-[#E8E3DA] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 text-sm"
          >
            <div className="flex items-center justify-between border-b border-[#E8E3DA] pb-3">
              <h2 className="font-display font-extrabold text-lg">
                {editing.id ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="font-bold block mb-1">Name (English)</label>
                <input
                  type="text"
                  required
                  value={editing.nameEn || ''}
                  onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E8E3DA]"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Name (Arabic)</label>
                <input
                  type="text"
                  value={editing.nameAr || ''}
                  onChange={(e) => setEditing({ ...editing, nameAr: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E8E3DA]"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">SKU</label>
                <input
                  type="text"
                  required
                  value={editing.sku || ''}
                  onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E8E3DA]"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Brand</label>
                <input
                  type="text"
                  required
                  value={editing.brand || ''}
                  onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E8E3DA]"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">
                  Sale Price (USD Base · {formatPrice(editing.price ?? 0)})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={editing.price ?? 0}
                  onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E8E3DA]"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Original Price (USD Base)</label>
                <input
                  type="number"
                  step="0.01"
                  value={editing.originalPrice ?? 0}
                  onChange={(e) => setEditing({ ...editing, originalPrice: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E8E3DA]"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Stock Quantity</label>
                <input
                  type="number"
                  required
                  value={editing.stock ?? 0}
                  onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E3DA]"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Category</label>
                <select
                  value={editing.categorySlug || 'electronics'}
                  onChange={(e) => setEditing({ ...editing, categorySlug: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E3DA]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">Studio Image / Visual</label>
                <select
                  value={editing.imageUrl || 'svg:laptop'}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E3DA]"
                >
                  {VISUAL_OPTIONS.map((v) => (
                    <option key={v.value} value={v.value}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">Status</label>
                <select
                  value={editing.status || 'active'}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E3DA]"
                >
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.isFeatured)}
                onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                className="accent-[#C69A45]"
              />
              <span>Featured on Storefront Homepage</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-[#E8E3DA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="gold-gradient text-[#101010] font-bold px-5 py-2 rounded-lg cursor-pointer"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const AdminCategoriesView: React.FC = () => {
  const { categories, setCategories, adminFetch } = useStore();
  const { showToast } = useCart();
  const [editing, setEditing] = useState<Partial<Category> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.nameEn) return;
    const isEdit = Boolean(editing.id);
    const res = await adminFetch(
      isEdit ? `/api/admin/categories/${editing.id}` : '/api/admin/categories',
      {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(editing),
      },
    );
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Unable to save category', 'error');
      return;
    }
    setCategories((prev) =>
      isEdit ? prev.map((c) => (c.id === data.category.id ? data.category : c)) : [...prev, data.category],
    );
    setEditing(null);
    showToast('Category saved', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold">Categories Management</h1>
        <button
          type="button"
          onClick={() =>
            setEditing({ nameEn: '', nameAr: '', slug: '', parentId: null, sortOrder: 10, isActive: true, imageUrl: 'svg:laptop' })
          }
          className="gold-gradient text-[#101010] font-bold text-sm px-5 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8E3DA] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
          <thead className="bg-[#FAF9F6] border-b border-[#E8E3DA] text-[#555555]">
            <tr>
              <th className="p-3.5 text-start">Category</th>
              <th className="p-3.5 text-start">Arabic Name</th>
              <th className="p-3.5 text-start">Parent</th>
              <th className="p-3.5 text-start">Slug</th>
              <th className="p-3.5 text-start">Order</th>
              <th className="p-3.5 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0ECE4]">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-[#FAF9F6]">
                <td className="p-3.5 font-bold">{cat.nameEn}</td>
                <td className="p-3.5">{cat.nameAr}</td>
                <td className="p-3.5 text-[#777777]">
                  {categories.find((p) => p.id === cat.parentId)?.nameEn || 'Root'}
                </td>
                <td className="p-3.5 font-mono text-xs">{cat.slug}</td>
                <td className="p-3.5 tabular-nums">{cat.sortOrder}</td>
                <td className="p-3.5 text-end space-x-1.5">
                  <button
                    type="button"
                    onClick={() => setEditing(cat)}
                    className="p-1.5 rounded-lg border border-[#E8E3DA] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await adminFetch(`/api/admin/categories/${cat.id}`, { method: 'DELETE' });
                      if (!res.ok) {
                        const err = await res.json().catch(() => ({}));
                        showToast(err.error || 'Permission denied', 'error');
                        return;
                      }
                      setCategories((prev) => prev.filter((x) => x.id !== cat.id));
                    }}
                    className="p-1.5 rounded-lg border border-[#E8E3DA] text-red-600 cursor-pointer"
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

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 text-xs">
            <h3 className="font-display font-bold text-base">
              {editing.id ? 'Edit Category' : 'New Category'}
            </h3>
            <input
              type="text"
              required
              placeholder="Name (English)"
              value={editing.nameEn || ''}
              onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E8E3DA]"
            />
            <input
              type="text"
              placeholder="Name (Arabic)"
              value={editing.nameAr || ''}
              onChange={(e) => setEditing({ ...editing, nameAr: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E8E3DA]"
            />
            <select
              value={editing.parentId ?? ''}
              onChange={(e) =>
                setEditing({ ...editing, parentId: e.target.value ? Number(e.target.value) : null })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E8E3DA]"
            >
              <option value="">No Parent (Top Level)</option>
              {categories
                .filter((c) => c.id !== editing.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border rounded-lg">
                Cancel
              </button>
              <button type="submit" className="gold-gradient text-[#101010] font-bold px-5 py-2 rounded-lg cursor-pointer">
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const AdminOrdersView: React.FC = () => {
  const { formatPrice } = useLocale();
  const { orders, setOrders, adminFetch } = useStore();
  const { showToast } = useCart();
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [trackingInput, setTrackingInput] = useState('');

  const filtered = orders.filter((o) =>
    statusFilter === 'all' ? true : o.fulfillmentStatus === statusFilter,
  );

  const updateOrder = async (id: number, patch: Partial<Order>) => {
    const res = await adminFetch(`/api/admin/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Unable to update order', 'error');
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === id ? data.order : o)));
    if (selectedOrder?.id === id) setSelectedOrder(data.order);
    showToast('Order updated', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold">Orders Management</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-[#E8E3DA] bg-white text-sm font-bold"
        >
          <option value="all">All Statuses</option>
          {['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'].map((s) => (
            <option key={s} value={s}>
              {s.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8E3DA] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
            <thead className="bg-[#FAF9F6] border-b border-[#E8E3DA] text-[#555555]">
              <tr>
                <th className="p-3.5 text-start">Order ID</th>
                <th className="p-3.5 text-start">Customer</th>
                <th className="p-3.5 text-start">Total</th>
                <th className="p-3.5 text-start">Payment</th>
                <th className="p-3.5 text-start">Fulfillment</th>
                <th className="p-3.5 text-start">Tracking</th>
                <th className="p-3.5 text-end">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#FAF9F6]">
                  <td className="p-3.5 font-bold tabular-nums">{o.orderNumber}</td>
                  <td className="p-3.5">
                    <div className="font-semibold">{o.customerName}</div>
                    <div className="text-[11px] text-[#777777]">{o.customerEmail}</div>
                  </td>
                  <td className="p-3.5 font-bold tabular-nums">{formatPrice(o.total)}</td>
                  <td className="p-3.5 capitalize">{o.paymentStatus}</td>
                  <td className="p-3.5">
                    <select
                      value={o.fulfillmentStatus}
                      onChange={(e) => updateOrder(o.id, { fulfillmentStatus: e.target.value })}
                      className="px-2 py-1 rounded-lg border border-[#E8E3DA] bg-white text-[11px] font-bold capitalize"
                    >
                      {['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3.5 font-mono text-[11px]">{o.trackingNumber || '—'}</td>
                  <td className="p-3.5 text-end">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOrder(o);
                        setTrackingInput(o.trackingNumber);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#101010] text-[#F4D48A] font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Manage</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8E3DA] pb-3">
              <h3 className="font-display font-extrabold text-base">
                Order {selectedOrder.orderNumber}
              </h3>
              <button type="button" onClick={() => setSelectedOrder(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 bg-[#FAF9F6] p-3.5 rounded-xl border border-[#E8E3DA]">
              <div>
                <div className="text-[#777777]">Customer</div>
                <div className="font-bold">{selectedOrder.customerName}</div>
                <div>{selectedOrder.customerEmail}</div>
              </div>
              <div>
                <div className="text-[#777777]">Shipping</div>
                <div className="font-bold">
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.country}
                </div>
                <div>{selectedOrder.shippingAddress?.street}</div>
              </div>
            </div>
            <div className="space-y-2">
              {selectedOrder.items.map((item, i) => (
                <div key={i} className="flex justify-between py-1.5 border-b border-[#F0ECE4]">
                  <span>
                    {item.nameEn} × {item.quantity}
                  </span>
                  <strong className="tabular-nums">{formatPrice(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Tracking Number"
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-[#E8E3DA]"
              />
              <button
                type="button"
                onClick={() => updateOrder(selectedOrder.id, { trackingNumber: trackingInput })}
                className="gold-gradient text-[#101010] font-bold px-4 py-2 rounded-lg cursor-pointer"
              >
                Save Tracking
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E8E3DA]">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg border border-[#E8E3DA] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  updateOrder(selectedOrder.id, {
                    fulfillmentStatus: 'refunded',
                    paymentStatus: 'refunded',
                  })
                }
                className="px-4 py-2 rounded-lg bg-red-50 text-red-700 font-bold cursor-pointer"
              >
                Process Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminCustomersView: React.FC = () => {
  const { formatPrice } = useLocale();
  const { customers, setCustomers, orders, adminFetch } = useStore();
  const { showToast } = useCart();
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerUser | null>(null);

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Customers & Staff Directory</h1>
      <div className="bg-white rounded-2xl border border-[#E8E3DA] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
          <thead className="bg-[#FAF9F6] border-b border-[#E8E3DA] text-[#555555]">
            <tr>
              <th className="p-3.5 text-start">Name</th>
              <th className="p-3.5 text-start">Phone / Email</th>
              <th className="p-3.5 text-start">Role</th>
              <th className="p-3.5 text-start">Orders</th>
              <th className="p-3.5 text-start">Total Spent</th>
              <th className="p-3.5 text-start">Status</th>
              <th className="p-3.5 text-end">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0ECE4]">
            {customers.map((c) => {
              const custOrders = orders.filter(
                (o) =>
                  (c.email && o.customerEmail.toLowerCase() === c.email.toLowerCase()) ||
                  (c.phone && o.customerPhone === c.phone),
              );
              const spent = custOrders.reduce((s, o) => s + Number(o.total || 0), 0);
              return (
                <tr key={c.id} className="hover:bg-[#FAF9F6]">
                  <td className="p-3.5 font-bold">{c.name}</td>
                  <td className="p-3.5">
                    <div className="font-medium tabular-nums">{c.phone || '—'}</div>
                    {c.email && <div className="text-xs text-[#777777]">{c.email}</div>}
                  </td>
                  <td className="p-3.5 capitalize font-semibold">{c.role.replace('_', ' ')}</td>
                  <td className="p-3.5 tabular-nums font-bold">{custOrders.length}</td>
                  <td className="p-3.5 tabular-nums font-bold">{formatPrice(spent)}</td>
                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={async () => {
                        const next = c.status === 'active' ? 'suspended' : 'active';
                        const res = await adminFetch(`/api/admin/customers/${c.id}`, {
                          method: 'PUT',
                          body: JSON.stringify({ status: next }),
                        });
                        if (!res.ok) {
                          const err = await res.json().catch(() => ({}));
                          showToast(err.error || 'Permission denied', 'error');
                          return;
                        }
                        setCustomers((prev) =>
                          prev.map((x) => (x.id === c.id ? { ...x, status: next } : x)),
                        );
                        showToast(`Status updated to ${next}`, 'success');
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                        c.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {c.status}
                    </button>
                  </td>
                  <td className="p-3.5 text-end">
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(c)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#101010] text-[#F4D48A] text-xs font-bold cursor-pointer"
                    >
                      History
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-[#E8E3DA] pb-3">
              <h3 className="font-display font-bold text-base">{selectedCustomer.name}</h3>
              <button type="button" onClick={() => setSelectedCustomer(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {orders
                .filter((o) => o.customerEmail.toLowerCase() === selectedCustomer.email.toLowerCase())
                .map((o) => (
                  <div key={o.id} className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E8E3DA] flex justify-between">
                    <span>{o.orderNumber}</span>
                    <strong>{formatPrice(o.total)}</strong>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminInventoryView: React.FC = () => {
  const { products, setProducts, inventoryMovements, setInventoryMovements, adminFetch } = useStore();
  const { showToast } = useCart();
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);
  const [delta, setDelta] = useState(10);
  const [reason, setReason] = useState('Warehouse Restock');

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustProduct) return;
    const res = await adminFetch('/api/admin/inventory/adjust', {
      method: 'POST',
      body: JSON.stringify({ productId: adjustProduct.id, changeAmount: delta, reason }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Failed to adjust inventory', 'error');
      return;
    }
    setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
    setInventoryMovements((prev) => [data.movement, ...prev]);
    setAdjustProduct(null);
    showToast('Stock adjusted', 'success');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-extrabold">Inventory & Stock Movements</h1>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E8E3DA] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
            <thead className="bg-[#FAF9F6] border-b border-[#E8E3DA]">
              <tr>
                <th className="p-3 text-start">SKU</th>
                <th className="p-3 text-start">Product</th>
                <th className="p-3 text-start">Stock</th>
                <th className="p-3 text-end">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="p-3 font-mono text-[11px]">{p.sku}</td>
                  <td className="p-3 font-bold">{p.nameEn}</td>
                  <td className="p-3 font-extrabold tabular-nums">
                    <span className={p.stock <= 15 ? 'text-red-600' : 'text-emerald-700'}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="p-3 text-end">
                    <button
                      type="button"
                      onClick={() => setAdjustProduct(p)}
                      className="gold-gradient text-[#101010] font-bold px-3 py-1.5 rounded-lg text-[11px] cursor-pointer"
                    >
                      Adjust
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8E3DA] p-5 shadow-xs space-y-3">
          <h3 className="font-display font-bold text-sm">Recent Stock Movements</h3>
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto text-xs">
            {inventoryMovements.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E8E3DA] flex justify-between items-center">
                <div>
                  <div className="font-bold">{m.productName}</div>
                  <div className="text-[11px] text-[#777777]">{m.reason}</div>
                </div>
                <span className={`font-extrabold tabular-nums ${m.changeAmount >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                  {m.changeAmount >= 0 ? `+${m.changeAmount}` : m.changeAmount} → {m.newStock}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {adjustProduct && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={handleAdjust} className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-3 text-xs">
            <h3 className="font-display font-bold text-base">Adjust Stock: {adjustProduct.nameEn}</h3>
            <input
              type="number"
              value={delta}
              onChange={(e) => setDelta(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-[#E8E3DA]"
            />
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason"
              className="w-full px-3 py-2 rounded-lg border border-[#E8E3DA]"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAdjustProduct(null)} className="px-4 py-2 border rounded-lg">
                Cancel
              </button>
              <button type="submit" className="gold-gradient text-[#101010] font-bold px-5 py-2 rounded-lg cursor-pointer">
                Apply
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
