
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/hooks/use-auth';
import type { Side, Drink, ItemType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useMoveItem } from '@/hooks/use-move-item';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

const formSchema = z.object({
  name: z.string().min(2, { message: 'O nome deve ter pelo menos 2 caracteres.' }),
  price: z.coerce.number().min(0, { message: 'O preço deve ser um número positivo.' }),
  image: z.string().url({ message: 'Por favor, insira uma URL de imagem válida.' }),
  type: z.enum(['side', 'drink'], { required_error: 'O tipo do item é obrigatório.'}),
});

type EditableItem = Side | Drink;

export default function EditItemPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { id } = params;
  const initialType = searchParams.get('type') as ItemType | null;
  const { toast } = useToast();
  const { 
    item, 
    loading: itemLoading, 
    updateItem, 
    deleteItem, 
    moveItem 
  } = useMoveItem(Number(id), initialType);

  const [currentItem, setCurrentItem] = useState<EditableItem | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });
  
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);
  
  useEffect(() => {
    // Only proceed if the item has been loaded and exists
    if (itemLoading) return;

    if (item) {
      setCurrentItem(item.data);
      form.reset({
        name: item.data.name,
        price: item.data.price,
        image: item.data.image,
        type: item.type,
      });
    } else {
        toast({ title: "Erro", description: "Item não encontrado.", variant: "destructive" });
        router.push('/admin/dashboard');
    }
  }, [item, itemLoading, form, toast, router]);


  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!currentItem || !initialType) return;

    const updatedItemData = {
        ...currentItem,
        name: values.name,
        price: values.price,
        image: values.image,
    };
    
    if(values.type !== initialType) {
        moveItem(values.type);
    } else {
        updateItem(updatedItemData);
    }
    
    toast({
      title: 'Item Atualizado!',
      description: `Os dados de "${values.name}" foram salvos.`,
    });
    router.push('/admin/dashboard');
  };

  const handleDelete = () => {
    if(!currentItem) return;
    deleteItem();
     toast({
      title: 'Item Excluído!',
      description: `O item "${currentItem.name}" foi removido.`,
    });
    router.push('/admin/dashboard');
  }

  const imageUrl = form.watch('image');

  if (authLoading || itemLoading || !currentItem || !initialType) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  const pageTitle = 'Editar Item';

  return (
    <div className="flex min-h-screen flex-col items-center bg-muted/40 p-4 sm:p-8">
      <div className="w-full max-w-4xl">
        <div className="mb-4">
            <Button asChild variant="outline" size="sm">
                <Link href="/admin/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar ao Dashboard
                </Link>
            </Button>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">{pageTitle}: {currentItem.name}</CardTitle>
            <CardDescription>Atualize os detalhes do item abaixo. As alterações serão refletidas no cardápio.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-6">
                        <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Nome do Item</FormLabel>
                            <FormControl>
                                <Input placeholder="Ex: Pão de Alho" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                         <FormField
                            control={form.control}
                            name="image"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>URL da Imagem</FormLabel>
                                <FormControl>
                                    <Input placeholder="https://exemplo.com/imagem.jpg" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                         />
                         <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="price"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Preço</FormLabel>
                                    <FormControl>
                                    <Input type="number" step="0.01" placeholder="4.99" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tipo</FormLabel>
                                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione um tipo" />
                                        </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="side">Acompanhamento</SelectItem>
                                            <SelectItem value="drink">Bebida</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </div>
                    </div>
                    <div className="flex flex-col items-center">
                        <FormLabel>Pré-visualização</FormLabel>
                        <div className="mt-2 relative w-full aspect-square rounded-md border border-dashed flex items-center justify-center">
                        {imageUrl && imageUrl.startsWith('http') ? (
                            <Image src={imageUrl} alt="Pré-visualização do Item" fill style={{objectFit: 'cover'}} className="rounded-md" />
                        ) : (
                            <span className="text-sm text-muted-foreground">URL inválida</span>
                        )}
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center pt-4">
                     <div>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button type="button" variant="destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Excluir Item
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Esta ação não pode ser desfeita. Isso irá excluir permanentemente o item do seu cardápio.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDelete}>Continuar</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => router.back()}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={form.formState.isSubmitting}>
                            {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Salvar Alterações
                        </Button>
                    </div>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
