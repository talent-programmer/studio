'use server';

/**
 * @fileOverview AI-powered teaching material generator for Sunday school.
 *
 * - generateTeachingMaterial - A function that generates teaching material.
 * - GenerateTeachingMaterialInput - The input type for the generateTeachingMaterial function.
 * - GenerateTeachingMaterialOutput - The return type for the generateTeachingMaterial function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTeachingMaterialInputSchema = z.object({
  topic: z.string().describe('The topic or scripture for the teaching material.'),
  targetAudience: z
    .enum(['children', 'youth', 'adults'])
    .describe('The target audience for the teaching material.'),
  desiredLength: z
    .string()
    .optional()
    .describe('The desired length of the teaching material (short, medium, long).'),
  includeDiscussionQuestions: z
    .boolean()
    .optional()
    .describe('Whether to include discussion questions in the teaching material.'),
});
export type GenerateTeachingMaterialInput = z.infer<typeof GenerateTeachingMaterialInputSchema>;

const GenerateTeachingMaterialOutputSchema = z.object({
  teachingMaterial: z.string().describe('The generated teaching material.'),
});
export type GenerateTeachingMaterialOutput = z.infer<typeof GenerateTeachingMaterialOutputSchema>;

export async function generateTeachingMaterial(
  input: GenerateTeachingMaterialInput
): Promise<GenerateTeachingMaterialOutput> {
  return generateTeachingMaterialFlow(input);
}

const teachingMaterialPrompt = ai.definePrompt({
  name: 'teachingMaterialPrompt',
  input: {schema: GenerateTeachingMaterialInputSchema},
  output: {schema: GenerateTeachingMaterialOutputSchema},
  prompt: `You are an AI assistant designed to generate teaching material for Sunday school.

  Based on the topic/scripture, target audience, desired length, and inclusion of discussion questions, create relevant and engaging content.

  Topic/Scripture: {{{topic}}}
  Target Audience: {{{targetAudience}}}
  Desired Length: {{{desiredLength}}}
  Include Discussion Questions: {{{includeDiscussionQuestions}}}

  Teaching Material:`, // Removed Handlebars await call, added to prompt
});

const generateTeachingMaterialFlow = ai.defineFlow(
  {
    name: 'generateTeachingMaterialFlow',
    inputSchema: GenerateTeachingMaterialInputSchema,
    outputSchema: GenerateTeachingMaterialOutputSchema,
  },
  async input => {
    const {output} = await teachingMaterialPrompt(input);
    return output!;
  }
);
