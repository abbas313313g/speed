
"use client";

import { useMemo, useContext, useState, useEffect, useRef } from 'react';
import { ProductCard } from '@/components/ProductCard';
import Image from 'next/image';
import { ArrowRight, Clock, Search, LayoutGrid, PackageOpen, Loader2 } from 'lucide-react';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useProducts } from '@/hooks/useProducts';
import { Badge } from '@/components/ui/badge';
import { AppContext } from '@/contexts/AppContext';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export default function RestaurantProductsPage() {
  const context = useContext(AppContext);
  const { restaurants, isLoading: restaurantsLoading } = useRestaurants();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSection, setActiveSection] = useState('all');
  const [currentLimit, setCurrentLimit] = useState(12);

  if (!context) return null;
  const { selectedRestaurantId, setActiveTab } = context;

  const { products, isLoading: productsLoading, hasMore } = useProducts(undefined, selectedRestaurantId || undefined, currentLimit, undefined, searchTerm);

  const restaurant = useMemo(() => restaurants.find(r => r.id === selectedRestaurantId), [selectedRestaurantId, restaurants]);
  
  const restaurantProducts = useMemo(() => {
      if (!selectedRestaurantId) return [];
      let list = products.filter(p => p.restaurantId === selectedRestaurantId && (p.isActive ?? true));
      if (activeSection !== 'all') {
          list = list.filter(p => p.storeSectionId === activeSection);
      }
      return list;
  }, [products, activeSection, selectedRestaurantId]);
  
  const isWaitingForData = !selectedRestaurantId || restaurantsLoading || (products.length === 0 && productsLoading && !searchTerm);

  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasMore || productsLoading) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          setCurrentLimit(prev => prev + 12);
        }
      },
      { threshold: 0.1, rootMargin: '200px' }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasMore, productsLoading]);

  if (isWaitingForData) {
    return (
        <div className="p-4 space-y-6 bg-background h-full overflow-hidden text-right">
            <header className="flex items-center gap-4 py-2">
                <Skeleton className="h-12 w-12 rounded-2xl" />
                <Skeleton className="h-8 w-1/2 rounded-xl" />
            </header>
            <div className="grid grid-cols-2 gap-4">
                {[1,2,3,4,5,6].map(i => (
                    <div key={i} className="space-y-3">
                        <Skeleton className="aspect-square w-full rounded-[2rem]" />
                        <Skeleton className="h-4 w-3/4 mr-auto rounded-md" />
                        <Skeleton className="h-4 w-1/2 mr-auto rounded-md" />
                    </div>
                ))}
            </div>
        </div>
    );
  }

  if (!restaurant) {
      return (
          <div className="flex flex-col items-center justify-center h-full p-10 text-center">
              <p className="font-black text-muted-foreground">عذراً، لم نجد المتجر.</p>
              <button onClick={() => setActiveTab(1)} className="mt-4 px-6 py-3 bg-primary text-white rounded-2xl font-black">العودة للمتاجر</button>
          </div>
      );
  }

  return (
    <div className="p-4 space-y-6 bg-background h-full overflow-y-auto pb-40 text-right animate-in fade-in duration-500 scroll-smooth">
       <header className="flex items-center gap-4 sticky top-0 bg-background/95 backdrop-blur-md z-30 py-2">
            <button onClick={() => setActiveTab(1)} className="p-3 bg-secondary rounded-2xl text-primary active:scale-75 transition-all shadow-sm">
                <ArrowRight className="h-6 w-6"/>
            </button>
            <h1 className="text-2xl font-black text-slate-800 dark:text-white truncate">{restaurant.name}</h1>
      </header>

      <div className="flex flex-col p-5 rounded-[2.5rem] bg-card dark:bg-slate-900 border-none shadow-md gap-4">
         <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 flex-shrink-0">
              <Image src={restaurant.image || 'https://placehold.co/100x100.png'} alt={restaurant.name} fill className="object-cover rounded-2xl" unoptimized={true} />
            </div>
            <div className="space-y-1 flex-grow text-right">
                <Badge variant={restaurant.isStoreOpen ? 'secondary' : 'destructive'} className={cn("rounded-xl text-[10px] font-black", restaurant.isStoreOpen && "bg-green-100 text-green-800")}>
                  {restaurant.isStoreOpen ? 'مفتوح الآن' : 'مغلق حاليًا'}
                </Badge>
                {restaurant.openTime && (
                    <div className="flex items-center gap-1 justify-end text-[10px] font-bold text-muted-foreground">
                        <span>{restaurant.openTime} - {restaurant.closeTime}</span>
                        <Clock className="h-3 w-3 text-primary"/>
                    </div>
                )}
            </div>
         </div>
      </div>

      <div className="space-y-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
                placeholder={`ابحث في ${restaurant.name}...`}
                className="pr-10 h-12 rounded-2xl border-2 font-bold shadow-sm bg-white dark:bg-slate-950"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {restaurant.menuSections && restaurant.menuSections.length > 0 && (
              <Tabs value={activeSection} onValueChange={setActiveSection} className="w-full">
                  <div className="overflow-x-auto scrollbar-hide">
                      <TabsList className="flex w-max h-auto bg-transparent gap-2 p-0">
                          <TabsTrigger value="all" className="h-10 px-5 rounded-xl font-black data-[state=active]:bg-primary data-[state=active]:text-white border-2 border-muted">الكل</TabsTrigger>
                          {restaurant.menuSections.map((section) => (
                              <TabsTrigger key={section} value={section} className="h-10 px-5 rounded-xl font-black data-[state=active]:bg-primary data-[state=active]:text-white border-2 border-muted">{section}</TabsTrigger>
                          ))}
                      </TabsList>
                  </div>
              </Tabs>
          )}
      </div>

       <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
            <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2"><LayoutGrid className="h-5 w-5 text-primary"/> قائمة الوجبات</h2>
        </div>
        
        {restaurantProducts.length > 0 ? (
             <>
                <div className="grid grid-cols-2 gap-4">
                    {restaurantProducts.map((product) => (
                        <div key={product.id} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
                
                <div ref={observerTarget} className="h-40 flex flex-col items-center justify-center w-full mt-4">
                    {productsLoading ? (
                         <div className="grid grid-cols-2 gap-4 w-full px-4">
                            {[1,2,3,4].map(i => <Skeleton key={i} className="aspect-square w-full rounded-[2rem] animate-pulse" />)}
                         </div>
                    ) : hasMore ? (
                        <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                    ) : (
                        <p className="text-[10px] font-black text-muted-foreground/40 italic">✨ اكتمل المنيو ✨</p>
                    )}
                </div>
             </>
        ) : (
            <div className="text-center py-20 bg-muted/10 rounded-[2.5rem] border-2 border-dashed">
                <PackageOpen className="h-12 w-12 mx-auto text-muted-foreground/20 mb-2" />
                <p className="text-muted-foreground font-black">{searchTerm ? 'لم نجد وجبات تطابق بحثك.' : 'لا توجد وجبات حالياً.'}</p>
            </div>
        )}
      </div>
    </div>
  );
}
