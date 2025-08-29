
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Order } from '@/lib/types';
import { predictDeliveryTime } from '@/ai/flows/predict-delivery-time';
import { Loader2 } from 'lucide-react';

type Props = {
  order: Order | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (estimatedTime: string) => void;
};

export default function PredictDeliveryTimeDialog({ order, isOpen, onOpenChange, onSave }: Props) {
  const [trafficConditions, setTrafficConditions] = useState('normal');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGeneratePrediction = async () => {
    if (!order) return;
    setIsLoading(true);

    try {
      const orderDetails = order.items.map(item => `${item.name} (x${item.quantity})`).join(', ');
      const deliveryAddress = order.deliveryMethod === 'Entrega' 
        ? `${order.customer.address.street}, ${order.customer.address.city}, ${order.customer.address.zip}`
        : 'Retirada na Loja';

      const result = await predictDeliveryTime({
        orderDetails,
        deliveryAddress,
        currentTrafficConditions: trafficConditions,
      });

      onSave(result.estimatedDeliveryTime);
      toast({
        title: 'Estimativa Gerada!',
        description: 'O tempo estimado foi salvo no pedido.',
      });
      onOpenChange(false);
    } catch (error) {
      console.error('Falha ao prever o tempo de entrega:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível gerar a estimativa de tempo.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!order) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Estimar Tempo de Entrega</DialogTitle>
          <DialogDescription>
            Use IA para gerar uma estimativa de tempo para o Pedido #{order.id}.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="space-y-2">
            <Label htmlFor="traffic">Condições Atuais do Trânsito</Label>
            <Input
              id="traffic"
              value={trafficConditions}
              onChange={(e) => setTrafficConditions(e.target.value)}
              placeholder="Ex: leve, moderado, intenso, chuvoso"
            />
            <p className="text-xs text-muted-foreground">
              Descreva as condições do trânsito para uma estimativa mais precisa.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancelar
          </Button>
          <Button onClick={handleGeneratePrediction} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? 'Gerando...' : 'Gerar Estimativa'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
