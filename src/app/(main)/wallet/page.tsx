
"use client";

import { useContext, useState } from "react";
import { AppContext } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, cn } from "@/lib/utils";
import { Wallet, ArrowRightLeft, Send, History, Loader2, ArrowRight, User, Fingerprint, ReceiptText, ArrowUpCircle, ArrowDownCircle, Coins } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

export default function WalletPage() {
    const context = useContext(AppContext);
    const { toast } = useToast();
    const [targetId, setTargetId] = useState("");
    const [amount, setAmount] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);

    if (!context || !context.user) return null;
    const { user, walletBalance, walletTransactions, transferWalletFunds, setActiveTab } = context;

    const handleTransfer = async (e: React.FormEvent) => {
        e.preventDefault();
        const val = parseFloat(amount);
        if (!targetId || isNaN(val) || val <= 100) {
            toast({ title: "الرجاء إدخال بيانات صحيحة", variant: "destructive" });
            return;
        }

        setIsProcessing(true);
        const success = await transferWalletFunds(targetId.trim().toUpperCase(), val);
        if (success) {
            setTargetId("");
            setAmount("");
        }
        setIsProcessing(false);
    };

    return (
        <div className="p-4 space-y-8 bg-[#f8fafc] dark:bg-slate-950 h-full overflow-y-auto pb-40 text-right animate-in fade-in duration-500">
            <header className="flex items-center gap-4 flex-row-reverse bg-white dark:bg-slate-900 p-5 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
                <Button variant="outline" size="icon" onClick={() => setActiveTab(0)} className="rounded-2xl h-12 w-12 border-2 text-primary shadow-sm">
                    <ArrowRight className="h-6 w-6" />
                </Button>
                <div className="text-right flex-1">
                    <h1 className="text-2xl font-black text-slate-800 dark:text-white italic">محفظتي الذكية</h1>
                    <p className="text-muted-foreground font-bold text-[9px] uppercase tracking-widest opacity-60">نظام التحويل السحابي الآمن</p>
                </div>
            </header>

            <Card className="rounded-[2.8rem] border-none shadow-2xl bg-primary text-white overflow-hidden p-8 relative">
                <div className="absolute left-[-20px] top-[-20px] opacity-10"><Wallet className="h-40 w-40" /></div>
                <div className="relative z-10 flex flex-col gap-6">
                    <div className="flex justify-between items-center flex-row-reverse">
                        <div className="text-right">
                             <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">الرصيد المتاح</p>
                             <div className="text-5xl font-black tracking-tighter drop-shadow-lg">{formatCurrency(walletBalance)}</div>
                        </div>
                        <div className="p-5 bg-white/20 rounded-[2rem] backdrop-blur-xl border border-white/20 shadow-inner">
                            <Coins className="h-10 w-10 text-white" />
                        </div>
                    </div>

                    <div className="p-6 bg-black/20 rounded-[2.2rem] border-2 border-dashed border-white/40 flex flex-col items-center gap-2 shadow-inner">
                        <p className="text-[11px] font-black text-white uppercase tracking-widest">معرف المحفظة الخاص بك (Wallet ID)</p>
                        <div 
                            className="text-4xl font-black tracking-[0.2em] font-mono select-all cursor-copy bg-white/10 px-6 py-2 rounded-xl border border-white/20" 
                            onClick={() => { 
                                if (user.shortWalletId) {
                                    navigator.clipboard.writeText(user.shortWalletId); 
                                    toast({ title: "تم نسخ المعرف بنجاح ✅" }); 
                                }
                            }}
                        >
                            {user.shortWalletId || '---'}
                        </div>
                        <p className="text-[9px] font-bold text-white/50 italic">اضغط على المعرف أعلاه لنسخه ومشاركته للتحويل</p>
                    </div>
                </div>
            </Card>

            <section className="space-y-4">
                <div className="flex items-center gap-2 justify-end px-2">
                    <h2 className="text-xl font-black text-slate-800 dark:text-white">تحويل رصيد</h2>
                    <ArrowRightLeft className="h-5 w-5 text-primary" />
                </div>
                <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6">
                    <form onSubmit={handleTransfer} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground pr-1">معرف المحفظة المستلمة (ID)</label>
                            <div className="relative">
                                <Fingerprint className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground opacity-30" />
                                <Input 
                                    placeholder="مثلاً: 123456AB" 
                                    value={targetId} 
                                    onChange={(e) => setTargetId(e.target.value.toUpperCase())}
                                    className="h-14 rounded-2xl text-center text-xl font-black bg-slate-50 dark:bg-slate-800 border-none shadow-inner"
                                    dir="ltr"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-muted-foreground pr-1">المبلغ المراد تحويله (IQD)</label>
                            <Input 
                                type="number" 
                                placeholder="0" 
                                value={amount} 
                                onChange={(e) => setAmount(e.target.value)}
                                className="h-16 rounded-2xl text-center text-3xl font-black bg-slate-50 dark:bg-slate-800 border-none shadow-inner text-primary"
                            />
                        </div>
                        <Button 
                            type="submit" 
                            disabled={isProcessing || !targetId || !amount}
                            className="w-full h-20 rounded-[2rem] text-2xl font-black shadow-xl shadow-primary/20 gap-3 active:scale-95 transition-all"
                        >
                            {isProcessing ? <Loader2 className="h-8 w-8 animate-spin" /> : <Send className="h-8 w-8" />}
                            تأكيد التحويل السريع
                        </Button>
                    </form>
                </Card>
            </section>

            <section className="space-y-4">
                <div className="flex items-center gap-2 justify-end px-2">
                    <h2 className="text-xl font-black text-slate-800 dark:text-white">سجل المعاملات</h2>
                    <History className="h-5 w-5 text-primary" />
                </div>
                <div className="space-y-3">
                    {walletTransactions.length === 0 ? (
                        <div className="p-20 text-center bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-100 dark:border-slate-800 flex flex-col items-center gap-3">
                            <ReceiptText className="h-12 w-12 text-slate-200" />
                            <p className="text-muted-foreground font-bold italic">لا توجد حركات مالية حتى الآن.</p>
                        </div>
                    ) : (
                        walletTransactions.map((tx) => (
                            <Card key={tx.id} className="rounded-3xl border-none shadow-md bg-white dark:bg-slate-900 p-5 flex items-center justify-between flex-row-reverse group hover:shadow-xl transition-all">
                                <div className="flex items-center gap-4 flex-row-reverse">
                                    <div className={cn(
                                        "p-3 rounded-2xl shadow-sm",
                                        tx.type === 'deposit' || tx.type === 'transfer_in' ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                                    )}>
                                        {tx.type === 'deposit' || tx.type === 'transfer_in' ? <ArrowDownCircle className="h-6 w-6" /> : <ArrowUpCircle className="h-6 w-6" />}
                                    </div>
                                    <div className="text-right">
                                        <p className="font-black text-sm text-slate-800 dark:text-white">{tx.description}</p>
                                        <p className="text-[9px] font-bold text-muted-foreground mt-1">{new Date(tx.timestamp).toLocaleString('ar-IQ')}</p>
                                    </div>
                                </div>
                                <div className="text-left">
                                    <p className={cn(
                                        "text-xl font-black tracking-tighter",
                                        tx.type === 'deposit' || tx.type === 'transfer_in' ? "text-green-600" : "text-red-600"
                                    )}>
                                        {tx.type === 'deposit' || tx.type === 'transfer_in' ? '+' : '-'}{formatCurrency(tx.amount)}
                                    </p>
                                    <Badge variant="outline" className="text-[8px] font-black h-5 border-slate-100">
                                        {tx.type === 'order_payment' ? 'دفع طلب' : tx.type === 'transfer_out' ? 'مرسل' : tx.type === 'transfer_in' ? 'مستلم' : 'إيداع'}
                                    </Badge>
                                </div>
                            </Card>
                        ))
                    )}
                </div>
            </section>
        </div>
    );
}
