
"use client";

import React, { useContext, useMemo } from "react";
import Image from "next/image";
import { Card, CardTitle } from "@/components/ui/card";
import type { Restaurant } from "@/lib/types";
import { Badge } from "./ui/badge";
import { AppContext } from "@/contexts/AppContext";
import { useCategories } from "@/hooks/useCategories";
import { cn } from "@/lib/utils";
import { Sparkles, Star } from "lucide-react";

interface RestaurantCardProps {
  restaurant: Restaurant;
  large?: boolean;
  compact?: boolean; 
  priority?: boolean;
}

function RestaurantCardComponent({ restaurant, large = false, compact = false, priority = false }: RestaurantCardProps) {
  const context = useContext(AppContext);
  const { categories } = useCategories();

  const hasDiscounts = useMemo(() => {
      return (restaurant.discountPercentage && restaurant.discountPercentage > 0);
  }, [restaurant.discountPercentage]);
  
  const handleOpenRestaurant = () => {
    if (context) {
        context.setSelectedRestaurantId(restaurant.id);
        context.setActiveTab(10); 
    }
  };

  const category = categories.find(c => c.id === restaurant.categoryId);
  const fallback = category?.fallbackImage || 'https://picsum.photos/seed/store/400/300';
  const imageSrc = restaurant.image && restaurant.image.length > 20 ? restaurant.image : fallback;

  return (
    <div 
        onClick={handleOpenRestaurant} 
        className={cn(
            "group cursor-pointer transition-all duration-300 relative",
            compact ? "w-[220px] shrink-0" : (large ? "w-full" : "w-full")
        )}
    >
      <Card className={cn(
          "overflow-hidden border-none shadow-xl bg-card transition-all active:scale-[0.98] w-full border-t-2 border-white/50 dark:border-slate-800/50",
          compact ? "p-3 rounded-[2rem]" : (large ? "p-4 rounded-[2.5rem]" : "p-3 rounded-[1.8rem] flex items-center gap-4")
      )}>
          <div className={cn(
              "relative flex-shrink-0 overflow-hidden rounded-2xl bg-muted/10 shadow-inner",
              compact ? "w-full aspect-[4/3] mb-3" : (large ? "w-full aspect-[16/9] mb-4" : "h-20 w-20")
          )}>
              <Image
                  src={imageSrc}
                  alt={restaurant.name}
                  fill
                  className="object-cover transition-transform group-hover:scale-110 duration-700"
                  unoptimized={true}
                  priority={priority}
                  loading={priority ? "eager" : "lazy"}
                  onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      if (target.src !== fallback) target.src = fallback;
                  }}
              />
              
              {hasDiscounts && (
                  <div className="absolute top-2 left-2 z-10 bg-red-600 text-white p-1.5 rounded-xl shadow-lg flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      <span className="text-[8px] font-black">خصومات</span>
                  </div>
              )}

              {!restaurant.isStoreOpen && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-10">
                      <Badge variant="destructive" className="text-[8px] font-black px-3 py-1 rounded-full shadow-lg">مغلق الآن</Badge>
                  </div>
              )}
          </div>
          <div className="flex-grow text-right space-y-1">
              <div className="flex justify-between items-start flex-row-reverse">
                  <CardTitle className={cn("font-black text-slate-800 dark:text-white leading-tight", large ? "text-2xl" : "text-base truncate")}>{restaurant.name}</CardTitle>
                  <div className="flex items-center gap-1 text-amber-400">
                      <Star className="h-3 w-3 fill-amber-400" />
                      <span className="text-[10px] font-black text-slate-500">{restaurant.rating}</span>
                  </div>
              </div>
              <p className="text-[10px] text-muted-foreground font-bold italic">توصيل فائق السرعة ⚡</p>
          </div>
      </Card>
    </div>
  );
}

export const RestaurantCard = React.memo(RestaurantCardComponent);
