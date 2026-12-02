
"use client";

import { useState, useContext } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Loader2, CheckCircle2, ArrowRight, User, Phone, FileText, Navigation, ShieldCheck, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAddresses } from "@/hooks/useAddresses";
import { Separator } from "@/components/ui/separator";
import { AppContext } from "@/contexts/AppContext";

export default function AddAddressPage() {
  const { toast } = useToast();
  const context = useContext(AppContext);
  const { addAddress } = useAddresses();
  
  const [address, setAddress] = useState({
    name: "",
    deliveryZone: "عام",
    details: "",
    latitude: 0,
    longitude: 0,
    branchId: "main"
  });
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!context || !context.user) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handleFetchLocation = () => {
    setIsFetchingLocation(true);
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setAddress(prev => ({ ...prev, latitude: position.coords.latitude, longitude: position.coords.longitude }));
                toast({ title: "تم تحديد موقعك بدقة عالية 🛰️" });
                setIsFetchingLocation(false);
            },
            () => {
                toast({ title: "يرجى تفعيل الموقع بدقة عالية.", variant: "destructive" });
                setIsFetchingLocation(false);
            },
            { enableHighAccuracy: true, timeout: 15000 }
        );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.name || address.latitude === 0) {
      toast({ title: "يرجى إكمال البيانات وتحديد الموقع", variant: "destructive" });
      return;
    }
    
    setIsSaving(true);
    try {
        await addAddress(address as any);
        context.setActiveTab(0);
        toast({ title: "تم حفظ العنوان بنجاح! 🎉" });
    } catch (e) {
        toast({ title: "خطأ في الحفظ", variant: "destructive" });
    } finally {
        setIsSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-8 bg-[#f8fafc] dark:bg-slate-950 h-full overflow-y-auto pb-40 text-right animate-in fade-in slide-in-from-left-4 duration-500">
      <header className="flex items-center gap-4 flex-row-reverse">
        <Button variant="outline" size="icon" onClick={() => context?.setActiveTab(0)} className="rounded-2xl h-12 w-12 border-2 text-primary shadow-sm">
            <ArrowRight className="h-6 w-6" />
        </Button>
        <div className="text-right flex-1">
            <h1 className="text-3xl font-black text-slate-800 dark:text-white">إضافة عنوان جديد</h1>
            <p className="text-muted-foreground font-bold text-[10px] mt-2 uppercase tracking-widest opacity-60">التوصيل متاح ضمن الحدود المسموحة</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-xl border border-white dark:border-slate-800 space-y-6">
            <div className="space-y-4">
                <h3 className="text-xs font-black text-primary flex items-center gap-2 px-1 justify-end">
                    ١. معلومات التواصل <User className="h-4 w-4" />
                </h3>
                <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black pr-1 text-muted-foreground uppercase">اسم الموقع (منزل، عمل...)</Label>
                        <Input
                            name="name"
                            placeholder="مثلاً: منزلي"
                            value={address.name}
                            onChange={handleChange}
                            className="h-14 rounded-2xl font-bold bg-slate-50 dark:bg-slate-800 border-none shadow-inner text-right"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black pr-1 text-muted-foreground uppercase flex items-center gap-1 justify-end">رقم الهاتف (ثابت وموثق) <Lock className="h-2 w-2"/></Label>
                        <div className="h-14 rounded-2xl font-black bg-slate-100 dark:bg-slate-800 border-2 border-dashed flex items-center justify-center text-xl tracking-[0.2em] text-slate-400 select-none" dir="ltr">
                            {context.user?.phone}
                        </div>
                        <p className="text-[9px] font-bold text-primary text-center italic">تم اعتماد رقم حسابك لضمان وصول الطلبات بدقة.</p>
                    </div>
                </div>
            </div>

            <Separator className="opacity-10" />

            <div className="space-y-4">
                <h3 className="text-xs font-black text-primary flex items-center gap-2 px-1 justify-end">
                    ٢. تحديد الموقع الدقيق <Navigation className="h-4 w-4" />
                </h3>
                <button
                    type="button"
                    className={`w-full py-10 flex flex-col items-center justify-center gap-3 border-4 border-dashed rounded-[2.8rem] transition-all active:scale-95 ${address.latitude !== 0 ? 'border-green-500 bg-green-50' : 'border-primary/20 bg-slate-50'}`}
                    onClick={handleFetchLocation}
                    disabled={isFetchingLocation}
                >
                    {isFetchingLocation ? (
                        <Loader2 className="animate-spin h-12 w-12 text-primary" />
                    ) : address.latitude !== 0 ? (
                        <CheckCircle2 className="h-12 w-12 text-green-500 animate-in zoom-in" />
                    ) : (
                        <MapPin className="h-12 w-12 text-primary" />
                    )}
                    <span className="font-black text-sm">{address.latitude !== 0 ? "تم تحديد الموقع بنجاح ✅" : "اضغط لتحديد موقعك الحالي"}</span>
                </button>
            </div>

            <div className="space-y-4">
                <h3 className="text-xs font-black text-primary flex items-center gap-2 px-1 justify-end">
                    ٣. ملاحظات إضافية <FileText className="h-4 w-4" />
                </h3>
                <Textarea
                    name="details"
                    placeholder="مثال: رقم الزقاق، أقرب نقطة دالة..."
                    value={address.details}
                    onChange={handleChange}
                    className="rounded-[1.8rem] min-h-[100px] font-bold shadow-inner bg-slate-50 dark:bg-slate-800 border-none p-5 text-right"
                />
            </div>
        </div>

        <div className="space-y-4 text-center">
            <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-muted-foreground px-10 leading-relaxed">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                <p>بمجرد الحفظ، أنت توافق على <button type="button" onClick={() => context?.setActiveTab(8)} className="text-primary border-b border-primary/20">سياسة الخصوصية</button>.</p>
            </div>
            <Button type="submit" className="w-full h-20 rounded-[2.5rem] text-2xl font-black shadow-2xl" disabled={address.latitude === 0 || isSaving}>
                {isSaving ? <Loader2 className="animate-spin h-7 w-7" /> : "تثبيت العنوان والمتابعة"}
            </Button>
        </div>
      </form>
    </div>
  );
}
