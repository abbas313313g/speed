
"use client";
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowRight, FileText, ShieldCheck, UserCheck, Instagram, MapPin, Wallet, Bell, Scale, HelpCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function PrivacyPolicyPage() {
    const router = useRouter();

    return (
        <div className="flex flex-col h-full bg-[#f8fafc] dark:bg-slate-950 text-right">
            <header className="p-5 border-b flex items-center justify-between bg-white dark:bg-slate-900 shrink-0 flex-row-reverse shadow-sm rounded-b-[2.5rem] sticky top-0 z-20">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-2xl h-12 w-12 bg-slate-50 dark:bg-slate-800">
                    <ArrowRight className="h-6 w-6 text-primary" />
                </Button>
                <h1 className="text-xl font-black text-slate-800 dark:text-white">السياسات والشروط</h1>
                <div className="w-12"></div>
            </header>

            <ScrollArea className="flex-1">
                <div className="p-6 space-y-8 pb-40">
                    <div className="text-center mb-10">
                        <div className="p-6 bg-primary/10 rounded-[2.5rem] w-fit mx-auto mb-4 border-2 border-primary/5 shadow-inner">
                            <ShieldCheck className="h-14 w-14 text-primary animate-pulse"/>
                        </div>
                        <h2 className="text-2xl font-black text-slate-800 dark:text-white italic">اتفاقية استخدام سبيد شوب</h2>
                        <p className="text-muted-foreground font-black mt-1 uppercase tracking-[0.2em] text-[8px] opacity-60">تاريخ التحديث الأخير: مارس ٢٠٢٥</p>
                    </div>

                    <div className="space-y-6">
                        {/* 1. المقدمة */}
                        <div className="p-6 bg-white dark:bg-slate-900 rounded-[2.2rem] shadow-xl border border-white dark:border-slate-800">
                            <h3 className="font-black text-lg flex items-center gap-2 justify-end text-primary">١. مقدمة عامة <Scale className="h-5 w-5"/></h3>
                            <p className="mt-3 text-slate-600 dark:text-slate-400 font-bold leading-relaxed text-xs">
                                استخدامك لتطبيق سبيد شوب يعني موافقتك الكاملة على هذه الشروط. نحن وسيط تقني يربط الزبائن بالمتاجر عبر شبكة من المناديب المستقلين، ونلتزم بأعلى معايير حماية البيانات الرقمية.
                            </p>
                        </div>

                        {/* 2. جمع البيانات */}
                        <div className="p-6 bg-white dark:bg-slate-900 rounded-[2.2rem] shadow-xl border border-white dark:border-slate-800">
                            <h3 className="font-black text-lg flex items-center gap-2 justify-end text-primary">٢. البيانات التي نجمعها <UserCheck className="h-5 w-5"/></h3>
                            <ul className="mt-4 text-slate-600 dark:text-slate-400 font-bold space-y-3 text-xs">
                                <li className="flex items-center gap-2 justify-end">
                                    <span><b>بيانات الهوية:</b> الاسم الكامل، رقم الهاتف الموثق، وكلمة المرور المشفرة.</span>
                                </li>
                                <li className="flex items-center gap-2 justify-end">
                                    <span><b>بيانات الموقع (GPS):</b> نستخدم موقعك الجغرافي لتحديد تكلفة التوصيل وضمان وصول المندوب إليك بدقة.</span>
                                    <MapPin className="h-4 w-4 text-primary shrink-0"/>
                                </li>
                                <li className="flex items-center gap-2 justify-end">
                                    <span><b>السجل المالي:</b> نقوم بتسجيل حركات المحفظة، عمليات التحويل، والمبالغ المستحقة لضمان حقوقك المالية.</span>
                                    <Wallet className="h-4 w-4 text-primary shrink-0"/>
                                </li>
                            </ul>
                        </div>

                        {/* 3. مشاركة البيانات مع الأطراف الثالثة */}
                        <div className="p-6 bg-white dark:bg-slate-900 rounded-[2.2rem] shadow-xl border border-white dark:border-slate-800">
                            <h3 className="font-black text-lg flex items-center gap-2 justify-end text-primary">٣. مشاركة المعلومات <HelpCircle className="h-5 w-5"/></h3>
                            <p className="mt-3 text-slate-600 dark:text-slate-400 font-bold leading-relaxed text-xs">
                                نقوم بمشاركة اسمك، رقم هاتفك، وموقعك الجغرافي مع "المتجر" و "المندوب" المكلف بطلبك فقط لإتمام عملية التوصيل. نحن لا نبيع بياناتك لأي جهة إعلانية خارجية.
                            </p>
                        </div>

                        {/* 4. المحفظة والتحويلات */}
                        <div className="p-6 bg-white dark:bg-slate-900 rounded-[2.2rem] shadow-xl border border-white dark:border-slate-800">
                            <h3 className="font-black text-lg flex items-center gap-2 justify-end text-primary">٤. الأمان المالي <Wallet className="h-5 w-5"/></h3>
                            <p className="mt-3 text-slate-600 dark:text-slate-400 font-bold leading-relaxed text-xs">
                                جميع الأرصدة في محفظة سبيد هي أرصدة سحابية محمية برمز حسابك. عمليات التحويل بين المستخدمين هي مسؤولية المستخدم الشخصية بعد التأكد من "معرف المحفظة" الصحيح.
                            </p>
                        </div>

                        {/* 5. الإشعارات والتواصل */}
                        <div className="p-6 bg-white dark:bg-slate-900 rounded-[2.2rem] shadow-xl border border-white dark:border-slate-800">
                            <h3 className="font-black text-lg flex items-center gap-2 justify-end text-primary">٥. نظام الإشعارات <Bell className="h-5 w-5"/></h3>
                            <p className="mt-3 text-slate-600 dark:text-slate-400 font-bold leading-relaxed text-xs">
                                نستخدم تقنيات OneSignal و FCM لإرسال تحديثات الطلبات المباشرة. يمكنك التحكم في استقبال الإشعارات من إعدادات جهازك في أي وقت.
                            </p>
                        </div>

                        {/* 6. حذف الحساب */}
                        <div className="p-6 bg-white dark:bg-slate-900 rounded-[2.2rem] shadow-xl border border-white dark:border-slate-800">
                            <h3 className="font-black text-lg flex items-center gap-2 justify-end text-primary">٦. حق الحذف <FileText className="h-5 w-5"/></h3>
                            <p className="mt-3 text-slate-600 dark:text-slate-400 font-bold leading-relaxed text-xs">
                                يمكنك طلب حذف بياناتك أو حسابك نهائياً عبر التواصل مع الدعم الفني، وسيتم تنفيذ الطلب خلال ٤٨ ساعة بعد تسوية أي مستحقات مالية عالقة.
                            </p>
                        </div>
                    </div>

                    {/* Developer Credits - Compact */}
                    <div className="pt-10 text-center space-y-4">
                        <p className="text-[9px] text-muted-foreground font-black uppercase tracking-[0.3em] opacity-30">حقوق الملكية الفكرية والبرمجية محفوظة © سبيد</p>
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-[2rem] shadow-lg border-2 border-primary/5 inline-block px-8 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-12 h-12 bg-primary/5 rounded-full -mr-6 -mt-6" />
                            <h3 className="text-xs font-black text-slate-800 dark:text-white mb-3 relative z-10">
                                برمجة وتطوير: <span className="text-primary italic">عباس المهدوي</span>
                            </h3>
                            <a 
                                href="https://instagram.com/0ap_4i" 
                                target="_blank" 
                                className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-xl font-black text-[10px] shadow-md active:scale-90 transition-all relative z-10"
                            >
                                <Instagram className="h-4 w-4" />
                                <span>@0ap_4i</span>
                            </a>
                        </div>
                    </div>
                </div>
            </ScrollArea>
        </div>
    );
}

