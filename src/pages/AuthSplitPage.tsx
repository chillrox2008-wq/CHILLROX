import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Crown,
  Eye,
  EyeOff,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
} from 'lucide-react';
import { ASSETS } from '../data/assets';
import { useCart } from '../context/CartContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import type { AppRoute } from '../types/chillrox';

interface AuthSplitPageProps {
  initialMode?: 'login' | 'register';
  onNavigate: (route: AppRoute) => void;
  onSuccessRedirect?: AppRoute;
}

export const AuthSplitPage: React.FC<AuthSplitPageProps> = ({
  initialMode = 'login',
  onNavigate,
  onSuccessRedirect,
}) => {
  const { locale, isRtl } = useLocale();
  const { loginWithPhone, registerWithPhone, staffUser, logoutStaff } = useStore();
  const { showToast } = useCart();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (mode === 'register' && name.trim().length < 2) {
      setErrorMsg(locale === 'ar' ? 'يرجى إدخال الاسم الكامل' : 'Please enter your full name.');
      return;
    }
    if (!identifier.trim() || identifier.trim().length < 4) {
      setErrorMsg(
        mode === 'register'
          ? locale === 'ar'
            ? 'يرجى إدخال رقم تليفون صحيح'
            : 'Please enter a valid phone number.'
          : locale === 'ar'
            ? 'يرجى إدخال البريد الإلكتروني أو رقم التليفون'
            : 'Please enter a valid email or phone number.',
      );
      return;
    }
    if (password.length < 6) {
      setErrorMsg(
        locale === 'ar'
          ? 'كلمة المرور يجب أن لا تقل عن 6 أحرف'
          : 'Password must be at least 6 characters.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const result =
        mode === 'login'
          ? await loginWithPhone(identifier.trim(), password)
          : await registerWithPhone(name.trim(), identifier.trim(), password);

      if (!result.ok) {
        setErrorMsg(result.error || (locale === 'ar' ? 'فشل التحقق من البيانات' : 'Authentication failed'));
        return;
      }

      const isAdmin = result.role && result.role !== 'customer';
      showToast(
        mode === 'login'
          ? locale === 'ar'
            ? 'تم تسجيل الدخول بنجاح'
            : 'Signed in successfully'
          : locale === 'ar'
            ? 'تم إنشاء حسابك بنجاح'
            : 'Account created successfully!',
        'success',
      );
      if (isAdmin) {
        onNavigate(onSuccessRedirect || { view: 'admin', section: 'dashboard' });
      } else {
        onNavigate({ view: 'home' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F6F2] py-6 sm:py-10 lg:py-16 px-3 sm:px-4 lg:px-8 flex items-center justify-center">
      <div className="max-w-[1260px] w-full bg-white rounded-3xl border border-[#E8E3DA] shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:min-h-[680px]">
        {/* Left/Start Split Panel: Dramatic Golden Lion Showcase */}
        <div className="lg:col-span-6 relative bg-[#080808] text-white p-6 sm:p-10 lg:p-14 flex flex-col justify-between overflow-hidden min-h-[300px] sm:min-h-[380px]">
          <img
            src={ASSETS.adminLionBanner}
            alt="CHILLROX Golden Lion"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-75 scale-105"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(155deg, rgba(8,8,8,0.92) 0%, rgba(16,14,10,0.72) 52%, rgba(8,8,8,0.96) 100%)',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 75% 22%, rgba(229,182,83,0.22), transparent 55%)',
            }}
          />

          {/* Top Lion Emblem */}
          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={ASSETS.logo}
                alt="CHILLROX Lion Crest"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-[#C69A45]/70 shadow-xl"
              />
              <div>
                <div className="font-display text-2xl font-extrabold tracking-widest gold-text-gradient">
                  CHILLROX
                </div>
                <div className="text-sm text-[#F4D48A]/90 font-medium">
                  {locale === 'ar' ? 'عالمك، بين يديك.' : 'Your World, Delivered.'}
                </div>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/65 border border-[#C69A45]/50 text-[#F4D48A] text-xs font-bold">
              <Crown className="w-4 h-4" />
              <span>{locale === 'ar' ? 'بوابة الإدارة' : 'STAFF PORTAL'}</span>
            </span>
          </div>

          {/* Center Dramatic Lion Statement */}
          <div className="relative z-10 my-10 space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C69A45]/15 border border-[#C69A45]/50 text-[#F4D48A] text-xs font-bold tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>
                {locale === 'ar'
                  ? 'دخول الموظفين والمديرين فقط — المتسوقون يطلبون بدون حساب'
                  : 'STAFF & ADMIN ACCESS ONLY · SHOPPERS BUY AS GUESTS'}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.15]">
              {locale === 'ar' ? (
                <>
                  تحكم كامل في <span className="gold-text-gradient">متجر تشيلروكس</span> بالصلاحيات الذكية.
                </>
              ) : (
                <>
                  Command <span className="gold-text-gradient">CHILLROX</span> with Precision & Authority.
                </>
              )}
            </h1>

            <p className="text-base text-[#DED8CC] leading-relaxed max-w-lg">
              {locale === 'ar'
                ? 'سجّل الدخول برقم التليفون وكلمة المرور لإدارة المنتجات، متابعة الطلبات، وتوزيع صلاحيات فريق العمل بأمان تام.'
                : 'Sign in with your verified staff phone number and password to publish luxury inventory, fulfill orders, and manage team permissions.'}
            </p>
          </div>

          {/* Bottom Security Highlights */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-6 border-t border-white/15">
            <div className="flex items-start gap-3 bg-black/50 backdrop-blur-xs rounded-2xl p-3.5 border border-white/10">
              <ShieldCheck className="w-5 h-5 text-[#E5B653] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-white">
                  {locale === 'ar' ? 'تشفير متقدم' : 'Role-Based Security'}
                </div>
                <div className="text-xs text-[#C7C0B4] mt-0.5">
                  {locale === 'ar'
                    ? 'صلاحيات مخصصة لكل موظف ومدير'
                    : 'Granular module access per staff role'}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-black/50 backdrop-blur-xs rounded-2xl p-3.5 border border-white/10">
              <Phone className="w-5 h-5 text-[#E5B653] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-white">
                  {locale === 'ar' ? 'رقم التليفون والباسورد' : 'Phone + Password Auth'}
                </div>
                <div className="text-xs text-[#C7C0B4] mt-0.5">
                  {locale === 'ar'
                    ? 'دخول فوري وسريع لفريق التشغيل'
                    : 'Fast verification for store operators'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right/End Split Panel: High-Craft Login & Create Account Form */}
        <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center bg-white">
          {staffUser ? (
            <div className="max-w-md mx-auto w-full text-center space-y-6">
              <div className="w-20 h-20 rounded-2xl gold-gradient flex items-center justify-center mx-auto shadow-lg">
                <UserCheck className="w-10 h-10 text-[#101010]" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#101010]">
                  {locale === 'ar' ? `مرحباً، ${staffUser.name}` : `Signed in as ${staffUser.name}`}
                </h2>
                <p className="text-base text-[#777777] mt-1.5 tabular-nums">
                  {staffUser.phone} · <span className="capitalize font-bold text-[#A47924]">{staffUser.role.replace('_', ' ')}</span>
                </p>
              </div>
              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'admin', section: 'dashboard' })}
                  className="w-full gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-base py-4 rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{locale === 'ar' ? 'الدخول إلى لوحة التحكم' : 'Open Admin Dashboard'}</span>
                  <DirArrow className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logoutStaff();
                    showToast(locale === 'ar' ? 'تم تسجيل الخروج' : 'Signed out', 'info');
                  }}
                  className="w-full border border-[#E8E3DA] bg-[#FAF9F6] hover:border-red-400 text-red-600 font-bold text-sm py-3.5 rounded-2xl cursor-pointer"
                >
                  {locale === 'ar' ? 'تسجيل الخروج أو تبديل الحساب' : 'Sign Out / Switch Staff Account'}
                </button>
              </div>
            </div>
          ) : (
              <div className="max-w-md mx-auto w-full space-y-7">
              {/* Mode Tabs */}
              <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-[#F7F6F2] border border-[#E8E3DA]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                  }}
                  className={`py-3 rounded-xl text-sm sm:text-base font-extrabold transition-all cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[#101010] text-[#F4D48A] shadow-md'
                      : 'text-[#666666] hover:text-[#101010]'
                  }`}
                >
                  {locale === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg(null);
                  }}
                  className={`py-3 rounded-xl text-sm sm:text-base font-extrabold transition-all cursor-pointer ${
                    mode === 'register'
                      ? 'gold-gradient text-[#101010] shadow-md'
                      : 'text-[#666666] hover:text-[#101010]'
                  }`}
                >
                  {locale === 'ar' ? 'إنشاء حساب جديد' : 'Create Account'}
                </button>
              </div>

              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
                  {mode === 'login'
                    ? locale === 'ar'
                      ? 'تسجيل الدخول'
                      : 'Sign In'
                    : locale === 'ar'
                      ? 'إنشاء حساب عميل جديد'
                      : 'Create Account'}
                </h2>
                <p className="text-sm sm:text-base text-[#777777] mt-1.5">
                  {mode === 'login'
                    ? locale === 'ar'
                      ? 'أدخل البريد الإلكتروني أو رقم التليفون وكلمة المرور للمتابعة'
                      : 'Enter your email or phone number and password to continue'
                    : locale === 'ar'
                      ? 'سجّل حسابك الآن لمتابعة طلباتك والتسوق بسهولة'
                      : 'Create your customer account to track orders and shop faster'}
                </p>
              </div>

              {errorMsg && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm font-semibold text-red-700">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label className="block text-sm font-bold text-[#101010] mb-1.5">
                      {locale === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                    </label>
                    <div className="relative">
                      <User className="w-5 h-5 text-[#C69A45] absolute start-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder={locale === 'ar' ? 'مثال: أحمد محمود' : 'e.g. Ahmed Mahmoud'}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full ps-12 pe-4 py-3.5 rounded-2xl border border-[#E8E3DA] bg-[#FAF9F6] text-base focus:outline-none focus:border-[#C69A45] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-bold text-[#101010] mb-1.5">
                    {mode === 'register'
                      ? locale === 'ar'
                        ? 'رقم التليفون'
                        : 'Phone Number'
                      : locale === 'ar'
                        ? 'البريد الإلكتروني أو رقم التليفون'
                        : 'Email or Phone Number'}
                  </label>
                  <div className="relative">
                    {mode === 'register' ? (
                      <Phone className="w-5 h-5 text-[#C69A45] absolute start-4 top-1/2 -translate-y-1/2" />
                    ) : (
                      <User className="w-5 h-5 text-[#C69A45] absolute start-4 top-1/2 -translate-y-1/2" />
                    )}
                    <input
                      type={mode === 'register' ? 'tel' : 'text'}
                      required
                      dir="ltr"
                      placeholder={mode === 'register' ? '+20 10 1234 5678' : 'admin@chillrox.com'}
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full ps-12 pe-4 py-3.5 rounded-2xl border border-[#E8E3DA] bg-[#FAF9F6] text-base tabular-nums focus:outline-none focus:border-[#C69A45] focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#101010] mb-1.5">
                    {locale === 'ar' ? 'كلمة المرور' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-[#C69A45] absolute start-4 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      placeholder={locale === 'ar' ? '6 أحرف على الأقل' : 'At least 6 characters'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full ps-12 pe-12 py-3.5 rounded-2xl border border-[#E8E3DA] bg-[#FAF9F6] text-base focus:outline-none focus:border-[#C69A45] focus:bg-white transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label="Toggle password visibility"
                      className="absolute end-4 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#101010] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-base py-4 rounded-2xl shadow-lg gold-border-glow flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer transition-transform active:scale-[0.99] mt-2"
                >
                  <span>
                    {submitting
                      ? locale === 'ar'
                        ? 'جاري التحقق...'
                        : 'Please wait...'
                      : mode === 'login'
                        ? locale === 'ar'
                          ? 'تسجيل الدخول'
                          : 'Sign In'
                        : locale === 'ar'
                          ? 'إنشاء الحساب'
                          : 'Create Account'}
                  </span>
                  <DirArrow className="w-5 h-5" />
                </button>
              </form>

              <div className="pt-4 border-t border-[#F0ECE4] flex flex-wrap items-center justify-between gap-2 text-sm">
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'home' })}
                  className="font-bold text-[#777777] hover:text-[#101010] cursor-pointer"
                >
                  {locale === 'ar' ? '← العودة إلى المتجر' : '← Back to Storefront'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'track' })}
                  className="font-bold text-[#A47924] hover:text-[#101010] cursor-pointer"
                >
                  {locale === 'ar' ? 'تتبع طلبات العملاء' : 'Track Customer Orders'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
