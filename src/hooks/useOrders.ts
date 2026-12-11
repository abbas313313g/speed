
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { collection, onSnapshot, doc, updateDoc, query, where, getDocs, limit, deleteDoc, increment, orderBy, getDoc, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Order, OrderStatus, DeliveryWorker } from '@/lib/types';
import { useToast } from './use-toast';
import { calculateDistance, formatCurrency } from '@/lib/utils';
import { useTelegramConfigs } from './useTelegramConfigs';
import { sendTelegramMessage } from '@/lib/telegram';

/**
 * محرك إدارة الطلبات المطور:
 * يتميز بنظام ترشيد القراءات لضمان عدم استهلاك الكوتا.
 * العمليات الخلفية الثقيلة تعمل فقط في وضع الإدارة.
 */
export const useOrders = (branchId?: string, fetchLimit: number = 20, refreshKey?: number, isManagement: boolean = false) => {
    const [allOrders, setAllOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();
    const { telegramConfigs } = useTelegramConfigs();
    
    const isAssigningRef = useRef(false);
    const lastCleanupTimeRef = useRef(0);
    const onlineWorkersRef = useRef<DeliveryWorker[]>([]);

    // جلب المناديب المتصلين (فقط للإدارة) لتقليل القراءات
    useEffect(() => {
        if (!isManagement) return;
        const workersRef = collection(db, "deliveryWorkers");
        const wQuery = query(workersRef, where("isOnline", "==", true), where("isActive", "==", true));
        const unsub = onSnapshot(wQuery, (snap) => {
            onlineWorkersRef.current = snap.docs.map(d => ({ id: d.id, ...d.data() })) as DeliveryWorker[];
        });
        return () => unsub();
    }, [isManagement]);

    // وظيفة تنظيف التعيينات المنتهية صلاحيتها
    const cleanupTimedOutAssignments = useCallback(async (orders: Order[]) => {
        const now = Date.now();
        if (now - lastCleanupTimeRef.current < 15000) return; // فحص كل 15 ثانية لتقليل الضغط
        lastCleanupTimeRef.current = now;

        const timedOutOrders = orders.filter(o => 
            o.status === 'confirmed' && 
            o.confirmedAt && 
            (now - new Date(o.confirmedAt).getTime() > 25000) 
        );

        for (const order of timedOutOrders) {
            try {
                await updateDoc(doc(db, "orders", order.id), {
                    deliveryWorkerId: null,
                    deliveryWorker: null,
                    status: 'pending_assignment',
                    confirmedAt: null,
                    lastSkippedWorkerId: order.deliveryWorkerId
                });
            } catch (e) {}
        }
    }, []);

    // محرك التعيين التلقائي (يعمل فقط في لوحة الأدمن)
    const autoAssignOrders = useCallback(async (orders: Order[]) => {
        if (isAssigningRef.current || !isManagement) return;
        const pendingOrders = orders.filter(o => o.status === 'pending_assignment');
        if (pendingOrders.length === 0) return;
        
        isAssigningRef.current = true;
        try {
            const onlineWorkers = onlineWorkersRef.current;
            if (onlineWorkers.length > 0) {
                for (const order of pendingOrders) {
                    const lastSkipped = (order as any).lastSkippedWorkerId;
                    let candidates = onlineWorkers.filter(w => w.branchId === order.branchId && w.id !== lastSkipped);
                    if (candidates.length === 0) {
                        candidates = onlineWorkers.filter(w => 
                            w.id !== lastSkipped &&
                            w.latitude && w.longitude && order.restaurant?.latitude && order.restaurant?.longitude &&
                            calculateDistance(order.restaurant.latitude, order.restaurant.longitude, w.latitude, w.longitude) < 25
                        );
                    }
                    if (candidates.length > 0) {
                        const worker = [...candidates].sort(() => Math.random() - 0.5)[0];
                        await updateDoc(doc(db, "orders", order.id), {
                            deliveryWorkerId: worker.id,
                            deliveryWorker: { id: worker.id, name: worker.name },
                            status: 'confirmed', 
                            confirmedAt: new Date().toISOString()
                        });
                        break; 
                    }
                }
            }
        } catch (e) {
        } finally {
            setTimeout(() => { isAssigningRef.current = false; }, 3000);
        }
    }, [isManagement]);

    useEffect(() => {
        setIsLoading(true);
        const ordersRef = collection(db, 'orders');
        let q;
        
        // بناء الاستعلام مع تقييد صارم للنتائج لتقليل استهلاك الكوتا
        if (branchId && branchId !== 'all') {
            q = query(
                ordersRef, 
                where("branchId", "==", branchId),
                orderBy("date", "desc"),
                limit(fetchLimit)
            );
        } else {
            q = query(ordersRef, orderBy("date", "desc"), limit(fetchLimit));
        }

        const unsub = onSnapshot(q, { includeMetadataChanges: false }, (snapshot) => {
            let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[];
            setAllOrders(data);
            setIsLoading(false);

            // تشغيل المهام التلقائية فقط إذا كان المصدر هو السيرفر وليس الكاش المحلي، وفقط في وضع الإدارة
            if (isManagement && !snapshot.metadata.fromCache) {
                cleanupTimedOutAssignments(data);
                autoAssignOrders(data);
            }
        }, (error) => {
            setIsLoading(false);
            console.error("Firestore Orders Error:", error);
        });
        return () => unsub();
    }, [branchId, fetchLimit, refreshKey, isManagement, autoAssignOrders, cleanupTimedOutAssignments]);
    
    const updateOrderStatus = useCallback(async (orderId: string, status: OrderStatus, workerId?: string) => {
        try {
            const orderRef = doc(db, "orders", orderId);
            const orderSnap = await getDoc(orderRef);
            if (!orderSnap.exists()) return false;
            const currentOrder = { id: orderSnap.id, ...orderSnap.data() } as Order;
            const updateData: any = { status };

            if (status === 'preparing' && workerId) {
                updateData.deliveryWorkerId = workerId;
                updateData.confirmedAt = null; 
            }
            if (status === 'unassigned') {
                updateData.deliveryWorkerId = null;
                updateData.deliveryWorker = null;
                updateData.confirmedAt = null;
                updateData.status = 'pending_assignment'; 
                if (workerId) updateData.lastSkippedWorkerId = workerId; 
            }

            // معالجة الأرباح والمحافظ السحابية (مرة واحدة فقط عند التوصيل)
            if (status === 'delivered' && !currentOrder.isBalanceProcessed) {
                const batch = writeBatch(db);
                const itemsTotal = currentOrder.items.reduce((sum, item) => {
                    const price = item.selectedSize?.price || item.product?.price || 0;
                    return sum + (price * item.quantity);
                }, 0);
                
                const storeRate = currentOrder.restaurant?.commissionRate || 10;
                const storeEarnings = Math.round(itemsTotal * (1 - storeRate / 100));
                const workerEarnings = currentOrder.deliveryFee || 0;
                const cashToOffice = currentOrder.total || 0;

                if (currentOrder.restaurant?.id) {
                    batch.update(doc(db, "restaurants", currentOrder.restaurant.id), {
                        walletBalance: increment(storeEarnings)
                    });
                }
                if (currentOrder.deliveryWorkerId) {
                    batch.update(doc(db, "deliveryWorkers", currentOrder.deliveryWorkerId), {
                        walletBalance: increment(workerEarnings),
                        officeDebt: increment(cashToOffice)
                    });
                }
                updateData.isBalanceProcessed = true;
                await batch.commit();
            }

            await updateDoc(orderRef, updateData);

            if (status === 'cancelled' && currentOrder) {
                const cancelMsg = `❌ *تم إلغاء الطلب!*
📌 *رقم القائمة:* #${currentOrder.orderNumber}
🏠 *المتجر:* ${currentOrder.restaurant?.name || 'غير معروف'}
🏙️ *الفرع:* ${currentOrder.branchId === 'main' ? 'المركز الرئيسي' : currentOrder.branchId}`;
                telegramConfigs.filter(c => c.type === 'admin_orders').forEach(config => {
                    if (config.targetBranchId === 'all' || config.targetBranchId === currentOrder.branchId) {
                        sendTelegramMessage(config.chatId, cancelMsg).catch(() => {});
                    }
                });
            }
            return true;
        } catch (error: any) {
            return false;
        }
    }, [telegramConfigs]);

    const deleteOrder = useCallback(async (orderId: string) => {
        try {
            await deleteDoc(doc(db, "orders", orderId));
            toast({ title: "تم حذف الطلب نهائياً ✅" });
        } catch(e) {
            toast({ title: "فشل حذف الطلب", variant: "destructive" });
        }
    }, [toast]);

    return { allOrders, isLoading, updateOrderStatus, deleteOrder };
};
