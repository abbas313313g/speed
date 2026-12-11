
"use client";

import { useState, useEffect, useRef } from 'react';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useBanners } from '@/hooks/useBanners';
import { useAppSettings } from '@/hooks/useAppSettings';
import { useCategories } from '@/hooks/useCategories';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Store, Image as ImageIcon, Save, Loader2, Upload, Sparkles, ShoppingBasket } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { cn, compressImage } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

export default function HomeSettingsPage() {
  const { restaurants } = useRestaurants();
  const { banners } = useBanners();
  const { categories, updateCategory } = useCategories();
  const { settings, setSettings, isSaving } = useAppSettings();
  const { toast } = useToast();

  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [selectedBanners, setSelectedBanners] = useState<string[]>([]);
  const [isCompressing, setIsCompressing] = useState<string | null>(null);
  const fileRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  useEffect(() => {
    if (settings) {
        setSelectedStores(settings.featuredStoreIds || []);
        setSelectedBanners(settings.featuredBannerIds || []);
    }
  }, [settings]);

  const toggleStore = (id: string) => {
    if (selectedStores.includes(id)) {
        setSelectedStores(prev => prev.filter(i => i !== id));
    } else {
        if (selectedStores.length >= 8) {
            toast({ title: "الحد الأقصى هو 8 متاجر", variant: "destructive" });
            return;
        }
        setSelectedStores(prev => [...prev, id]);
    }
  };

  const toggleBanner = (id: string) => {
      if (selectedBanners.includes(id)) {
          setSelectedBanners(prev => prev.filter(i => i !== id));
      } else {
          setSelectedBanners(prev => [...prev, id]);
      }
  };

  const handleSaveSettings = async () => {
      await setSettings({
          featuredStoreIds: selectedStores,
          featuredBannerIds: selectedBanners
      });
      toast({ title: "تم تحديث واجهة التطبيق فوراً ✅" });
  };

  const handleFallbackUpload = async (catId: string, e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          setIsCompressing(catId);
          const reader = new FileReader();
          reader.onloadend = async () => {
              const compressed = await compressImage(reader.result as string, 800, 0.6);
              await updateCategory({ id: catId, fallbackImage: compressed });
              setIsCompressing(null);
              toast({ title: `تم تحديث صورة البديل لقسم ${categories.find(c => c.id === catId)?.name} ✅` });
          };
          reader.readAsDataURL(file);
      }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500 text-right pb-40">
      <header className="flex justify-between items-start sticky top-0 bg-background/90 backdrop-blur-md z-30 py-4 border-b">
        <div>
          <h1 className="text-4xl font-black text-primary italic">تخصيص الواجهة</h1>
          <p className="text-muted-foreground font-bold mt-1">تحكم في الصور البديلة، المتاجر المفضلة، والإعلانات.</p>
        </div>
        <Button onClick={handleSaveSettings} disabled={isSaving} className="h-14 rounded-2xl font-black gap-2 shadow-xl px-8">
            {isSaving ? <Loader2 className="animate-spin h-5 w-5"/> : <Save className="h-5 w-5" />}
            حفظ التغييرات الآن
        </Button>
      </header>

      <section className="space-y-6">
          <div className="flex items-center gap-3 justify-end px-1">
              <div className="text-right">
                <h2 className="text-2xl font-black text-slate-800">صور البدائل الذكية (Store Fallbacks)</h2>
                <p className="text-xs font-bold text-muted-foreground">هذه الصور تظهر للمتاجر والمنتجات "فقط" التي لا تمتلك صوراً.</p>
              </div>
              <Sparkles className="text-primary h-8 w-8 animate-pulse"/>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                  <Card key={cat.id} className="rounded-[2.2rem] border-none shadow-xl bg-white overflow-hidden p-4 group hover:shadow-2xl transition-all">
                      <div className="flex flex-col gap-4">
                          <div className="relative aspect-video rounded-[1.5rem] overflow-hidden bg-muted/20 border-2 border-dashed border-orange-200">
                              {cat.fallbackImage ? (
                                  <Image src={cat.fallbackImage} fill className="object-cover group-hover:scale-105 transition-transform duration-700" alt="" unoptimized={true} />
                              ) : (
                                  <div className="flex h-full w-full items-center justify-center"><ImageIcon className="h-12 w-12 text-orange-100" /></div>
                              )}
                              {isCompressing === cat.id && <div className="absolute inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-white"/></div>}
                          </div>
                          <div className="flex justify-between items-center flex-row-reverse px-2">
                              <h3 className="font-black text-lg text-slate-800">{cat.name}</h3>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="rounded-xl font-bold gap-2 border-orange-100 text-orange-600 hover:bg-orange-50"
                                onClick={() => fileRefs.current[cat.id]?.click()}
                              >
                                  <Upload className="h-4 w-4"/> تحديث البديل
                              </Button>
                              <input 
                                type="file" 
                                ref={el => fileRefs.current[cat.id] = el}
                                className="hidden" 
                                accept="image/*" 
                                onChange={(e) => handleFallbackUpload(cat.id, e)} 
                              />
                          </div>
                      </div>
                  </Card>
              ))}
          </div>
      </section>

      <Separator className="opacity-10" />

      <div className="grid md:grid-cols-2 gap-8">
          <section className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-2 px-1 justify-end">
                  الإعلانات المفضلة ({selectedBanners.length}) <ImageIcon className="text-primary h-5 w-5"/>
              </h2>
              <div className="grid gap-3">
                  {banners.map(b => (
                      <Card 
                        key={b.id} 
                        onClick={() => toggleBanner(b.id)}
                        className={cn("p-2 rounded-2xl cursor-pointer border-2 transition-all relative overflow-hidden", selectedBanners.includes(b.id) ? "border-primary bg-primary/5" : "border-transparent bg-white")}
                      >
                          <div className="relative aspect-video rounded-xl overflow-hidden">
                              <Image src={b.image} fill className="object-cover" alt="" unoptimized={true} />
                              {selectedBanners.includes(b.id) && <div className="absolute inset-0 bg-primary/20 flex items-center justify-center"><CheckCircle2 className="text-white h-10 w-10 shadow-xl"/></div>}
                          </div>
                      </Card>
                  ))}
              </div>
          </section>

          <section className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-2 px-1 justify-end">
                  أشهر المتاجر ({selectedStores.length}/8) <Store className="text-primary h-5 w-5"/>
              </h2>
              <div className="grid grid-cols-2 gap-3">
                  {restaurants.map(r => (
                      <Card 
                        key={r.id} 
                        onClick={() => toggleStore(r.id)}
                        className={cn("p-3 rounded-2xl cursor-pointer border-2 transition-all text-center", selectedStores.includes(r.id) ? "border-primary bg-primary/5" : "border-transparent bg-white")}
                      >
                          <div className="relative aspect-square rounded-xl overflow-hidden mb-2">
                              <Image src={r.image} fill className="object-cover" alt="" unoptimized={true} />
                              {selectedStores.includes(r.id) && <div className="absolute inset-0 bg-primary/20 flex items-center justify-center"><CheckCircle2 className="text-white h-6 w-6"/></div>}
                          </div>
                          <p className="font-black text-xs truncate">{r.name}</p>
                      </Card>
                  ))}
              </div>
          </section>
      </div>
    </div>
  );
}
