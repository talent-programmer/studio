
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Link from 'next/link';
import { createUserWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, collection, writeBatch } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/icons/logo';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import React from 'react';
import { Loader2 } from 'lucide-react';


const signupSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    churchName: z.string().min(3, "Church name must be at least 3 characters."),
    email: z.string().email('Please enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
    const { toast } = useToast();
    const router = useRouter();
    const [isLoading, setIsLoading] = React.useState(false);
    const [isCheckingAuth, setIsCheckingAuth] = React.useState(true);

    React.useEffect(() => {
        if (!auth) {
            setIsCheckingAuth(false);
            return;
        }
        const unsubscribe = onAuthStateChanged(auth, (user) => {
          if (user) {
            router.push('/dashboard');
          } else {
            setIsCheckingAuth(false);
          }
        });
    
        return () => unsubscribe();
      }, [router]);

    const form = useForm<SignupFormValues>({
        resolver: zodResolver(signupSchema),
        defaultValues: {
            name: '',
            churchName: '',
            email: '',
            password: '',
        },
    });

    async function onSubmit(data: SignupFormValues) {
        if (!auth || !db) {
            toast({
                title: 'Firebase Not Configured',
                description: 'Please add your Firebase credentials to the .env file.',
                variant: 'destructive',
            });
            return;
        }
        setIsLoading(true);
        try {
            // 1. Create the user in Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
            const user = userCredential.user;

            // 2. Use a batch write to create church and user docs atomically
            const batch = writeBatch(db);

            // Create the church document reference with a new ID
            const churchRef = doc(collection(db, "churches"));
            const churchId = churchRef.id;

            batch.set(churchRef, {
                id: churchId,
                name: data.churchName,
                ownerUid: user.uid,
            });

            // Create the user profile document reference
            const userRef = doc(db, "users", user.uid);
            batch.set(userRef, {
                uid: user.uid,
                email: user.email,
                displayName: data.name,
                churchId: churchId, // Use the generated ID
                churchName: data.churchName,
                isAdmin: true, // First user is the admin of their church
                isSuperAdmin: false, // Super admin is set manually
            });
            
            // 3. Commit the batch
            await batch.commit();

            toast({
                title: 'Account Created',
                description: 'You have been successfully registered. Redirecting to dashboard...',
            });
            router.push('/dashboard');
        } catch (error: any) {
            console.error("Registration error: ", error);
            // Provide more specific feedback
            let errorMessage = 'An unexpected error occurred.';
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'This email address is already in use. Please try another one.';
            } else if (error.code === 'permission-denied') {
                errorMessage = 'Database permission denied. Please check your Firestore security rules.';
            } else {
                errorMessage = error.message;
            }
            
            toast({
                title: 'Registration Failed',
                description: errorMessage,
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    }

    if (isCheckingAuth) {
        return (
          <div className="flex min-h-screen items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        )
      }

    return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                <div className="mx-auto mb-4">
                    <Logo className="size-12 text-primary" />
                </div>
                <CardTitle className="text-2xl">Create an Account</CardTitle>
                <CardDescription>Join our community by filling out the form below.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Full Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="John Doe" {...field} disabled={isLoading} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="churchName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Church Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g., Faith Community Church" {...field} disabled={isLoading} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input type="email" placeholder="member@example.com" {...field} disabled={isLoading} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Password</FormLabel>
                                    <FormControl>
                                        <Input type="password" {...field} disabled={isLoading} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full" disabled={isLoading}>
                           {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                           Create Account
                        </Button>
                        <div className="mt-4 text-center text-sm">
                            Already have an account?{' '}
                            <Link href="/auth/login" className="underline">
                                Sign in
                            </Link>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
