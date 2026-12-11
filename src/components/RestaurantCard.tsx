
"use client";

import React, { useContext, useMemo } from "react";
import Image from "next/image";
import { Card, CardTitle } from "@/components/ui/card";
import type { Restaurant } from "@/lib/types";
import { Badge } from "./ui/badge";
import { AppContext } from "@/contexts/AppContext";
import { useCategories } from "@/hooks/useCategories";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";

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

  const isPharmacy = categories.find(c => c.id === restaurant.categoryId)?.name.includes('صيدلية');
  const fallback = isPharmacy ? 'https://picsum.photos/seed/pharm/400/300' : 'https://picsum.photos/seed/food/400/300';
  const imageSrc = restaurant.image && restaurant.image.length > 20 ? restaurant.image : fallback;

  return (
    <div 
        onClick={handleOpenRestaurant} 
        className={cn(
            "group cursor-pointer transition-all duration-300 relative",
            compact ? "w-[220px] shrink-0" : (large ? "w-[280px] shrink-0" : "w-full")
        )}
    >
      <Card className={cn(
          "overflow-hidden border-none shadow-md bg-card transition-all active:scale-95 w-full",
          compact ? "p-3 rounded-[2rem]" : (large ? "p-4 rounded-[2.5rem]" : "p-3 rounded-[1.5rem] flex items-center gap-4")
      )}>
          <div className={cn(
              "relative flex-shrink-0 overflow-hidden rounded-2xl bg-muted/10",
              compact ? "w-full aspect-[4/3] mb-3" : (large ? "w-full aspect-[16/9] mb-4" : "h-20 w-20")
          )}>
              <Image
                  src={imageSrc}
                  alt={restaurant.name}
                  fill
                  className="object-cover"
                  unoptimized={true}
                  priority={priority}
                  loading={priority ? "eager" : "lazy"}
                  onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = fallback;
                  }}
              />
              
              {hasDiscounts && (
                  <div className="absolute top-2 left-2 z-10 bg-red-600 text-white p-1.5 rounded-xl shadow-lg flex items-center gap-1 animate-bounce">
                      <Sparkles className="h-3 w-3" />
                      <span className="text-[8px] font-black">خصومات</span>
                  </div>
              )}

              {!restaurant.isStoreOpen && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-10">
                      <Badge variant="destructive" className="text-[8px] font-black px-2 py-0.5 rounded-lg">مغلق</Badge>
                  </div>
              )}
          </div>
          <div className="flex-grow text-right">
              <div className="flex justify-between items-start">
                  <CardTitle className={cn("font-black text-slate-800 dark:text-white", large ? "text-xl" : "text-sm truncate")}>{restaurant.name}</CardTitle>
              </div>
              <p className="text-[9px] text-muted-foreground font-bold mt-1">أسرع توصيل في منطقتك</p>
          </div>
      </Card>
    </div>
  );
}

export const RestaurantCard = React.memo(RestaurantCardComponent);
