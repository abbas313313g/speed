
"use client";

import React, { useState, useRef } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
} from "@/components/ui/alert-dialog"
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Edit, Trash2, ShoppingBasket, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import type { Category } from '@/lib/types';
import { useCategories } from '@/hooks/useCategories';
import { compressImage } from '@/lib/utils';
import Image from 'next/image';

const EMPTY_CATEGORY: Omit<Category, 'id' | 'icon'> = {
    name: '',
    image: '',
    fallbackImage: '',
    iconName: 'ShoppingBasket',
};

export default function AdminCategoriesPage() {
  const { categories, isLoading, addCategory, updateCategory, deleteCategory } = useCategories();
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<Partial<Category>>({ ...EMPTY_CATEGORY });
  const [isCompressing, setIsCompressing] = useState<'icon' | 'fallback' | null>(null);
  
  const iconFileRef = useRef<HTMLInputElement>(null);
  const fallbackFileRef = useRef<HTMLInputElement>(null);
  
  if (isLoading) return <div className="p-20 text-center animate-pulse">جارِ جلب الأقسام...</div>;

  const handleOpenDialog = (category?: Category) => {
    if (category) {
        setIsEditing(true);
        setCurrentCategory(category);
    } else {
        setIsEditing(false);
        setCurrentCategory({ ...EMPTY_CATEGORY });
    }
    setOpen(true);
  }

  const handleImg = (type: 'icon' | 'fallback', e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          setIsCompressing(type);
          const reader = new FileReader();
          reader.onloadend = async () => {
              const compressed = await compressImage(reader.result as string, type === 'icon' ? 400 : 800, 0.6);
              if (type === 'icon') {
                  setCurrentCategory({ ...currentCategory, image: compressed });
              } else {
                  setCurrentCategory({ ...currentCategory, fallbackImage: compressed });
              }
              setIsCompressing(null);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleSave = async () => {
    if (currentCategory.name) {
        if (isEditing && currentCategory.id) {
            await updateCategory(currentCategory as any);
        } else {
            await addCategory(currentCategory as any);
        }
        setOpen(false);
    }
  };

  return (
    <div className="space-y-8 text-right">
      <header className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-black text-primary">أقسام النظام الرئيسية</h1>
            <p className="text-muted-foreground font-bold italic">ارفع صوراً حقيقية للأقسام لتعطي مظهراً فخماً للتطبيق.</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="rounded-xl h-12 px-6">إضافة قسم جديد</Button>
      </header>
      
      <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[425px] rounded-[2rem] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black text-right">{isEditing ? 'تعديل القسم' : 'إضافة قسم جديد'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-6 py-4 text-right">
                    <div className="space-y-1">
                        <Label className="font-bold">اسم القسم (مثال: برجر، صيدلية)</Label>
                        <Input value={currentCategory.name} onChange={(e) => setCurrentCategory({...currentCategory, name: e.target.value})} className="h-12 rounded-xl font-bold" />
                    </div>

                    <div className="space-y-2">
                        <Label className="font-bold text-primary">١. صورة أيقونة الزر (في الرئيسية)</Label>
                        <Button variant="outline" className="w-full h-14 rounded-xl border-dashed border-2" onClick={()=>iconFileRef.current?.click()} disabled={!!isCompressing}>
                            {isCompressing === 'icon' ? <Loader2 className="animate-spin h-5 w-5 ml-2"/> : <Upload className="h-5 w-5 ml-2"/>}
                            رفع أيقونة الزر
                        </Button>
                        <input type="file" ref={iconFileRef} className="hidden" accept="image/*" onChange={(e) => handleImg('icon', e)} />
                        {currentCategory.image && (
                            <div className="relative w-20 h-20 mx-auto rounded-2xl overflow-hidden border-4 border-primary/10 shadow-lg mt-2">
                                <Image src={currentCategory.image} fill className="object-cover" alt="" unoptimized={true} />
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label className="font-bold text-orange-600">٢. صورة البديل (للمتاجر والمنتجات بدون صور)</Label>
                        <Button variant="outline" className="w-full h-14 rounded-xl border-dashed border-2 border-orange-200" onClick={()=>fallbackFileRef.current?.click()} disabled={!!isCompressing}>
                            {isCompressing === 'fallback' ? <Loader2 className="animate-spin h-5 w-5 ml-2"/> : <ImageIcon className="h-5 w-5 ml-2"/>}
                            رفع صورة البديل
                        </Button>
                        <input type="file" ref={fallbackFileRef} className="hidden" accept="image/*" onChange={(e) => handleImg('fallback', e)} />
                        {currentCategory.fallbackImage && (
                            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border-4 border-orange-50 shadow-lg mt-2">
                                <Image src={currentCategory.fallbackImage} fill className="object-cover" alt="" unoptimized={true} />
                            </div>
                        )}
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleSave} className="w-full h-14 rounded-2xl text-xl font-black shadow-xl" disabled={!!isCompressing}>حفظ القسم</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

      <div className="bg-white rounded-[1.5rem] border shadow-xl overflow-hidden">
        <Table>
            <TableHeader className="bg-muted/50">
            <TableRow>
                <TableHead className="font-black text-right">أيقونة الزر</TableHead>
                <TableHead className="font-black text-right">صورة البديل</TableHead>
                <TableHead className="font-black text-right">اسم القسم</TableHead>
                <TableHead className="font-black text-center">إجراءات</TableHead>
            </TableRow>
            </TableHeader>
            <TableBody>
            {categories.map((category) => {
                return (
                    <TableRow key={category.id} className="h-20">
                    <TableCell>
                        <div className="relative h-12 w-12 rounded-xl overflow-hidden border shadow-sm">
                            {category.image ? (
                                <Image src={category.image} fill className="object-cover" alt="" unoptimized={true} />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-slate-50"><ShoppingBasket className="h-6 w-6 text-slate-300"/></div>
                            )}
                        </div>
                    </TableCell>
                    <TableCell>
                        <div className="relative h-12 w-24 rounded-xl overflow-hidden border shadow-sm bg-orange-50">
                            {category.fallbackImage ? (
                                <Image src={category.fallbackImage} fill className="object-cover" alt="" unoptimized={true} />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center"><ImageIcon className="h-4 w-4 text-orange-200"/></div>
                            )}
                        </div>
                    </TableCell>
                    <TableCell className="font-black text-lg">{category.name}</TableCell>
                    <TableCell>
                        <div className="flex justify-center gap-1">
                            <Button variant="outline" size="icon" onClick={() => handleOpenDialog(category)} className="rounded-xl h-10 w-10 border-2"><Edit className="h-4 w-4 text-primary" /></Button>
                            <AlertDialog>
                                <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive h-10 w-10 bg-destructive/5"><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                                <AlertDialogContent className="rounded-[2.5rem]">
                                    <AlertDialogHeader><AlertDialogTitle className="text-right font-black">حذف القسم؟</AlertDialogTitle></AlertDialogHeader>
                                    <AlertDialogFooter className="flex-row gap-3">
                                        <AlertDialogCancel className="flex-1 rounded-xl">إلغاء</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => deleteCategory(category.id)} className="flex-1 bg-destructive rounded-xl">نعم، حذف</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </TableCell>
                    </TableRow>
                )
                })}
            </TableBody>
        </Table>
      </div>
    </div>
  );
}
