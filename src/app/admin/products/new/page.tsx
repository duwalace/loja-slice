
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { usePizzas } from '@/hooks/use-pizzas';
import { useSides } from '@/hooks/use-sides';
import { useDrinks } from '@/hooks/use-drinks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const baseSchema = z.object({
  type: z.enum(['pizza', 'side', 'drink'], { required_error: 'O tipo do produto é obrigatório.'}),
  name: z.string().min(2, { message: 'O nome deve ter pelo menos 2 caracteres.' }),
  image: z.string().url({ message: 'Por favor, insira uma URL de imagem válida.' }),
});

const pizzaSchema = baseSchema.extend({
  description: z.string().min(10, { message: 'A descrição deve ter pelo menos 10 caracteres.' }).or(z.literal('')),
  priceS: z.coerce.number().min(0, { message: 'O preço deve ser um número positivo.' }),
  priceM: z.coerce.number().min(0, { message: 'O preço deve ser um número positivo.' }),
  priceL: z.coerce.number().min(0, { message: 'O preço deve ser um número positivo.' }),
});

const itemSchema = baseSchema.extend({
    price: z.coerce.number().min(0, { message: 'O preço deve ser um número positivo.' }),
});


const formSchema = z.discriminatedUnion("type", [
    pizzaSchema.extend({ type: z.literal("pizza") }),
    itemSchema.extend({ type: z.literal("side") }),
    itemSchema.extend({ type: z.literal("drink") }),
]);


export default function NewProductPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { addPizza, loading: pizzasLoading } = usePizzas();
  const { addSide, loading: sidesLoading } = useSides();
  const { addDrink, loading: drinksLoading } = useDrinks();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        type: 'pizza',
        name: '',
        image: '',
        description: '',
        priceS: 0,
        priceM: 0,
        priceL: 0,
    }
  });

  const productType = form.watch('type');
  
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const id = Date.now();
    let successMessage = '';
    
    if (values.type === 'pizza') {
        addPizza({ 
            id, 
            name: values.name,
            description: values.description || '',
            image: values.image,
            prices: { S: values.priceS, M: values.priceM, L: values.priceL },
            defaultToppings: []
        });
        successMessage = `A pizza "${values.name}" foi criada.`;
    } else if (values.type === 'side') {
        addSide({
            id,
            name: values.name,
            image: values.image,
            price: values.price,
        });
        successMessage = `O acompanhamento "${values.name}" foi criado.`;
    } else if (values.type === 'drink') {
        addDrink({
            id,
            name: values.name,
            image: values.image,
            price: values.price,
        })
        successMessage = `A bebida "${values.name}" foi criada.`;
    }
    
    toast({
      title: 'Produto Adicionado!',
      description: successMessage,
    });
    router.push('/admin/dashboard');
  };

  const imageUrl = form.watch('image');
  const isLoading = authLoading || pizzasLoading || sidesLoading || drinksLoading;

  if (isLoading) {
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
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Adicionar Novo Produto</CardTitle>
            <CardDescription>Preencha os detalhes do novo produto. As informações serão refletidas no cardápio.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                 <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Tipo de Produto</FormLabel>
                            <Select onValueChange={(value) => {
                                const newType = value as 'pizza' | 'side' | 'drink';
                                field.onChange(newType);
                                const currentValues = form.getValues();
                                form.reset({
                                    name: currentValues.name,
                                    image: currentValues.image,
                                    type: newType,
                                    description: '',
                                    priceS: 0,
                                    priceM: 0,
                                    priceL: 0,
                                    price: 0,
                                });
                            }} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o tipo de produto" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="pizza">Pizza</SelectItem>
                                <SelectItem value="side">Acompanhamento</SelectItem>
                                <SelectItem value="drink">Bebida</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-6">
                        <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Nome do Produto</FormLabel>
                            <FormControl>
                                <Input placeholder="Ex: Margherita Clássica" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                        {productType === 'pizza' && (
                            <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Descrição (Pizza)</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="Descreva os ingredientes e o sabor da pizza" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                        )}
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
                            <Image src={imageUrl} alt="Pré-visualização do Produto" fill style={{objectFit: 'cover'}} className="rounded-md" />
                        ) : (
                            <span className="text-sm text-muted-foreground">Insira uma URL válida</span>
                        )}
                        </div>
                    </div>
                </div>

                {productType === 'pizza' ? (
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
                ) : (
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
                )}

                <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => router.back()}>
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Adicionar Produto
                    </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
