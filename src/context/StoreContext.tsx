import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase';
import type {
  BannerItem,
  Category,
  Coupon,
  CustomerUser,
  DiscountCampaign,
  InventoryMovement,
  Order,
  Product,
  ReviewItem,
  RolePermission,
  SellerProfile,
  ShippingZone,
  StoreSettingsData,
  SupportTicket,
} from '../types/chillrox';

export interface StaffSessionUser {
  id: number;
  uid: string;
  name: string;
  phone: string;
  email: string;
  role: string;
  status: string;
}

interface StoreContextValue {
  loading: boolean;
  error: string | null;
  products: Product[];
  categories: Category[];
  banners: BannerItem[];
  reviews: ReviewItem[];
  coupons: Coupon[];
  discounts: DiscountCampaign[];
  shippingZones: ShippingZone[];
  orders: Order[];
  customers: CustomerUser[];
  inventoryMovements: InventoryMovement[];
  rolePermissions: RolePermission[];
  sellers: SellerProfile[];
  settings: StoreSettingsData;
  supportTickets: SupportTicket[];
  firebaseUser: User | null;
  staffUser: StaffSessionUser | null;
  staffPermissions: Record<string, boolean>;
  authToken: string | null;
  demoUserEmail: string | null;
  setDemoUserEmail: (email: string | null) => void;
  refreshStore: () => Promise<void>;
  loginWithPhone: (phone: string, password: string) => Promise<{ ok: boolean; error?: string; role?: string }>;
  registerWithPhone: (
    name: string,
    phone: string,
    password: string,
    role?: string,
  ) => Promise<{ ok: boolean; error?: string; role?: string }>;
  logoutStaff: () => void;
  adminFetch: (input: string, init?: RequestInit) => Promise<Response>;
  handleGoogleSignIn: () => Promise<void>;
  handleSignOut: () => Promise<void>;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  setCoupons: React.Dispatch<React.SetStateAction<Coupon[]>>;
  setDiscounts: React.Dispatch<React.SetStateAction<DiscountCampaign[]>>;
  setShippingZones: React.Dispatch<React.SetStateAction<ShippingZone[]>>;
  setReviews: React.Dispatch<React.SetStateAction<ReviewItem[]>>;
  setBanners: React.Dispatch<React.SetStateAction<BannerItem[]>>;
  setRolePermissions: React.Dispatch<React.SetStateAction<RolePermission[]>>;
  setSellers: React.Dispatch<React.SetStateAction<SellerProfile[]>>;
  setCustomers: React.Dispatch<React.SetStateAction<CustomerUser[]>>;
  setInventoryMovements: React.Dispatch<React.SetStateAction<InventoryMovement[]>>;
  setSettings: React.Dispatch<React.SetStateAction<StoreSettingsData>>;
  setSupportTickets: React.Dispatch<React.SetStateAction<SupportTicket[]>>;
}

