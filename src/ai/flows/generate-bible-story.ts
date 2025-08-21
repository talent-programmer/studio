'use server';

/**
 * @fileOverview An AI flow to generate Bible stories in a structured format.
 *
 * - generateBibleStory - A function that generates a Bible story.
 * - GenerateBibleStoryInput - The input type for the generateBibleStory function.
 * - GenerateBibleStoryOutput - The return type for the generateBibleStory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBibleStoryInputSchema = z.object({
  topic: z.string().describe('The Bible story, character, or topic.'),
});
export type GenerateBibleStoryInput = z.infer<typeof GenerateBibleStoryInputSchema>;

const GenerateBibleStoryOutputSchema = z.object({
  topic: z.string().describe('The title of the story or topic.'),
  scriptureReference: z.string().describe('The primary scripture reference for the story.'),
  summary: z.string().describe('A concise summary of the story.'),
  lessons: z.array(z.string()).describe('Key lessons or takeaways from the story.'),
  realLifeExample: z.string().describe('A relatable, modern-day example illustrating the story\'s lessons.'),
  callToAction: z.string().describe('A specific, actionable challenge for the reader.'),
});
export type GenerateBibleStoryOutput = z.infer<typeof GenerateBibleStoryOutputSchema>;

export async function generateBibleStory(
  input: GenerateBibleStoryInput
): Promise<GenerateBibleStoryOutput> {
  return generateBibleStoryFlow(input);
}

const bibleStoryPrompt = ai.definePrompt({
  name: 'bibleStoryPrompt',
  input: {schema: GenerateBibleStoryInputSchema},
  output: {schema: GenerateBibleStoryOutputSchema},
  prompt: `You are an expert Bible storyteller. Your goal is to make stories from the Bible accessible, understandable, and applicable to modern life.

  Generate a story based on the user's requested topic: {{{topic}}}

  Structure your response precisely according to the output schema.
  - The summary should be a clear and concise retelling of the event.
  - The lessons should be distinct, insightful points.
  - The real-life example should be practical and easy for anyone to understand.
  - The call to action should be an encouraging and specific step for the reader to take.`,
});

const generateBibleStoryFlow = ai.defineFlow(
  {
    name: 'generateBibleStoryFlow',
    inputSchema: GenerateBibleStoryInputSchema,
    outputSchema: GenerateBibleStoryOutputSchema,
  },
  async input => {
    const {output} = await bibleStoryPrompt(input);
    return output!;
  }
);
