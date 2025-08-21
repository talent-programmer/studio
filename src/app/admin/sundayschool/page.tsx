
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, MoreHorizontal, Archive, Trash2, Edit, ArchiveRestore } from 'lucide-react';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { sundaySchoolData as initialData } from '@/lib/data';
import type { SundaySchoolMaterial } from '@/lib/types';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const materialSchema = z.object({
  teacher: z.string().min(2, "Teacher name is required."),
  date: z.date({ required_error: "A date is required." }),
  content: z.string().min(10, "Content must be at least 10 characters."),
});

type MaterialFormValues = z.infer<typeof materialSchema>;

export default function SundaySchoolEditorPage() {
  const { toast } = useToast();
  const [materials, setMaterials] = React.useState<SundaySchoolMaterial[]>(initialData);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingMaterial, setEditingMaterial] = React.useState<SundaySchoolMaterial | null>(null);

  const form = useForm<MaterialFormValues>({
    resolver: zodResolver(materialSchema),
  });

  const handleCreateNew = () => {
    setEditingMaterial(null);
    form.reset({ teacher: "", date: new Date(), content: "" });
    setIsFormOpen(true);
  };

  const handleEdit = (material: SundaySchoolMaterial) => {
    setEditingMaterial(material);
    form.reset({
      teacher: material.teacher,
      date: new Date(material.date),
      content: material.content,
    });
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    setMaterials(prev => prev.filter(m => m.id !== id));
    toast({ title: "Material Deleted", description: "The Sunday school material has been deleted." });
  };
  
  const handleArchive = (id: string) => {
    setMaterials(prev => prev.map(m => m.id === id ? { ...m, status: m.status === 'archived' ? 'published' : 'archived' } : m));
    toast({ title: "Status Updated", description: "The material status has been updated." });
  };

  const onSubmit = (data: MaterialFormValues) => {
    if (editingMaterial) {
      setMaterials(prev => prev.map(m => m.id === editingMaterial.id ? { ...m, ...data, date: format(data.date, 'yyyy-MM-dd') } : m));
      toast({ title: "Material Updated", description: "The material has been saved." });
    } else {
      const newMaterial: SundaySchoolMaterial = {
        id: (materials.length + 1).toString(),
        ...data,
        date: format(data.date, 'yyyy-MM-dd'),
        status: 'published',
      };
      setMaterials(prev => [newMaterial, ...prev]);
      toast({ title: "Material Created", description: "The new material has been saved and published." });
    }
    setIsFormOpen(false);
  };
  
  const getStatusBadge = (status: SundaySchoolMaterial['status']) => {
    switch (status) {
        case 'published': return <Badge variant="default">Published</Badge>;
        case 'archived': return <Badge variant="secondary">Archived</Badge>;
        case 'draft': return <Badge variant="outline">Draft</Badge>;
    }
  }

  return (
    <div>
      <PageHeader title="Sunday School Editor" description="Manage all Sunday school materials.">
        <Button onClick={handleCreateNew}>Create New Material</Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>All Materials</CardTitle>
          <CardDescription>A list of all created Sunday school lessons.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Teacher</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {materials.map((material) => (
                <TableRow key={material.id}>
                  <TableCell className="font-medium">{format(new Date(material.date), 'PPP')}</TableCell>
                  <TableCell>{material.teacher}</TableCell>
                  <TableCell>{getStatusBadge(material.status)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(material)}><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleArchive(material.id)}>
                            {material.status === 'archived' ? <ArchiveRestore className="mr-2 h-4 w-4" /> : <Archive className="mr-2 h-4 w-4" />}
                            {material.status === 'archived' ? 'Unarchive' : 'Archive'}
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
                                    This action cannot be undone and will permanently delete the material.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(material.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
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
        <DialogContent className="sm:max-w-xl">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <DialogHeader>
                <DialogTitle>{editingMaterial ? 'Edit Material' : 'Create New Material'}</DialogTitle>
                <DialogDescription>Fill in the details for the Sunday school lesson.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-6">
                <FormField control={form.control} name="teacher" render={({ field }) => (
                  <FormItem><FormLabel>Teacher</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="date" render={({ field }) => (
                  <FormItem className="flex flex-col"><FormLabel>Date</FormLabel>
                    <Popover><PopoverTrigger asChild>
                        <FormControl>
                          <Button variant="outline" className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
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
                )} />
                <FormField control={form.control} name="content" render={({ field }) => (
                  <FormItem><FormLabel>Content</FormLabel><FormControl><Textarea rows={10} {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>Cancel</Button>
                <Button type="submit">Save Material</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
