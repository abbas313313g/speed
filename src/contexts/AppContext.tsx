
"use client";

import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { collection, doc, arrayUnion, updateDoc, getDocs, query, where, onSnapshot, addDoc, limit, orderBy, increment, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import { safeStorage, formatCurrency } from '@/lib/utils';
import { ToastAction } from '@/components/ui/toast';
import type { 
    Product, SupportTicket, Coupon, Address, CartItem, Message, ProductSize, Restaurant, Order, OrderStatus, User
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
    const [showAddressSheet, setShowAddressSheet] = useState(false);

    useEffect(() => {
        try {
            let id = safeStorage.get(STORAGE_KEY);
            if (id) {
                setUserId(id);
                if (id !== 'guest_user') {
                    getDoc(doc(db, "users", id)).then(docSnap => {
                        if (docSnap.exists()) {
                            setUser({ id, ...docSnap.data() } as User);
                        }
                    });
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
    }, []);

    useEffect(() => {
        if (!userId || userId === 'guest_user') return;
        return onSnapshot(doc(db, "wallets", userId), (docSnap) => {
            setWalletBalance(docSnap.exists() ? docSnap.data().balance || 0 : 0);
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
                toast({ title: "رقم الهاتف غير صحيح", description: "يجب أن يكون 11 رقماً ويبدأ بـ 077 أو 078 أو 079", variant: "destructive" });
                return false;
            }
            const snap = await getDocs(query(collection(db, "users"), where("phone", "==", cleanPhone), limit(1)));
            if (!snap.empty) {
                toast({ title: "هذا الرقم مسجل مسبقاً", variant: "destructive" });
                return false;
            }
            const newId = uuidv4();
            const userData = { name, phone: cleanPhone, password, isAdmin: false, createdAt: new Date().toISOString() };
            await setDoc(doc(db, "users", newId), userData);
            setUserId(newId);
            setUser({ id: newId, ...userData } as User);
            safeStorage.set(STORAGE_KEY, newId);
            toast({ title: "تم إنشاء الحساب بنجاح! 🎉" });
            return true;
        } catch (e) { 
            toast({ title: "فشل إنشاء الحساب السحابي", variant: "destructive" });
            return false; 
        }
    };

    const login = async (phone: string, password: string) => {
        try {
            const cleanPhone = phone.trim();
            const snap = await getDocs(query(collection(db, "users"), where("phone", "==", cleanPhone), where("password", "==", password), limit(1)));
            if (snap.empty) {
                toast({ title: "الرقم أو كلمة المرور غير صحيحة", variant: "destructive" });
                return false;
            }
            const id = snap.docs[0].id;
            const data = snap.docs[0].data();
            setUserId(id);
            setUser({ id, ...data } as User);
            safeStorage.set(STORAGE_KEY, id);
            toast({ title: "تم تسجيل الدخول بنجاح ✅" });
            return true;
        } catch (e) { 
            toast({ title: "فشل تسجيل الدخول", variant: "destructive" });
            return false; 
        }
    };

    const guestLogin = () => {
        setUserId('guest_user');
        setUser({ id: 'guest_user', name: 'ضيف سبيد', phone: '', isAdmin: false, isGuest: true });
        safeStorage.set(STORAGE_KEY, 'guest_user');
        toast({ title: "أهلاً بك كضيف في سبيد شوب!" });
    };

    const logout = () => {
        safeStorage.remove(STORAGE_KEY);
        safeStorage.remove('speedShopCart');
        window.location.reload();
    };

    const addAddress = useCallback(async (a: Omit<Address, 'id' | 'userId' | 'phone'>) => {
        if (!userId || userId === 'guest_user' || !user?.phone) {
            toast({ title: "يرجى تسجيل حساب أولاً", description: "لا يمكن إضافة عناوين أو طلب وجبات كضيف لضمان التوثيق.", variant: "destructive" });
            return;
        }
        try {
            // ربط رقم هاتف الحساب بالعنوان بشكل ثابت ومنع التغيير
            await addDoc(collection(db, "addresses"), { 
                ...a, 
                userId, 
                phone: user.phone 
            });
        } catch (e) {
            toast({ title: "خطأ سحابي", variant: "destructive" });
        }
    }, [userId, user, toast]);

    const addToCart = useCallback((product: Product, quantity: number, selectedSize?: ProductSize): boolean => {
        if (!userId || userId === 'guest_user') {
            toast({ title: "يجب تسجيل الدخول للطلب", description: "قم بإنشاء حسابك لربط طلباتك برقم هاتف حقيقي.", variant: "destructive" });
            return false;
        }
        if (addresses.length === 0) {
            setShowAddressSheet(true);
            return false;
        }
        if (cart.length > 0 && cart[0].product.restaurantId !== product.restaurantId) {
            toast({
                title: "تنبيه",
                description: "لديك طلبات من متجر آخر، هل تريد استبدال السلة؟",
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
        if (!userId || userId === 'guest_user' || cart.length === 0 || !user?.phone) {
            toast({ title: "يجب تسجيل الدخول برقم هاتف حقيقي للطلب", variant: "destructive" });
            return null;
        }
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

            // ضمان استخدام رقم الهاتف الموثق للحساب فقط
            const docRef = await addDoc(collection(db, "orders"), {
                orderNumber: nextNum, 
                userId, 
                items: cart, 
                total: finalCash, 
                walletAmountUsed: walletDiscount,
                date: new Date().toISOString(), 
                status: 'unassigned', 
                address: { ...addr, phone: user.phone }, // فرض الرقم الموثق
                deliveryFee: dFee, 
                branchId: rest?.branchId || 'main',
                restaurant: rest ? { id: rest.id, name: rest.name, latitude: rest.latitude, longitude: rest.longitude, commissionRate: rest.commissionRate } : null,
                appliedCoupon: coupon ? { code: coupon.code, discountAmount: appliedDisc } : null
            });

            if (walletDiscount > 0) updateDoc(doc(db, "wallets", userId), { balance: increment(-walletDiscount) });
            if (coupon) updateDoc(doc(db, "coupons", coupon.id), { usedCount: increment(1), usedBy: arrayUnion(userId) });
            
            const adminMsg = `🔔 *طلب جديد!* \n📌 #${nextNum}\n🏠 ${rest?.name}\n💰 ${formatCurrency(finalCash)}\n📞 ${user.phone}`;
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
        addAddress, register, login, guestLogin, logout, isDarkMode, toggleDarkMode, walletBalance, showAddressSheet, setShowAddressSheet,
        deleteAddress: (id: string) => updateDoc(doc(db, "addresses", id), { userId: 'deleted' }),
        mySupportTickets: useMemo(() => supportTickets.filter(t => t.userId === userId).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [userId, supportTickets]),
        activeTab, previousTab, setActiveTab, selectedProductId, setSelectedProductId, selectedRestaurantId, setSelectedRestaurantId
    };

    return <AppContext.Provider value={value as any}>{children}</AppContext.Provider>;
};
