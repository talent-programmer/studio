
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from "date-fns"
import { Calendar as CalendarIcon, Loader2 } from "lucide-react"
import { collection, addDoc } from 'firebase/firestore';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';

const attendanceSchema = z.object({
  date: z.date({
    required_error: 'A date is required.',
  }),
  serviceType: z.enum(['Sunday Service', 'Midweek Service', 'Special Service'], {
    required_error: 'Please select a service type.',
  }),
  men: z.coerce.number().min(0, 'Cannot be negative.'),
  women: z.coerce.number().min(0, 'Cannot be negative.'),
  youth: z.coerce.number().min(0, 'Cannot be negative.'),
  children: z.coerce.number().min(0, 'Cannot be negative.'),
});

type AttendanceFormValues = z.infer<typeof attendanceSchema>;

const defaultValues: Partial<AttendanceFormValues> = {
    men: 0,
    women: 0,
    youth: 0,
    children: 0,
};

export default function AttendancePage() {
    const { toast } = useToast();
    const { user } = useAuth();
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const form = useForm<AttendanceFormValues>({
        resolver: zodResolver(attendanceSchema),
        defaultValues,
    });

    React.useEffect(() => {
        form.reset({ ...defaultValues, date: new Date() });
    }, [form]);

    async function onSubmit(data: AttendanceFormValues) {
        if (!user?.churchId || !db) {
            toast({ title: 'Error', description: 'You must be logged in to record attendance.', variant: 'destructive' });
            return;
        }
        setIsSubmitting(true);
        const total = data.men + data.women + data.youth + data.children;
        
        try {
            await addDoc(collection(db, 'attendance'), {
                ...data,
                churchId: user.churchId,
                date: format(data.date, 'yyyy-MM-dd'),
                total,
            });

            toast({
                title: "Attendance Recorded",
                description: `Total attendance of ${total} recorded for ${data.serviceType} on ${format(data.date, "PPP")}.`,
            });
            form.reset({ ...defaultValues, date: new Date() });
        } catch (error) {
            console.error('Error recording attendance: ', error);
            toast({
                title: "Error",
                description: "Failed to record attendance. Please try again.",
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Record Attendance"
        description="Submit attendance counts for services and events."
      />
      <Card>
        <CardContent className="pt-6">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                    className={cn(
                                        "w-full pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                    )}
                                    >
                                    {field.value ? (
                                        format(field.value, "PPP")
                                    ) : (
                                        <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    disabled={(date) =>
                                    date > new Date() || date < new Date("1900-01-01")
                                    }
                                    initialFocus
                                />
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="serviceType"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Service Type</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a service type" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    <SelectItem value="Sunday Service">Sunday Service</SelectItem>
                                    <SelectItem value="Midweek Service">Midweek Service</SelectItem>
                                    <SelectItem value="Special Service">Special Service</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <FormField control={form.control} name="men" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Men</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="women" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Women</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="youth" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Youth</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="children" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Children</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>

                    <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Submit Attendance
                    </Button>
                </form>
            </Form>
        </CardContent>
      </Card>
    </div>
  );
}
