
import { z } from 'zod';

export interface User {
  id: string; 
  name: string;
  email?: string;
  phone: string;
  password?: string;
  isAdmin: boolean;
  isGuest?: boolean;
  shortWalletId?: string; 
}

export interface WalletTransaction {
    id: string;
    userId: string;
    type: 'deposit' | 'withdraw' | 'transfer_in' | 'transfer_out' | 'order_payment' | 'refund';
    amount: number;
    description: string;
    timestamp: string;
    relatedUserId?: string; 
    relatedUserName?: string;
}

export interface Address {
    id: string;
    name: string; 
    phone: string;
    deliveryZone: string;
    latitude?: number;
    longitude?: number;
    details?: string; 
    branchId?: string; 
    userId: string;
}

export interface ProductSize {
  name: string;
  price: number;
  stock: number;
  isUnlimited?: boolean; 
  isActive?: boolean; 
}

export interface Product {
  id: string;
  name:string;
  description: string;
  price: number;
  wholesalePrice?: number;
  discountPrice?: number;
  sizes?: ProductSize[];
  stock: number;
  image: string;
  categoryId: string; 
  storeSectionId?: string; 
  restaurantId: string;
  status: 'approved' | 'pending';
  branchId: string;
  isActive?: boolean;
  isUnlimitedStock?: boolean;
}

export interface Category {
  id: string;
  name: string;
  image?: string; // صورة الزر في الرئيسية
  fallbackImage?: string; // صورة البديل للمتاجر والمنتجات
  iconName?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface Restaurant {
  id: string;
  restaurantNumber: string;
  name: string;
  image: string;
  rating: number;
  latitude?: number;
  longitude?: number;
  openTime?: string; 
  closeTime?: string; 
  isStoreOpen?: boolean; 
  isManualClosed?: boolean; 
  loginCode: string;
  commissionRate: number;
  discountPercentage?: number; 
  branchId: string;
  categoryId: string; 
  menuSections?: string[]; 
  isFeatured?: boolean;
  walletBalance?: number; 
  balanceAdjustment?: number;
  lastSettleAt?: string; 
  oneSignalId?: string; 
  oneSignalWebId?: string; 
  notificationPreference?: 'app' | 'web' | 'both'; 
}

export interface Branch {
    id: string;
    name: string;
    locationName: string;
    createdAt: string;
}

export interface Banner {
  id: string;
  image: string;
  linkType?: 'none' | 'product' | 'restaurant';
  link: string;
  isFeatured?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: ProductSize;
}

export interface DeliveryZone {
  id: string;
  name: string;
  branchId: string; 
}

export interface DeliveryWorker {
    id: string;
    name: string;
    password?: string;
    lastDeliveredAt?: string | null; 
    isOnline?: boolean;
    isActive?: boolean; 
    branchId: string;
    idleCount?: number; 
    latitude?: number;
    longitude?: number;
    walletBalance?: number; 
    officeDebt?: number; 
    balanceAdjustment?: number;
    debtAdjustment?: number;
    lastProfitSettleAt?: string; 
    lastDebtSettleAt?: string; 
}

export type OrderStatus = 'unassigned' | 'pending_assignment' | 'preparing' | 'confirmed' | 'ready_for_pickup' | 'on_the_way' | 'delivered' | 'cancelled';

export interface Order {
    id: string;
    orderNumber?: number; 
    userId: string;
    items: CartItem[];
    total: number;
    date: string; 
    status: OrderStatus;
    address: Address;
    deliveryFee: number;
    deliveryWorkerId: string | null;
    deliveryWorker: {id: string; name: string} | null;
    isPaid: boolean;
    isFeePaid: boolean;
    isOrderPaidToOffice: boolean;
    isBalanceProcessed?: boolean; 
    branchId: string;
    confirmedAt?: string; 
    isArchived?: boolean; 
    walletAmountUsed?: number;
    walletAmountAdded?: number;
    appliedCoupon: {
      code: string;
      discountAmount: number;
    } | null;
    restaurant: {
        id: string;
        name: string;
        latitude?: number | null;
        longitude?: number | null;
        commissionRate?: number;
        discountPercentage?: number;
        oneSignalId?: string;
        oneSignalWebId?: string;
        notificationPreference?: 'app' | 'web' | 'both';
    } | null;
}

export interface WithdrawRequest {
    id: string;
    type: 'restaurant' | 'delivery';
    targetId: string;
    targetName: string;
    amount: number; 
    commissionAmount?: number; 
    netAmount: number; 
    status: 'pending' | 'completed' | 'rejected';
    requestedAt: string;
    branchId: string;
}

export interface Message {
    role: 'user' | 'assistant' | 'admin';
    content: string;
    timestamp: string;
}

export interface SupportTicket {
    id: string;
    userId: string;
    userName: string;
    createdAt: string;
    isResolved: boolean;
    history: Message[];
    branchId: string;
}

export interface Coupon {
    id: string;
    code: string;
    discountType: 'fixed'; 
    discountValue: number;
    isFullDiscount?: boolean;
    maxUses: number;
    usedCount: number;
    usedBy: string[]; 
    restaurantId?: string;
    isFirstOrderOnly?: boolean;
    discountTarget: 'total' | 'delivery';
}

export interface AppSettings {
    id?: string;
    isMaintenanceMode: boolean;
    maintenanceMessage?: string;
    featuredStoreIds?: string[];
    featuredBannerIds?: string[];
    totalVisits?: number;
}

export interface AdminAccess {
    id: string;
    deviceId: string;
    shortId?: string;
    branchId: string;
    status: 'approved' | 'pending';
    requestedAt: string;
    approvedAt?: string;
    deviceName?: string;
    ip?: string;
}

export interface TelegramConfig {
    id: string;
    name: string;
    chatId: string;
    type: 'owner' | 'worker' | 'restaurant' | 'admin_orders';
    workerId?: string;
    restaurantId?: string;
    targetBranchId?: string; 
}
