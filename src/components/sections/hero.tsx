
'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowDown, Edit } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Autoplay from "embla-carousel-autoplay";
import { useSlides } from '@/hooks/use-slides';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';

export default function Hero() {
  const { slides, loading } = useSlides();
  const { user } = useAuth();
  const router = useRouter();

  const adminEmails = ['admin@slice.com'];
  const isAdmin = user && adminEmails.includes(user.email ?? '');

  return (
    <section className="relative w-full group">
       {isAdmin && (
        <Button 
          onClick={() => router.push('/admin/carousel')}
          className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Edit className="mr-2 h-4 w-4" />
          Editar Carrossel
        </Button>
      )}
      <Carousel
        className="w-full"
        plugins={[Autoplay({ delay: 5000, stopOnInteraction: true })]}
        opts={{ loop: true }}
      >
        <CarouselContent className="h-[60vh] md:h-[80vh]">
          {slides.map((slide) => (
            <CarouselItem key={slide.id}>
              <div className="relative h-full w-full flex items-center justify-center text-white">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  className="object-cover"
                  priority={slide.id === 1}
                />
                <div className="absolute inset-0 bg-black/50" />
                <div className="relative z-10 text-center p-4">
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold font-headline mb-4 drop-shadow-lg">
                    {slide.title}
                  </h1>
                  <p className="text-lg md:text-xl max-w-2xl mx-auto mb-8 drop-shadow-md">
                    {slide.description}
                  </p>
                  <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg px-8 py-6 rounded-full shadow-lg transition-transform transform hover:scale-105">
                    <Link href="#menu">
                      Peça Agora
                      <ArrowDown className="ml-2 h-5 w-5 animate-bounce" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10 hidden md:flex" />
        <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10 hidden md:flex" />
      </Carousel>
    </section>
  );
}
