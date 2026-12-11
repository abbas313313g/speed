
"use client";

import { useContext } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Home, PlusCircle, Trash2, MessageSquareHeart, Shield, Moon, Sun, Wallet, ArrowLeft } from "lucide-react";
import { useAddresses } from "@/hooks/useAddresses";
import { AppContext } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';

export default function AccountPage() {
  const context = useContext(AppContext);
  const { addresses, deleteAddress, isLoading } = useAddresses();

  if (!context) return null;
  const { setActiveTab, isDarkMode, toggleDarkMode, walletBalance } = context;

  if (isLoading) {
    return <div className="p-8 text-center animate-pulse">جار التحميل...</div>;
  }

  return (
    <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-right">
      <header className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-black text-primary">حسابي</h1>
            <p className="text-muted-foreground text-sm font-bold">إدارة المحفظة والعناوين</p>
        </div>
        <Button variant="outline" size="icon" onClick={toggleDarkMode} className="h-11 w-11 rounded-2xl border-2">
            {isDarkMode ? <Sun className="h-5 w-5 text-yellow-500" /> : <Moon className="h-5 w-5 text-slate-700" />}
        </Button>
      </header>

      <Card 
        onClick={() => setActiveTab(12)}
        className="rounded-[2.2rem] border-none shadow-xl bg-primary text-white overflow-hidden relative cursor-pointer active:scale-95 transition-all"
      >
          <div className="absolute right-[-10px] top-[-10px] opacity-10"><Wallet className="h-20 w-20" /></div>
          <CardContent className="p-6 flex justify-between items-center flex-row-reverse">
              <div className="text-right">
                  <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">رصيد محفظتي</p>
                  <div className="text-3xl font-black tracking-tighter">{formatCurrency(walletBalance)}</div>
                  <div className="flex items-center gap-1 mt-1 opacity-60">
                      <span className="text-[8px] font-bold">عرض السجل</span>
                      <ArrowLeft className="h-2 w-2" />
                  </div>
              </div>
              <div className="p-4 bg-white/20 rounded-[1.5rem] backdrop-blur-md">
                  <Wallet className="h-7 w-7 text-white" />
              </div>
          </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-3">
         <button 
            onClick={() => setActiveTab(6)}
            className="flex items-center gap-3 p-4 bg-white dark:bg-slate-900 border-2 border-primary/20 text-primary rounded-[1.5rem] font-black text-base shadow-sm"
         >
            <PlusCircle className="h-5 w-5" />
            إضافة عنوان جديد
        </button>
        <div className="grid grid-cols-2 gap-3">
            <button 
                onClick={() => setActiveTab(7)}
                className="flex flex-col items-center justify-center gap-1.5 p-4 bg-card dark:bg-slate-900 border-2 rounded-[1.5rem] font-bold text-primary transition-all active:bg-primary active:text-white"
            >
                <MessageSquareHeart className="h-6 w-6" />
                <span className="text-xs">الدعم الفني</span>
            </button>
            <button 
                onClick={() => setActiveTab(8)}
                className="flex flex-col items-center justify-center gap-1.5 p-4 bg-card dark:bg-slate-900 border-2 rounded-[1.5rem] font-bold text-muted-foreground transition-all active:bg-muted"
            >
                <Shield className="h-6 w-6" />
                <span className="text-xs">الخصوصية</span>
            </button>
        </div>
      </div>
      

      <div className="space-y-4">
        <h2 className="text-xl font-black">عناويني المسجلة</h2>
        {addresses.length === 0 ? (
          <div className="text-center p-10 bg-muted/20 rounded-[2rem] border-2 border-dashed">
            <p className="text-muted-foreground font-bold text-xs">لا توجد عناوين مسجلة.</p>
          </div>
        ) : (
          addresses.map((address) => (
            <Card key={address.id} className="rounded-[1.8rem] border-none shadow-md bg-white dark:bg-slate-900">
              <CardHeader className="pb-2 p-4">
                <div className="flex justify-between items-start flex-row-reverse">
                    <div className="flex items-center gap-3 flex-row-reverse text-right">
                        <div className="p-3 bg-secondary rounded-2xl shrink-0">
                             <Home className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                            <CardTitle className="text-lg font-bold truncate">{address.name}</CardTitle>
                            <CardDescription className="text-xs font-medium">{address.phone}</CardDescription>
                        </div>
                    </div>
                    <button 
                        onClick={() => deleteAddress(address.id)}
                        className="p-2 text-destructive bg-destructive/10 rounded-xl"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="p-3 bg-muted/30 rounded-xl">
                    <p className="text-xs text-muted-foreground font-bold leading-relaxed">{address.details || address.deliveryZone}</p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
