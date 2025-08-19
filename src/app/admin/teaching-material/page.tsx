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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { generateTeachingMaterial } from '@/ai/flows/generate-teaching-material';
import type { GenerateTeachingMaterialOutput } from '@/ai/flows/generate-teaching-material';
import { Loader2, BookHeart } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const materialFormSchema = z.object({
  topic: z.string().min(3, 'Please enter a valid topic or scripture.'),
  targetAudience: z.enum(['children', 'youth', 'adults']),
  desiredLength: z.enum(['short', 'medium', 'long']).optional(),
  includeDiscussionQuestions: z.boolean().default(false).optional(),
});

type MaterialFormValues = z.infer<typeof materialFormSchema>;

const defaultValues: Partial<MaterialFormValues> = {
  topic: 'The Story of David and Goliath',
  targetAudience: 'children',
  desiredLength: 'medium',
  includeDiscussionQuestions: true,
};

export default function TeachingMaterialPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<GenerateTeachingMaterialOutput | null>(null);

  const form = useForm<MaterialFormValues>({
    resolver: zodResolver(materialFormSchema),
    defaultValues,
  });

  async function onSubmit(data: MaterialFormValues) {
    setIsLoading(true);
    setResult(null);
    try {
      const output = await generateTeachingMaterial(data);
      setResult(output);
    } catch (error) {
      console.error(error);
      toast({
        title: 'An error occurred.',
        description: 'Failed to generate teaching material. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="AI Teaching Material Generator"
        description="Create engaging Sunday school lessons for any age group."
      />
      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Lesson Details</CardTitle>
            <CardDescription>Provide the details for your lesson.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic or Scripture</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., The Good Samaritan" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="targetAudience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Audience</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an audience" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="children">Children</SelectItem>
                          <SelectItem value="youth">Youth</SelectItem>
                          <SelectItem value="adults">Adults</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="desiredLength"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Desired Length</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a length" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="short">Short</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="long">Long</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="includeDiscussionQuestions"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Include Discussion Questions?</FormLabel>
                        <FormDescription>
                          Add questions to spark conversation.
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Generate Material
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <BookHeart className="size-8 text-primary"/>
                <div>
                    <CardTitle>Generated Material</CardTitle>
                    <CardDescription>Your lesson content will appear here.</CardDescription>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading && (
                    <div className="space-y-4">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                    </div>
                )}
                {result && (
                    <div
                        className="prose prose-sm max-w-none text-foreground"
                        dangerouslySetInnerHTML={{ __html: result.teachingMaterial.replace(/\n/g, '<br />') }}
                    />
                )}
                {!isLoading && !result && <p className="text-sm text-muted-foreground">Your generated lesson will appear here.</p>}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
