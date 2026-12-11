
"use client";

import { useMemo, useContext, useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { ArrowRight, Star, Bike, Navigation2, ShoppingBag, ArrowUp, ChevronLeft, Loader2, ShoppingBasket, Search, X } from 'lucide-react';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useCategories } from '@/hooks/useCategories';
import { AppContext } from '@/contexts/AppContext';
import { calculateDistance, calculateDeliveryFee, formatCurrency, cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function RestaurantReelsPage() {
  const context = useContext(AppContext);
  const { restaurants, isLoading } = useRestaurants();
  const { categories } = useCategories();
  const [activeCategoryId, setActiveCategoryId] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [shuffledSeed, setShuffledSeed] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  if (!context) return null;
  const { addresses, setActiveTab, setSelectedRestaurantId } = context;

  const activeAddress = addresses[0]; 

  // تصفير السكرول وتحديث البذرة العشوائية
  useEffect(() => {
    setShuffledSeed(Math.random());
    if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
    }
  }, [activeCategoryId]);

  const displayList = useMemo(() => {
    let list = [...restaurants];
    
    // 1. فلترة حسب القسم
    if (activeCategoryId !== 'all') {
        list = list.filter(r => r.categoryId === activeCategoryId);
    }

    // 2. فلترة حسب البحث
    if (searchTerm.trim() !== '') {
        list = list.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    
    // 3. الترتيب الذكي: المفتوح أولاً + عشوائي
    list = list.sort((a, b) => {
        if (a.isStoreOpen && !b.isStoreOpen) return -1;
        if (!a.isStoreOpen && b.isStoreOpen) return 1;
        // ترتيب عشوائي ثابت خلال الجلسة الواحدة
        return (a.id > b.id ? 1 : -1) * (shuffledSeed > 0.5 ? 1 : -1);
    });

    const enrichedList = list.map(r => {
      let distance = 0;
      let fee = 1000;
      if (activeAddress && activeAddress.latitude && r.latitude) {
        distance = calculateDistance(activeAddress.latitude, activeAddress.longitude!, r.latitude, r.longitude!);
        fee = calculateDeliveryFee(distance);
      }
      return { ...r, distance, fee };
    });

    // جعل القائمة لانهائية عبر تكرارها (فقط إذا لم يكن هناك بحث لضمان جودة البحث)
    if (enrichedList.length > 0 && searchTerm === '') {
        return [...enrichedList, ...enrichedList, ...enrichedList];
    }
    return enrichedList;
  }, [restaurants, activeAddress, activeCategoryId, searchTerm, shuffledSeed]);

  const handleStoreClick = (id: string) => {
    setSelectedRestaurantId(id);
    setActiveTab(10);
  };

  if (isLoading) return <div className="h-[100dvh] w-full flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary h-12 w-12"/></div>;

  return (
    <div className="h-[100dvh] w-full bg-background text-right relative overflow-hidden flex flex-col">
      <header className="absolute top-0 left-0 right-0 z-50 p-6 flex flex-col gap-4 bg-gradient-to-b from-background/95 via-background/60 to-transparent">
          <div className="flex justify-between items-center flex-row-reverse">
              <div className="flex items-center gap-3">
                  <div className="text-right">
                    <h1 className="text-xl font-black text-foreground italic leading-none">متاجر سبيد</h1>
                    <p className="text-[9px] font-black text-primary uppercase tracking-widest mt-1">استكشف وجباتك المفضلة</p>
                  </div>
                  <div className="p-3 bg-primary rounded-2xl shadow-xl"><ShoppingBag className="h-6 w-6 text-white"/></div>
              </div>
              <button onClick={() => setActiveTab(0)} className="p-3 bg-card/10 backdrop-blur-md rounded-2xl text-foreground active:scale-75 transition-all">
                  <ArrowRight className="h-6 w-6"/>
              </button>
          </div>

          <div className="relative group">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground opacity-40 group-focus-within:text-primary transition-colors" />
              <Input 
                placeholder="ابحث عن متجر محدد..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-14 rounded-2xl pr-12 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border-2 border-white/20 dark:border-slate-800/40 font-bold shadow-xl"
              />
              {searchTerm && (
                  <button onClick={() => setSearchTerm('')} className="absolute left-4 top-1/2 -translate-y-1/2 p-1 bg-muted rounded-full">
                      <X className="h-3 w-3" />
                  </button>
              )}
          </div>

          <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 px-1">
              <button 
                onClick={() => setActiveCategoryId('all')}
                className={cn("h-10 px-6 rounded-full font-black text-xs transition-all border-2 shrink-0", activeCategoryId === 'all' ? "bg-primary border-primary text-white" : "bg-card/40 backdrop-blur-sm border-white/20 text-foreground")}
              >
                  الكل
              </button>
              {categories.map((cat) => (
                  <button 
                    key={cat.id}
                    onClick={() => setActiveCategoryId(cat.id)}
                    className={cn(
                        "h-10 px-5 rounded-full font-black text-xs transition-all flex items-center gap-2 border-2 shrink-0", 
                        activeCategoryId === cat.id ? "bg-primary border-primary text-white" : "bg-card/40 backdrop-blur-sm border-white/20 text-foreground"
                    )}
                  >
                      <div className="relative h-6 w-6 overflow-hidden rounded-md">
                         {cat.image ? (
                             <Image src={cat.image} fill className="object-cover" alt="" unoptimized={true} />
                         ) : (
                             <ShoppingBasket className="h-full w-full opacity-30" />
                         )}
                      </div>
                      {cat.name}
                  </button>
              ))}
          </div>
      </header>

      <div 
        ref={scrollContainerRef}
        className="flex-1 w-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide -webkit-overflow-scrolling-touch h-full"
      >
          {displayList.length > 0 ? displayList.map((store, index) => {
              const category = categories.find(c => c.id === store.categoryId);
              const fallback = category?.fallbackImage || 'https://picsum.photos/seed/speed/800/1200';
              
              return (
              <div 
                key={`${store.id}-${index}`}
                className="h-[100dvh] w-full snap-start relative flex flex-col justify-end p-6 pb-32 overflow-hidden"
              >
                  <div className="absolute inset-0 z-0 bg-muted">
                      <Image 
                        src={store.image && store.image.length > 20 ? store.image : fallback} 
                        fill 
                        alt={store.name} 
                        className="object-cover" 
                        unoptimized={true} 
                        priority={index < 2}
                        loading={index < 2 ? "eager" : "lazy"}
                        onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = fallback;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/10" />
                  </div>

                  <div className="relative z-10 space-y-6 animate-in slide-in-from-bottom-8 duration-700">
                      <div className="flex items-center justify-between flex-row-reverse">
                          <div className="text-right">
                              <Badge className={cn("border-none font-black text-[10px] mb-2 px-4 h-7 rounded-full shadow-lg", store.isStoreOpen ? "bg-primary text-white" : "bg-red-600 text-white animate-pulse")}>
                                  {store.isStoreOpen ? "متجر موثوق ✅" : "مغلق حالياً ❌"}
                              </Badge>
                              <h2 className="text-4xl font-black text-foreground leading-none tracking-tighter drop-shadow-2xl">{store.name}</h2>
                              <div className="flex items-center gap-3 justify-end mt-3">
                                  <div className="flex items-center gap-1 text-amber-400">
                                      <Star className="h-4 w-4 fill-amber-400 drop-shadow-md" />
                                      <span className="text-sm font-black text-foreground">{store.rating}</span>
                                  </div>
                                  <span className="text-muted-foreground text-xs font-bold bg-card/60 px-3 py-1 rounded-full backdrop-blur-sm border">توصيل فائق السرعة ⚡</span>
                              </div>
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                           <div className="bg-card/80 backdrop-blur-xl p-5 rounded-[2.2rem] border shadow-2xl flex flex-col items-center gap-1 group active:scale-95 transition-all">
                                <div className="p-3 bg-primary/10 rounded-2xl shadow-inner"><Bike className="h-6 w-6 text-primary animate-bounce" /></div>
                                <span className="text-[10px] font-black text-muted-foreground uppercase mt-1">أجرة التوصيل</span>
                                <span className="text-2xl font-black text-primary tracking-tighter">{formatCurrency(store.fee)}</span>
                           </div>
                           <div className="bg-card/80 backdrop-blur-xl p-5 rounded-[2.2rem] border shadow-2xl flex flex-col items-center gap-1 group active:scale-95 transition-all">
                                <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl shadow-inner"><Navigation2 className="h-6 w-6 text-foreground" /></div>
                                <span className="text-[10px] font-black text-muted-foreground uppercase mt-1">المسافة</span>
                                <span className="text-2xl font-black text-foreground tracking-tighter">{store.distance.toFixed(1)} كم</span>
                           </div>
                      </div>

                      <div className="pt-2">
                        <Button 
                            onClick={() => handleStoreClick(store.id)}
                            className="w-full h-20 rounded-[2.5rem] bg-primary hover:bg-primary/90 text-white text-2xl font-black shadow-2xl shadow-primary/30 flex items-center justify-center gap-4 group border-4 border-white/10"
                        >
                            تصفح المنيو الآن
                            <ChevronLeft className="h-8 w-8 group-active:translate-x-[-10px] transition-transform" />
                        </Button>
                      </div>
                  </div>

                  {!store.isStoreOpen && (
                      <div className="absolute inset-0 z-20 bg-black/20 backdrop-blur-[2px] pointer-events-none flex items-center justify-center">
                          <div className="transform rotate-[-12deg] bg-red-600/90 text-white px-12 py-5 rounded-[2.5rem] border-4 border-white shadow-3xl">
                             <h3 className="text-4xl font-black italic">مغلق الآن</h3>
                             <p className="text-center font-bold text-sm mt-1 opacity-80">نعتذر عن استقبال الطلبات</p>
                          </div>
                      </div>
                  )}
              </div>
          )}) : (
              <div className="h-full w-full flex flex-col items-center justify-center text-muted-foreground gap-4">
                  <div className="p-10 bg-card rounded-full border-2 border-dashed">
                      <ShoppingBasket className="h-20 w-20" />
                  </div>
                  <p className="font-black text-xl">لم نجد متاجر تطابق بحثك</p>
              </div>
          )}
      </div>

      {searchTerm === '' && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1 opacity-40 animate-bounce pointer-events-none">
              <span className="text-[9px] font-black text-foreground uppercase tracking-[0.3em]">اسحب للأعلى</span>
              <ArrowUp className="h-4 w-4 text-foreground" />
          </div>
      )}
    </div>
  );
}
