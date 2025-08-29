
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { useToppings } from '@/hooks/use-toppings';
import { usePizzas } from '@/hooks/use-pizzas';
import type { Topping, Pizza } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  name: z.string().min(2, { message: 'O nome deve ter pelo menos 2 caracteres.' }),
  price: z.coerce.number().min(0, { message: 'O preço deve ser um número positivo.' }),
});

export default function EditToppingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const { toast } = useToast();
  
  const { toppings, updateTopping, deleteTopping, loading: toppingsLoading } = useToppings();
  const { pizzas, updateMultiplePizzas, loading: pizzasLoading } = usePizzas();

  const [topping, setTopping] = useState<Topping | null>(null);
  const [selectedPizzas, setSelectedPizzas] = useState<Set<number>>(new Set());

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });
  
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);
  
  useEffect(() => {
    if (id && !toppingsLoading && !pizzasLoading) {
      const toppingData = toppings.find(t => t.id === Number(id));
      if (toppingData) {
        setTopping(toppingData);
        form.reset({
          name: toppingData.name,
          price: toppingData.price,
        });

        // Initialize selected pizzas
        const initialSelected = new Set<number>();
        pizzas.forEach(pizza => {
          if (pizza.defaultToppings.includes(toppingData.name)) {
            initialSelected.add(pizza.id);
          }
        });
        setSelectedPizzas(initialSelected);

      } else {
        toast({ title: "Erro", description: "Ingrediente não encontrado.", variant: "destructive" });
        router.push('/admin/toppings');
      }
    }
  }, [id, router, form, toast, toppings, toppingsLoading, pizzas, pizzasLoading]);


  const handlePizzaSelectionChange = (pizzaId: number) => {
    setSelectedPizzas(prev => {
        const newSet = new Set(prev);
        if (newSet.has(pizzaId)) {
            newSet.delete(pizzaId);
        } else {
            newSet.add(pizzaId);
        }
        return newSet;
    });
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!topping) return;

    const oldToppingName = topping.name;
    const newToppingName = values.name;

    // 1. Update the topping itself
    const updatedToppingData: Topping = {
        ...topping,
        ...values
    };
    updateTopping(updatedToppingData);

    // 2. Determine which pizzas need updating
    const pizzasToUpdate: Pizza[] = [];
    pizzas.forEach(pizza => {
      const hasTopping = pizza.defaultToppings.includes(oldToppingName);
      const shouldHaveTopping = selectedPizzas.has(pizza.id);
      
      let needsUpdate = false;
      let newToppingsList = [...pizza.defaultToppings];

      if (hasTopping && !shouldHaveTopping) {
        // Remove the topping
        newToppingsList = newToppingsList.filter(t => t !== oldToppingName);
        needsUpdate = true;
      } else if (!hasTopping && shouldHaveTopping) {
        // Add the new topping name
        newToppingsList.push(newToppingName);
        needsUpdate = true;
      } else if (hasTopping && shouldHaveTopping && oldToppingName !== newToppingName) {
        // Rename the topping
        newToppingsList = newToppingsList.map(t => (t === oldToppingName ? newToppingName : t));
        needsUpdate = true;
      }
      
      if (needsUpdate) {
        pizzasToUpdate.push({ ...pizza, defaultToppings: newToppingsList });
      }
    });
    
    // 3. Update all modified pizzas at once
    if (pizzasToUpdate.length > 0) {
      updateMultiplePizzas(pizzasToUpdate);
    }
    
    toast({
      title: 'Ingrediente Atualizado!',
      description: `Os dados e associações do ingrediente "${values.name}" foram salvos.`,
    });
    router.push('/admin/toppings');
  };

  const handleDelete = () => {
    if (!topping) return;

    // Remove the topping from all pizzas that have it
    const pizzasToUpdate = pizzas
        .filter(pizza => pizza.defaultToppings.includes(topping.name))
        .map(pizza => ({
            ...pizza,
            defaultToppings: pizza.defaultToppings.filter(t => t !== topping.name)
        }));
    
    if (pizzasToUpdate.length > 0) {
        updateMultiplePizzas(pizzasToUpdate);
    }

    // Delete the topping itself
    deleteTopping(topping.id);

    toast({
        title: 'Ingrediente Excluído!',
        description: `O ingrediente "${topping.name}" foi removido permanentemente.`,
    });
    router.push('/admin/toppings');
  }

  if (authLoading || toppingsLoading || pizzasLoading || !topping) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-muted/40 p-4 sm:p-8">
      <div className="w-full max-w-xl">
        <div className="mb-4">
            <Button asChild variant="outline" size="sm">
                <Link href="/admin/toppings">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar para Ingredientes
                </Link>
            </Button>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl font-headline">Editar Ingrediente: {topping.name}</CardTitle>
                <CardDescription>Atualize o nome, o preço e em quais pizzas este ingrediente aparece.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome do Ingrediente</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Pepperoni" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Preço Adicional</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="1.50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Aplicado a Pizzas</CardTitle>
                    <CardDescription>Selecione as pizzas que devem ter este ingrediente por padrão.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ScrollArea className="h-48 rounded-md border p-4">
                        <div className="space-y-2">
                           {pizzas.map(pizza => (
                                <div key={pizza.id} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`pizza-${pizza.id}`}
                                        checked={selectedPizzas.has(pizza.id)}
                                        onCheckedChange={() => handlePizzaSelectionChange(pizza.id)}
                                    />
                                    <label
                                        htmlFor={`pizza-${pizza.id}`}
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                    >
                                        {pizza.name}
                                    </label>
                                </div>
                           ))}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
            
            <div className="flex justify-between items-center pt-4">
                <div>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button type="button" variant="destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Excluir Ingrediente
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta ação não pode ser desfeita. Isso irá excluir permanentemente o ingrediente e removê-lo de todas as pizzas.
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
