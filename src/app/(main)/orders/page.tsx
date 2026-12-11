
"use client";

import { useMemo, useState, useEffect, useContext } from 'react';
import { Button } from '@/components/ui/button';
import { ShoppingBag, XCircle, Loader2, CheckCircle2, Clock, Bike, Store, Package, Receipt, MapPin, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn, formatCurrency } from '@/lib/utils';
import type { Order, OrderStatus } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useOrders } from '@/hooks/useOrders';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AppContext } from '@/contexts/AppContext';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function OrdersPage() {
    const { toast } = useToast();
    const context = useContext(AppContext);
    const [processingOrderId, setProcessingOrderId] = useState<string | null>(null);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const { allOrders, isLoading: ordersLoading, updateOrderStatus } = useOrders();
    
    const userId = context?.userId;

    const myOrders = useMemo(() => {
      // حماية صارمة: الضيف لا يملك أي طلبات ولن يرى طلبات غيره أبداً
      if (!userId || userId === 'guest_user' || !allOrders) return [];
      return allOrders.filter(o => o.userId === userId).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [userId, allOrders]);

    const handleCancelOrder = async (orderId: string) => {
        setProcessingOrderId(orderId);
        try {
            await updateOrderStatus(orderId, 'cancelled');
            toast({ title: "تم إلغاء طلبك بنجاح ✅" });
            setSelectedOrder(null);
        } catch (e) {
            toast({ title: "فشل الإلغاء، يرجى المحاولة لاحقاً", variant: "destructive"});
        } finally {
            setProcessingOrderId(null);
        }
    }

    const getStatusVariant = (status: OrderStatus) => {
        switch (status) {
            case 'unassigned': return 'bg-gray-400';
            case 'pending_assignment': return 'bg-blue-400 animate-pulse';
            case 'confirmed': return 'bg-purple-500';
            case 'preparing': return 'bg-orange-500';
            case 'ready_for_pickup': return 'bg-teal-500';
            case 'on_the_way': return 'bg-blue-600';
            case 'delivered': return 'bg-green-600';
            case 'cancelled': return 'bg-red-600';
            default: return 'bg-gray-500';
        }
    }

    const getStatusText = (status: OrderStatus) => {
        switch (status) {
            case 'unassigned': return "بانتظار الموافقة";
            case 'pending_assignment': return "جاري البحث عن مندوب";
            case 'confirmed': return "تم التأكيد";
            case 'preparing': return "قيد التجهيز";
            case 'ready_for_pickup': return "جاهز للاستلام";
            case 'on_the_way': return "في الطريق إليك";
            case 'delivered': return "تم التوصيل";
            case 'cancelled': return "تم رفض الطلب";
            default: return status;
        }
    }

    const renderStepper = (order: Order) => {
        const steps = [
            { label: 'بانتظار الموافقة', status: ['unassigned', 'pending_assignment', 'confirmed'], color: 'bg-slate-400' },
            { label: 'يتم التجهيز', status: ['preparing'], color: 'bg-orange-500' },
            { label: 'جاهز', status: ['ready_for_pickup'], color: 'bg-teal-500' },
            { label: 'قيد التوصيل', status: ['on_the_way'], color: 'bg-blue-600' },
            { label: 'تم التوصيل', status: ['delivered'], color: 'bg-green-600' }
        ];

        if (order.status === 'cancelled') {
            return (
                <div className="p-6 bg-red-50 rounded-2xl border-2 border-dashed border-red-200 flex flex-col items-center gap-3 animate-in zoom-in">
                    <XCircle className="h-12 w-12 text-red-600" />
                    <p className="font-black text-red-700 text-lg">نعتذر، تم رفض الطلب</p>
                    <p className="text-[10px] font-bold text-red-400">تواصل مع الدعم الفني لمزيد من التفاصيل</p>
                </div>
            );
        }

        const currentStepIndex = steps.findIndex(s => s.status.includes(order.status));

        return (
            <div className="space-y-6 py-4">
                {steps.map((step, idx) => {
                    const isCompleted = idx < currentStepIndex || order.status === 'delivered';
                    const isCurrent = idx === currentStepIndex && order.status !== 'delivered';
                    
                    return (
                        <div key={idx} className="relative flex items-start gap-4 flex-row-reverse group">
                            {idx < steps.length - 1 && (
                                <div className={cn(
                                    "absolute top-8 right-4 w-1 h-12 -mr-0.5 z-0",
                                    idx < currentStepIndex ? "bg-green-500" : "bg-slate-100"
                                )} />
                            )}
                            
                            <div className={cn(
                                "h-8 w-8 rounded-full z-10 shrink-0 flex items-center justify-center transition-all duration-500",
                                isCompleted ? "bg-green-500 text-white" : (isCurrent ? "bg-primary text-white scale-110 shadow-lg shadow-primary/30" : "bg-slate-100 text-slate-300")
                            )}>
                                {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : (isCurrent ? <Clock className="h-5 w-5 animate-spin" /> : idx + 1)}
                            </div>
                            
                            <div className="flex-1 text-right pt-1">
                                <p className={cn(
                                    "font-black text-sm transition-colors",
                                    isCompleted || isCurrent ? "text-slate-800" : "text-slate-300"
                                )}>{step.label}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    }

    if (ordersLoading) {
        return <div className="p-8 text-center animate-pulse font-black text-primary">جارِ مزامنة طلباتك...</div>;
    }

    if (myOrders.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)] text-center p-8 bg-[#f8fafc]">
                <div className="p-12 bg-white rounded-[3rem] shadow-2xl space-y-6">
                    <ShoppingBag className="h-20 w-20 text-muted-foreground/30 mx-auto" />
                    <div>
                        <h2 className="text-2xl font-black text-slate-800">{userId === 'guest_user' ? "سجل الدخول" : "لا يوجد طلبات بعد!"}</h2>
                        <p className="text-muted-foreground font-bold mt-2">{userId === 'guest_user' ? "يجب إنشاء حساب لتتمكن من الطلب وتتبع وجباتك." : "عندما تقوم بطلب ما، ستجده هنا."}</p>
                    </div>
                    <Button onClick={() => context?.setActiveTab(0)} className="w-full h-14 rounded-2xl font-black">
                        {userId === 'guest_user' ? "الذهاب للرئيسية" : "اطلب الآن"}
                    </Button>
                </div>
            </div>
        );
    }
    
    return (
        <div className="p-4 space-y-6 pb-40 text-right h-full overflow-y-auto">
            <header>
                <h1 className="text-3xl font-black text-primary italic">طلباتي</h1>
                <p className="text-muted-foreground font-bold">تتبع حالة وجباتك الحالية والسابقة</p>
            </header>

            <div className="space-y-4">
                {myOrders.map(order => (
                    <Card 
                        key={order.id} 
                        onClick={() => setSelectedOrder(order)}
                        className="rounded-[2.2rem] border-none shadow-lg bg-white overflow-hidden active:scale-95 transition-all cursor-pointer group"
                    >
                        <CardHeader className="pb-3 border-b border-muted/50 bg-slate-50/50">
                            <div className="flex justify-between items-start flex-row-reverse">
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">فاتورة رقم</p>
                                    <CardTitle className="text-xl font-black tracking-tighter">#{order.orderNumber}</CardTitle>
                                </div>
                                <Badge className={cn("text-white font-black rounded-xl h-8 px-4", getStatusVariant(order.status))}>
                                    {getStatusText(order.status)}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-4 flex items-center justify-between flex-row-reverse">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-primary/5 rounded-2xl"><Store className="h-6 w-6 text-primary" /></div>
                                <div className="text-right">
                                    <p className="font-black text-slate-800 truncate max-w-[150px]">{order.restaurant?.name || 'متجر سبيد'}</p>
                                    <p className="text-[9px] font-bold text-muted-foreground mt-0.5">{new Date(order.date).toLocaleString('ar-IQ')}</p>
                                </div>
                            </div>
                            <div className="text-left">
                                <p className="text-xl font-black text-primary tracking-tighter">{formatCurrency(order.total)}</p>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">المجموع الكلي</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Dialog open={!!selectedOrder} onOpenChange={(v) => !v && setSelectedOrder(null)}>
                <DialogContent className="sm:max-w-md rounded-[3rem] p-0 overflow-hidden border-none shadow-2xl bg-white max-h-[90vh] flex flex-col text-right">
                    {selectedOrder && (
                        <>
                            <DialogHeader className="p-6 bg-slate-900 text-white shrink-0 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full -mr-16 -mt-16" />
                                <div className="flex justify-between items-center flex-row-reverse relative z-10">
                                    <div className="text-right">
                                        <DialogTitle className="text-2xl font-black italic tracking-tighter">تفاصيل الطلب #{selectedOrder.orderNumber}</DialogTitle>
                                        <p className="text-[10px] font-bold opacity-60 mt-1">{new Date(selectedOrder.date).toLocaleString('ar-IQ')}</p>
                                    </div>
                                    <button onClick={() => setSelectedOrder(null)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                                        <X className="h-6 w-6" />
                                    </button>
                                </div>
                            </DialogHeader>

                            <ScrollArea className="flex-1 w-full h-full p-6">
                                <div className="space-y-8 pb-10">
                                    <div className="space-y-4">
                                        <h3 className="font-black text-slate-800 flex items-center gap-2 justify-end">
                                            مسار التوصيل <Bike className="h-5 w-5 text-primary" />
                                        </h3>
                                        <div className="bg-slate-50 p-6 rounded-[2.5rem] border-2 border-dashed">
                                            {renderStepper(selectedOrder)}
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="font-black text-slate-800 flex items-center gap-2 justify-end">
                                            قائمة الوجبات <Package className="h-5 w-5 text-primary" />
                                        </h3>
                                        <div className="space-y-3">
                                            {selectedOrder.items.map((item, idx) => (
                                                <div key={idx} className="flex justify-between items-center p-4 bg-white rounded-2xl border shadow-sm flex-row-reverse">
                                                    <div className="text-right">
                                                        <p className="font-black text-sm">{item.product.name}</p>
                                                        {item.selectedSize && <Badge variant="secondary" className="text-[8px] font-black h-4 mt-1">{item.selectedSize.name}</Badge>}
                                                    </div>
                                                    <span className="font-black text-primary px-3 py-1 bg-primary/10 rounded-xl">x{item.quantity}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="p-6 bg-primary text-white rounded-[2.5rem] shadow-xl space-y-3 relative overflow-hidden">
                                        <div className="absolute left-[-20px] top-[-20px] opacity-10"><Receipt className="h-32 w-32" /></div>
                                        <div className="flex justify-between items-center flex-row-reverse text-xs font-black opacity-80">
                                            <span>سعر الوجبات:</span>
                                            <span>{formatCurrency(selectedOrder.total - selectedOrder.deliveryFee)}</span>
                                        </div>
                                        <div className="flex justify-between items-center flex-row-reverse text-xs font-black opacity-80">
                                            <span>أجور التوصيل:</span>
                                            <span>{formatCurrency(selectedOrder.deliveryFee)}</span>
                                        </div>
                                        <Separator className="opacity-20" />
                                        <div className="flex justify-between items-center flex-row-reverse relative z-10">
                                            <span className="text-lg font-black italic">الإجمالي كاش:</span>
                                            <span className="text-4xl font-black tracking-tighter">{formatCurrency(selectedOrder.total)}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <h3 className="font-black text-slate-800 flex items-center gap-2 justify-end">
                                            عنوان التوصيل <MapPin className="h-5 w-5 text-primary" />
                                        </h3>
                                        <div className="p-4 bg-slate-50 rounded-2xl border text-right">
                                            <p className="font-black text-sm">{selectedOrder.address.name}</p>
                                            <p className="text-xs font-bold text-muted-foreground mt-1">{selectedOrder.address.deliveryZone} - {selectedOrder.address.details || 'بدون ملاحظات'}</p>
                                        </div>
                                    </div>

                                    {['unassigned', 'pending_assignment', 'confirmed'].includes(selectedOrder.status) && (
                                        <div className="pt-4">
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="outline" className="w-full h-14 rounded-2xl font-black text-destructive border-destructive/20 hover:bg-destructive/5 gap-2">
                                                        {processingOrderId === selectedOrder.id ? <Loader2 className="animate-spin h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                                                        إلغاء هذا الطلب الآن
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent className="rounded-[2.5rem]">
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle className="text-right font-black">إلغاء الطلب؟</AlertDialogTitle>
                                                        <AlertDialogDescription className="text-right font-bold">هل أنت متأكد؟ سيتم حذف الطلب من النظام فوراً.</AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter className="flex-row gap-3">
                                                        <AlertDialogCancel className="flex-1 rounded-xl">تراجع</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleCancelOrder(selectedOrder.id)} className="flex-1 bg-destructive rounded-xl">نعم، إلغاء</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                    )}
                                </div>
                            </ScrollArea>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
