'use server';

/**
 * @fileOverview A flow to create a Stripe Payment Intent.
 * This is a server-side operation to securely handle payment amounts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
    console.warn("STRIPE_SECRET_KEY is not set. Payment flow will not work.");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2024-06-20',
    typescript: true,
});

const CreatePaymentIntentInputSchema = z.object({
  amount: z.number().int().positive().describe('The amount for the payment in the smallest currency unit (e.g., cents).'),
});
export type CreatePaymentIntentInput = z.infer<typeof CreatePaymentIntentInputSchema>;

const CreatePaymentIntentOutputSchema = z.object({
  clientSecret: z.string().describe('The client secret from the Stripe Payment Intent.'),
});
export type CreatePaymentIntentOutput = z.infer<typeof CreatePaymentIntentOutputSchema>;

export async function createPaymentIntent(input: CreatePaymentIntentInput): Promise<CreatePaymentIntentOutput> {
  return createPaymentIntentFlow(input);
}

const createPaymentIntentFlow = ai.defineFlow(
  {
    name: 'createPaymentIntentFlow',
    inputSchema: CreatePaymentIntentInputSchema,
    outputSchema: CreatePaymentIntentOutputSchema,
  },
  async ({ amount }) => {
    if (!stripe) {
      throw new Error('Stripe is not initialized. Please check your secret key.');
    }
    
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amount,
        currency: 'usd',
        automatic_payment_methods: {
          enabled: true,
        },
      });

      if (!paymentIntent.client_secret) {
        throw new Error('Failed to create Payment Intent: client_secret is null.');
      }

      return {
        clientSecret: paymentIntent.client_secret,
      };
    } catch (error: any) {
        console.error("Stripe API Error:", error.message);
        throw new Error(`Failed to create payment intent: ${error.message}`);
    }
  }
);
