
"use client";

import { useState, useMemo, useEffect } from 'react';
import { RestaurantCard } from '@/components/RestaurantCard';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useCategories } from '@/hooks/useCategories';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from '@/components/ui/input';
import { Search, Store, Loader2, Shuffle } from 'lucide-react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export default function RestaurantsPage() {
  const { restaurants, isLoading: restaurantsLoading } = useRestaurants();
  const { categories, isLoading: categoriesLoading } = useCategories();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [shuffledSeed, setShuffledSeed] = useState(0);

  // تحديث البذرة العشوائية عند كل دخول للصفحة لضمان تغيير الترتيب
  useEffect(() => {
    setShuffledSeed(Math.random());
  }, []);

  const isLoading = restaurantsLoading || categoriesLoading;

  const filteredRestaurants = useMemo(() => {
      let list = [...restaurants];

      // 1. فلترة حسب القسم
      if(activeTab !== 'all') {
          list = list.filter(r => r.categoryId === activeTab);
      }

      // 2. فلترة حسب البحث
      if(searchTerm.trim() !== '') {
          list = list.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase()));
      }
      
      // 3. الترتيب الذكي: المفتوح أولاً ثم المغلق + ترتيب عشوائي للمفتوحين
      return list.sort((a, b) => {
          if (a.isStoreOpen && !b.isStoreOpen) return -1;
          if (!a.isStoreOpen && b.isStoreOpen) return 1;
          // ترتيب عشوائي ثابت خلال الجلسة الواحدة لكل فئة
          return (a.id > b.id ? 1 : -1) * (shuffledSeed > 0.5 ? 1 : -1);
      });
  }, [restaurants, activeTab, searchTerm, shuffledSeed]);

  if (isLoading) {
    return (
        <div className="flex h-full w-full items-center justify-center bg-background py-40">
            <div className="p-12 rounded-[3.5rem] flex flex-col items-center justify-center animate-in fade-in zoom-in duration-300">
                <div className="relative h-24 w-24 flex items-center justify-center">
                    <div className="absolute inset-0 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                    <Search className="h-10 w-10 text-primary animate-pulse" />
                </div>
            </div>
        </div>
    );
  }

  return (
    <div className="p-4 space-y-6 pb-40 text-right">
      <header className="space-y-4">
        <div className="flex justify-between items-end flex-row-reverse">
            <div>
                <h1 className="text-3xl font-black text-primary italic">المتاجر</h1>
                <p className="text-muted-foreground font-bold text-[10px] uppercase tracking-tighter">تصفح المتاجر حسب الفئة</p>
            </div>
            <div className="flex items-center gap-1.5 text-primary/40">
                <span className="text-[9px] font-bold">ترتيب ذكي</span>
                <Shuffle className="h-3 w-3" />
            </div>
        </div>
        
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground opacity-40" />
          <Input 
            placeholder="ابحث عن متجرك المفضل الآن..."
            className="pr-10 h-14 rounded-2xl border-2 font-bold bg-white shadow-sm focus:border-primary transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <Tabs value={activeTab} className="w-full" onValueChange={setActiveTab}>
        <div className="overflow-x-auto scrollbar-hide pb-2">
            <TabsList className="flex w-max h-auto bg-transparent gap-2 p-0">
                <TabsTrigger 
                    value="all" 
                    className="h-11 px-6 rounded-2xl font-black data-[state=active]:bg-primary data-[state=active]:text-white border-2 border-muted"
                >
                    الكل
                </TabsTrigger>
                {categories.map((category) => (
                    <TabsTrigger 
                        key={category.id} 
                        value={category.id}
                        className="h-11 px-6 rounded-2xl font-black data-[state=active]:bg-primary data-[state=active]:text-white border-2 border-muted gap-2"
                    >
                        {category.name}
                    </TabsTrigger>
                ))}
            </TabsList>
        </div>
        
        <div className="mt-6">
           {filteredRestaurants.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                    {filteredRestaurants.map((restaurant) => (
                        <RestaurantCard key={restaurant.id} restaurant={restaurant} large={true} />
                    ))}
                </div>
           ) : (
               <div className="text-center py-20 bg-muted/5 rounded-[3rem] border-2 border-dashed">
                   <Store className="h-12 w-12 mx-auto text-muted-foreground/20 mb-2" />
                   <p className="text-muted-foreground font-black">عذراً، لم نجد نتائج لبحثك.</p>
               </div>
           )}
        </div>
      </Tabs>
    </div>
  );
}
