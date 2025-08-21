
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import React from 'react';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { generateBibleStory } from '@/ai/flows/generate-bible-story';
import type { GenerateBibleStoryOutput } from '@/ai/flows/generate-bible-story';
import { Loader2, Sparkles, BookOpen, Target, Forward, Lightbulb } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const storyFormSchema = z.object({
  topic: z.string().min(3, 'Please enter a valid topic or character.'),
});

type StoryFormValues = z.infer<typeof storyFormSchema>;

const defaultValues: Partial<StoryFormValues> = {
  topic: 'Noah and the Ark',
};

export default function BibleStorytellerPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<GenerateBibleStoryOutput | null>(null);

  const form = useForm<StoryFormValues>({
    resolver: zodResolver(storyFormSchema),
    defaultValues,
  });

  async function onSubmit(data: StoryFormValues) {
    setIsLoading(true);
    setResult(null);
    try {
      const output = await generateBibleStory(data);
      setResult(output);
    } catch (error) {
      console.error(error);
      toast({
        title: 'An error occurred.',
        description: 'Failed to generate the story. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const renderLoadingSkeleton = () => (
    <div className="space-y-6">
        <div className="space-y-2">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-1/4" />
        </div>
        <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
        </div>
         <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
        </div>
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Bible Storyteller"
        description="Explore stories from the Bible, brought to life by AI."
      />
      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Choose a Story</CardTitle>
            <CardDescription>What story or character is on your mind?</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic, Character, or Scripture</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Daniel in the Lion's Den" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Generate Story
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
            {isLoading && renderLoadingSkeleton()}
            {result && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-3xl font-bold text-primary">{result.topic}</CardTitle>
                        <CardDescription className="flex items-center gap-2 pt-2">
                           <BookOpen className="size-4" /> {result.scriptureReference}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <section>
                            <h3 className="flex items-center gap-2 font-semibold text-xl mb-2"><Sparkles className="size-5 text-accent"/> Summary</h3>
                            <p className="text-muted-foreground">{result.summary}</p>
                        </section>
                         <section>
                            <h3 className="flex items-center gap-2 font-semibold text-xl mb-2"><Target className="size-5 text-accent"/> Lessons</h3>
                            <ul className="list-disc list-inside text-muted-foreground space-y-1">
                                {result.lessons.map((lesson, i) => <li key={i}>{lesson}</li>)}
                            </ul>
                        </section>
                         <section>
                            <h3 className="flex items-center gap-2 font-semibold text-xl mb-2"><Lightbulb className="size-5 text-accent"/> Real-life Example</h3>
                            <p className="text-muted-foreground">{result.realLifeExample}</p>
                        </section>
                         <section>
                            <h3 className="flex items-center gap-2 font-semibold text-xl mb-2"><Forward className="size-5 text-accent"/> Call-to-action</h3>
                            <p className="text-muted-foreground">{result.callToAction}</p>
                        </section>
                    </CardContent>
                </Card>
            )}
            {!isLoading && !result && (
                <Card className="flex flex-col items-center justify-center text-center p-10 h-full">
                    <CardHeader>
                        <CardTitle>Your Story Awaits</CardTitle>
                        <CardDescription>Enter a topic to see a Bible story generated here.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Sparkles className="size-16 text-muted-foreground/50" />
                    </CardContent>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
}
