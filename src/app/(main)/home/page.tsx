
"use client";

import { useRef, useContext, useMemo, useState, useEffect } from "react";
import Image from "next/image";
import Autoplay from "embla-carousel-autoplay";
import { 
  ChevronDown,
  Star,
  Flame,
  ShoppingBasket,
  Plus,
  User,
  Wallet,
  LogOut,
  Moon,
  Sun,
  LayoutGrid,
  CheckCircle2,
  Home as HomeIcon,
  Info,
  ArrowRightLeft,
  ShieldCheck
} from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AppContext } from "@/contexts/AppContext";
import { useBanners } from "@/hooks/useBanners";
import { useRestaurants } from "@/hooks/useRestaurants";
import { useCategories } from "@/hooks/useCategories";
import { useProducts } from "@/hooks/useProducts";
import { useOrders } from "@/hooks/useOrders";
import { ProductCard } from "@/components/ProductCard";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function HomePage() {
  const context = useContext(AppContext);
  const { banners, isLoading: bannersLoading } = useBanners();
  const { restaurants } = useRestaurants();
  const { categories } = useCategories();
  const { allOrders } = useOrders();
  const { products: allProducts } = useProducts(undefined, undefined, 50);

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [isAccountSheetOpen, setIsAccountSheetOpen] = useState(false);

  if (!context) return null;
  const { addresses, setActiveTab, setSelectedRestaurantId, user, logout, walletBalance, isDarkMode, toggleDarkMode } = context;

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      setSelectedAddressId(addresses[0].id);
    }
  }, [addresses, selectedAddressId]);

  const homeStores = useMemo(() => {
    return restaurants.slice(0, 3);
  }, [restaurants]);

  const mostSoldProducts = useMemo(() => {
      if (!allOrders.length || !allProducts.length) return [];
      const counts: {[key: string]: number} = {};
      const deliveredOrders = allOrders.filter(o => o.status === 'delivered');
      deliveredOrders.forEach(order => {
          order.items.forEach(item => {
              counts[item.product.id] = (counts[item.product.id] || 0) + item.quantity;
          });
      });
      return [...allProducts]
          .filter(p => counts[p.id] > 0)
          .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0))
          .slice(0, 8);
  }, [allOrders, allProducts]);

  const plugin = useRef(Autoplay({ delay: 4000, stopOnInteraction: false }));
  
  const handleStoreClick = (id: string) => {
    setSelectedRestaurantId(id);
    setActiveTab(10);
  };

  if (bannersLoading) return null;

  return (
    <div className="min-h-full bg-[#f8fafc] dark:bg-slate-950 pb-32 animate-in fade-in duration-700 text-right overflow-x-hidden">
      
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 px-4 py-4 rounded-b-[2.8rem] shadow-sm">
        <div className="flex justify-between items-center flex-row-reverse">
            <Sheet open={isAccountSheetOpen} onOpenChange={setIsAccountSheetOpen}>
                <SheetTrigger asChild>
                    <button className="flex items-center gap-3 group active:scale-95 transition-all">
                        <div className="text-right">
                            <h1 className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">حسابي</h1>
                            <div className="flex items-center gap-1">
                                <span className="text-lg font-black text-slate-800 dark:text-white">
                                    {user?.name || "دخول الحساب"}
                                </span>
                                <ChevronDown className="h-4 w-4 text-primary" />
                            </div>
                        </div>
                        <div className="p-3 bg-primary/10 rounded-2xl border-2 border-primary/5 shadow-inner">
                            <User className="h-6 w-6 text-primary" />
                        </div>
                    </button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[85vh] rounded-t-[3.5rem] p-0 border-none shadow-2xl bg-background overflow-hidden">
                    <div className="p-8 space-y-8 h-full flex flex-col text-right overflow-y-auto pb-20">
                        <SheetHeader className="text-right flex flex-row-reverse items-center justify-between space-y-0">
                            <div>
                                <SheetTitle className="text-3xl font-black italic">لوحة التحكم</SheetTitle>
                                <p className="text-muted-foreground font-bold text-sm">أهلاً بك، {user?.name || 'زبون سبيد'}</p>
                            </div>
                            <Button variant="outline" size="icon" onClick={toggleDarkMode} className="h-12 w-12 rounded-2xl">
                                {isDarkMode ? <Sun className="h-6 w-6 text-yellow-500" /> : <Moon className="h-6 w-6" />}
                            </Button>
                        </SheetHeader>

                        <button 
                            onClick={() => { setIsAccountSheetOpen(false); setActiveTab(12); }}
                            className="bg-primary p-6 rounded-[2.5rem] text-white flex justify-between items-center flex-row-reverse relative overflow-hidden shadow-2xl active:scale-95 transition-all"
                        >
                            <div className="absolute left-[-20px] top-[-20px] opacity-10"><Wallet className="h-32 w-32" /></div>
                            <div className="relative z-10">
                                <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">رصيد محفظتي (عرض التفاصيل)</p>
                                <div className="text-4xl font-black tracking-tighter">{formatCurrency(walletBalance)}</div>
                            </div>
                            <div className="p-4 bg-white/20 rounded-[1.5rem] backdrop-blur-md relative z-10"><ArrowRightLeft className="h-8 w-8 text-white" /></div>
                        </button>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between flex-row-reverse">
                                <h3 className="text-xl font-black">عناويني والمنطقة</h3>
                                <button onClick={() => { setIsAccountSheetOpen(false); setActiveTab(6); }} className="text-primary font-black text-xs flex items-center gap-1"><Plus className="h-4 w-4"/> إضافة جديد</button>
                            </div>
                            <ScrollArea className="max-h-[300px] pr-2">
                                <div className="space-y-3">
                                    {addresses.map((address) => (
                                        <button 
                                            key={address.id}
                                            onClick={() => { setSelectedAddressId(address.id); setIsAccountSheetOpen(false); }}
                                            className={cn(
                                                "w-full p-5 rounded-[2rem] border-2 transition-all flex items-center gap-4 text-right",
                                                selectedAddressId === address.id ? "border-primary bg-primary/5 shadow-md" : "border-slate-100 bg-white dark:bg-slate-900"
                                            )}
                                        >
                                            <div className={cn("p-4 rounded-2xl", selectedAddressId === address.id ? "bg-primary text-white" : "bg-slate-50 text-slate-400")}>
                                                <HomeIcon className="h-6 w-6" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-black text-lg flex items-center gap-2 justify-end">
                                                    {selectedAddressId === address.id && <CheckCircle2 className="h-4 w-4 text-primary animate-in zoom-in" />}
                                                    {address.name}
                                                </p>
                                                <p className="text-[10px] font-bold text-muted-foreground truncate">{address.deliveryZone} - {address.phone}</p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </ScrollArea>
                        </div>

                        <Separator className="opacity-10" />

                        <div className="grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => { setIsAccountSheetOpen(false); setActiveTab(7); }}
                                className="flex flex-col items-center justify-center gap-2 p-4 bg-card dark:bg-slate-800 border-2 rounded-[1.5rem] font-bold text-primary transition-all active:bg-primary active:text-white"
                            >
                                <Info className="h-8 w-8" />
                                الدعم الفني
                            </button>
                            <button 
                                onClick={() => { setIsAccountSheetOpen(false); setActiveTab(8); }}
                                className="flex flex-col items-center justify-center gap-2 p-4 bg-card dark:bg-slate-800 border-2 rounded-[1.5rem] font-bold text-muted-foreground transition-all active:bg-muted"
                            >
                                <ShieldCheck className="h-8 w-8" />
                                الخصوصية
                            </button>
                        </div>

                        <Button variant="ghost" className="h-14 rounded-2xl font-black gap-2 text-destructive hover:bg-destructive/5 mt-auto" onClick={logout}><LogOut className="h-5 w-5" /> تسجيل خروج</Button>
                    </div>
                </SheetContent>
            </Sheet>
            
            <div className="stamp-effect px-6 py-2 rounded-full transform -rotate-2">
                <h1 className="text-2xl font-black text-white italic tracking-tighter">SPEED</h1>
            </div>
        </div>
      </header>

      <div className="space-y-10 mt-2">
        <section className="px-4">
            <Carousel className="w-full" opts={{ loop: true, direction: 'rtl' }} plugins={[plugin.current]}>
                <CarouselContent>
                    {banners.map((banner, index) => (
                        <CarouselItem key={banner.id} className="basis-full px-1">
                            <div className="relative aspect-[21/10] w-full overflow-hidden rounded-[2.8rem] shadow-2xl border-4 border-white dark:border-slate-800">
                                <Image src={banner.image} fill alt="" className="object-cover" unoptimized={true} priority={index === 0} onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.src = 'https://picsum.photos/seed/banner/800/400';
                                }} />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </section>

        <section className="px-0">
            <div className="flex items-center justify-between mb-5 px-4 flex-row-reverse">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">التصنيفات</h2>
            </div>
            {/* شبكة ثابتة تملأ عرض الشاشة بالكامل بدون فراغات جانبية */}
            <div className="grid grid-cols-3 gap-0 w-full">
                {categories.map((category) => {
                    return (
                        <button key={category.id} onClick={() => { context.setActiveTab(2); }} className="flex flex-col items-center gap-1 group w-full p-1.5">
                            <div className="aspect-square w-full rounded-[1.8rem] flex items-center justify-center shadow-[2px_4px_12px_rgba(0,0,0,0.08)] bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 text-primary group-active:scale-90 transition-all relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50" />
                                {category.image ? (
                                    <div className="relative w-full h-full p-2.5">
                                         <Image src={category.image} fill className="object-contain relative z-10 drop-shadow-md" alt="" unoptimized={true} />
                                    </div>
                                ) : (
                                    <ShoppingBasket className="h-8 w-8 relative z-10 drop-shadow-md" />
                                )}
                            </div>
                            <span className="text-[10px] font-black text-slate-600 dark:text-slate-400 mt-0.5">{category.name}</span>
                        </button>
                    )
                })}
            </div>
        </section>

        <section className="space-y-6 px-4">
            <div className="flex items-center justify-between px-1 flex-row-reverse">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">المتاجر المختارة</h2>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                {homeStores.map((store) => {
                    const isPharmacy = categories.find(c => c.id === store.categoryId)?.name.includes('صيدلية');
                    const fallback = isPharmacy ? 'https://picsum.photos/seed/pharma/400/400' : 'https://picsum.photos/seed/food/400/400';
                    return (
                    <div 
                        key={store.id} 
                        onClick={() => handleStoreClick(store.id)}
                        className="w-full bg-white dark:bg-slate-900 rounded-[2.5rem] p-4 shadow-xl border-2 border-white dark:border-slate-800 relative group active:scale-[0.98] transition-all overflow-hidden"
                    >
                        <div className="relative aspect-square w-full overflow-hidden rounded-[2rem] mb-3 shadow-inner">
                            <Image 
                                src={store.image && store.image.length > 20 ? store.image : fallback} 
                                alt={store.name} 
                                fill 
                                className="object-cover transition-transform group-hover:scale-110 duration-1000" 
                                unoptimized={true} 
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.src = fallback;
                                }} 
                            />
                            {!store.isStoreOpen && <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center"><Badge variant="destructive" className="font-black text-[10px]">مغلق</Badge></div>}
                        </div>
                        <div className="text-right px-1">
                            <h3 className="font-black text-sm text-slate-800 dark:text-white truncate leading-tight">{store.name}</h3>
                            <div className="flex items-center gap-1 justify-end mt-1 opacity-60">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                <span className="text-[10px] font-black">{store.rating}</span>
                            </div>
                        </div>
                    </div>
                )})}
                
                <button 
                    onClick={() => setActiveTab(11)}
                    className="w-full aspect-square bg-primary rounded-[2.5rem] p-6 shadow-2xl flex flex-col items-center justify-center gap-3 active:scale-95 transition-all text-white relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10" />
                    <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-md shadow-inner border border-white/20">
                        <LayoutGrid className="h-10 w-10 text-white drop-shadow-lg" />
                    </div>
                    <span className="font-black text-xl italic tracking-tighter">عرض الكل</span>
                    <p className="text-[10px] font-bold opacity-70">استكشف المتاجر</p>
                </button>
            </div>
        </section>

        {mostSoldProducts.length > 0 && (
            <section className="space-y-6 px-4">
                <div className="flex items-center justify-between px-1 flex-row-reverse">
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
                        الأكثر طلباً <Flame className="h-6 w-6 text-orange-600 animate-pulse" />
                    </h2>
                    <button onClick={() => setActiveTab(2)} className="text-primary font-black text-xs">قائمة الوجبات</button>
                </div>
                <div className="grid grid-cols-2 gap-5 px-1">
                    {mostSoldProducts.map((product) => (
                        <div key={`sold-prod-${product.id}`} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
            </section>
        )}
      </div>
    </div>
  );
}
