
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, onSnapshot, doc, query, where, limit, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Product, Restaurant } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

function isStoreActuallyOpen(r: Restaurant): boolean {
    if (r.isManualClosed) return false;
    
    const openTimeStr = r.openTime;
    const closeTimeStr = r.closeTime;
    if (!openTimeStr || !closeTimeStr) return true; 

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const [openHours, openMinutes] = openTimeStr.split(':').map(Number);
    const openTime = openHours * 60 + openMinutes;
    const [closeHours, closeMinutes] = closeTimeStr.split(':').map(Number);
    let closeTime = closeHours * 60 + closeMinutes;
    
    if (closeTime < openTime) return currentTime >= openTime || currentTime < closeTime;
    return currentTime >= openTime && currentTime < closeTime;
}

export const useProducts = (
    branchId?: string, 
    restaurantId?: string, 
    loadLimit: number = 8, 
    productId?: string, 
    searchTerm: string = '',
    isAdmin: boolean = false
) => {
    const [rawProducts, setProducts] = useState<Product[]>([]);
    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasMore, setHasMore] = useState(true);
    const [shuffleSeed, setShuffleSeed] = useState(0);
    const { toast } = useToast();

    useEffect(() => {
        setShuffleSeed(Math.random());
    }, [searchTerm, restaurantId]);

    const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 800); 
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // جلب المتاجر للمقارنة (تتم قراءتها من الكاش المحلي غالباً)
    useEffect(() => {
        const unsub = onSnapshot(collection(db, 'restaurants'), (snap) => {
            setRestaurants(snap.docs.map(d => ({...d.data(), id: d.id}) as Restaurant));
        });
        return () => unsub();
    }, []);

    const products = useMemo(() => {
        return [...rawProducts].sort((a, b) => {
            const restA = restaurants.find(r => r.id === a.restaurantId);
            const restB = restaurants.find(r => r.id === b.restaurantId);
            
            const isAOpen = restA ? isStoreActuallyOpen(restA) : true;
            const isBOpen = restB ? isStoreActuallyOpen(restB) : true;
            
            const isAOut = (a.stock ?? 0) <= 0 && !a.isUnlimitedStock;
            const isBOut = (b.stock ?? 0) <= 0 && !b.isUnlimitedStock;

            if (isAOpen && !isBOpen) return -1;
            if (!isAOpen && isBOpen) return 1;

            if (!isAOut && isBOut) return -1;
            if (isAOut && !isBOut) return 1;

            return (a.id > b.id ? 1 : -1) * (shuffleSeed > 0.5 ? 1 : -1);
        });
    }, [rawProducts, restaurants, shuffleSeed]);

    useEffect(() => {
        setIsLoading(true);
        let unsub = () => {};

        try {
            if (productId) {
                unsub = onSnapshot(doc(db, 'products', productId), (docSnap) => {
                    if (docSnap.exists()) {
                        setProducts([{ ...docSnap.data(), id: docSnap.id } as Product]);
                    }
                    setIsLoading(false);
                });
                return () => unsub();
            }

            const ref = collection(db, 'products');
            let q;

            // ترشيد استهلاك الكوتا: لا يتم البحث في السيرفر إلا إذا كان النص أطول من حرفين
            if (debouncedSearch.trim().length > 2) {
                q = query(
                    ref, 
                    where("name", ">=", debouncedSearch), 
                    where("name", "<=", debouncedSearch + '\uf8ff'),
                    limit(40) // تقليل الحد عند البحث لتقليل القراءات
                );
            } else if (restaurantId && restaurantId !== 'none' && restaurantId !== '') {
                q = query(ref, where("restaurantId", "==", restaurantId), limit(loadLimit));
            } else if (branchId && branchId !== 'all' && branchId !== 'main') {
                q = query(ref, where("branchId", "==", branchId), limit(loadLimit));
            } else {
                // جلب المنتجات العامة بحدود صارمة
                q = query(ref, limit(loadLimit));
            }

            unsub = onSnapshot(q, (snapshot) => {
                const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Product));
                let filteredData = data;
                if (!isAdmin) {
                    filteredData = filteredData.filter(p => p.status === 'approved');
                }
                setProducts(filteredData);
                setHasMore(data.length >= loadLimit);
                setIsLoading(false);
            }, (error) => {
                console.error("Firestore Error:", error);
                setIsLoading(false);
            });

        } catch (e) {
            setIsLoading(false);
        }

        return () => unsub();
    }, [branchId, restaurantId, isAdmin, productId, loadLimit, debouncedSearch]);

    const addProduct = useCallback(async (productData: Omit<Product, 'id'> & { image: string }) => {
        try {
            const finalData = { 
                ...productData, 
                status: 'approved',
                createdAt: new Date().toISOString()
            };
            await addDoc(collection(db, "products"), finalData);
            toast({ title: "تم النشر بنجاح ✅" });
        } catch (error: any) { 
            toast({ title: "فشل الإرسال", variant: "destructive" }); 
        }
    }, [toast]);

    const updateProduct = useCallback(async (updatedProduct: Partial<Product> & { id: string }) => {
        try {
            const { id, ...data } = updatedProduct;
            await updateDoc(doc(db, "products", id), data);
            toast({ title: "تم التحديث بنجاح" });
        } catch (error: any) { toast({ title: "فشل التحديث", variant: "destructive" }); }
    }, [toast]);

    const deleteProduct = useCallback(async (id: string) => {
        try {
            await deleteDoc(doc(db, "products", id));
            toast({ title: "تم الحذف نهائياً" });
        } catch (e) { toast({ title: "فشل الحذف", variant: "destructive" }); }
    }, [toast]);

    return { products, isLoading, hasMore, addProduct, updateProduct, deleteProduct, approveProduct: (id: string) => updateDoc(doc(db, "products", id), { status: 'approved' }) };
};
