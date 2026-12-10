
"use client";

import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { collection, doc, arrayUnion, updateDoc, getDocs, query, where, onSnapshot, addDoc, limit, orderBy, increment, getDoc, setDoc, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import { safeStorage, formatCurrency } from '@/lib/utils';
import { ToastAction } from '@/components/ui/toast';
import type { 
    Product, SupportTicket, Coupon, Address, CartItem, Message, ProductSize, Restaurant, Order, User, WalletTransaction
} from '@/lib/types';
import { useSupportTickets } from '@/hooks/useSupportTickets';
import { useCoupons } from '@/hooks/useCoupons';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useBanners } from '@/hooks/useBanners';
import { useOrders } from '@/hooks/useOrders';
import { useTelegramConfigs } from '@/hooks/useTelegramConfigs';
import { sendTelegramMessage } from '@/lib/telegram';

interface AppContextType {
    isLoading: boolean;
    isMainDataReady: boolean;
    placeOrder: (address: Address, deliveryFee: number, couponCode?: string, walletDiscount?: number) => Promise<string | null>;
    createSupportTicket: (firstMessage: Message) => Promise<void>;
    addMessageToTicket: (ticketId: string, message: Message) => Promise<void>;
    cart: CartItem[];
    addToCart: (product: Product, quantity: number, selectedSize?: ProductSize) => boolean;
    removeFromCart: (productId: string, sizeName?: string) => void;
    updateCartQuantity: (productId: string, quantity: number, sizeName?: string) => void;
    clearCart: () => void;
    cartTotal: number;
    userId: string | null;
    user: User | null;
    addresses: Address[];
    addAddress: (address: Omit<Address, 'id' | 'phone' | 'userId'>) => Promise<void>;
    deleteAddress: (addressId: string) => void;
    mySupportTickets: SupportTicket[];
    activeTab: number;
    previousTab: number;
    setActiveTab: (index: number, pushToHistory?: boolean) => void;
    selectedProductId: string | null;
    setSelectedProductId: (id: string | null) => void;
    selectedRestaurantId: string | null;
    setSelectedRestaurantId: (id: string | null) => void;
    register: (name: string, phone: string, password: string) => Promise<boolean>;
    login: (phone: string, password: string) => Promise<boolean>;
    guestLogin: () => void;
    logout: () => void;
    isDarkMode: boolean;
    toggleDarkMode: () => void;
    walletBalance: number;
    walletTransactions: WalletTransaction[];
    transferWalletFunds: (targetWalletId: string, amount: number) => Promise<boolean>;
    showAddressSheet: boolean;
    setShowAddressSheet: (show: boolean) => void;
}

