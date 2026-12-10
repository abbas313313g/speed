
"use client";

import { useState, useEffect, useContext } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { useAppSettings } from '@/hooks/useAppSettings';
import { HardHat, AlertCircle, MapPin, Loader2, CheckCircle2, Languages, LogIn, UserPlus, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { isLocationInAllowedZones } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { AppContext } from '@/contexts/AppContext';

import HomePage from './home/page';
import ProductsPage from './products/page';
import CartPage from './cart/page';
import OrdersPage from './orders/page';
import SupportPage from './support/page';
import PrivacyPolicyPage from './privacy-policy/page';
import ProductDetailPage from './products/[id]/page';
import RestaurantProductsPage from './restaurants/[id]/page';
import AddAddressPage from './account/add-address/page';
import RestaurantReelsPage from './restaurants-reels/page';
import WalletPage from './wallet/page';

export default function MainAppLayout() {
  const context = useContext(AppContext);
  const { settings } = useAppSettings();
  const { toast } = useToast();
  
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'start'>('login');
  const [isBlocked, setIsBlocked] = useState(false);
  const [newAddr, setNewAddr] = useState({ name: '', details: '', lat: 0, lng: 0 });
  const [islocLoading, setIslocLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  
  const [authData, setAuthData] = useState({ name: '', phone: '', password: '' });
  const [isAuthProcessing, setIsAuthProcessing] = useState(false);
  const [lang, setLang] = useState<'ar' | 'en'>('ar');

  const [visitedTabs, setVisitedTabs] = useState<Set<number>>(() => new Set([0]));

  if (!context) return null;
  const { activeTab, register, login, guestLogin, isMainDataReady, addAddress, userId, user, showAddressSheet, setShowAddressSheet, setActiveTab } = context;

  const t = {
    ar: {
      welcome: "مرحباً بك في سبيد!",
      sub: "أسرع خدمة توصيل في بابل بانتظارك",
      create: "إنشاء حساب جديد",
      login: "تسجيل الدخول",
      guest: "تصفح كضيف فقط",
      fullName: "الاسم الكامل",
      phone: "رقم الهاتف",
      password: "كلمة المرور",
      confirm: "تأكيد وإنشاء الحساب",
      confirmLogin: "تسجيل الدخول",
      back: "رجوع",
      placeholderName: "اكتب اسمك...",
      placeholderPhone: "07XXXXXXXX",
      placeholderPass: "••••••••",
      wait: "جاري المعالجة...",
      locationTitle: "أين أنت الآن؟",
      locationSub: "نحتاج لموقعك لضمان سرعة التوصيل",
      locationLabel: "تسمية الموقع (مثلاً: منزلي)",
      locationGPS: "موقع التوصيل (GPS)",
      locationBtn: "اضغط لتحديد موقعك بدقة",
      locationConfirm: "تأكيد العنوان والمتابعة",
      locationSuccess: "تم تحديد الموقع ✅",
      privacyNotice: "بمجرد حفظ العنوان، فأنت توافق على",
      privacyLink: "سياسة الخصوصية"
    },
    en: {
      welcome: "Welcome to SPEED!",
      sub: "Fastest delivery in Babylon awaits you",
      create: "Create New Account",
      login: "Log In",
      guest: "Browse as Guest",
      fullName: "Full Name",
      phone: "Phone Number",
      password: "Password",
      confirm: "Confirm & Register",
      confirmLogin: "Log In Now",
      back: "Back",
      placeholderName: "Enter your name...",
      placeholderPhone: "07XXXXXXXX",
      placeholderPass: "••••••••",
      wait: "Processing...",
      locationTitle: "Where are you?",
      locationSub: "We need your location for fast delivery",
      locationLabel: "Location Label (e.g. Home)",
      locationGPS: "Delivery Location (GPS)",
      locationBtn: "Click to pinpoint location",
      locationConfirm: "Confirm Address & Continue",
      locationSuccess: "Location pinned ✅",
      privacyNotice: "By saving, you agree to our",
      privacyLink: "Privacy Policy"
    }
  }[lang];

  useEffect(() => {
    setVisitedTabs(prev => {
        if (prev.has(activeTab)) return prev;
        const next = new Set(prev);
        next.add(activeTab);
        return next;
    });
  }, [activeTab]);

  useEffect(() => {
    if (isMainDataReady) setShowSplash(false);
  }, [isMainDataReady]);

  useEffect(() => {
    if (!showSplash && !settings?.isMaintenanceMode) {
      setShowAuthPrompt(!userId);
      if (!userId) setAuthMode('start');
    }
  }, [showSplash, settings?.isMaintenanceMode, userId]);

  const handleRegister = async () => {
    if (!authData.name || !authData.phone || !authData.password) {
        toast({ title: lang === 'ar' ? "يرجى ملء جميع الحقول" : "Please fill all fields", variant: "destructive" });
        return;
    }
    setIsAuthProcessing(true);
    const success = await register(authData.name, authData.phone, authData.password);
    if (success) setShowAuthPrompt(false);
    setIsAuthProcessing(false);
  };

  const handleLogin = async () => {
    if (!authData.phone || !authData.password) {
        toast({ title: lang === 'ar' ? "يرجى ملء جميع الحقول" : "Please fill all fields", variant: "destructive" });
        return;
    }
    setIsAuthProcessing(true);
    const success = await login(authData.phone, authData.password);
    if (success) setShowAuthPrompt(false);
    setIsAuthProcessing(false);
  };

  const handleGuest = () => {
    guestLogin();
    setShowAuthPrompt(false);
  };

  const handleGetLocation = () => {
    setIslocLoading(true);
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                if (!isLocationInAllowedZones(latitude, longitude)) {
                    setIsBlocked(true);
                    setShowAddressSheet(false);
                } else {
                    setNewAddr(prev => ({ ...prev, lat: latitude, lng: longitude }));
                    toast({ title: "تم تثبيت موقعك بدقة عالية 🛰️" });
                }
                setIslocLoading(false);
            },
            () => { toast({ title: "يرجى تفعيل GPS", variant: "destructive" }); setIslocLoading(false); },
            { enableHighAccuracy: true, timeout: 15000 }
        );
    }
  };

  const handleSaveAddress = async () => {
    if (!userId || userId === 'guest_user') {
        setShowAddressSheet(false);
        setShowAuthPrompt(true);
        setAuthMode('start');
        toast({ title: "يجب تسجيل حساب للطلب", variant: "destructive" });
        return;
    }
    if (!newAddr.name || newAddr.lat === 0) {
        toast({ title: "يرجى إكمال البيانات وتحديد الموقع", variant: "destructive" });
        return;
    }
    setIsSaving(true);
    try {
        await addAddress({ 
            name: newAddr.name,
            details: newAddr.details,
            latitude: newAddr.lat, 
            longitude: newAddr.lng, 
            deliveryZone: "عام", 
            branchId: "main" 
        } as any);
        setShowAddressSheet(false);
        toast({ title: "تم تثبيت عنوانك بنجاح! 🎉" });
    } catch (e) { toast({ title: "خطأ سحابي", variant: "destructive" }); } finally { setIsSaving(false); }
  };

  const content = (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <main className="flex-1 relative z-0 overflow-hidden">
        <div className="spa-stack-container" style={{ transform: `translateX(${activeTab * 100}%)` }}>
          <div className="spa-page-view"><HomePage /></div>
          <div className="spa-page-view"><div className="p-8 text-center opacity-40">تم دمج هذه الصفحة.</div></div>
          <div className="spa-page-view">{visitedTabs.has(2) ? <ProductsPage /> : null}</div>
          <div className="spa-page-view">{visitedTabs.has(3) ? <CartPage /> : null}</div>
          <div className="spa-page-view">{visitedTabs.has(4) ? <OrdersPage /> : null}</div>
          <div className="spa-page-view"><div className="p-8 text-center opacity-40">تم دمج هذه الصفحة.</div></div>
          <div className="spa-page-view">{visitedTabs.has(6) ? <AddAddressPage /> : null}</div>
          <div className="spa-page-view">{visitedTabs.has(7) ? <SupportPage /> : null}</div>
          <div className="spa-page-view">{visitedTabs.has(8) ? <PrivacyPolicyPage /> : null}</div>
          <div className="spa-page-view">{visitedTabs.has(9) ? <ProductDetailPage /> : null}</div>
          <div className="spa-page-view">{visitedTabs.has(10) ? <RestaurantProductsPage /> : null}</div>
          <div className="spa-page-view">{visitedTabs.has(11) ? <RestaurantReelsPage /> : null}</div>
          <div className="spa-page-view">{visitedTabs.has(12) ? <WalletPage /> : null}</div>
        </div>
      </main>
      <BottomNav />
    </div>
  );

  return (
    <div className="h-[100dvh] w-full bg-background flex flex-col relative overflow-hidden" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        {showSplash && (
            <div className="fixed inset-0 flex flex-col items-center justify-center bg-white z-[100]">
                <div className="p-8 rounded-[2.5rem] stamp-effect flex flex-col items-center justify-center">
                    <h1 className="text-4xl font-black text-white italic tracking-tighter">SPEED SHOP</h1>
                </div>
                <Loader2 className="h-6 w-6 animate-spin text-primary mt-8" />
            </div>
        )}

        {isBlocked ? (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-white">
              <AlertCircle className="h-20 w-20 text-destructive mb-6" />
              <h1 className="text-3xl font-black mb-4">نعتذر منك جداً</h1>
              <p className="text-muted-foreground font-bold">خدمتنا حالياً غير متوفرة في منطقتك.</p>
            </div>
        ) : settings?.isMaintenanceMode ? (
            <div className="flex h-full w-full flex-col items-center justify-center p-10 text-center bg-background">
                <HardHat className="h-20 w-20 text-primary mb-6 animate-bounce"/>
                <h1 className="text-2xl font-black mb-4">التطبيق في صيانة</h1>
                <p className="text-muted-foreground font-bold">{settings.maintenanceMessage || 'سنعود قريباً!'}</p>
            </div>
        ) : content}

        <Sheet open={showAuthPrompt} onOpenChange={() => {}}>
            <SheetContent side="bottom" className="h-full sm:h-[85vh] p-0 bg-background rounded-t-[3.5rem] border-none shadow-2xl">
                <div className={`p-8 space-y-8 h-full overflow-y-auto pb-20 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                    <div className="flex items-center justify-between">
                         <div className="p-4 bg-primary/10 rounded-[1.5rem]"><LogIn className="h-8 w-8 text-primary animate-pulse" /></div>
                         <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="h-10 px-4 bg-muted/40 rounded-xl font-black text-xs gap-2 flex items-center border">
                            <Languages className="h-4 w-4" /> {lang === 'ar' ? 'EN' : 'العربية'}
                         </button>
                    </div>
                    <SheetTitle className="text-3xl font-black mt-4">{t.welcome}</SheetTitle>
                    <p className="text-muted-foreground font-bold text-sm">{t.sub}</p>

                    {authMode === 'start' && (
                        <div className="space-y-6 pt-10">
                            <Button onClick={() => setAuthMode('register')} className="w-full h-20 rounded-[2rem] text-2xl font-black gap-3 shadow-xl"><UserPlus className="h-7 w-7"/> {t.create}</Button>
                            <Button onClick={() => setAuthMode('login')} variant="outline" className="w-full h-20 rounded-[2rem] text-2xl font-black gap-3 border-2"><LogIn className="h-7 w-7"/> {t.login}</Button>
                            <Button onClick={handleGuest} variant="ghost" className="w-full h-14 rounded-2xl text-lg font-bold text-muted-foreground">{t.guest}</Button>
                        </div>
                    )}

                    {authMode === 'register' && (
                        <div className="space-y-5">
                             <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase text-slate-400">{t.fullName}</label>
                                <Input value={authData.name} onChange={(e)=>setAuthData({...authData, name: e.target.value})} placeholder={t.placeholderName} className="h-14 rounded-2xl bg-muted/30 border-none font-bold" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase text-slate-400">{t.phone}</label>
                                <Input value={authData.phone} onChange={(e)=>setAuthData({...authData, phone: e.target.value})} placeholder={t.placeholderPhone} type="tel" className="h-14 rounded-2xl bg-muted/30 border-none text-center font-black tracking-widest" dir="ltr" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase text-slate-400">{t.password}</label>
                                <Input value={authData.password} onChange={(e)=>setAuthData({...authData, password: e.target.value})} placeholder={t.placeholderPass} type="password" className="h-14 rounded-2xl bg-muted/30 border-none text-center font-black" dir="ltr" />
                            </div>
                            <Button onClick={handleRegister} className="w-full h-20 rounded-[2.5rem] text-2xl font-black mt-4 shadow-xl" disabled={isAuthProcessing}>
                                {isAuthProcessing ? <Loader2 className="animate-spin h-7 w-7"/> : t.confirm}
                            </Button>
                            <Button onClick={() => setAuthMode('start')} variant="ghost" className="w-full text-muted-foreground font-bold">{t.back}</Button>
                        </div>
                    )}

                    {authMode === 'login' && (
                        <div className="space-y-5">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase text-slate-400">{t.phone}</label>
                                <Input value={authData.phone} onChange={(e)=>setAuthData({...authData, phone: e.target.value})} placeholder={t.placeholderPhone} type="tel" className="h-14 rounded-2xl bg-muted/30 border-none text-center font-black tracking-widest" dir="ltr" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase text-slate-400">{t.password}</label>
                                <Input value={authData.password} onChange={(e)=>setAuthData({...authData, password: e.target.value})} placeholder={t.placeholderPass} type="password" className="h-14 rounded-2xl bg-muted/30 border-none text-center font-black" dir="ltr" />
                            </div>
                            <Button onClick={handleLogin} className="w-full h-20 rounded-[2.5rem] text-2xl font-black mt-4 shadow-xl" disabled={isAuthProcessing}>
                                {isAuthProcessing ? <Loader2 className="animate-spin h-7 w-7"/> : t.confirmLogin}
                            </Button>
                            <Button onClick={() => setAuthMode('start')} variant="ghost" className="w-full text-muted-foreground font-bold">{t.back}</Button>
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>

        <Sheet open={showAddressSheet} onOpenChange={setShowAddressSheet}>
            <SheetContent side="bottom" className="h-full sm:h-[85vh] p-0 bg-background rounded-t-[3.5rem] border-none shadow-2xl">
                <div className={`p-8 space-y-8 h-full overflow-y-auto pb-20 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                    <div className="flex items-center gap-4 py-4 flex-row-reverse">
                        <div className="p-4 bg-primary/10 rounded-[1.5rem]"><MapPin className="h-8 w-8 text-primary animate-pulse" /></div>
                        <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
                            <SheetTitle className="text-3xl font-black">{t.locationTitle}</SheetTitle>
                            <p className="text-muted-foreground font-bold text-sm">{t.locationSub}</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase text-slate-400">{t.locationLabel}</label>
                                <Input value={newAddr.name} onChange={(e)=>setNewAddr({...newAddr, name: e.target.value})} placeholder={lang === 'ar' ? "المنزل، العمل..." : "Home, Work..."} className="h-14 rounded-2xl bg-muted/30 border-none font-bold" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1 justify-end">{t.phone} <ShieldCheck className="h-2 w-2"/></label>
                                <div className="h-14 rounded-2xl bg-slate-100 border-2 border-dashed flex items-center justify-center text-xl font-black tracking-widest text-slate-400" dir="ltr">
                                    {user?.phone || '---'}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase text-slate-400">{t.locationGPS}</label>
                             <button onClick={handleGetLocation} className={`w-full py-10 flex flex-col items-center gap-3 border-4 border-dashed rounded-[3rem] transition-all ${newAddr.lat !== 0 ? 'border-green-500 bg-green-50' : 'border-primary/20 bg-card hover:bg-primary/5'}`}>
                                {islocLoading ? <Loader2 className="animate-spin h-10 w-10 text-primary" /> : newAddr.lat !== 0 ? <CheckCircle2 className="h-10 w-10 text-green-500" /> : <MapPin className="h-10 w-10 text-primary" />}
                                <span className="font-black">{newAddr.lat !== 0 ? t.locationSuccess : t.locationBtn}</span>
                             </button>
                        </div>

                        <Button onClick={handleSaveAddress} className="w-full h-20 rounded-[2.5rem] text-2xl font-black shadow-2xl" disabled={isSaving || newAddr.lat === 0 || !newAddr.name}>
                            {isSaving ? t.wait : t.locationConfirm}
                        </Button>

                        <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-muted-foreground px-6 leading-relaxed">
                            <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                            <p>{t.privacyNotice} <button type="button" onClick={() => setActiveTab(8)} className="text-primary border-b border-primary/20">{t.privacyLink}</button>.</p>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    </div>
  );
}
