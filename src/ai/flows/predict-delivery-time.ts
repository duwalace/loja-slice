
'use server';

/**
 * @fileOverview Estimates the pizza delivery time based on the order details and current traffic conditions.
 *
 * - predictDeliveryTime - A function that predicts the delivery time.
 * - PredictDeliveryTimeInput - The input type for the predictDeliveryTime function.
 * - PredictDeliveryTimeOutput - The return type for the predictDeliveryTime function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictDeliveryTimeInputSchema = z.object({
  orderDetails: z
    .string()
    .describe('Details of the order, including items and quantities.'),
  deliveryAddress: z
    .string()
    .describe('The delivery address for the order.'),
  currentTrafficConditions: z
    .string()
    .describe('A description of the current traffic conditions.'),
});
export type PredictDeliveryTimeInput = z.infer<typeof PredictDeliveryTimeInputSchema>;

const PredictDeliveryTimeOutputSchema = z.object({
  estimatedDeliveryTime: z
    .string()
    .describe(
      'The estimated delivery time, including the time and a short explanation.'
    ),
});
export type PredictDeliveryTimeOutput = z.infer<typeof PredictDeliveryTimeOutputSchema>;

export async function predictDeliveryTime(
  input: PredictDeliveryTimeInput
): Promise<PredictDeliveryTimeOutput> {
  return predictDeliveryTimeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictDeliveryTimePrompt',
  input: {schema: PredictDeliveryTimeInputSchema},
  output: {schema: PredictDeliveryTimeOutputSchema},
  prompt: `Você é um estimador de tempo de entrega para uma pizzaria.

  Com base nos detalhes do pedido, endereço de entrega e condições atuais do trânsito, estime o tempo de entrega.
  Certifique-se de incluir uma breve explicação do motivo pelo qual levará esse tempo.

  Detalhes do Pedido: {{{orderDetails}}}
  Endereço de Entrega: {{{deliveryAddress}}}
  Condições Atuais do Trânsito: {{{currentTrafficConditions}}}

  Responda com o tempo estimado de entrega.`,
});

const predictDeliveryTimeFlow = ai.defineFlow(
  {
    name: 'predictDeliveryTimeFlow',
    inputSchema: PredictDeliveryTimeInputSchema,
    outputSchema: PredictDeliveryTimeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
