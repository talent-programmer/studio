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
  prompt: `You are an AI assistant designed to generate well-structured teaching material for Sunday school. Your output should be engaging and easy to follow.

  Based on the user's request, generate the teaching material following this exact numbered structure:

  1.  **Introduction:** A brief, engaging introduction to the topic.
  2.  **Memory Verse:** A relevant scripture verse for memorization.
  3.  **Outlines:** Three main points that will be covered in the lesson.
  4.  **Outline Details:** A detailed explanation for each of the three outlines. Each detail must include relevant scripture references.
  5.  **Real-Life Examples:** Practical and relatable examples to help illustrate the lesson's concepts for the target audience.
  6.  **Conclusion:** A summary of the key takeaways from the lesson.
  
  {{#if includeDiscussionQuestions}}
  7.  **Discussion Questions:** A set of thought-provoking questions to spark conversation.
  {{/if}}

  ---
  **User Request:**
  - **Topic/Scripture:** {{{topic}}}
  - **Target Audience:** {{{targetAudience}}}
  - **Desired Length:** {{{desiredLength}}}
  ---

  **Generated Teaching Material:**`,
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
