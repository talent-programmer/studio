
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import React from 'react';
import { updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/use-auth';
import { db, auth } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const profileSchema = z.object({
    displayName: z.string().min(2, "Name must be at least 2 characters."),
    email: z.string().email(), // Email updates are complex and not handled in this form.
    phone: z.string().optional(),
    address: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const passwordSchema = z.object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z.string().min(8, "New password must be at least 8 characters."),
    confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords don't match",
    path: ["confirmPassword"],
});

type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
    const { toast } = useToast();
    const { user, firebaseUser, loading } = useAuth();
    const [isProfileSubmitting, setIsProfileSubmitting] = React.useState(false);
    const [isPasswordSubmitting, setIsPasswordSubmitting] = React.useState(false);

    const profileForm = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
    });

    const passwordForm = useForm<PasswordFormValues>({
        resolver: zodResolver(passwordSchema),
        defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" }
    });

    React.useEffect(() => {
        if (user) {
            profileForm.reset({
                displayName: user.displayName || '',
                email: user.email || '',
            });
        }
    }, [user, profileForm]);

    const onProfileSubmit = async (data: ProfileFormValues) => {
        if (!firebaseUser || !db) return;
        setIsProfileSubmitting(true);
        try {
            // Update auth profile
            await updateProfile(firebaseUser, { displayName: data.displayName });
            
            // Update firestore document
            const userRef = doc(db, 'users', firebaseUser.uid);
            await updateDoc(userRef, { displayName: data.displayName });

            toast({
                title: "Profile Updated",
                description: "Your profile information has been successfully updated.",
            });
        } catch (error: any) {
             toast({
                title: "Update Failed",
                description: error.message || "Could not update your profile.",
                variant: 'destructive',
            });
        } finally {
            setIsProfileSubmitting(false);
        }
    };

    const onPasswordSubmit = async (data: PasswordFormValues) => {
        if (!firebaseUser || !auth) return;
        setIsPasswordSubmitting(true);
        
        try {
            const credential = EmailAuthProvider.credential(firebaseUser.email!, data.currentPassword);
            await reauthenticateWithCredential(firebaseUser, credential);
            await updatePassword(firebaseUser, data.newPassword);
            
            toast({
                title: "Password Updated",
                description: "Your password has been changed successfully.",
            });
            passwordForm.reset();
        } catch (error: any) {
            let message = "An error occurred. Please try again.";
            if (error.code === 'auth/wrong-password') {
                message = "The current password you entered is incorrect.";
            } else if (error.code === 'auth/too-many-requests') {
                message = "Too many attempts. Please try again later.";
            }
             toast({
                title: "Password Update Failed",
                description: message,
                variant: 'destructive',
            });
        } finally {
             setIsPasswordSubmitting(false);
        }
    };

    if (loading) {
        return (
             <div>
                <PageHeader
                    title="Profile & Settings"
                    description="Manage your personal information and account settings."
                />
                <div className="grid gap-8 lg:grid-cols-3">
                    <div className="lg:col-span-1"><Skeleton className="h-48 w-full" /></div>
                    <div className="lg:col-span-2 space-y-8">
                        <Skeleton className="h-64 w-full" />
                        <Skeleton className="h-64 w-full" />
                    </div>
                </div>
            </div>
        )
    }

    if (!user) {
        return <p>Please log in to view your profile.</p>;
    }


    return (
        <div>
            <PageHeader
                title="Profile & Settings"
                description="Manage your personal information and account settings."
            />
            <div className="grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-1">
                     <Card>
                        <CardHeader className="items-center text-center">
                            <Avatar className="w-24 h-24 mb-4">
                                <AvatarImage src={firebaseUser?.photoURL || "https://placehold.co/100x100.png"} alt="@user" />
                                <AvatarFallback>{user?.displayName?.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <CardTitle>{user?.displayName}</CardTitle>
                            <CardDescription>{user?.email}</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <Button className="w-full" variant="outline" disabled>Change Photo</Button>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-2 space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Personal Information</CardTitle>
                            <CardDescription>Update your contact details.</CardDescription>
                        </CardHeader>
                        <Form {...profileForm}>
                            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)}>
                                <CardContent className="space-y-4">
                                    <FormField
                                        control={profileForm.control}
                                        name="displayName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Full Name</FormLabel>
                                                <FormControl><Input {...field} disabled={isProfileSubmitting} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={profileForm.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email Address</FormLabel>
                                                <FormControl><Input type="email" {...field} disabled /></FormControl>
                                                <FormDescription>Email cannot be changed at this time.</FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </CardContent>
                                <CardFooter>
                                    <Button type="submit" disabled={isProfileSubmitting}>
                                        {isProfileSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Save Changes
                                    </Button>
                                </CardFooter>
                            </form>
                        </Form>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Change Password</CardTitle>
                            <CardDescription>For your security, choose a strong password.</CardDescription>
                        </CardHeader>
                        <Form {...passwordForm}>
                             <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}>
                                <CardContent className="space-y-4">
                                    <FormField
                                        control={passwordForm.control}
                                        name="currentPassword"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Current Password</FormLabel>
                                                <FormControl><Input type="password" {...field} disabled={isPasswordSubmitting} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={passwordForm.control}
                                        name="newPassword"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>New Password</FormLabel>
                                                <FormControl><Input type="password" {...field} disabled={isPasswordSubmitting} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={passwordForm.control}
                                        name="confirmPassword"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Confirm New Password</FormLabel>
                                                <FormControl><Input type="password" {...field} disabled={isPasswordSubmitting} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </CardContent>
                                <CardFooter>
                                    <Button type="submit" disabled={isPasswordSubmitting}>
                                        {isPasswordSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Update Password
                                    </Button>
                                </CardFooter>
                            </form>
                        </Form>
                    </Card>
                </div>
            </div>
        </div>
    );
}