export const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY = 'ss_user_v3';

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
    const { toast } = useToast();
    const { restaurants, isLoading: restaurantsLoading } = useRestaurants();
    const { banners, isLoading: bannersLoading } = useBanners();
    const { allOrders, isLoading: ordersLoading } = useOrders();
    const { coupons } = useCoupons();
    const { telegramConfigs } = useTelegramConfigs();

    const [cart, setCart] = useState<CartItem[]>([]);
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [userId, setUserId] = useState<string|null>(null);
    const [user, setUser] = useState<User|null>(null);
    const [activeTab, setActiveTabState] = useState(0);
    const [previousTab, setPreviousTab] = useState(0);
    const [selectedProductId, setSelectedProductId] = useState<string|null>(null);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState<string|null>(null);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [walletBalance, setWalletBalance] = useState(0);
    const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>([]);
    const [showAddressSheet, setShowAddressSheet] = useState(false);

    const generateWalletId = useCallback(() => {
        const nums = Math.floor(100000 + Math.random() * 900000).toString();
        const letters = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(65 + Math.floor(Math.random() * 26));
        return nums + letters;
    }, []);

    useEffect(() => {
        try {
            let id = safeStorage.get(STORAGE_KEY);
            if (id) {
                setUserId(id);
                if (id !== 'guest_user') {
                    const unsub = onSnapshot(doc(db, "users", id), (docSnap) => {
                        if (docSnap.exists()) {
                            const data = docSnap.data();
                            // التأكد من وجود الـ Wallet ID وتوليده إذا كان مفقوداً (حل مشكلة ---)
                            if (!data.shortWalletId) {
                                const walletId = generateWalletId();
                                updateDoc(doc(db, "users", id), { shortWalletId: walletId });
                                data.shortWalletId = walletId;
                            }
                            setUser({ id, ...data } as User);
                        }
                    });
                    return () => unsub();
                } else {
                    setUser({ id: 'guest_user', name: 'ضيف سبيد', phone: '', isAdmin: false, isGuest: true });
                }
            }
            const savedCart = safeStorage.get('speedShopCart');
            if(savedCart) setCart(JSON.parse(savedCart));
            if (safeStorage.get('speedShopTheme') === 'dark') {
                setIsDarkMode(true);
                document.documentElement.classList.add('dark');
            }
        } catch (e) {}
    }, [generateWalletId]);

    useEffect(() => {
        if (!userId || userId === 'guest_user') return;
        return onSnapshot(doc(db, "wallets", userId), (docSnap) => {
            setWalletBalance(docSnap.exists() ? docSnap.data().balance || 0 : 0);
        });
    }, [userId]);

    useEffect(() => {
        if (!userId || userId === 'guest_user') return;
        const q = query(collection(db, "walletTransactions"), where("userId", "==", userId), limit(50));
        return onSnapshot(q, (snapshot) => {
            const txs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as WalletTransaction[];
            // ترتيب العمليات برمجياً لتجنب خطأ الـ Index في البداية
            txs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
            setWalletTransactions(txs.slice(0, 20));
        });
    }, [userId]);

    const { supportTickets, createSupportTicket: createTicketHook, addMessageToTicket: addMsgHook } = useSupportTickets(undefined, userId || undefined);

    const toggleDarkMode = useCallback(() => {
        setIsDarkMode(prev => {
            const newVal = !prev;
            document.documentElement.classList.toggle('dark', newVal);
            safeStorage.set('speedShopTheme', newVal ? 'dark' : 'light');
            return newVal;
        });
    }, []);

    useEffect(() => {
        const handlePopState = (event: PopStateEvent) => setActiveTabState(event.state?.tab || 0);
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    useEffect(() => {
        if (!userId || userId === 'guest_user') {
            setAddresses([]);
            return;
        }
        return onSnapshot(query(collection(db, "addresses"), where("userId", "==", userId)), (snapshot) => {
            setAddresses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Address[]);
        });
    }, [userId]);

    const setActiveTab = useCallback((index: number, pushToHistory = true) => {
        setPreviousTab(activeTab);
        setActiveTabState(index);
        if (pushToHistory) window.history.pushState({ tab: index }, '');
    }, [activeTab]);

    const register = async (name: string, phone: string, password: string) => {
        try {
            const cleanPhone = phone.trim();
            const phoneRegex = /^07[789]\d{8}$/;
            if (!phoneRegex.test(cleanPhone)) {
                toast({ title: "رقم الهاتف غير صحيح", variant: "destructive" });
                return false;
            }
            const snap = await getDocs(query(collection(db, "users"), where("phone", "==", cleanPhone), limit(1)));
            if (!snap.empty) {
                toast({ title: "هذا الرقم مسجل مسبقاً", variant: "destructive" });
                return false;
            }
            const newId = uuidv4();
            const walletId = generateWalletId();
            const userData = { name, phone: cleanPhone, password, isAdmin: false, shortWalletId: walletId, createdAt: new Date().toISOString() };
            await setDoc(doc(db, "users", newId), userData);
            await setDoc(doc(db, "wallets", newId), { userId: newId, balance: 0 });
            
            setUserId(newId);
            setUser({ id: newId, ...userData } as User);
            safeStorage.set(STORAGE_KEY, newId);
            toast({ title: "تم إنشاء حسابك السحابي! 🎉" });
            return true;
        } catch (e) { 
            toast({ title: "فشل إنشاء الحساب", variant: "destructive" });
            return false; 
        }
    };

    const login = async (phone: string, password: string) => {
        try {
            const cleanPhone = phone.trim();
            const snap = await getDocs(query(collection(db, "users"), where("phone", "==", cleanPhone), where("password", "==", password), limit(1)));
            if (snap.empty) {
                toast({ title: "البيانات غير صحيحة", variant: "destructive" });
                return false;
            }
            const id = snap.docs[0].id;
            const data = snap.docs[0].data();
            
            if (!data.shortWalletId) {
                const walletId = generateWalletId();
                await updateDoc(doc(db, "users", id), { shortWalletId: walletId });
                data.shortWalletId = walletId;
            }

            setUserId(id);
            setUser({ id, ...data } as User);
            safeStorage.set(STORAGE_KEY, id);
            toast({ title: "أهلاً بك مجدداً ✅" });
            return true;
        } catch (e) { return false; }
    };

    const guestLogin = () => {
        setUserId('guest_user');
        setUser({ id: 'guest_user', name: 'ضيف سبيد', phone: '', isAdmin: false, isGuest: true });
        safeStorage.set(STORAGE_KEY, 'guest_user');
    };

    const logout = () => {
        safeStorage.remove(STORAGE_KEY);
        window.location.reload();
    };

    const addAddress = useCallback(async (a: Omit<Address, 'id' | 'userId' | 'phone'>) => {
        if (!userId || userId === 'guest_user' || !user?.phone) return;
        try {
            await addDoc(collection(db, "addresses"), { ...a, userId, phone: user.phone });
        } catch (e) {}
    }, [userId, user]);

    const transferWalletFunds = async (targetWalletId: string, amount: number) => {
        if (!userId || userId === 'guest_user' || !user) return false;
        if (amount > walletBalance) {
            toast({ title: "رصيدك غير كافٍ", variant: "destructive" });
            return false;
        }
        if (targetWalletId === user.shortWalletId) {
            toast({ title: "لا يمكنك التحويل لنفسك", variant: "destructive" });
            return false;
        }

        try {
            const q = query(collection(db, "users"), where("shortWalletId", "==", targetWalletId.toUpperCase()), limit(1));
            const snap = await getDocs(q);
            if (snap.empty) {
                toast({ title: "معرف المحفظة غير موجود", variant: "destructive" });
                return false;
            }

            const targetUser = snap.docs[0].data() as User;
            const targetId = snap.docs[0].id;

            const batch = writeBatch(db);
            const now = new Date().toISOString();

            batch.update(doc(db, "wallets", userId), { balance: increment(-amount) });
            batch.update(doc(db, "wallets", targetId), { balance: increment(amount) });

            const outTrans: Omit<WalletTransaction, 'id'> = {
                userId, type: 'transfer_out', amount, description: `تحويل إلى ${targetUser.name}`, timestamp: now, relatedUserId: targetId, relatedUserName: targetUser.name
            };
            const inTrans: Omit<WalletTransaction, 'id'> = {
                userId: targetId, type: 'transfer_in', amount, description: `استلام من ${user.name}`, timestamp: now, relatedUserId: userId, relatedUserName: user.name
            };

            batch.set(doc(collection(db, "walletTransactions")), outTrans);
            batch.set(doc(collection(db, "walletTransactions")), inTrans);

            await batch.commit();
            toast({ title: `تم تحويل ${formatCurrency(amount)} بنجاح ✅` });
            return true;
        } catch (e) {
            toast({ title: "فشل التحويل البرمجي", variant: "destructive" });
            return false;
        }
    };

    const addToCart = useCallback((product: Product, quantity: number, selectedSize?: ProductSize): boolean => {
        if (!userId || userId === 'guest_user') {
            toast({ title: "يجب تسجيل الدخول للطلب", variant: "destructive" });
            return false;
        }
        if (addresses.length === 0) {
            setShowAddressSheet(true);
            return false;
        }
        if (cart.length > 0 && cart[0].product.restaurantId !== product.restaurantId) {
            toast({
                title: "استبدال السلة؟",
                description: "لديك طلبات من متجر آخر، هل تريد حذفها؟",
                action: <ToastAction altText="نعم" onClick={() => setCart([{ product, quantity, selectedSize }])}>نعم</ToastAction>,
            });
            return false;
        }
        setCart(prev => {
            const idx = prev.findIndex(item => item.product.id === product.id && item.selectedSize?.name === selectedSize?.name);
            if (idx > -1) { const n = [...prev]; n[idx].quantity += quantity; return n; }
            return [...prev, { product, quantity, selectedSize }];
        });
        return true;
    }, [cart, toast, addresses.length, userId]);

    const removeFromCart = (pid: string, sname?: string) => setCart(prev => prev.filter(i => !(i.product.id === pid && i.selectedSize?.name === sname)));
    const updateCartQuantity = (pid: string, q: number, sname?: string) => setCart(prev => prev.map(i => (i.product.id === pid && i.selectedSize?.name === sname) ? { ...i, quantity: q } : i));
    const clearCart = () => setCart([]);
    
    const cartTotal = useMemo(() => {
        return cart.reduce((total, item) => {
            const rest = restaurants.find(r => r.id === item.product.restaurantId);
            const gDisc = rest?.discountPercentage || 0;
            const getAdj = (p: number) => gDisc > 0 ? p * (1 - gDisc/100) : p;
            const price = item.selectedSize ? getAdj(item.selectedSize.price) : (item.product.discountPrice || getAdj(item.product.price));
            return total + (price * item.quantity);
        }, 0);
    }, [cart, restaurants]);

    const placeOrder = useCallback(async (addr: Address, dFee: number, couponCode?: string, walletDiscount = 0): Promise<string | null> => {
        if (!userId || userId === 'guest_user' || cart.length === 0 || !user?.phone) return null;
        try {
            const [lastSnap, histSnap] = await Promise.all([
                getDocs(query(collection(db, "orders"), orderBy("orderNumber", "desc"), limit(1))),
                couponCode ? getDocs(query(collection(db, "orders"), where("userId", "==", userId), limit(1))) : Promise.resolve(null)
            ]);
            let nextNum = 1;
            if (lastSnap && !lastSnap.empty) nextNum = (lastSnap.docs[0].data().orderNumber || 0) + 1;
            
            const coupon = couponCode ? coupons.find(c => c.code === couponCode.trim().toUpperCase()) : null;
            if (coupon && coupon.isFirstOrderOnly && histSnap && !histSnap.empty) {
                toast({ title: "الكود للطلبات الأولى فقط", variant: "destructive" });
                return null;
            }

            let cFee = dFee, cTotal = cartTotal, appliedDisc = 0;
            if (coupon) {
                if (coupon.discountTarget === 'delivery') {
                    appliedDisc = coupon.isFullDiscount ? cFee : Math.min(cFee, coupon.discountValue);
                    cFee -= appliedDisc;
                } else {
                    appliedDisc = coupon.isFullDiscount ? cTotal : Math.min(cTotal, coupon.discountValue);
                    cTotal -= appliedDisc;
                }
            }

            const rest = restaurants.find(r => r.id === cart[0].product.restaurantId);
            const finalCash = Math.max(0, cTotal + cFee - walletDiscount);

            const docRef = await addDoc(collection(db, "orders"), {
                orderNumber: nextNum, userId, items: cart, total: finalCash, walletAmountUsed: walletDiscount,
                date: new Date().toISOString(), status: 'unassigned', address: { ...addr, phone: user.phone },
                deliveryFee: dFee, branchId: rest?.branchId || 'main',
                restaurant: rest ? { id: rest.id, name: rest.name, latitude: rest.latitude, longitude: rest.longitude, commissionRate: rest.commissionRate } : null,
                appliedCoupon: coupon ? { code: coupon.code, discountAmount: appliedDisc } : null
            });

            if (walletDiscount > 0) {
                await updateDoc(doc(db, "wallets", userId), { balance: increment(-walletDiscount) });
                await addDoc(collection(db, "walletTransactions"), {
                    userId, type: 'order_payment', amount: walletDiscount, timestamp: new Date().toISOString(), description: `دفع ثمن طلب #${nextNum}`
                });
            }
            if (coupon) updateDoc(doc(db, "coupons", coupon.id), { usedCount: increment(1), usedBy: arrayUnion(userId) });
            
            const adminMsg = `🔔 *طلب جديد!* \n📌 #${nextNum}\n🏠 ${rest?.name}\n💰 ${formatCurrency(finalCash)}`;
            telegramConfigs.filter(c => c.type === 'admin_orders' && (c.targetBranchId === 'all' || c.targetBranchId === rest?.branchId)).forEach(c => sendTelegramMessage(c.chatId, adminMsg));

            clearCart();
            return docRef.id;
        } catch (e) { return null; }
    }, [userId, user, cart, coupons, restaurants, cartTotal, telegramConfigs, toast, clearCart]);

    const value = {
        isLoading: bannersLoading || restaurantsLoading || ordersLoading, 
        isMainDataReady: !bannersLoading && !restaurantsLoading && !ordersLoading, 
        placeOrder, createSupportTicket: (m: Message) => createTicketHook(m, userId!, user?.name || 'زبون', addresses[0]?.deliveryZone),
        addMessageToTicket: addMsgHook, cart, addToCart, removeFromCart, updateCartQuantity, clearCart, cartTotal, userId, user, addresses, 
        addAddress, register, login, guestLogin, logout, isDarkMode, toggleDarkMode, walletBalance, walletTransactions, transferWalletFunds,
        showAddressSheet, setShowAddressSheet, deleteAddress: (id: string) => updateDoc(doc(db, "addresses", id), { userId: 'deleted' }),
        mySupportTickets: useMemo(() => supportTickets.filter(t => t.userId === userId).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.timestamp).getTime()), [userId, supportTickets]),
        activeTab, previousTab, setActiveTab, selectedProductId, setSelectedProductId, selectedRestaurantId, setSelectedRestaurantId
    };

    return <AppContext.Provider value={value as any}>{children}</AppContext.Provider>;
};
