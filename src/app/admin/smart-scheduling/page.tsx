'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import React from 'react';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { suggestActivitySchedule } from '@/ai/flows/suggest-activity-schedule';
import type { SuggestActivityScheduleOutput } from '@/ai/flows/suggest-activity-schedule';
import { Loader2, CalendarCheck, Lightbulb } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';


const scheduleFormSchema = z.object({
  activityType: z.string().min(3, 'Please enter a valid activity type.'),
  historicalAttendanceData: z.string().optional(),
  communityFeedback: z.string().optional(),
  datePreferences: z.string().optional(),
});

type ScheduleFormValues = z.infer<typeof scheduleFormSchema>;

const defaultValues: Partial<ScheduleFormValues> = {
  activityType: 'Youth Group Night',
  historicalAttendanceData: JSON.stringify([
    { day: "Friday", time: "7 PM", attendance: 45 },
    { day: "Saturday", time: "6 PM", attendance: 30 },
  ], null, 2),
  communityFeedback: JSON.stringify([
    { member: "Alice", preference: "Friday evenings work best" },
    { member: "Bob", preference: "Weekends are tough for us" },
  ], null, 2),
  datePreferences: '',
};

export default function SmartSchedulingPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<SuggestActivityScheduleOutput | null>(null);

  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleFormSchema),
    defaultValues,
  });

  async function onSubmit(data: ScheduleFormValues) {
    setIsLoading(true);
    setResult(null);
    try {
      const output = await suggestActivitySchedule(data);
      setResult(output);
    } catch (error) {
      console.error(error);
      toast({
        title: 'An error occurred.',
        description: 'Failed to get scheduling suggestion. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="AI Smart Scheduling"
        description="Get AI-powered suggestions for optimal activity times based on data."
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Scheduling Assistant</CardTitle>
            <CardDescription>Fill in the details to get a recommendation.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="activityType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Activity Type</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Sunday Service, Bible Study" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="historicalAttendanceData"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Historical Attendance Data (JSON)</FormLabel>
                      <FormControl>
                        <Textarea rows={5} {...field} />
                      </FormControl>
                      <FormDescription>Provide past attendance in JSON format.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="communityFeedback"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Community Feedback (JSON)</FormLabel>
                      <FormControl>
                        <Textarea rows={5} {...field} />
                      </FormControl>
                       <FormDescription>Provide member feedback in JSON format.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="datePreferences"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date Constraints (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="YYYY-MM-DD" {...field} />
                      </FormControl>
                       <FormDescription>e.g., must be in the first week of August.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Get Suggestion
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                    <CalendarCheck className="size-8 text-primary"/>
                    <div>
                        <CardTitle>Suggested Schedule</CardTitle>
                        <CardDescription>The optimal time for your activity.</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading && <Skeleton className="h-8 w-3/4" />}
                    {result && <p className="text-2xl font-bold text-primary">{result.suggestedSchedule}</p>}
                    {!isLoading && !result && <p className="text-sm text-muted-foreground">Suggestion will appear here.</p>}
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                    <Lightbulb className="size-8 text-accent"/>
                     <div>
                        <CardTitle>Rationale</CardTitle>
                        <CardDescription>The reasoning behind the suggestion.</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading && <div className="space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /></div>}
                    {result && <p className="text-sm">{result.rationale}</p>}
                    {!isLoading && !result && <p className="text-sm text-muted-foreground">Rationale will appear here.</p>}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
