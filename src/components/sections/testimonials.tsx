import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const testimonials = [
  {
    quote: "A melhor pizza que comi nos últimos tempos! A massa estava perfeita e a entrega foi surpreendentemente rápida. Slice é meu novo point!",
    name: 'Sara J.',
    avatar: 'SJ',
    image: 'https://picsum.photos/100/100',
    aiHint: 'woman portrait'
  },
  {
    quote: "Montar minha própria pizza foi muito divertido e ficou incrível. Os ingredientes são muito frescos. Recomendo a 'Vesúvio'!",
    name: 'Miguel R.',
    avatar: 'MR',
    image: 'https://picsum.photos/100/100',
    aiHint: 'man portrait'
  },
  {
    quote: 'Eu peço no Slice toda sexta-feira para a nossa noite de cinema em família. Qualidade consistente e sempre deliciosa. As crianças adoram!',
    name: 'Emília L.',
    avatar: 'EL',
    image: 'https://picsum.photos/100/100',
    aiHint: 'person portrait'
  },
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-16 sm:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-headline">O Que Nossos Clientes Dizem</h2>
          <p className="text-muted-foreground mt-2 text-lg">Direto da boca dos nossos felizes amantes de pizza.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="bg-muted/40 border-0 shadow-sm">
              <CardContent className="pt-6">
                <blockquote className="text-lg italic">"{testimonial.quote}"</blockquote>
                <div className="flex items-center mt-4">
                  <Avatar>
                    <AvatarImage src={`${testimonial.image}?random=${index}`} alt={testimonial.name} data-ai-hint={testimonial.aiHint} />
                    <AvatarFallback>{testimonial.avatar}</AvatarFallback>
                  </Avatar>
                  <p className="ml-4 font-semibold">{testimonial.name}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
