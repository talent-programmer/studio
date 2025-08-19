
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
import { subgroups as initialSubgroups } from '@/lib/data';
import type { Subgroup } from '@/lib/types';
import { MoreHorizontal, Users } from 'lucide-react';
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
    DialogTrigger,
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

const subgroupSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    description: z.string().min(10, "Description must be at least 10 characters."),
    leaderName: z.string().min(2, "Leader name must be at least 2 characters."),
});

type SubgroupFormValues = z.infer<typeof subgroupSchema>;

export default function SubgroupsPage() {
    const { toast } = useToast();
    const [subgroups, setSubgroups] = React.useState<Subgroup[]>(initialSubgroups);
    const [isFormOpen, setIsFormOpen] = React.useState(false);
    const [editingSubgroup, setEditingSubgroup] = React.useState<Subgroup | null>(null);

    const form = useForm<SubgroupFormValues>({
        resolver: zodResolver(subgroupSchema),
        defaultValues: { name: "", description: "", leaderName: "" }
    });
    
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
    
    const handleDelete = (id: string) => {
        setSubgroups(prev => prev.filter(s => s.id !== id));
        toast({
            title: "Subgroup Deleted",
            description: "The subgroup has been successfully removed.",
        });
    };

    const onSubmit = (data: SubgroupFormValues) => {
        if (editingSubgroup) {
            setSubgroups(prev => prev.map(s => s.id === editingSubgroup.id ? { ...s, ...data } : s));
            toast({
                title: "Subgroup Updated",
                description: "The subgroup has been successfully updated.",
            });
        } else {
            const newSubgroup: Subgroup = {
                id: (subgroups.length + 1).toString(),
                ...data,
                memberCount: 0
            };
            setSubgroups(prev => [...prev, newSubgroup]);
            toast({
                title: "Subgroup Created",
                description: "The new subgroup has been successfully created.",
            });
        }
        setIsFormOpen(false);
    };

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
                {subgroups.map((subgroup) => (
                    <TableRow key={subgroup.id}>
                    <TableCell className="font-medium">{subgroup.name}</TableCell>
                    <TableCell className="text-muted-foreground">{subgroup.leaderName}</TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{subgroup.description}</TableCell>
                    <TableCell className="text-center text-muted-foreground">
                        <div className="flex items-center justify-center gap-1">
                            <Users className="size-4" />
                            <span>{subgroup.memberCount}</span>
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
                            <DropdownMenuItem onClick={() => handleEdit(subgroup)}>Edit</DropdownMenuItem>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Delete</DropdownMenuItem>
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
                                        <AlertDialogAction onClick={() => handleDelete(subgroup.id)}>Delete</AlertDialogAction>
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
            <DialogContent className="sm:max-w-[425px]">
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
                                        <Input {...field} />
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
                                        <Input {...field} />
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
                                        <Textarea {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <DialogFooter>
                            <Button type="submit">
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
