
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
import { offeringData as initialOfferingData, members } from '@/lib/data';
import type { Offering } from '@/lib/types';
import { Download, Upload, MoreHorizontal, Trash2, Edit, Calendar as CalendarIcon, PlusCircle } from 'lucide-react';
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const offeringSchema = z.object({
    name: z.string().min(2, "Name is required."),
    email: z.string().email("Please enter a valid email."),
    amount: z.coerce.number().min(0.01, "Amount must be greater than 0."),
    date: z.date({ required_error: 'A date is required.'}),
    method: z.enum(['Credit Card', 'Bank Transfer']),
});

type OfferingFormValues = z.infer<typeof offeringSchema>;

export default function OfferingReportsPage() {
  const { toast } = useToast();
  const [offerings, setOfferings] = React.useState<Offering[]>(initialOfferingData);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingOffering, setEditingOffering] = React.useState<Offering | null>(null);

  const form = useForm<OfferingFormValues>({
      resolver: zodResolver(offeringSchema),
  });
  
  const handleCreateNew = () => {
      setEditingOffering(null);
      form.reset({ name: "", email: "", amount: 0, date: new Date(), method: 'Credit Card' });
      setIsFormOpen(true);
  };
  
  const handleEdit = (offering: Offering) => {
      setEditingOffering(offering);
      form.reset({ 
          ...offering,
          date: new Date(offering.date)
       });
      setIsFormOpen(true);
  };
  
  const handleDelete = (id: string) => {
      setOfferings(prev => prev.filter(o => o.id !== id));
      toast({
          title: "Offering Deleted",
          description: "The offering record has been successfully removed.",
      });
  };

  const onSubmit = (data: OfferingFormValues) => {
      const formattedData = {
          ...data,
          date: format(data.date, 'yyyy-MM-dd')
      };
      if (editingOffering) {
          setOfferings(prev => prev.map(o => o.id === editingOffering.id ? { ...o, ...formattedData } : o));
          toast({
              title: "Offering Updated",
              description: "The offering record has been successfully updated.",
          });
      } else {
          const newOffering: Offering = {
              id: `offering-${Date.now()}`,
              ...formattedData,
          };
          setOfferings(prev => [newOffering, ...prev]);
          toast({
              title: "Offering Created",
              description: "The new offering record has been successfully created.",
          });
      }
      setIsFormOpen(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const email = form.watch('email');

  React.useEffect(() => {
    const matchedMember = members.find(member => member.email === email);
    if (matchedMember) {
        form.setValue('name', matchedMember.name);
    }
  }, [email, form]);

  const handleDownload = () => {
    const header = ['Name', 'Email', 'Date', 'Amount', 'Method'];
    const rows = offerings.map(offering => [
        `"${offering.name.replace(/"/g, '""')}"`,
        offering.email,
        offering.date,
        offering.amount,
        offering.method
    ].join(','));

    const csvContent = "data:text/csv;charset=utf-8," 
        + header.join(',') + "\n" 
        + rows.join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "offering_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }


  return (
    <div>
      <PageHeader
        title="Offering Reports"
        description="View and manage all online giving records."
      >
        <Button variant="outline">
          <Upload className="mr-2 size-4" />
          Upload CSV
        </Button>
        <Button onClick={handleDownload}>
          <Download className="mr-2 size-4" />
          Download Data
        </Button>
        <Button onClick={handleCreateNew}>
            <PlusCircle className="mr-2 size-4" />
            Manual Entry
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Recent Donations</CardTitle>
          <CardDescription>
            A log of all offerings received through the online giving platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Email</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="hidden sm:table-cell">Method</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-[50px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offerings.map((offering) => (
                <TableRow key={offering.id}>
                  <TableCell className="font-medium">{offering.name}</TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground">{offering.email}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">
                    {new Date(offering.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground">{offering.method}</TableCell>
                  <TableCell className="text-right font-semibold">
                    {formatCurrency(offering.amount)}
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
                            <DropdownMenuItem onClick={() => handleEdit(offering)}>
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
                                            This action cannot be undone. This will permanently delete the offering record.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDelete(offering.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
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
                        <DialogTitle>{editingOffering ? 'Edit Offering' : 'New Offering Record'}</DialogTitle>
                        <DialogDescription>
                            {editingOffering ? 'Update the details for this offering.' : 'Fill in the details for the new manual entry.'}
                        </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                             <FormField control={form.control} name="email" render={({ field }) => (
                                <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl><Input type="email" placeholder="member@example.com" {...field} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl><Input {...field} readOnly={!!members.find(m => m.email === email)} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="amount" render={({ field }) => (
                                <FormItem>
                                <FormLabel>Amount</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">$</span>
                                        <Input type="number" placeholder="50.00" className="pl-7" {...field} />
                                    </div>
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )} />
                            <div className="grid grid-cols-2 gap-4">
                                <FormField control={form.control} name="date" render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                    <FormLabel>Date</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                            variant={"outline"}
                                            className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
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
                                )} />
                                <FormField control={form.control} name="method" render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Method</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="Credit Card">Credit Card</SelectItem>
                                                <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>Cancel</Button>
                            <Button type="submit">
                                {editingOffering ? 'Save Changes' : 'Create Record'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    </div>
  );
}
