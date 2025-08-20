
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, Landmark, Send } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { givingSettings } from '@/lib/settings';

const givingFormSchema = z.object({
  amount: z.coerce.number().min(1, 'Amount must be at least $1.'),
  fund: z.string({
    required_error: 'Please select a fund to support.',
  }),
  paymentMethod: z.enum(['card', 'bank', 'zelle'], {
    required_error: 'You need to select a payment method.',
  }),
  isRecurring: z.boolean().default(false),
});

type GivingFormValues = z.infer<typeof givingFormSchema>;

const defaultValues: Partial<GivingFormValues> = {
    amount: 25,
    isRecurring: false,
    paymentMethod: 'card',
};

export default function GivingPage() {
    const { toast } = useToast();

    const form = useForm<GivingFormValues>({
        resolver: zodResolver(givingFormSchema),
        defaultValues,
    });

    const paymentMethod = form.watch('paymentMethod');

    function onSubmit(data: GivingFormValues) {
        toast({
            title: "Thank you for your generosity!",
            description: `Your gift of $${data.amount} to the ${data.fund} fund has been processed successfully.`,
        })
        form.reset();
    }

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
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
                                            <Label htmlFor="card" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                                <CreditCard className="mb-3 h-6 w-6" />
                                                Credit Card
                                            </Label>
                                        </FormItem>
                                        <FormItem>
                                            <RadioGroupItem value="bank" id="bank" className="peer sr-only" />
                                            <Label htmlFor="bank" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                                <Landmark className="mb-3 h-6 w-6" />
                                                Bank Transfer
                                            </Label>
                                        </FormItem>
                                        <FormItem>
                                            <RadioGroupItem value="zelle" id="zelle" className="peer sr-only" />
                                            <Label htmlFor="zelle" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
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

                    {paymentMethod === 'bank' && (
                        <Alert>
                            <Landmark className="h-4 w-4" />
                            <AlertTitle>Bank Transfer Details</AlertTitle>
                            <AlertDescription>
                                <p className="mb-2">Please use the following details to make a transfer from your bank. Use your name as the reference.</p>
                                <div className="text-sm space-y-1">
                                    <p><strong>Bank Name:</strong> {givingSettings.bankDetails.bankName}</p>
                                    <p><strong>Account Name:</strong> {givingSettings.bankDetails.accountName}</p>
                                    <p><strong>Account Number:</strong> {givingSettings.bankDetails.accountNumber}</p>
                                    <p><strong>Routing Number:</strong> {givingSettings.bankDetails.routingNumber}</p>
                                </div>
                            </AlertDescription>
                        </Alert>
                    )}

                    {paymentMethod === 'zelle' && (
                         <Alert>
                            <Send className="h-4 w-4" />
                            <AlertTitle>Zelle Transfer Details</AlertTitle>
                            <AlertDescription>
                                <p>Please use the following email address to send your donation via Zelle:</p>
                                <div className="text-sm font-medium mt-2">
                                    <p>{givingSettings.zelleEmail}</p>
                                </div>
                            </AlertDescription>
                        </Alert>
                    )}

                    <Button type="submit" className="w-full" size="lg">
                        {paymentMethod === 'card' ? 'Give Securely' : 'Submit Donation Record'}
                    </Button>
                </form>
            </Form>
        </CardContent>
      </Card>
    </div>
  );
}
