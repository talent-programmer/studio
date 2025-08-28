
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { collection, addDoc, doc, updateDoc, deleteDoc, onSnapshot, query, where, serverTimestamp } from "firebase/firestore";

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
import type { Announcement } from '@/lib/types';
import { MoreHorizontal, Trash2, Edit, Loader2 } from 'lucide-react';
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
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';

const announcementSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters."),
    content: z.string().min(10, "Content must be at least 10 characters."),
});

type AnnouncementFormValues = z.infer<typeof announcementSchema>;

export default function AnnouncementsPage() {
    const { toast } = useToast();
    const { user } = useAuth();
    const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [isFormOpen, setIsFormOpen] = React.useState(false);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [editingAnnouncement, setEditingAnnouncement] = React.useState<Announcement | null>(null);

    const form = useForm<AnnouncementFormValues>({
        resolver: zodResolver(announcementSchema),
        defaultValues: { title: "", content: "" }
    });

    React.useEffect(() => {
        if (!db || !user?.churchId) {
            setIsLoading(false);
            return;
        };

        const announcementsRef = collection(db, "announcements");
        const q = query(announcementsRef, where("churchId", "==", user.churchId));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const announcementsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Announcement[];
            setAnnouncements(announcementsData);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching announcements: ", error);
            toast({
                title: "Error",
                description: "Failed to fetch announcements.",
                variant: "destructive",
            });
            setIsLoading(false);
        });
        
        return () => unsubscribe();
    }, [user, toast]);
    
    const handleCreateNew = () => {
        setEditingAnnouncement(null);
        form.reset({ title: "", content: "" });
        setIsFormOpen(true);
    };
    
    const handleEdit = (announcement: Announcement) => {
        setEditingAnnouncement(announcement);
        form.reset({ title: announcement.title, content: announcement.content });
        setIsFormOpen(true);
    };
    
    const handleDelete = async (id: string) => {
        if (!db) return;
        try {
            await deleteDoc(doc(db, "announcements", id));
            toast({
                title: "Announcement Deleted",
                description: "The announcement has been successfully removed.",
            });
        } catch (error) {
            console.error("Error deleting announcement: ", error);
            toast({
                title: "Error",
                description: "Failed to delete announcement. Please try again.",
                variant: "destructive",
            });
        }
    };

    const onSubmit = async (data: AnnouncementFormValues) => {
        if (!db || !user?.churchId) return;
        setIsSubmitting(true);
        try {
            if (editingAnnouncement) {
                const announcementRef = doc(db, "announcements", editingAnnouncement.id);
                await updateDoc(announcementRef, data);
                toast({
                    title: "Announcement Updated",
                    description: "The announcement has been successfully updated.",
                });
            } else {
                await addDoc(collection(db, "announcements"), {
                    ...data,
                    churchId: user.churchId,
                    date: serverTimestamp() 
                });
                toast({
                    title: "Announcement Created",
                    description: "The new announcement has been successfully created.",
                });
            }
            setIsFormOpen(false);
        } catch (error) {
            console.error("Error saving announcement: ", error);
            toast({
                title: "Error",
                description: "Failed to save announcement. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

  return (
    <div>
        <PageHeader
            title="Announcement Management"
            description="Create, edit, and manage church-wide announcements."
        >
            <Button onClick={handleCreateNew}>
            Create New Announcement
            </Button>
        </PageHeader>
        <Card>
            <CardHeader>
            <CardTitle>All Announcements</CardTitle>
            <CardDescription>
                A list of all announcements displayed to members.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead className="hidden sm:table-cell">Content</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {isLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-full" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                        </TableRow>
                    ))
                ) : announcements.length > 0 ? (
                    announcements.map((announcement) => (
                        <TableRow key={announcement.id}>
                        <TableCell className="font-medium">{announcement.title}</TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground truncate max-w-sm">{announcement.content}</TableCell>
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
                                <DropdownMenuItem onClick={() => handleEdit(announcement)}>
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
                                                This action cannot be undone. This will permanently delete the announcement.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDelete(announcement.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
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
                        <TableCell colSpan={3} className="h-24 text-center">
                            No announcements found.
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
                        <DialogTitle>{editingAnnouncement ? 'Edit Announcement' : 'Create New Announcement'}</DialogTitle>
                        <DialogDescription>
                            {editingAnnouncement ? 'Update the details for this announcement.' : 'Fill in the details for the new announcement.'}
                        </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-6">
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Title</FormLabel>
                                    <FormControl>
                                        <Input {...field} disabled={isSubmitting} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="content"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Content</FormLabel>
                                    <FormControl>
                                        <Textarea rows={5} {...field} disabled={isSubmitting} />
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
                                {editingAnnouncement ? 'Save Changes' : 'Create Announcement'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    </div>
  );
}
