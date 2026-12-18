"use client";

import { useMemo, useContext, useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { ArrowRight, Star, Bike, Navigation2, ShoppingBag, ArrowUp, ChevronLeft, Loader2, ShoppingBasket, Search, X, Ban } from 'lucide-react';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useCategories } from '@/hooks/useCategories';
import { AppContext } from '@/contexts/AppContext';
import { calculateDistance, calculateDeliveryFee, formatCurrency, cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function RestaurantReelsPage() {
  const context = useContext(AppContext);
  const { restaurants, isLoading: restaurantsLoading } = useRestaurants();
  const { categories, isLoading: categoriesLoading } = useCategories();
  const [activeCategoryId, setActiveCategoryId] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [shuffledSeed, setShuffledSeed] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  if (!context) return null;
  const { addresses, setActiveTab, setSelectedRestaurantId } = context;

  const activeAddress = addresses[0]; 

  useEffect(() => {
    setShuffledSeed(Math.random());
    if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
    }
  }, [activeCategoryId]);

  const displayList = useMemo(() => {
    let list = [...restaurants];
    
    if (activeCategoryId !== 'all') {
        list = list.filter(r => r.categoryId === activeCategoryId);
    }

    if (searchTerm.trim() !== '') {
        list = list.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    
    // الترتيب الذكي: المفتوح أولاً ثم عشوائي
    list = list.sort((a, b) => {
        if (a.isStoreOpen && !b.isStoreOpen) return -1;
        if (!a.isStoreOpen && b.isStoreOpen) return 1;
        return (a.id > b.id ? 1 : -1) * (shuffledSeed > 0.5 ? 1 : -1);
    });

    return list.map(r => {
      let distance = 0;
      let fee = 1000;
      if (activeAddress && activeAddress.latitude && r.latitude) {
        distance = calculateDistance(activeAddress.latitude, activeAddress.longitude!, r.latitude, r.longitude!);
        fee = calculateDeliveryFee(distance);
      }
      return { ...r, distance, fee };
    });
  }, [restaurants, activeAddress, activeCategoryId, searchTerm, shuffledSeed]);

  const handleStoreClick = (id: string, isOpen: boolean) => {
    if (!isOpen) return;
    setSelectedRestaurantId(id);
    setActiveTab(10);
  };

  const isLoading = restaurantsLoading || categoriesLoading;

  if (isLoading) return <div className="h-[100dvh] w-full flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary h-12 w-12"/></div>;

  return (
    <div className="h-[100dvh] w-full bg-background text-right relative overflow-hidden flex flex-col">
      <header className="absolute top-0 left-0 right-0 z-50 p-4 flex flex-col gap-3 bg-gradient-to-b from-background via-background/60 to-transparent">
          <div className="flex justify-between items-center flex-row-reverse">
              <div className="flex items-center gap-2">
                  <div className="text-right">
                    <h1 className="text-lg font-black text-foreground italic leading-none">متاجر سبيد</h1>
                    <p className="text-[8px] font-black text-primary uppercase tracking-widest mt-1">استكشف وجباتك المفضلة</p>
                  </div>
                  <div className="p-2 bg-primary rounded-xl shadow-xl"><ShoppingBag className="h-5 w-5 text-white"/></div>
              </div>
              <button onClick={() => setActiveTab(0)} className="p-2 bg-card/10 backdrop-blur-md rounded-xl text-foreground active:scale-75 transition-all">
                  <ArrowRight className="h-5 w-5"/>
              </button>
          </div>

          <div className="relative group">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground opacity-40 group-focus-within:text-primary transition-colors" />
              <Input 
                placeholder="ابحث عن متجر محدد..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-11 rounded-xl pr-10 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border-2 border-white/20 dark:border-slate-800/40 font-bold shadow-sm"
              />
          </div>

          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
              <button 
                onClick={() => setActiveCategoryId('all')}
                className={cn("h-8 px-4 rounded-full font-black text-[10px] transition-all border-2 shrink-0", activeCategoryId === 'all' ? "bg-primary border-primary text-white" : "bg-card/40 backdrop-blur-sm border-white/20 text-foreground")}
              >
                  الكل
              </button>
              {categories.map((cat) => (
                  <button 
                    key={cat.id}
                    onClick={() => setActiveCategoryId(cat.id)}
                    className={cn(
                        "h-8 px-4 rounded-full font-black text-[10px] transition-all flex items-center gap-2 border-2 shrink-0", 
                        activeCategoryId === cat.id ? "bg-primary border-primary text-white" : "bg-card/40 backdrop-blur-sm border-white/20 text-foreground"
                    )}
                  >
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
              const fallback = category?.fallbackImage || 'https://placehold.co/600x600/00b358/white?text=Speed+Shop';
              const mainImage = (store.image && store.image.length > 20) ? store.image : fallback;
              
              return (
              <div 
                key={`${store.id}-${index}`}
                className="h-[100dvh] w-full snap-start relative flex flex-col justify-end p-6 pb-28 overflow-hidden"
              >
                  <div className="absolute inset-0 z-0 bg-muted">
                      <Image 
                        src={mainImage} 
                        fill 
                        alt={store.name} 
                        className={cn("object-cover transition-all duration-700", !store.isStoreOpen && "grayscale-[0.8] blur-[2px]")} 
                        unoptimized={true} 
                        priority={index < 2}
                        decoding="async"
                        onError={(e) => {
                            // تبديل صامت وفوري للصورة البديلة للقسم في حال تعذر تحميل الأصلية
                            const target = e.target as HTMLImageElement;
                            if (target.src !== fallback) {
                                target.src = fallback;
                            }
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/5" />
                      {!store.isStoreOpen && <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10"><div className="bg-red-600/90 text-white px-8 py-3 rounded-full font-black text-2xl border-4 border-white shadow-2xl rotate-[-10deg]">مغلق حالياً ❌</div></div>}
                  </div>

                  <div className="relative z-10 space-y-4 animate-in slide-in-from-bottom-8 duration-700">
                      <div className="text-right">
                          <h2 className="text-4xl font-black text-foreground leading-none tracking-tighter drop-shadow-2xl">{store.name}</h2>
                          <div className="flex items-center gap-2 justify-end mt-2">
                              <div className="flex items-center gap-1 text-amber-400 bg-black/40 px-2.5 py-1 rounded-full backdrop-blur-xl border border-white/10">
                                  <Star className="h-3 w-3 fill-amber-400" />
                                  <span className="text-xs font-black text-white">{store.rating}</span>
                              </div>
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                           <div className="bg-white/10 dark:bg-slate-900/40 backdrop-blur-2xl p-4 rounded-[1.8rem] border border-white/20 shadow-2xl flex flex-col items-center gap-0.5">
                                <Bike className="h-5 w-5 text-white/80" />
                                <span className="text-[8px] font-black text-white/60 uppercase">التوصيل</span>
                                <span className="text-lg font-black text-white tracking-tighter">{formatCurrency(store.fee)}</span>
                           </div>
                           <div className="bg-white/10 dark:bg-slate-900/40 backdrop-blur-2xl p-4 rounded-[1.8rem] border border-white/20 shadow-2xl flex flex-col items-center gap-0.5">
                                <Navigation2 className="h-5 w-5 text-white/80" />
                                <span className="text-[8px] font-black text-white/60 uppercase">المسافة</span>
                                <span className="text-lg font-black text-white tracking-tighter">{store.distance.toFixed(1)} كم</span>
                           </div>
                      </div>

                      <Button 
                        onClick={() => handleStoreClick(store.id, store.isStoreOpen!)}
                        disabled={!store.isStoreOpen}
                        className={cn(
                            "w-full h-16 rounded-[2rem] text-xl font-black shadow-3xl flex items-center justify-center gap-3 transition-all",
                            store.isStoreOpen ? "bg-primary hover:bg-primary/90 text-white border-4 border-white/20" : "bg-slate-800 text-slate-500 border-none opacity-50"
                        )}
                      >
                        {store.isStoreOpen ? (
                            <>تصفح المنيو <ChevronLeft className="h-6 w-6" /></>
                        ) : (
                            <><Ban className="h-5 w-5" /> المتجر غير متاح</>
                        )}
                      </Button>
                  </div>
              </div>
          )}) : (
              <div className="h-full w-full flex flex-col items-center justify-center text-muted-foreground gap-4">
                  <div className="p-10 bg-card rounded-full border-2 border-dashed">
                      <ShoppingBasket className="h-16 w-16" />
                  </div>
                  <p className="font-black text-lg">لم نجد متاجر تطابق بحثك</p>
              </div>
          )}
      </div>

      {searchTerm === '' && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1 opacity-40 animate-bounce pointer-events-none">
              <span className="text-[8px] font-black text-foreground uppercase tracking-[0.2em]">اسحب</span>
              <ArrowUp className="h-3 w-3 text-foreground" />
          </div>
      )}
    </div>
  );
}
