
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { collection, addDoc, doc, getDoc } from 'firebase/firestore';
import { format } from 'date-fns';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, Landmark, Send, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { createPaymentIntent } from '@/ai/flows/create-payment-intent';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import type { Offering, GivingSettings, Church } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';


const givingFormSchema = z.object({
  amount: z.coerce.number().min(1, 'Amount must be at least $1.'),
  fund: z.string({ required_error: 'Please select a fund to support.' }),
  paymentMethod: z.enum(['card', 'bank', 'zelle'], { required_error: 'You need to select a payment method.' }),
});

type GivingFormValues = z.infer<typeof givingFormSchema>;

const defaultValues: Partial<GivingFormValues> = {
  amount: 25,
  paymentMethod: 'card',
  fund: 'General',
};

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const CheckoutForm = ({ amount, fund }: { amount: number, fund: z.infer<typeof givingFormSchema>['fund'] }) => {
    const stripe = useStripe();
    const elements = useElements();
    const { toast } = useToast();
    const { user } = useAuth();
    const [isLoading, setIsLoading] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsLoading(true);
        setErrorMessage(null);

        if (!stripe || !elements || !user || !db) {
            setErrorMessage('An essential service is not ready. Please wait a moment and try again.');
            setIsLoading(false);
            return;
        }

        const cardElement = elements.getElement(CardElement);
        if (!cardElement) {
            setErrorMessage('Card details could not be found. Please try again.');
            setIsLoading(false);
            return;
        }

        try {
            const { clientSecret } = await createPaymentIntent({ amount: Math.round(amount * 100) }); // Amount in cents
            
            const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: cardElement,
                    billing_details: {
                        name: user.displayName || undefined,
                        email: user.email || undefined,
                    }
                },
            });

            if (error) {
                setErrorMessage(error.message ?? 'An unexpected error occurred.');
                toast({ title: 'Payment Failed', description: error.message, variant: 'destructive' });
            } else if (paymentIntent?.status === 'succeeded') {
                
                // Save to Firestore
                const offeringRecord: Omit<Offering, 'id'> = {
                    churchId: user.churchId,
                    name: user.displayName || 'Anonymous',
                    email: user.email || 'unknown',
                    amount: amount,
                    date: format(new Date(), 'yyyy-MM-dd'),
                    method: 'Credit Card',
                    fund: fund as Offering['fund'],
                };
                await addDoc(collection(db, 'offerings'), offeringRecord);

                toast({
                    title: "Thank you for your generosity!",
                    description: `Your gift of $${amount} to the ${fund} fund has been processed successfully.`,
                });
                // Here you would typically reset the form or redirect the user
            }
        } catch (error: any) {
            console.error(error);
            const message = error.message || "An unexpected error occurred while processing your payment.";
            setErrorMessage(message);
            toast({ title: "Error", description: message, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };
    
    const cardElementOptions = {
        style: {
          base: {
            color: 'hsl(var(--foreground))',
            fontFamily: '"PT Sans", sans-serif',
            fontSmoothing: 'antialiased',
            fontSize: '16px',
            '::placeholder': {
              color: 'hsl(var(--muted-foreground))',
            },
          },
          invalid: {
            color: 'hsl(var(--destructive))',
            iconColor: 'hsl(var(--destructive))',
          },
        },
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3 border rounded-md">
                 <CardElement options={cardElementOptions} />
            </div>
           
            {errorMessage && <div className="text-sm font-medium text-destructive">{errorMessage}</div>}

            <Button type="submit" disabled={!stripe || isLoading} className="w-full" size="lg">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {`Give $${amount} Securely`}
            </Button>
        </form>
    )
}


export default function GivingPage() {
    const { user } = useAuth();
    const [givingSettings, setGivingSettings] = React.useState<GivingSettings | null>(null);
    const [isLoadingSettings, setIsLoadingSettings] = React.useState(true);

    const form = useForm<GivingFormValues>({
        resolver: zodResolver(givingFormSchema),
        defaultValues,
    });

    React.useEffect(() => {
        const fetchSettings = async () => {
            if (!user?.churchId || !db) {
                setIsLoadingSettings(false);
                return;
            }
            try {
                const churchRef = doc(db, 'churches', user.churchId);
                const churchSnap = await getDoc(churchRef);
                if (churchSnap.exists()) {
                    const churchData = churchSnap.data() as Church;
                    if (churchData.settings?.giving) {
                         setGivingSettings(churchData.settings.giving);
                    }
                }
            } catch (error) {
                console.error("Error fetching giving settings:", error);
            } finally {
                setIsLoadingSettings(false);
            }
        };

        fetchSettings();
    }, [user]);

    const paymentMethod = form.watch('paymentMethod');
    const amount = form.watch('amount');
    const fund = form.watch('fund');

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Online Giving"
        description="Securely give your tithes and offerings online."
      />
      <Card>
        <CardHeader>
          <CardTitle>Make a Donation</CardTitle>
          <CardDescription>
            Your generosity helps us continue our mission.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
                <form className="space-y-8">
                    <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Amount</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">$</span>
                                        <Input type="number" placeholder="50.00" className="pl-7" {...field} />
                                    </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="fund"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Fund</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a fund" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="General">General Fund</SelectItem>
                                        <SelectItem value="Missions">Missions</SelectItem>
                                        <SelectItem value="Building">Building Fund</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="paymentMethod"
                        render={({ field }) => (
                            <FormItem className="space-y-3">
                                <FormLabel>Payment Method</FormLabel>
                                <FormControl>
                                    <RadioGroup
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                    className="grid grid-cols-1 md:grid-cols-3 gap-4"
                                    >
                                        <FormItem>
                                            <RadioGroupItem value="card" id="card" className="peer sr-only" />
                                            <Label htmlFor="card" className={cn("flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer", paymentMethod === 'card' && 'border-primary')}>
                                                <CreditCard className="mb-3 h-6 w-6" />
                                                Credit Card
                                            </Label>
                                        </FormItem>
                                        <FormItem>
                                            <RadioGroupItem value="bank" id="bank" className="peer sr-only" />
                                            <Label htmlFor="bank" className={cn("flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer", paymentMethod === 'bank' && 'border-primary')}>
                                                <Landmark className="mb-3 h-6 w-6" />
                                                Bank Transfer
                                            </Label>
                                        </FormItem>
                                        <FormItem>
                                            <RadioGroupItem value="zelle" id="zelle" className="peer sr-only" />
                                            <Label htmlFor="zelle" className={cn("flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer", paymentMethod === 'zelle' && 'border-primary')}>
                                                <Send className="mb-3 h-6 w-6" />
                                                Zelle
                                            </Label>
                                        </FormItem>
                                    </RadioGroup>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </form>
            </Form>

            <div className="mt-8">
                {paymentMethod === 'card' && (
                    <Elements stripe={stripePromise}>
                        <CheckoutForm amount={amount} fund={fund} />
                    </Elements>
                )}

                {paymentMethod === 'bank' && (
                    isLoadingSettings ? <Skeleton className="h-48 w-full" /> : (
                    <Alert>
                        <Landmark className="h-4 w-4" />
                        <AlertTitle>Bank Transfer Details</AlertTitle>
                        {givingSettings ? (
                             <AlertDescription>
                                <p className="mb-2">Please use the following details to make a transfer from your bank. Use your name as the reference.</p>
                                <div className="text-sm space-y-1">
                                    <p><strong>Bank Name:</strong> {givingSettings.bankDetails.bankName}</p>
                                    <p><strong>Account Name:</strong> {givingSettings.bankDetails.accountName}</p>
                                    <p><strong>Account Number:</strong> {givingSettings.bankDetails.accountNumber}</p>
                                    <p><strong>Routing Number:</strong> {givingSettings.bankDetails.routingNumber}</p>
                                </div>
                                <Button className="mt-4 w-full">I've Sent My Donation</Button>
                            </AlertDescription>
                        ) : (
                             <AlertDescription>Your church has not configured bank transfer details yet.</AlertDescription>
                        )}
                    </Alert>
                    )
                )}

                {paymentMethod === 'zelle' && (
                    isLoadingSettings ? <Skeleton className="h-32 w-full" /> : (
                     <Alert>
                        <Send className="h-4 w-4" />
                        <AlertTitle>Zelle Transfer Details</AlertTitle>
                        {givingSettings ? (
                            <AlertDescription>
                                <p>Please use the following email address to send your donation via Zelle:</p>
                                <div className="text-sm font-medium mt-2">
                                    <p>{givingSettings.zelleEmail}</p>
                                </div>
                                <Button className="mt-4 w-full">I've Sent My Donation</Button>
                            </AlertDescription>
                        ) : (
                             <AlertDescription>Your church has not configured Zelle details yet.</AlertDescription>
                        )}
                    </Alert>
                    )
                )}
            </div>
            
        </CardContent>
      </Card>
    </div>
  );
}
