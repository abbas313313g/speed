
"use client";
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowRight, FileText, ShieldCheck, UserCheck, Instagram } from 'lucide-react';

export default function PrivacyPolicyPage() {
    const router = useRouter();

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] bg-[#f8fafc] dark:bg-slate-950">
            <header className="p-5 border-b flex items-center justify-between bg-white dark:bg-slate-900 shrink-0 flex-row-reverse shadow-sm rounded-b-[2.5rem]">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-2xl h-12 w-12 bg-slate-50">
                    <ArrowRight className="h-6 w-6 text-primary" />
                </Button>
                <h1 className="text-2xl font-black text-slate-800 dark:text-white">الخصوصية والشروط</h1>
                 <div className="w-12"></div>
            </header>
            <div className="flex-1 overflow-auto p-6 space-y-8 text-right">
                 <div className="text-center mb-10">
                     <div className="p-6 bg-primary/10 rounded-[2.5rem] w-fit mx-auto mb-4 border-2 border-primary/5 shadow-inner">
                        <FileText className="h-14 w-14 text-primary animate-pulse"/>
                     </div>
                     <h2 className="text-2xl font-black text-slate-800 dark:text-white italic">سياسة خصوصية سبيد</h2>
                     <p className="text-muted-foreground font-black mt-1 uppercase tracking-[0.2em] text-[8px] opacity-60">آخر تحديث: يوليو ٢٠٢٤</p>
                 </div>

                 <div className="space-y-6">
                     <div className="p-6 bg-white dark:bg-slate-900 rounded-[2.2rem] shadow-xl border border-white dark:border-slate-800">
                         <h3 className="font-black text-lg flex items-center gap-2 justify-end text-primary">مقدمة <ShieldCheck className="h-5 w-5"/></h3>
                         <p className="mt-3 text-slate-600 dark:text-slate-400 font-bold leading-relaxed text-xs">
                             نحن في سبيد شوب نلتزم بحماية خصوصيتك. توضح هذه السياسة كيفية جمعنا واستخدامنا وحمايتنا لمعلوماتك الشخصية عند استخدامك لتطبيقنا.
                         </p>
                     </div>
                      <div className="p-6 bg-white dark:bg-slate-900 rounded-[2.2rem] shadow-xl border border-white dark:border-slate-800">
                         <h3 className="font-black text-lg flex items-center gap-2 justify-end text-primary">المعلومات التي نجمعها <UserCheck className="h-5 w-5"/></h3>
                         <ul className="mt-4 text-slate-600 dark:text-slate-400 font-bold space-y-3 text-xs">
                             <li className="flex items-center gap-2 justify-end"><span className="bg-primary/10 p-1.5 rounded-lg text-[9px] font-black text-primary border border-primary/10">اسمك، هاتف، عناوين</span> :معلومات التعريف</li>
                             <li className="flex items-center gap-2 justify-end"><span className="bg-primary/10 p-1.5 rounded-lg text-[9px] font-black text-primary border border-primary/10">موقعك الجغرافي (GPS)</span> :معلومات الموقع</li>
                             <li className="flex items-center gap-2 justify-end"><span className="bg-primary/10 p-1.5 rounded-lg text-[9px] font-black text-primary border border-primary/10">سجل الطلبات والبحث</span> :بيانات العمليات</li>
                         </ul>
                     </div>
                 </div>

                 <div className="pt-10 pb-32 text-center space-y-4">
                    <p className="text-[9px] text-muted-foreground font-black uppercase tracking-[0.3em] opacity-30">حقوق الملكية محفوظة © سبيد</p>
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-xl border-2 border-primary/5 inline-block px-10 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full -mr-8 -mt-8" />
                        <h3 className="text-base font-black text-slate-800 dark:text-white mb-4 relative z-10">
                            برمجيات: <span className="text-primary italic">عباس المهدوي</span>
                        </h3>
                        <a 
                            href="https://instagram.com/0ap_4i" 
                            target="_blank" 
                            className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl active:scale-90 transition-all relative z-10"
                        >
                            <Instagram className="h-5 w-5" />
                            <span>@0ap_4i</span>
                        </a>
                    </div>
                 </div>
            </div>
        </div>
    );
}