const DEFAULT_SETTINGS: StoreSettingsData = {
  storeName: 'CHILLROX',
  taglineEn: 'Your World, Delivered.',
  taglineAr: 'عالمك، بين يديك.',
  supportEmail: 'concierge@chillrox.com',
  supportPhone: '+20 10 9231 4401',
  defaultCurrency: 'EGP',
  defaultLanguage: 'en',
  taxRatePercent: 5,
  freeShippingThreshold: 100,
  enableCod: true,
  enableCardDemo: true,
  seoTitle: 'CHILLROX — Your World, Delivered.',
  seoDescription: 'Luxury electronics, gaming, fashion, and lifestyle storefront.',
  notifyOnOrder: true,
  notifyLowStock: true,
  twoFactorAdmin: false,
  homepageSections: [
    { id: 'categories', enabled: true },
    { id: 'featured', enabled: true },
    { id: 'promo_banners', enabled: true },
    { id: 'custom_sections', enabled: true },
    { id: 'showcase_tabs', enabled: true },
    { id: 'recently_viewed', enabled: true },
  ],
};

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCampaign[]>([]);
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [inventoryMovements, setInventoryMovements] = useState<InventoryMovement[]>([]);
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>([]);
  const [sellers, setSellers] = useState<SellerProfile[]>([]);
  const [settings, setSettings] = useState<StoreSettingsData>(DEFAULT_SETTINGS);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);

  // Staff session token kept strictly in React memory (never persisted in localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [staffUser, setStaffUser] = useState<StaffSessionUser | null>(null);
  const [staffPermissions, setStaffPermissions] = useState<Record<string, boolean>>({});
  const [demoUserEmail, setDemoUserEmail] = useState<string | null>(null);

  const refreshStore = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/bootstrap');
      if (!res.ok) {
        throw new Error('Failed to load CHILLROX store data');
      }
      const data = await res.json();
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setBanners(data.banners || []);
      setReviews(data.reviews || []);
      setCoupons(data.coupons || []);
      setDiscounts(data.discounts || []);
      setShippingZones(data.shippingZones || []);
      setOrders(data.orders || []);
      setCustomers(data.customers || []);
      setInventoryMovements(data.inventoryMovements || []);
      setRolePermissions(data.rolePermissions || []);
      setSellers(data.sellers || []);
      if (data.settings && Object.keys(data.settings).length > 0) {
        setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      }
      setSupportTickets(data.supportTickets || []);
    } catch (err) {
      console.error('Store bootstrap error:', err);
      setError(err instanceof Error ? err.message : 'Unable to connect to store backend');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          await authFetch('/api/auth/sync', { method: 'POST' });
        } catch {
          // Silent sync fallback
        }
      }
    });
    return () => unsub();
  }, []);

  const loginWithPhone = async (phone: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Invalid credentials' };
      }
      setAuthToken(data.token);
      setStaffUser(data.user);
      setStaffPermissions(data.permissions || {});
      return { ok: true, role: data.user?.role };
    } catch {
      return { ok: false, error: 'Network error while signing in' };
    }
  };

  const registerWithPhone = async (
    name: string,
    phone: string,
    password: string,
    role?: string,
  ) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, password, ...(role ? { role } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Registration failed' };
      }
      setAuthToken(data.token);
      setStaffUser(data.user);
      setStaffPermissions(data.permissions || {});
      await refreshStore();
      return { ok: true, role: data.user?.role };
    } catch {
      return { ok: false, error: 'Network error while creating account' };
    }
  };

  const logoutStaff = () => {
    setAuthToken(null);
    setStaffUser(null);
    setStaffPermissions({});
  };

  const adminFetch = useCallback(
    async (input: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers || {});
      if (authToken) {
        headers.set('Authorization', `Bearer ${authToken}`);
      }
      if (!headers.has('Content-Type') && init.body) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(input, { ...init, headers });
    },
    [authToken],
  );

  const handleGoogleSignIn = async () => {
    const cred = await signInWithGoogle();
    if (cred.user) {
      await authFetch('/api/auth/sync', { method: 'POST' });
      await refreshStore();
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setDemoUserEmail(null);
    logoutStaff();
  };

  return (
    <StoreContext.Provider
      value={{
        loading,
        error,
        products,
        categories,
        banners,
        reviews,
        coupons,
        discounts,
        shippingZones,
        orders,
        customers,
        inventoryMovements,
        rolePermissions,
        sellers,
        settings,
        supportTickets,
        firebaseUser,
        staffUser,
        staffPermissions,
        authToken,
        demoUserEmail,
        setDemoUserEmail,
        refreshStore,
        loginWithPhone,
        registerWithPhone,
        logoutStaff,
        adminFetch,
        handleGoogleSignIn,
        handleSignOut,
        setProducts,
        setCategories,
        setOrders,
        setCoupons,
        setDiscounts,
        setShippingZones,
        setReviews,
        setBanners,
        setRolePermissions,
        setSellers,
        setCustomers,
        setInventoryMovements,
        setSettings,
        setSupportTickets,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
