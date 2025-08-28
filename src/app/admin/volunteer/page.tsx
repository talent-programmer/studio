
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';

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
import type { ChurchEvent } from '@/lib/types';
import { MoreHorizontal, Trash2, Edit, Calendar as CalendarIcon, Loader2, Users } from 'lucide-react';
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { collection, query, where, onSnapshot, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

const opportunitySchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters."),
    description: z.string().min(10, "Description must be at least 10 characters."),
    date: z.date({ required_error: 'A date is required.'}),
    time: z.string().min(1, "Time is required."),
    location: z.string().min(3, "Location is required."),
    volunteersNeeded: z.coerce.number().min(1, "At least one volunteer is needed."),
});

type OpportunityFormValues = z.infer<typeof opportunitySchema>;

export default function VolunteerAdminPage() {
    const { toast } = useToast();
    const { user } = useAuth();
    const [opportunities, setOpportunities] = React.useState<ChurchEvent[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [isFormOpen, setIsFormOpen] = React.useState(false);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [editingOpportunity, setEditingOpportunity] = React.useState<ChurchEvent | null>(null);

    const form = useForm<OpportunityFormValues>({
        resolver: zodResolver(opportunitySchema),
        defaultValues: { title: "", description: "", time: "", location: "", volunteersNeeded: 1 }
    });

    React.useEffect(() => {
        if (!user?.churchId || !db) {
            setIsLoading(false);
            return;
        }

        const oppsRef = collection(db, 'events');
        const q = query(oppsRef, where("churchId", "==", user.churchId), where("category", "==", "Volunteer"));
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const oppsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ChurchEvent[];
            setOpportunities(oppsData);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching volunteer opportunities:", error);
            toast({ title: "Error", description: "Could not load opportunities.", variant: "destructive"});
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [user, toast]);
    
    const handleCreateNew = () => {
        setEditingOpportunity(null);
        form.reset({ title: "", description: "", date: new Date(), time: "", location: "", volunteersNeeded: 1 });
        setIsFormOpen(true);
    };
    
    const handleEdit = (opportunity: ChurchEvent) => {
        setEditingOpportunity(opportunity);
        form.reset({
            ...opportunity,
            date: new Date(opportunity.date)
        });
        setIsFormOpen(true);
    };
    
    const handleDelete = async (id: string) => {
        if (!db) return;
        try {
            await deleteDoc(doc(db, "events", id));
            toast({ title: "Opportunity Deleted", description: "The volunteer opportunity has been removed." });
        } catch (error) {
            console.error("Error deleting opportunity:", error);
            toast({ title: "Error", description: "Failed to delete opportunity.", variant: "destructive"});
        }
    };

    const onSubmit = async (data: OpportunityFormValues) => {
        if (!user?.churchId || !db) return;
        setIsSubmitting(true);
        
        const opportunityData = {
            ...data,
            churchId: user.churchId,
            category: 'Volunteer' as const,
            date: format(data.date, 'yyyy-MM-dd'),
            volunteersSignedUp: editingOpportunity?.volunteersSignedUp || 0,
            signedUpUids: editingOpportunity?.signedUpUids || [],
        };

        try {
            if (editingOpportunity) {
                const oppRef = doc(db, "events", editingOpportunity.id);
                await updateDoc(oppRef, opportunityData);
                toast({ title: "Opportunity Updated", description: "The volunteer opportunity has been updated." });
            } else {
                await addDoc(collection(db, "events"), opportunityData);
                toast({ title: "Opportunity Created", description: "The new volunteer opportunity has been created." });
            }
            setIsFormOpen(false);
        } catch (error) {
            console.error("Error saving opportunity:", error);
            toast({ title: "Error", description: "Failed to save opportunity.", variant: "destructive"});
        } finally {
            setIsSubmitting(false);
        }
    };

  return (
    <div>
        <PageHeader
            title="Volunteer Management"
            description="Create, edit, and manage volunteer opportunities."
        >
            <Button onClick={handleCreateNew}>
            Create New Opportunity
            </Button>
        </PageHeader>
        <Card>
            <CardHeader>
            <CardTitle>All Opportunities</CardTitle>
            <CardDescription>
                A list of all volunteer roles available.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead className="hidden sm:table-cell">Location</TableHead>
                    <TableHead className="text-center">Sign-ups</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {isLoading ? (
                     Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                            <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell className="text-center"><Skeleton className="h-5 w-16 mx-auto" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                        </TableRow>
                    ))
                ) : opportunities.length > 0 ? (
                    opportunities.map((opp) => (
                        <TableRow key={opp.id}>
                        <TableCell className="font-medium">{opp.title}</TableCell>
                        <TableCell className="text-muted-foreground">{format(new Date(opp.date), 'PPP')} at {opp.time}</TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground">{opp.location}</TableCell>
                        <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1">
                                <Users className="size-4 text-muted-foreground" />
                                <span>{opp.volunteersSignedUp || 0} / {opp.volunteersNeeded}</span>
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
                                <DropdownMenuItem onClick={() => handleEdit(opp)}>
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
                                                This action cannot be undone. This will permanently delete the opportunity.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDelete(opp.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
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
                            No volunteer opportunities found.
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
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <DialogHeader>
                        <DialogTitle>{editingOpportunity ? 'Edit Opportunity' : 'Create New Opportunity'}</DialogTitle>
                        <DialogDescription>
                            {editingOpportunity ? 'Update the details for this role.' : 'Fill in the details for the new volunteer role.'}
                        </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto px-1">
                            <FormField control={form.control} name="title" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Title</FormLabel>
                                    <FormControl><Input {...field} disabled={isSubmitting} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl><Textarea rows={3} {...field} disabled={isSubmitting} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="date"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col">
                                        <FormLabel>Date</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button
                                                variant={"outline"}
                                                className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                                                disabled={isSubmitting}
                                                >
                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                 <FormField control={form.control} name="time" render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Time</FormLabel>
                                    <FormControl><Input placeholder="e.g., 10:00 AM" {...field} disabled={isSubmitting} /></FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                            <FormField control={form.control} name="location" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Location</FormLabel>
                                    <FormControl><Input placeholder="e.g., Children's Wing" {...field} disabled={isSubmitting} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="volunteersNeeded" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Volunteers Needed</FormLabel>
                                    <FormControl><Input type="number" {...field} disabled={isSubmitting} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)} disabled={isSubmitting}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {editingOpportunity ? 'Save Changes' : 'Create Opportunity'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    </div>
  );
}
