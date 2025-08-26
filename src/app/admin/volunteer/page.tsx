
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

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
import { volunteerOpportunities as initialOpportunities } from '@/lib/data';
import type { ChurchEvent } from '@/lib/types';
import { MoreHorizontal, Trash2, Edit } from 'lucide-react';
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

const opportunitySchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters."),
    description: z.string().min(10, "Description must be at least 10 characters."),
    date: z.string().min(1, "Date is required."),
    time: z.string().min(1, "Time is required."),
    location: z.string().min(3, "Location is required."),
    volunteersNeeded: z.coerce.number().min(1, "At least one volunteer is needed."),
});

type OpportunityFormValues = z.infer<typeof opportunitySchema>;

export default function VolunteerAdminPage() {
    const { toast } = useToast();
    const [opportunities, setOpportunities] = React.useState<ChurchEvent[]>(initialOpportunities);
    const [isFormOpen, setIsFormOpen] = React.useState(false);
    const [editingOpportunity, setEditingOpportunity] = React.useState<ChurchEvent | null>(null);

    const form = useForm<OpportunityFormValues>({
        resolver: zodResolver(opportunitySchema),
        defaultValues: { title: "", description: "", date: "", time: "", location: "", volunteersNeeded: 1 }
    });
    
    const handleCreateNew = () => {
        setEditingOpportunity(null);
        form.reset({ title: "", description: "", date: "", time: "", location: "", volunteersNeeded: 1 });
        setIsFormOpen(true);
    };
    
    const handleEdit = (opportunity: ChurchEvent) => {
        setEditingOpportunity(opportunity);
        form.reset(opportunity);
        setIsFormOpen(true);
    };
    
    const handleDelete = (id: string) => {
        setOpportunities(prev => prev.filter(o => o.id !== id));
        toast({
            title: "Opportunity Deleted",
            description: "The volunteer opportunity has been successfully removed.",
        });
    };

    const onSubmit = (data: OpportunityFormValues) => {
        if (editingOpportunity) {
            setOpportunities(prev => prev.map(o => o.id === editingOpportunity.id ? { ...o, ...data } : o));
            toast({
                title: "Opportunity Updated",
                description: "The volunteer opportunity has been successfully updated.",
            });
        } else {
            const newOpportunity: ChurchEvent = {
                id: `vol-${Date.now()}`,
                ...data,
                category: 'Volunteer'
            };
            setOpportunities(prev => [newOpportunity, ...prev]);
            toast({
                title: "Opportunity Created",
                description: "The new volunteer opportunity has been successfully created.",
            });
        }
        setIsFormOpen(false);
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
                    <TableHead className="text-center">Needed</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {opportunities.map((opp) => (
                    <TableRow key={opp.id}>
                    <TableCell className="font-medium">{opp.title}</TableCell>
                    <TableCell className="text-muted-foreground">{opp.date} at {opp.time}</TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{opp.location}</TableCell>
                    <TableCell className="text-center text-muted-foreground">{opp.volunteersNeeded}</TableCell>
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
                ))}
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
                                    <FormControl><Input {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl><Textarea rows={3} {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <div className="grid grid-cols-2 gap-4">
                                <FormField control={form.control} name="date" render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Date</FormLabel>
                                    <FormControl><Input placeholder="e.g., Weekly" {...field} /></FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )} />
                                 <FormField control={form.control} name="time" render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Time</FormLabel>
                                    <FormControl><Input placeholder="e.g., 10:00 AM" {...field} /></FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                            <FormField control={form.control} name="location" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Location</FormLabel>
                                    <FormControl><Input placeholder="e.g., Children's Wing" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="volunteersNeeded" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Volunteers Needed</FormLabel>
                                    <FormControl><Input type="number" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>Cancel</Button>
                            <Button type="submit">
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
