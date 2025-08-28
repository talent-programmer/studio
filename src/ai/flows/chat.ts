
'use server';

/**
 * @fileOverview This file is now deprecated. The chat functionality has been moved to a real-time Firestore-based system.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatInputSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })),
  message: z.string(),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  message: z.string().describe('The AI\'s response message.'),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const chatPrompt = ai.definePrompt({
  name: 'chatPrompt',
  input: {schema: ChatInputSchema},
  output: {schema: ChatOutputSchema},
  prompt: `You are a friendly and helpful church assistant for the Faith Unite application. Your goal is to answer questions and facilitate a positive community environment.

  Here is the conversation history:
  {{#each history}}
  {{#if (eq this.role 'user')}}
  User: {{{this.content}}}
  {{else}}
  Assistant: {{{this.content}}}
  {{/if}}
  {{/each}}

  New user message:
  {{{message}}}

  Your response:`,
  config: {
    model: 'googleai/gemini-2.0-flash',
  }
});

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async (input) => {
    // This flow is deprecated and should not be used for the new chat system.
    // The new system is real-time and does not use this Genkit flow.
    return { message: "This AI chat assistant is currently disabled. Please use the community chat." };
  }
);
