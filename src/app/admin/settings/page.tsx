
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { GivingSettings } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';

const settingsSchema = z.object({
    bankName: z.string().min(2, "Bank name must be at least 2 characters."),
    accountName: z.string().min(2, "Account name must be at least 2 characters."),
    accountNumber: z.string().min(5, "Account number must be at least 5 characters."),
    routingNumber: z.string().min(9, "Routing number must be at least 9 characters."),
    zelleEmail: z.string().email("Please enter a valid email for Zelle."),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

const defaultGivingSettings: GivingSettings = {
    bankDetails: {
        bankName: 'Community First Bank',
        accountName: 'Faith Unite Church',
        accountNumber: '123-456-7890',
        routingNumber: '0987654321'
    },
    zelleEmail: 'giving@faithunite.com'
};

export default function SettingsPage() {
    const { toast } = useToast();
    const { user } = useAuth();
    const [isLoading, setIsLoading] = React.useState(true);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const form = useForm<SettingsFormValues>({
        resolver: zodResolver(settingsSchema),
        defaultValues: {
            ...defaultGivingSettings.bankDetails,
            zelleEmail: defaultGivingSettings.zelleEmail,
        }
    });

    React.useEffect(() => {
        const fetchSettings = async () => {
            if (!user?.churchId || !db) {
                setIsLoading(false);
                return;
            }
            try {
                const churchRef = doc(db, 'churches', user.churchId);
                const churchSnap = await getDoc(churchRef);

                if (churchSnap.exists()) {
                    const churchData = churchSnap.data();
                    const settings = churchData?.settings?.giving as GivingSettings;
                    if (settings) {
                        form.reset({
                            bankName: settings.bankDetails.bankName,
                            accountName: settings.bankDetails.accountName,
                            accountNumber: settings.bankDetails.accountNumber,
                            routingNumber: settings.bankDetails.routingNumber,
                            zelleEmail: settings.zelleEmail,
                        });
                    }
                }
            } catch (error) {
                console.error("Error fetching settings:", error);
                toast({ title: "Error", description: "Could not load your church settings.", variant: "destructive" });
            } finally {
                setIsLoading(false);
            }
        };

        fetchSettings();
    }, [user, form, toast]);


    const onSubmit = async (data: SettingsFormValues) => {
        if (!user?.churchId || !db) return;
        setIsSubmitting(true);
        try {
            const newSettings: GivingSettings = {
                bankDetails: {
                    bankName: data.bankName,
                    accountName: data.accountName,
                    accountNumber: data.accountNumber,
                    routingNumber: data.routingNumber,
                },
                zelleEmail: data.zelleEmail,
            };

            const churchRef = doc(db, 'churches', user.churchId);
            await updateDoc(churchRef, {
                'settings.giving': newSettings
            });

            toast({
                title: "Settings Saved",
                description: "Your payment details have been updated.",
            });
        } catch (error: any) {
             toast({ title: "Error", description: "Failed to save settings.", variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div>
                <PageHeader
                    title="Application Settings"
                    description="Manage global settings for the application."
                />
                <div className="space-y-8">
                     <Skeleton className="h-64 w-full max-w-lg" />
                     <Skeleton className="h-32 w-full max-w-lg" />
                     <Skeleton className="h-10 w-32" />
                </div>
            </div>
        )
    }

    return (
        <div>
            <PageHeader
                title="Application Settings"
                description="Manage global settings for the application."
            />
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Bank Transfer Details</CardTitle>
                            <CardDescription>
                                This information will be displayed to members who choose to give via bank transfer.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6 max-w-lg">
                            <FormField
                                control={form.control}
                                name="bankName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Bank Name</FormLabel>
                                        <FormControl>
                                            <Input {...field} disabled={isSubmitting} />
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
                                            <Input {...field} disabled={isSubmitting} />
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
                                            <Input {...field} disabled={isSubmitting} />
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
                                            <Input {...field} disabled={isSubmitting} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle>Zelle Details</CardTitle>
                            <CardDescription>
                                This information will be displayed to members who choose to give via Zelle.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6 max-w-lg">
                            <FormField
                                control={form.control}
                                name="zelleEmail"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Zelle Email or Phone</FormLabel>
                                        <FormControl>
                                            <Input {...field} disabled={isSubmitting} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </form>
            </Form>
        </div>
    );
}
