
'use client';

import * as React from 'react';
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";

import { db } from '@/lib/firebase';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { AppUser } from '@/lib/types';
import { Loader2, Shield, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

export default function SuperAdminPage() {
    const { toast } = useToast();
    const [users, setUsers] = React.useState<AppUser[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [updatingUserId, setUpdatingUserId] = React.useState<string | null>(null);


    React.useEffect(() => {
        if (!db) {
            setIsLoading(false);
            return;
        };

        const usersRef = collection(db, "users");
        const unsubscribe = onSnapshot(usersRef, (snapshot) => {
            const usersData = snapshot.docs.map(doc => doc.data() as AppUser);
            setUsers(usersData);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching users: ", error);
            toast({
                title: "Error",
                description: "Failed to fetch users.",
                variant: "destructive",
            });
            setIsLoading(false);
        });
        
        return () => unsubscribe();
    }, [toast]);
    
    const handleToggleAdmin = async (user: AppUser) => {
        if (!db) return;
        setUpdatingUserId(user.uid);
        try {
            const userRef = doc(db, "users", user.uid);
            await updateDoc(userRef, {
                isAdmin: !user.isAdmin
            });
            toast({
                title: "Permissions Updated",
                description: `${user.displayName} is now ${!user.isAdmin ? 'an admin' : 'a regular user'}.`,
            });
        } catch (error) {
            console.error("Error updating user permissions: ", error);
            toast({
                title: "Error",
                description: "Failed to update permissions.",
                variant: "destructive",
            });
        } finally {
            setUpdatingUserId(null);
        }
    }


  return (
    <div>
        <PageHeader
            title="Super Admin Dashboard"
            description="Manage all users and churches across the platform."
        />
        <Card>
            <CardHeader>
            <CardTitle>All Users</CardTitle>
            <CardDescription>
                A list of all registered users. You can promote users to become admins for their church.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Church</TableHead>
                    <TableHead className="text-right">Manage Admin</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                        </TableRow>
                    ))
                ) : (
                    users.map((user) => (
                        <TableRow key={user.uid}>
                        <TableCell className="font-medium">{user.displayName}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                            <Badge variant="secondary">{user.churchName}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                           {user.isSuperAdmin ? (
                             <Badge>Super Admin</Badge>
                           ) : (
                             <Button 
                                variant={user.isAdmin ? 'default' : 'outline'} 
                                size="sm"
                                onClick={() => handleToggleAdmin(user)}
                                disabled={updatingUserId === user.uid}
                            >
                                {updatingUserId === user.uid ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : user.isAdmin ? (
                                    <ShieldCheck className="mr-2 h-4 w-4" />
                                ) : (
                                    <Shield className="mr-2 h-4 w-4" />
                                )}
                                {user.isAdmin ? 'Admin' : 'Make Admin'}
                             </Button>
                           )}
                        </TableCell>
                        </TableRow>
                    ))
                )}
                </TableBody>
            </Table>
            </CardContent>
        </Card>
    </div>
  );
}
