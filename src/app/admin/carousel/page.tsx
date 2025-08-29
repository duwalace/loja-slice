
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { useSlides } from '@/hooks/use-slides';
import type { Slide } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const formSchema = z.object({
  slides: z.array(z.object({
    id: z.number(),
    image: z.string().url({ message: 'Por favor, insira uma URL de imagem válida.' }),
    title: z.string().min(3, { message: 'O título deve ter pelo menos 3 caracteres.' }),
    description: z.string().min(10, { message: 'A descrição deve ter pelo menos 10 caracteres.' }),
  }))
});

export default function EditCarouselPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { slides: currentSlides, updateSlides, loading: slidesLoading } = useSlides();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        slides: [],
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "slides"
  });
  
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);
  
  useEffect(() => {
    if (currentSlides.length > 0) {
        form.reset({ slides: currentSlides });
    }
  }, [currentSlides, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    updateSlides(values.slides);
    toast({
      title: 'Carrossel Atualizado!',
      description: 'As alterações no carrossel da página inicial foram salvas.',
    });
    router.push('/');
  };

  const watchedSlides = form.watch('slides');

  if (authLoading || slidesLoading) {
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
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar para a Página Inicial
                </Link>
            </Button>
        </div>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-2xl font-headline">Editar Carrossel</CardTitle>
                        <CardDescription>Atualize as imagens, títulos e descrições dos slides do carrossel da página inicial.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        {fields.map((field, index) => (
                             <Card key={field.id} className="p-4">
                                <CardHeader>
                                    <CardTitle>Slide {index + 1}</CardTitle>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <FormField
                                            control={form.control}
                                            name={`slides.${index}.title`}
                                            render={({ field }) => (
                                                <FormItem>
                                                <FormLabel>Título</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Título do slide" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`slides.${index}.description`}
                                            render={({ field }) => (
                                                <FormItem>
                                                <FormLabel>Descrição</FormLabel>
                                                <FormControl>
                                                    <Textarea placeholder="Descrição do slide" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                         <FormField
                                            control={form.control}
                                            name={`slides.${index}.image`}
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
                                    <div className="flex flex-col items-center justify-center">
                                        <div className="relative w-full aspect-video rounded-md border border-dashed flex items-center justify-center bg-muted">
                                            {watchedSlides?.[index]?.image && watchedSlides[index].image.startsWith('http') ? (
                                                <Image src={watchedSlides[index].image} alt={`Pré-visualização do Slide ${index + 1}`} fill style={{objectFit: 'cover'}} className="rounded-md" />
                                            ) : (
                                                <div className="text-center text-muted-foreground">
                                                    <ImageIcon className="mx-auto h-12 w-12" />
                                                    <p>Insira uma URL válida</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                             </Card>
                        ))}
                    </CardContent>
                </Card>
                 <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => router.back()}>
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Salvar Alterações
                    </Button>
                </div>
            </form>
        </Form>
      </div>
    </div>
  );
}
