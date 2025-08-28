
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { collection, onSnapshot, addDoc, doc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';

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
import type { Subgroup, Member } from '@/lib/types';
import { MoreHorizontal, Trash2, Edit, Loader2, Users } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
  } from "@/components/ui/dialog"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';

const subgroupSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    description: z.string().min(10, "Description must be at least 10 characters."),
    leaderName: z.string().min(2, "Leader name must be at least 2 characters."),
});

type SubgroupFormValues = z.infer<typeof subgroupSchema>;

export default function SubgroupsPage() {
    const { toast } = useToast();
    const { user } = useAuth();
    const [subgroups, setSubgroups] = React.useState<Subgroup[]>([]);
    const [members, setMembers] = React.useState<Member[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [isFormOpen, setIsFormOpen] = React.useState(false);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [editingSubgroup, setEditingSubgroup] = React.useState<Subgroup | null>(null);

    const form = useForm<SubgroupFormValues>({
        resolver: zodResolver(subgroupSchema),
        defaultValues: { name: "", description: "", leaderName: "" }
    });

    React.useEffect(() => {
        if (!user?.churchId || !db) {
            setIsLoading(false);
            return;
        }

        const subgroupsQuery = query(collection(db, 'subgroups'), where('churchId', '==', user.churchId));
        const membersQuery = query(collection(db, 'members'), where('churchId', '==', user.churchId));
        
        const unsubSubgroups = onSnapshot(subgroupsQuery, (snapshot) => {
            const subgroupsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Subgroup[];
            setSubgroups(subgroupsData);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching subgroups:", error)
            toast({ title: "Error", description: "Failed to load subgroups.", variant: "destructive" });
            setIsLoading(false);
        });

        const unsubMembers = onSnapshot(membersQuery, (snapshot) => {
            const membersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Member[];
            setMembers(membersData);
        });

        return () => {
            unsubSubgroups();
            unsubMembers();
        };

    }, [user, toast]);
    
    const handleCreateNew = () => {
        setEditingSubgroup(null);
        form.reset({ name: "", description: "", leaderName: "" });
        setIsFormOpen(true);
    };
    
    const handleEdit = (subgroup: Subgroup) => {
        setEditingSubgroup(subgroup);
        form.reset({ name: subgroup.name, description: subgroup.description, leaderName: subgroup.leaderName });
        setIsFormOpen(true);
    };
    
    const handleDelete = async (id: string) => {
        if (!db) return;
        try {
            await deleteDoc(doc(db, "subgroups", id));
            toast({ title: "Subgroup Deleted", description: "The subgroup has been successfully removed." });
        } catch (error) {
            console.error("Error deleting subgroup:", error)
            toast({ title: "Error", description: "Failed to delete subgroup.", variant: "destructive" });
        }
    };

    const onSubmit = async (data: SubgroupFormValues) => {
        if (!user?.churchId || !db) return;
        setIsSubmitting(true);
        const subgroupData = {
            ...data,
            churchId: user.churchId,
        };
        try {
            if (editingSubgroup) {
                const subRef = doc(db, "subgroups", editingSubgroup.id);
                await updateDoc(subRef, subgroupData);
                toast({ title: "Subgroup Updated", description: "The subgroup has been successfully updated." });
            } else {
                await addDoc(collection(db, "subgroups"), subgroupData);
                toast({ title: "Subgroup Created", description: "The new subgroup has been successfully created." });
            }
            setIsFormOpen(false);
        } catch (error) {
            console.error("Error saving subgroup:", error)
            toast({ title: "Error", description: "Failed to save subgroup.", variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const getMemberCount = (subgroupId: string) => {
        return members.filter(m => m.subgroup === subgroupId).length;
    }

  return (
    <div>
        <PageHeader
            title="Subgroup Management"
            description="Create and manage community subgroups."
        >
            <Button onClick={handleCreateNew}>
            Create New Subgroup
            </Button>
        </PageHeader>
        <Card>
            <CardHeader>
            <CardTitle>All Subgroups</CardTitle>
            <CardDescription>
                A list of all subgroups within the church.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Leader</TableHead>
                    <TableHead className="hidden sm:table-cell">Description</TableHead>
                    <TableHead className="text-center">Members</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {isLoading ? (
                     Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={i}>
                           <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                           <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                           <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-full" /></TableCell>
                           <TableCell className="text-center"><Skeleton className="h-5 w-16 mx-auto" /></TableCell>
                           <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                        </TableRow>
                    ))
                ) : subgroups.length > 0 ? (
                    subgroups.map((subgroup) => (
                        <TableRow key={subgroup.id}>
                        <TableCell className="font-medium">{subgroup.name}</TableCell>
                        <TableCell className="text-muted-foreground">{subgroup.leaderName}</TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground truncate max-w-xs">{subgroup.description}</TableCell>
                        <TableCell className="text-center text-muted-foreground">
                            <div className="flex items-center justify-center gap-1">
                                <Users className="size-4" />
                                <span>{getMemberCount(subgroup.id)}</span>
                            </div>
                        </TableCell>
                        <TableCell className="text-right">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button aria-haspopup="true" size="icon" variant="ghost">
                                    <MoreHorizontal className="h-4 w-4" />
                                    <span className="sr-only">Toggle menu</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => handleEdit(subgroup)}>
                                    <Edit className="mr-2 h-4 w-4" /> Edit
                                </DropdownMenuItem>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">
                                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                                        </DropdownMenuItem>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone. This will permanently delete the subgroup.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDelete(subgroup.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        </TableCell>
                        </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                            No subgroups found.
                        </TableCell>
                    </TableRow>
                )}
                </TableBody>
            </Table>
            </CardContent>
        </Card>

        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogContent className="sm:max-w-lg">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <DialogHeader>
                        <DialogTitle>{editingSubgroup ? 'Edit Subgroup' : 'Create New Subgroup'}</DialogTitle>
                        <DialogDescription>
                            {editingSubgroup ? 'Update the details for this subgroup.' : 'Fill in the details for the new subgroup.'}
                        </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Name</FormLabel>
                                    <FormControl>
                                        <Input {...field} disabled={isSubmitting} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="leaderName"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Leader Name</FormLabel>
                                    <FormControl>
                                        <Input {...field} disabled={isSubmitting} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Textarea {...field} disabled={isSubmitting} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)} disabled={isSubmitting}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {editingSubgroup ? 'Save Changes' : 'Create Subgroup'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    </div>
  );
}
