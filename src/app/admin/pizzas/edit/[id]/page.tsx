
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { usePizzas } from '@/hooks/use-pizzas';
import { useToppings } from '@/hooks/use-toppings';
import type { Pizza, Topping } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Trash2, PlusCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  name: z.string().min(3, { message: 'O nome deve ter pelo menos 3 caracteres.' }),
  description: z.string().min(10, { message: 'A descrição deve ter pelo menos 10 caracteres.' }),
  priceS: z.coerce.number().min(0, { message: 'O preço deve ser um número positivo.' }),
  priceM: z.coerce.number().min(0, { message: 'O preço deve ser um número positivo.' }),
  priceL: z.coerce.number().min(0, { message: 'O preço deve ser um número positivo.' }),
  image: z.string().url({ message: 'Por favor, insira uma URL de imagem válida.' }),
  defaultToppings: z.array(z.string()),
});

export default function EditPizzaPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const { toast } = useToast();
  const { pizzas, updatePizza, deletePizza, loading: pizzasLoading } = usePizzas();
  const { toppings, loading: toppingsLoading } = useToppings();

  const [pizza, setPizza] = useState<Pizza | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      defaultToppings: [],
    }
  });
  
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);
  
  useEffect(() => {
    if (id && !pizzasLoading) {
      const pizzaData = pizzas.find(p => p.id === Number(id));
      if (pizzaData) {
        setPizza(pizzaData);
        form.reset({
          name: pizzaData.name,
          description: pizzaData.description,
          priceS: pizzaData.prices.S,
          priceM: pizzaData.prices.M,
          priceL: pizzaData.prices.L,
          image: pizzaData.image,
          defaultToppings: pizzaData.defaultToppings,
        });
      } else {
        toast({ title: "Erro", description: "Pizza não encontrada.", variant: "destructive" });
        router.push('/admin/dashboard');
      }
    }
  }, [id, router, form, toast, pizzas, pizzasLoading]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!pizza) return;

    const updatedPizzaData: Pizza = {
        ...pizza,
        name: values.name,
        description: values.description,
        prices: {
            S: values.priceS,
            M: values.priceM,
            L: values.priceL,
        },
        image: values.image,
        defaultToppings: values.defaultToppings,
    };

    updatePizza(updatedPizzaData);
    
    toast({
      title: 'Pizza Atualizada!',
      description: `Os dados da pizza "${values.name}" foram salvos.`,
    });
    router.push('/admin/dashboard');
  };

  const handleDelete = () => {
    if (!pizza) return;
    deletePizza(pizza.id);
    toast({
        title: 'Pizza Excluída!',
        description: `A pizza "${pizza.name}" foi removida do cardápio.`,
    });
    router.push('/admin/dashboard');
  }

  const handleAddTopping = (toppingName: string) => {
    const currentToppings = form.getValues('defaultToppings');
    if (!currentToppings.includes(toppingName)) {
        form.setValue('defaultToppings', [...currentToppings, toppingName]);
    }
  };

  const handleRemoveTopping = (toppingName: string) => {
    const currentToppings = form.getValues('defaultToppings');
    form.setValue('defaultToppings', currentToppings.filter(t => t !== toppingName));
  };


  const imageUrl = form.watch('image');
  const currentToppings = form.watch('defaultToppings');
  const availableToppings = toppings.filter(t => !currentToppings.includes(t.name));

  if (authLoading || pizzasLoading || toppingsLoading || !pizza) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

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
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Editar Pizza: {pizza.name}</CardTitle>
                    <CardDescription>Atualize os detalhes da pizza abaixo. As alterações serão refletidas no cardápio.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-2 space-y-6">
                            <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Nome da Pizza</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ex: Margherita Clássica" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Descrição</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="Descreva os ingredientes e o sabor da pizza" {...field} />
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
                        </div>
                        <div className="flex flex-col items-center">
                            <FormLabel>Pré-visualização</FormLabel>
                            <div className="mt-2 relative w-full aspect-square rounded-md border border-dashed flex items-center justify-center">
                            {imageUrl && imageUrl.startsWith('http') ? (
                                <Image src={imageUrl} alt="Pré-visualização da Pizza" fill style={{objectFit: 'cover'}} className="rounded-md" />
                            ) : (
                                <span className="text-sm text-muted-foreground">URL inválida</span>
                            )}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField
                        control={form.control}
                        name="priceS"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Preço (Pequena)</FormLabel>
                            <FormControl>
                            <Input type="number" step="0.01" placeholder="10.99" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="priceM"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Preço (Média)</FormLabel>
                            <FormControl>
                            <Input type="number" step="0.01" placeholder="13.99" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="priceL"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Preço (Grande)</FormLabel>
                            <FormControl>
                            <Input type="number" step="0.01" placeholder="16.99" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    </div>
                </CardContent>
                </Card>

                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Ingredientes Padrão</CardTitle>
                        <CardDescription>Adicione ou remova os ingredientes padrão para esta pizza.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {currentToppings.map(toppingName => (
                                <Badge key={toppingName} variant="secondary" className="text-base py-1 pl-3 pr-1">
                                    {toppingName}
                                    <button type="button" onClick={() => handleRemoveTopping(toppingName)} className="ml-2 rounded-full hover:bg-destructive/20 p-0.5">
                                        <XCircle className="h-4 w-4 text-destructive" />
                                    </button>
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                    <CardFooter>
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button type="button" variant="outline">
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Adicionar Ingrediente
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                {availableToppings.length > 0 ? (
                                    availableToppings.map(topping => (
                                        <DropdownMenuItem key={topping.id} onClick={() => handleAddTopping(topping.name)}>
                                            {topping.name}
                                        </DropdownMenuItem>
                                    ))
                                ) : (
                                    <DropdownMenuItem disabled>Nenhum ingrediente disponível</DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </CardFooter>
                </Card>

                 <div className="flex justify-between items-center pt-6 mt-6 border-t">
                    <div>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button type="button" variant="destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Excluir Pizza
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Esta ação não pode ser desfeita. Isso irá excluir permanentemente a pizza do seu cardápio.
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
      </div>
    </div>
  );
}

    