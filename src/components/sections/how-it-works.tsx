import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pizza, Cog, ShoppingCart, Bike } from 'lucide-react';

const steps = [
  {
    icon: <Pizza className="w-12 h-12 text-primary" />,
    title: 'Escolha Sua Pizza',
    description: 'Navegue pelo nosso cardápio e escolha sua pizza favorita ou monte a sua do zero.',
  },
  {
    icon: <Cog className="w-12 h-12 text-primary" />,
    title: 'Personalize Seu Pedido',
    description: 'Selecione sua massa, molho e adicione seus ingredientes favoritos para a pizza perfeita.',
  },
  {
    icon: <ShoppingCart className="w-12 h-12 text-primary" />,
    title: 'Finalize a Compra',
    description: 'Insira seus dados e pague com segurança. É rápido, fácil e sem complicações.',
  },
  {
    icon: <Bike className="w-12 h-12 text-primary" />,
    title: 'Aproveite Sua Refeição',
    description: 'Nós entregaremos sua pizza quentinha e fresca na sua porta. Hora de saborear!',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 sm:py-24 bg-muted/40">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-headline">Como Funciona</h2>
          <p className="text-muted-foreground mt-2 text-lg">Pedir sua pizza favorita em 4 passos fáceis.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <Card key={index} className="text-center border-2 border-transparent hover:border-primary hover:shadow-xl transition-all duration-300">
              <CardHeader>
                <div className="mx-auto bg-primary/10 rounded-full w-24 h-24 flex items-center justify-center">
                  {step.icon}
                </div>
              </CardHeader>
              <CardContent>
                <CardTitle className="mb-2 text-xl font-headline">{step.title}</CardTitle>
                <p className="text-muted-foreground">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
