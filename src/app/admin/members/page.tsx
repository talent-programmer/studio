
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
import type { Member, Subgroup } from '@/lib/types';
import { MoreHorizontal, Trash2, Edit, UserPlus, Loader2 } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';

const memberSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    email: z.string().email("Please enter a valid email."),
    phone: z.string().min(10, "Please enter a valid phone number."),
    address: z.string().min(5, "Please enter a valid address."),
    birthday: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please use YYYY-MM-DD format."),
    gender: z.enum(['Male', 'Female', 'Other']),
    subgroup: z.string().optional(),
});

type MemberFormValues = z.infer<typeof memberSchema>;


export default function MembersPage() {
    const { toast } = useToast();
    const { user } = useAuth();
    const [members, setMembers] = React.useState<Member[]>([]);
    const [subgroups, setSubgroups] = React.useState<Subgroup[]>([])
    const [isLoading, setIsLoading] = React.useState(true);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [isFormOpen, setIsFormOpen] = React.useState(false);
    const [editingMember, setEditingMember] = React.useState<Member | null>(null);

    const form = useForm<MemberFormValues>({
        resolver: zodResolver(memberSchema),
    });

    React.useEffect(() => {
        if (!user?.churchId || !db) {
            setIsLoading(false);
            return;
        }

        const membersQuery = query(collection(db, "members"), where("churchId", "==", user.churchId));
        const subgroupsQuery = query(collection(db, "subgroups"), where("churchId", "==", user.churchId));

        const unsubscribeMembers = onSnapshot(membersQuery, (snapshot) => {
            const membersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Member[];
            setMembers(membersData);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching members:", error);
            toast({ title: "Error", description: "Failed to load members.", variant: "destructive" });
            setIsLoading(false);
        });

        const unsubscribeSubgroups = onSnapshot(subgroupsQuery, (snapshot) => {
            const subgroupsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Subgroup[];
            setSubgroups(subgroupsData);
        });
        
        return () => {
            unsubscribeMembers();
            unsubscribeSubgroups();
        };
    }, [user?.churchId, toast]);
    
    const handleCreateNew = () => {
        setEditingMember(null);
        form.reset({ name: "", email: "", phone: "", address: "", birthday: "", gender: "Male", subgroup: "" });
        setIsFormOpen(true);
    };
    
    const handleEdit = (member: Member) => {
        setEditingMember(member);
        form.reset(member);
        setIsFormOpen(true);
    };
    
    const handleDelete = async (id: string) => {
        if (!db) return;
        try {
            await deleteDoc(doc(db, "members", id));
            toast({
                title: "Member Deleted",
                description: "The member has been successfully removed from the directory.",
            });
        } catch (error) {
            console.error("Error deleting member: ", error);
            toast({
                title: "Error",
                description: "Failed to delete member. Please try again.",
                variant: "destructive",
            });
        }
    };

    const onSubmit = async (data: MemberFormValues) => {
        if (!user?.churchId || !db) return;
        setIsSubmitting(true);
        try {
            if (editingMember) {
                const memberRef = doc(db, "members", editingMember.id);
                await updateDoc(memberRef, data);
                toast({
                    title: "Member Updated",
                    description: "The member's information has been successfully updated.",
                });
            } else {
                await addDoc(collection(db, "members"), {
                    ...data,
                    churchId: user.churchId
                });
                toast({
                    title: "Member Added",
                    description: "The new member has been successfully added to the directory.",
                });
            }
            setIsFormOpen(false);
        } catch (error) {
            console.error("Error saving member: ", error);
            toast({
                title: "Error",
                description: "Failed to save member. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };


  return (
    <div>
      <PageHeader
        title="Member Directory"
        description="View and manage all church members."
      >
        <Button onClick={handleCreateNew}>
          <UserPlus className="mr-2" />
          Add New Member
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>All Members</CardTitle>
          <CardDescription>
            A complete list of all members in the church community.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Email</TableHead>
                <TableHead className="hidden lg:table-cell">Subgroup</TableHead>
                <TableHead className="hidden md:table-cell">Phone</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-48" /></TableCell>
                        <TableCell className="hidden lg:table-cell"><Skeleton className="h-6 w-24" /></TableCell>
                        <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-28" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                ))
              ) : members.length > 0 ? (
                members.map((member) => (
                    <TableRow key={member.id}>
                    <TableCell className="font-medium">{member.name}</TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{member.email}</TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">
                        {member.subgroup ? (
                            <Badge variant="secondary">{subgroups.find(s => s.id === member.subgroup)?.name || member.subgroup}</Badge>
                        ) : (
                            <span className="text-muted-foreground/60">None</span>
                        )}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">{member.phone}</TableCell>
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
                            <DropdownMenuItem onClick={() => handleEdit(member)}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">
                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                    </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently remove the member from the directory.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDelete(member.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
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
                        No members found.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogContent className="sm:max-w-xl">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <DialogHeader>
                        <DialogTitle>{editingMember ? 'Edit Member' : 'Add New Member'}</DialogTitle>
                        <DialogDescription>
                            {editingMember ? "Update the member's details." : 'Fill in the details for the new member.'}
                        </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto px-2">
                             <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl><Input {...field} disabled={isSubmitting} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="email" render={({ field }) => (
                                <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl><Input type="email" {...field} disabled={isSubmitting} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="phone" render={({ field }) => (
                                <FormItem>
                                <FormLabel>Phone</FormLabel>
                                <FormControl><Input {...field} disabled={isSubmitting} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="address" render={({ field }) => (
                                <FormItem>
                                <FormLabel>Address</FormLabel>
                                <FormControl><Input {...field} disabled={isSubmitting} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )} />
                            <div className="grid grid-cols-2 gap-4">
                                <FormField control={form.control} name="birthday" render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Birthday</FormLabel>
                                    <FormControl><Input placeholder="YYYY-MM-DD" {...field} disabled={isSubmitting} /></FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name="gender" render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Gender</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                                            <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="Male">Male</SelectItem>
                                                <SelectItem value="Female">Female</SelectItem>
                                                <SelectItem value="Other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                             <FormField control={form.control} name="subgroup" render={({ field }) => (
                                <FormItem>
                                <FormLabel>Subgroup (Optional)</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value} disabled={isSubmitting}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Assign a subgroup" /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            {subgroups.map(sg => (
                                                <SelectItem key={sg.id} value={sg.id}>{sg.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)} disabled={isSubmitting}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {editingMember ? 'Save Changes' : 'Add Member'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    </div>
  );
}
