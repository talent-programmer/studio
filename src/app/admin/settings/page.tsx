
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { bankDetails as initialBankDetails } from '@/lib/settings';
import type { BankDetails } from '@/lib/types';

const bankDetailsSchema = z.object({
    bankName: z.string().min(2, "Bank name must be at least 2 characters."),
    accountName: z.string().min(2, "Account name must be at least 2 characters."),
    accountNumber: z.string().min(5, "Account number must be at least 5 characters."),
    routingNumber: z.string().min(9, "Routing number must be at least 9 characters."),
});

type BankDetailsFormValues = z.infer<typeof bankDetailsSchema>;

export default function SettingsPage() {
    const { toast } = useToast();
    const [bankDetails, setBankDetails] = React.useState<BankDetails>(initialBankDetails);

    const form = useForm<BankDetailsFormValues>({
        resolver: zodResolver(bankDetailsSchema),
        defaultValues: bankDetails
    });

    const onSubmit = (data: BankDetailsFormValues) => {
        // In a real app, you'd save this to a database.
        // For this prototype, we'll just update the state and show a toast.
        setBankDetails(data);
        toast({
            title: "Settings Saved",
            description: "Your bank transfer details have been updated.",
        });
    };

    return (
        <div>
            <PageHeader
                title="Application Settings"
                description="Manage global settings for the application."
            />
            <Card>
                <CardHeader>
                    <CardTitle>Bank Transfer Details</CardTitle>
                    <CardDescription>
                        This information will be displayed to members who choose to give via bank transfer.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-lg">
                            <FormField
                                control={form.control}
                                name="bankName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Bank Name</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="accountName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Account Name</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="accountNumber"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Account Number</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="routingNumber"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Routing Number</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit">Save Changes</Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
